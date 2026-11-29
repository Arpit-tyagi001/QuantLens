"""
Portfolio Risk & Correlation Engine.

Computes cross-asset Pearson correlation, annualized individual volatility,
Risk-Parity (inverse-volatility) capital allocation weights, aggregate portfolio volatility,
and diversification benefit metrics across multi-asset baskets.
"""

import logging
from typing import List, Dict, Any
import numpy as np
import pandas as pd
import yfinance as yf
from app.repository import db_repository
from app.services.ticker_resolver import resolve_ticker

logger = logging.getLogger(__name__)


def fetch_close_series(ticker: str, period: str = "6mo") -> pd.Series:
    """Fetch daily closing price series for a single ticker."""
    try:
        data = db_repository.fetch_candles_with_cache(ticker, period=period)
    except Exception:
        data = yf.download(ticker, period=period, progress=False, ignore_tz=False)
        if isinstance(data.columns, pd.MultiIndex):
            data.columns = data.columns.get_level_values(0)

    if data.empty or "Close" not in data or len(data) < 15:
        raise ValueError(f"Insufficient historical data for {ticker}")

    series = data["Close"].copy()
    series = series.dropna()
    series.name = ticker
    return series


def calculate_portfolio_risk(raw_tickers: List[str]) -> Dict[str, Any]:
    """
    Computes cross-asset correlation, annualized volatility, risk-parity allocation,
    and portfolio diversification metrics for a basket of assets.
    """
    if not raw_tickers or len(raw_tickers) < 2:
        raise ValueError("At least 2 tickers are required for portfolio risk analysis.")

    # 1. Resolve and deduplicate tickers
    resolved_tickers = []
    seen = set()
    for t in raw_tickers:
        try:
            sym = resolve_ticker(t)
            if sym not in seen:
                seen.add(sym)
                resolved_tickers.append(sym)
        except Exception as e:
            logger.warning(f"Could not resolve ticker {t!r}: {e}")

    if len(resolved_tickers) < 2:
        raise ValueError("At least 2 valid tickers are required for portfolio risk analysis.")

    # 2. Fetch price series for each ticker
    close_dict = {}
    for sym in resolved_tickers:
        try:
            series = fetch_close_series(sym, period="6mo")
            close_dict[sym] = series
        except Exception as e:
            logger.warning(f"Failed to fetch close series for {sym}: {e}")

    if len(close_dict) < 2:
        raise ValueError("Not enough market data returned for the requested assets.")

    # 3. Align into a unified DataFrame and compute returns
    price_df = pd.DataFrame(close_dict)
    price_df = price_df.ffill().dropna()

    if len(price_df) < 15:
        raise ValueError("Insufficient overlapping trading history to calculate correlation.")

    valid_symbols = list(price_df.columns)
    returns_df = price_df.pct_change().dropna()

    # 4. Correlation Matrix
    corr_df = returns_df.corr().round(3)
    # Fill any NaNs with 0
    corr_df = corr_df.fillna(0.0)

    # Convert to structured array for UI
    corr_matrix_list = []
    for row_sym in valid_symbols:
        row_vals = {}
        for col_sym in valid_symbols:
            val = float(corr_df.loc[row_sym, col_sym])
            row_vals[col_sym] = round(val, 3)
        corr_matrix_list.append({"ticker": row_sym, "values": row_vals})

    # 5. Annualized Individual Volatility (std * sqrt(252))
    ann_vols = (returns_df.std() * np.sqrt(252)).round(4)
    # Guard against zero or NaN vol
    ann_vols = ann_vols.replace(0.0, 0.01).fillna(0.01)

    vol_dict = {sym: round(float(ann_vols[sym]) * 100, 1) for sym in valid_symbols}

    # 6. Risk-Parity (Inverse-Volatility) Allocation Weights
    inv_vols = 1.0 / ann_vols
    rp_weights_series = (inv_vols / inv_vols.sum()).round(4)
    rp_weights_dict = {sym: round(float(rp_weights_series[sym]) * 100, 1) for sym in valid_symbols}

    # Equal Weights
    eq_weight = round(100.0 / len(valid_symbols), 1)
    eq_weights_dict = {sym: eq_weight for sym in valid_symbols}

    # 7. Annualized Covariance Matrix & Portfolio Volatility
    cov_matrix = (returns_df.cov() * 252).values
    w_rp = rp_weights_series.values
    w_eq = np.ones(len(valid_symbols)) / len(valid_symbols)

    port_var_rp = float(np.dot(w_rp.T, np.dot(cov_matrix, w_rp)))
    port_vol_rp = round(float(np.sqrt(max(0.0, port_var_rp))) * 100, 2)

    port_var_eq = float(np.dot(w_eq.T, np.dot(cov_matrix, w_eq)))
    port_vol_eq = round(float(np.sqrt(max(0.0, port_var_eq))) * 100, 2)

    # 8. Diversification Ratio: Weighted average asset vol / Portfolio vol
    weighted_avg_vol = float(np.sum(w_rp * ann_vols.values)) * 100
    div_ratio = round(weighted_avg_vol / max(0.1, port_vol_rp), 2)

    # 9. Average pairwise off-diagonal correlation
    n = len(valid_symbols)
    off_diag_sum = corr_df.values.sum() - n
    avg_corr = round(float(off_diag_sum / max(1, n * (n - 1))), 2)

    return {
        "tickers": valid_symbols,
        "correlation_matrix": corr_matrix_list,
        "individual_volatility_pct": vol_dict,
        "risk_parity_weights_pct": rp_weights_dict,
        "equal_weights_pct": eq_weights_dict,
        "portfolio_volatility_rp_pct": port_vol_rp,
        "portfolio_volatility_eq_pct": port_vol_eq,
        "diversification_ratio": div_ratio,
        "average_correlation": avg_corr,
    }
