import logging
from typing import List
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.services import portfolio_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/portfolio", tags=["Portfolio"])


class PortfolioRiskRequest(BaseModel):
    tickers: List[str] = Field(..., min_length=2, max_length=20)


@router.post("/risk")
def calculate_portfolio_risk_endpoint(request: PortfolioRiskRequest):
    try:
        return portfolio_service.calculate_portfolio_risk(request.tickers)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Portfolio risk calculation failed for %r", request.tickers)
        raise HTTPException(status_code=500, detail="Portfolio risk calculation failed.")
