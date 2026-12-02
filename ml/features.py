import pandas as pd
import ta
import numpy as np
from typing import List, Dict, Any

FEATURE_COLS = [
    "Dist_from_MA10",
    "MA_Crossover",
    "RSI",
    "Daily_Return",
    "Volatility",
    "Volume_change",
    "MACD",
    "MACD_signal",
    "MACD_diff",
    "BB_width",
    "BB_position",
    "RSI_lag1",
    "Return_lag1",
    "Return_lag2",
    "ATR_pct",
    "Intraday_Range",
    "Close_Location",
    "Gap_pct",
    "Return_5d",
    "Return_20d",
    "Volume_MA_Ratio",
    "Stochastic_K",
]


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    """Takes raw OHLCV data and returns a DataFrame with 22 scale-invariant features."""
    data = df.copy()
    close = data["Close"]
    high = data["High"] if "High" in data.columns else close
    low = data["Low"] if "Low" in data.columns else close
    open_px = data["Open"] if "Open" in data.columns else close
    volume = data["Volume"] if "Volume" in data.columns else pd.Series(1.0, index=data.index)

    # Price MAs
    ma_10 = close.rolling(window=10).mean()
    ma_50 = close.rolling(window=50).mean()

    # Relative trend features
    data["Dist_from_MA10"] = np.where(ma_10 == 0, 0.0, (close - ma_10) / ma_10)
    data["MA_Crossover"] = np.where(ma_50 == 0, 1.0, ma_10 / ma_50)

    # Momentum & Market Dynamics
    data["RSI"] = ta.momentum.RSIIndicator(close, window=14).rsi()
    data["Daily_Return"] = close.pct_change()
    data["Volatility"] = data["Daily_Return"].rolling(window=10).std()
    data["Volume_change"] = volume.pct_change()

    # Relative MACD (normalized by Close to eliminate price-scale bias)
    macd = ta.trend.MACD(close)
    data["MACD"] = np.where(close == 0, 0.0, macd.macd() / close)
    data["MACD_signal"] = np.where(close == 0, 0.0, macd.macd_signal() / close)
    data["MACD_diff"] = np.where(close == 0, 0.0, macd.macd_diff() / close)

    bb = ta.volatility.BollingerBands(close, window=20, window_dev=2)
    data["BB_width"] = bb.bollinger_wband()
    bb_low = bb.bollinger_lband()
    bb_span = bb.bollinger_hband() - bb_low
    data["BB_position"] = np.where(
        bb_span == 0,
        0.5,
        (close - bb_low) / bb_span,
    )

    # System Memory (Lags)
    data["RSI_lag1"] = data["RSI"].shift(1)
    data["Return_lag1"] = data["Daily_Return"].shift(1)
    data["Return_lag2"] = data["Daily_Return"].shift(2)

    # Normalized ATR & Intraday Price Action (100% scale-invariant)
    atr = ta.volatility.AverageTrueRange(high=high, low=low, close=close, window=14).average_true_range()
    data["ATR_pct"] = np.where(close == 0, 0.0, atr / close)

    hl_span = high - low
    data["Intraday_Range"] = np.where(close == 0, 0.0, hl_span / close)
    data["Close_Location"] = np.where(hl_span == 0, 0.5, (close - low) / hl_span)

    prev_close = close.shift(1)
    data["Gap_pct"] = np.where((prev_close == 0) | prev_close.isna(), 0.0, (open_px - prev_close) / prev_close)

    # Multi-Horizon Momentum
    data["Return_5d"] = close.pct_change(5)
    data["Return_20d"] = close.pct_change(20)

    # Volume Baseline Ratio
    vol_ma20 = volume.rolling(window=20).mean()
    data["Volume_MA_Ratio"] = np.where((vol_ma20 == 0) | vol_ma20.isna(), 1.0, volume / vol_ma20)

    # Stochastic Oscillator %K(14)
    low_14 = low.rolling(window=14).min()
    high_14 = high.rolling(window=14).max()
    stoch_span = high_14 - low_14
    data["Stochastic_K"] = np.where(stoch_span == 0, 50.0, ((close - low_14) / stoch_span) * 100.0)

    # Guardrails
    data.replace([np.inf, -np.inf], 0, inplace=True)
    data = data.dropna()

    return data


def explain_feature_drivers(row: pd.Series) -> List[Dict[str, Any]]:
    """Generates explainable qualitative feature drivers from the latest technical indicator values."""
    drivers = []

    # 1. RSI Momentum Driver
    rsi = float(row.get("RSI", 50.0))
    if rsi <= 35.0:
        drivers.append({
            "name": "RSI Oversold",
            "impact": "positive",
            "badge": f"{rsi:.1f} (Rebound Potential)",
        })
    elif rsi >= 65.0:
        drivers.append({
            "name": "RSI Overbought",
            "impact": "negative",
            "badge": f"{rsi:.1f} (Exhaustion Risk)",
        })
    else:
        drivers.append({
            "name": "RSI Neutral",
            "impact": "neutral",
            "badge": f"{rsi:.1f} (Balanced Flow)",
        })

    # 2. MACD Momentum Driver
    macd_diff = float(row.get("MACD_diff", 0.0))
    if macd_diff > 0.0005:
        drivers.append({
            "name": "MACD Histogram",
            "impact": "positive",
            "badge": "Bullish Momentum Spread",
        })
    elif macd_diff < -0.0005:
        drivers.append({
            "name": "MACD Histogram",
            "impact": "negative",
            "badge": "Bearish Divergence",
        })

    # 3. Moving Average Alignment Driver
    ma_cross = float(row.get("MA_Crossover", 1.0))
    if ma_cross >= 1.01:
        drivers.append({
            "name": "Moving Average",
            "impact": "positive",
            "badge": "Golden Alignment (MA10 > MA50)",
        })
    elif ma_cross <= 0.99:
        drivers.append({
            "name": "Moving Average",
            "impact": "negative",
            "badge": "Trend Breakdown (MA10 < MA50)",
        })

    # 4. Multi-Horizon 5D Trend Driver
    ret_5d = float(row.get("Return_5d", 0.0))
    if ret_5d >= 0.03:
        drivers.append({
            "name": "5D Momentum",
            "impact": "positive",
            "badge": f"+{ret_5d * 100:.1f}% Weekly Trend",
        })
    elif ret_5d <= -0.03:
        drivers.append({
            "name": "5D Momentum",
            "impact": "negative",
            "badge": f"{ret_5d * 100:.1f}% Weekly Pullback",
        })

    # 5. Volume Surge Driver
    vol_ratio = float(row.get("Volume_MA_Ratio", 1.0))
    if vol_ratio >= 1.4:
        drivers.append({
            "name": "Volume Surge",
            "impact": "positive",
            "badge": f"{vol_ratio:.1f}x 20D Avg Flow",
        })
    elif vol_ratio <= 0.65:
        drivers.append({
            "name": "Volume Contraction",
            "impact": "neutral",
            "badge": f"{vol_ratio:.1f}x Below Avg",
        })

    # 6. Bollinger Band Position Driver
    bb_pos = float(row.get("BB_position", 0.5))
    if bb_pos <= 0.20:
        drivers.append({
            "name": "Bollinger Bands",
            "impact": "positive",
            "badge": "Lower Band Mean-Reversion",
        })
    elif bb_pos >= 0.80:
        drivers.append({
            "name": "Bollinger Bands",
            "impact": "negative",
            "badge": "Upper Band Resistance Zone",
        })

    return drivers[:4]
