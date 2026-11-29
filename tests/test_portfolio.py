from unittest.mock import patch
import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.portfolio_service import calculate_portfolio_risk

client = TestClient(app)


def _generate_mock_close_series(ticker: str, seed: int = 42) -> pd.Series:
    np.random.seed(seed)
    dates = pd.date_range("2026-01-01", periods=60, freq="B")
    returns = np.random.normal(0.0005, 0.02, size=len(dates))
    prices = 100 * np.exp(np.cumsum(returns))
    return pd.Series(prices, index=dates, name=ticker)


def test_calculate_portfolio_risk_math():
    mock_series_a = _generate_mock_close_series("AAPL", seed=10)
    mock_series_b = _generate_mock_close_series("NVDA", seed=20)
    mock_series_c = _generate_mock_close_series("MSFT", seed=30)

    series_map = {
        "AAPL": mock_series_a,
        "NVDA": mock_series_b,
        "MSFT": mock_series_c,
    }

    with patch(
        "app.services.portfolio_service.fetch_close_series",
        side_effect=lambda sym, **kw: series_map[sym],
    ):
        result = calculate_portfolio_risk(["AAPL", "NVDA", "MSFT"])

    assert len(result["tickers"]) == 3
    assert "correlation_matrix" in result
    assert "risk_parity_weights_pct" in result
    assert "diversification_ratio" in result

    # Verify correlation diagonal is 1.0
    for row in result["correlation_matrix"]:
        t = row["ticker"]
        assert row["values"][t] == 1.0
        for other, val in row["values"].items():
            assert -1.0 <= val <= 1.0

    # Risk parity weights sum to ~100%
    total_weight = sum(result["risk_parity_weights_pct"].values())
    assert 99.0 <= total_weight <= 101.0

    # Diversification ratio is valid positive number
    assert result["diversification_ratio"] > 0


def test_portfolio_risk_endpoint_success_and_validation():
    mock_series_a = _generate_mock_close_series("AAPL", seed=10)
    mock_series_b = _generate_mock_close_series("GOOGL", seed=20)

    with patch(
        "app.services.portfolio_service.fetch_close_series",
        side_effect=lambda sym, **kw: mock_series_a if sym == "AAPL" else mock_series_b,
    ):
        resp = client.post("/portfolio/risk", json={"tickers": ["Apple", "Google"]})

    assert resp.status_code == 200
    data = resp.json()
    assert "AAPL" in data["tickers"]
    assert "GOOGL" in data["tickers"]
    assert "portfolio_volatility_rp_pct" in data

    # Less than 2 tickers should fail validation with 422
    resp_invalid = client.post("/portfolio/risk", json={"tickers": ["AAPL"]})
    assert resp_invalid.status_code == 422
