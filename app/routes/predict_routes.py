import logging
from fastapi import APIRouter, HTTPException
from app.controllers import predict_controller
from app.schemas.predict_schema import PredictRequest, BatchPredictRequest
from app.services.ticker_resolver import resolve_ticker, search_suggestions

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/predict")
def predict(request: PredictRequest):
    try:
        return predict_controller.handle_predict(request)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception:
        logger.exception("Prediction failed for ticker %s", request.ticker)
        raise HTTPException(
            status_code=502,
            detail="Upstream market data or prediction error.",
        )


@router.post("/predict/batch")
def predict_batch_endpoint(request: BatchPredictRequest):
    return predict_controller.handle_batch_predict(request)


@router.get("/predict/resolve")
def resolve_company_ticker(q: str):
    """Resolve a company name or alias to its market ticker symbol."""
    try:
        symbol = resolve_ticker(q)
        return {"query": q, "symbol": symbol}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/predict/search")
def search_tickers_and_companies(q: str = "", limit: int = 8):
    """Provide autocomplete suggestions for tickers, company names, and asset classes."""
    try:
        suggestions = search_suggestions(query=q, limit=min(limit, 20))
        return {"query": q, "suggestions": suggestions}
    except Exception as e:
        logger.exception("Search suggestions failed for query %r", q)
        return {"query": q, "suggestions": []}



@router.get("/predict/ledger")
def get_prediction_ledger_endpoint():
    try:
        return predict_controller.handle_get_ledger()
    except Exception as e:
        logger.exception("Failed to fetch prediction ledger")
        raise HTTPException(status_code=500, detail="Failed to fetch prediction ledger.")


@router.post("/predict/ledger/reconcile")
def reconcile_prediction_ledger_endpoint():
    try:
        return predict_controller.handle_reconcile_ledger()
    except Exception as e:
        logger.exception("Failed to reconcile prediction ledger")
        raise HTTPException(status_code=500, detail="Failed to reconcile prediction ledger.")

