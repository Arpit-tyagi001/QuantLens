import os
import yfinance as yf
import pandas as pd
import joblib
import numpy as np
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import (
    RandomForestClassifier,
    HistGradientBoostingClassifier,
    VotingClassifier,
)
from xgboost import XGBClassifier
from sklearn.metrics import accuracy_score, precision_score, roc_auc_score, brier_score_loss
from sklearn.model_selection import TimeSeriesSplit, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.calibration import CalibratedClassifierCV

from ml.backtest import compare
from ml.features import build_features, FEATURE_COLS

UNIVERSE = ["AAPL", "MSFT", "NVDA", "JPM", "XOM", "RELIANCE.NS"]


def probabilities_to_signal(probs: np.ndarray, long_th: float = 0.55, short_th: float = 0.45) -> np.ndarray:
    """Map calibrated up-probabilities to live 3-state trading positions (+1, 0, -1)."""
    return np.where(probs >= long_th, 1.0, np.where(probs <= short_th, -1.0, 0.0))


def load_universe_panel_data(prefer_cache: bool = False) -> pd.DataFrame:
    os.makedirs("ml/data", exist_ok=True)
    all_frames = []

    for sym in UNIVERSE:
        raw_path = f"ml/data/{sym.replace('.', '_')}_stock_data.csv"
        data = None

        if prefer_cache and os.path.exists(raw_path):
            data = pd.read_csv(raw_path, index_col=0, parse_dates=True)
        else:
            try:
                downloaded = yf.download(sym, start="2020-01-01", end="2026-01-01", progress=False, ignore_tz=False)
                if isinstance(downloaded.columns, pd.MultiIndex):
                    downloaded.columns = downloaded.columns.get_level_values(0)
                if not downloaded.empty and len(downloaded) >= 100:
                    downloaded.to_csv(raw_path)
                    data = downloaded
            except Exception:
                data = None

            if data is None and os.path.exists(raw_path):
                data = pd.read_csv(raw_path, index_col=0, parse_dates=True)

        if data is None or data.empty or len(data) < 100:
            continue

        # Target: next-day direction
        data = data.sort_index()
        data["Target"] = (data["Close"].shift(-1) > data["Close"]).astype(int)
        features = build_features(data).iloc[:-1].copy()
        features["Date"] = pd.to_datetime(features.index, utc=True).tz_localize(None)
        features["Symbol"] = sym
        all_frames.append(features)

    if not all_frames:
        raise RuntimeError("Failed to collect multi-asset panel dataset.")

    # Sort strictly chronologically across all symbols to prevent cross-symbol leakage
    combined = pd.concat(all_frames, ignore_index=True)
    combined = combined.sort_values(["Date", "Symbol"]).reset_index(drop=True)
    return combined


def evaluate_per_symbol_backtest(test_df: pd.DataFrame, probs: np.ndarray) -> dict:
    """Compute realistic per-symbol out-of-sample backtest without cross-symbol price jumps."""
    scored = test_df.copy()
    scored["Prob"] = probs
    sharpes = []
    returns = []
    total_trades = 0

    for sym, group in scored.groupby("Symbol"):
        if len(group) < 10:
            continue
        group = group.sort_values("Date")
        sig = pd.Series(probabilities_to_signal(group["Prob"].values), index=group.index)
        bt = compare(group["Close"], sig)
        sharpes.append(bt["strategy"]["sharpe"])
        returns.append(bt["strategy"]["total_return"])
        total_trades += bt["n_trades"]

    return {
        "mean_return": float(np.mean(returns)) if returns else 0.0,
        "mean_sharpe": float(np.mean(sharpes)) if sharpes else 0.0,
        "total_trades": total_trades,
    }


def build_candidate_models(tscv: TimeSeriesSplit) -> dict:
    base_xgb = XGBClassifier(
        n_estimators=150,
        max_depth=3,
        learning_rate=0.04,
        subsample=0.8,
        colsample_bytree=0.8,
        reg_lambda=2.0,
        random_state=42,
        eval_metric="logloss",
    )

    hgb = HistGradientBoostingClassifier(
        max_iter=150,
        max_depth=3,
        learning_rate=0.04,
        l2_regularization=2.0,
        min_samples_leaf=20,
        class_weight="balanced",
        random_state=42,
    )

    lr = LogisticRegression(C=0.5, max_iter=1000, class_weight="balanced", random_state=42)

    voting_ensemble = VotingClassifier(
        estimators=[
            ("xgb", base_xgb),
            ("hgb", hgb),
            ("lr", lr),
        ],
        voting="soft",
        weights=[2, 2, 1],
    )

    return {
        "Logistic Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("model", lr),
        ]),
        "Random Forest": Pipeline([
            ("scaler", StandardScaler()),
            ("model", RandomForestClassifier(n_estimators=150, max_depth=5, min_samples_leaf=15, random_state=42)),
        ]),
        "XGBoost (Calibrated)": Pipeline([
            ("scaler", StandardScaler()),
            ("model", CalibratedClassifierCV(estimator=base_xgb, method="sigmoid", cv=tscv)),
        ]),
        "Ensemble (XGB+HGB+LR)": Pipeline([
            ("scaler", StandardScaler()),
            ("model", voting_ensemble),
        ]),
    }


if __name__ == "__main__":
    os.makedirs("ml/data", exist_ok=True)
    os.makedirs("ml/saved_models", exist_ok=True)

    print("Collecting multi-asset institutional panel dataset across:", UNIVERSE)
    panel_data = load_universe_panel_data(prefer_cache=False)
    print("Chronological multi-asset panel data shape:", panel_data.shape)

    # Strict chronological 80% Train / 20% Out-Of-Sample Test across all symbols
    cutoff_date = panel_data["Date"].quantile(0.8)
    train_data = panel_data[panel_data["Date"] <= cutoff_date].reset_index(drop=True)
    test_data = panel_data[panel_data["Date"] > cutoff_date].reset_index(drop=True)

    X_train = train_data[FEATURE_COLS]
    y_train = train_data["Target"]
    X_test = test_data[FEATURE_COLS]
    y_test = test_data["Target"]

    print(f"Train window: {train_data['Date'].min().date()} -> {train_data['Date'].max().date()} ({len(train_data)} rows)")
    print(f"Test  window: {test_data['Date'].min().date()} -> {test_data['Date'].max().date()} ({len(test_data)} rows)")

    # ---------- Phase 2: Walk-Forward Validation ----------
    print("\n--- Phase 2: Chronological Walk-Forward Validation ---")
    tscv = TimeSeriesSplit(n_splits=5)
    models = build_candidate_models(tscv)

    for name, pipeline in models.items():
        cv_auc = cross_val_score(pipeline, X_train, y_train, cv=tscv, scoring="roc_auc")
        print(f"{name:24s} -> Walk-Forward ROC-AUC: {cv_auc.mean():.4f} (±{cv_auc.std():.4f})")

    # ---------- Phase 3: Final Out-of-Sample Evaluation ----------
    print("\n--- Final Exam: Out-Of-Sample Evaluation ---")
    best_name = None
    best_pipeline = None
    best_auc = -1.0

    for name in ["XGBoost (Calibrated)", "Ensemble (XGB+HGB+LR)"]:
        pipe = models[name]
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        probs = pipe.predict_proba(X_test)[:, 1]
        acc = accuracy_score(y_test, preds)
        prec = precision_score(y_test, preds, zero_division=0)
        auc = roc_auc_score(y_test, probs)
        brier = brier_score_loss(y_test, probs)
        bt_summary = evaluate_per_symbol_backtest(test_data, probs)

        print(
            f"{name:24s} | Acc: {acc:.4f} | Prec: {prec:.4f} | AUC: {auc:.4f} | "
            f"Brier: {brier:.4f} | Mean Sym Return: {bt_summary['mean_return']:.2%} | "
            f"Mean Sharpe: {bt_summary['mean_sharpe']:.2f} | Trades: {bt_summary['total_trades']}"
        )

        # Prefer models with highest out-of-sample ROC-AUC and active signal generation
        if bt_summary["total_trades"] > 0 and auc > best_auc:
            best_auc = auc
            best_name = name
            best_pipeline = pipe

    if best_pipeline is None:
        best_name = "Ensemble (XGB+HGB+LR)"
        best_pipeline = models[best_name]

    joblib.dump(best_pipeline, "ml/saved_models/pipeline.joblib")
    print(f"\nSaved best model ({best_name}, AUC={best_auc:.4f}) to ml/saved_models/pipeline.joblib")
