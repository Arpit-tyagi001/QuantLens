import os
import time
import uuid
import json
import logging
import threading
from collections import defaultdict
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.routes import predict_routes, commodity_routes, ipo_routes, portfolio_routes
from app.repository import db_repository
from app.services import predict_service

logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(message)s",
)
logger = logging.getLogger("quantlens.api")

app = FastAPI(title="QuantLens API", version="2.5.0")


# Thread-safe in-memory sliding-window rate limiter with stale-IP pruning
class InMemoryRateLimiter:
    def __init__(self, max_requests: int = 120, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = defaultdict(list)
        self.lock = threading.Lock()
        self._last_prune = time.time()

    def is_allowed(self, client_ip: str) -> bool:
        now = time.time()
        cutoff = now - self.window_seconds
        with self.lock:
            # Periodically prune stale IP entries to keep memory bounded
            if now - self._last_prune > self.window_seconds * 2:
                stale_ips = [
                    ip for ip, ts in self.requests.items()
                    if not ts or ts[-1] <= cutoff
                ]
                for ip in stale_ips:
                    del self.requests[ip]
                self._last_prune = now

            timestamps = self.requests[client_ip]
            self.requests[client_ip] = [t for t in timestamps if t > cutoff]
            if len(self.requests[client_ip]) >= self.max_requests:
                return False
            self.requests[client_ip].append(now)
            return True


rate_limiter = InMemoryRateLimiter(max_requests=120, window_seconds=60)


@app.middleware("http")
async def observability_and_security_middleware(request: Request, call_next):
    request_id = request.headers.get("x-request-id") or uuid.uuid4().hex[:12]
    start = time.perf_counter()

    try:
        response = await call_next(request)
    except Exception:
        duration_ms = round((time.perf_counter() - start) * 1000, 2)
        logger.exception(json.dumps({
            "event": "unhandled_error",
            "request_id": request_id,
            "method": request.method,
            "path": request.url.path,
            "duration_ms": duration_ms,
        }))
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error.", "request_id": request_id},
            headers={"X-Request-ID": request_id},
        )

    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time"] = f"{duration_ms}ms"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"

    logger.info(json.dumps({
        "event": "http_request",
        "request_id": request_id,
        "method": request.method,
        "path": request.url.path,
        "status": response.status_code,
        "duration_ms": duration_ms,
    }))
    return response


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    # Allow CORS preflight and readiness health probes without throttling
    if request.method == "OPTIONS" or request.url.path == "/health":
        return await call_next(request)

    # Resolve real client IP behind reverse proxy / Render / Vercel
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        client_ip = forwarded.split(",")[0].strip()
    elif request.client:
        client_ip = request.client.host
    else:
        client_ip = "127.0.0.1"

    if not rate_limiter.is_allowed(client_ip):
        return JSONResponse(
            status_code=429,
            content={
                "detail": "Rate limit exceeded. Please limit your requests to 120 per minute."
            },
        )

    return await call_next(request)


# Register routers
app.include_router(predict_routes.router)
app.include_router(commodity_routes.router)
app.include_router(ipo_routes.router)
app.include_router(portfolio_routes.router)


@app.get("/")
def root():
    return {"message": "QuantLens API is running"}


@app.get("/health")
def health_check():
    """Deep readiness probe verifying ML model artifact and SQLite connectivity."""
    checks = {"model": "error", "database": "error"}
    healthy = True

    if getattr(predict_service, "pipeline", None) is not None:
        checks["model"] = "ok"
    else:
        healthy = False

    try:
        conn = db_repository.get_db_connection()
        try:
            conn.execute("SELECT 1").fetchone()
            checks["database"] = "ok"
        finally:
            conn.close()
    except Exception:
        healthy = False

    status_code = 200 if healthy else 503
    return JSONResponse(
        status_code=status_code,
        content={
            "status": "healthy" if healthy else "degraded",
            "version": "2.5.0",
            "checks": checks,
        },
    )


raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "X-Request-ID"],
)
