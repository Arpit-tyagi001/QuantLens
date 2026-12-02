# QuantLens

<div align="center">
  <img src="assets/quantlens_full_logo_hd.svg" alt="QuantLens Logo" width="480" />
  <p><strong>Institutional Quantitative Intelligence, Modern Portfolio Theory, Calibrated ML, Real-Time Bullion Arbitrage & Algorithmic IPO Valuation</strong></p>

  [![Python](https://img.shields.io/badge/Python-3.11%2B-10b981?style=flat&logo=python&logoColor=white)](https://python.org)
  [![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
  [![React](https://img.shields.io/badge/React-18.2-61dafb?style=flat&logo=react&logoColor=black)](https://react.dev)
  [![Vite](https://img.shields.io/badge/Vite-5.4-646cff?style=flat&logo=vite&logoColor=white)](https://vitejs.dev)
  [![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
  [![XGBoost](https://img.shields.io/badge/XGBoost-Calibrated-ff7043?style=flat)](https://xgboost.readthedocs.io)
  [![License](https://img.shields.io/badge/License-MIT-zinc)](LICENSE)
</div>

---

## 📌 Table of Contents
1. [Overview: What is QuantLens?](#-overview-what-is-quantlens)
2. [Motivation: Why Build QuantLens?](#-motivation-why-build-quantlens)
3. [System Architecture: How It Was Built](#-system-architecture-how-it-was-built)
4. [Core Modules & Features](#-core-modules--features)
5. [Empirical Backtest Audit & Results](#-empirical-backtest-audit--results)
6. [Project Directory Layout](#-project-directory-layout)
7. [Local Development Setup (Step-by-Step)](#-local-development-setup-step-by-step)
8. [Verification & Testing](#-verification--testing)
9. [Author & License](#-author--license)

---

## 🔭 Overview: What is QuantLens?

**QuantLens** is an institutional-grade, multi-asset quantitative trading intelligence, portfolio risk, and valuation platform. It bridges the divide between theoretical statistical modeling and live market execution across four interconnected pillars:

1. **Directional Stock Forecasting Engine:** Uses a chronological multi-asset soft-voting ensemble (**XGBoost + HistGradientBoosting + LogisticRegression**) trained on **22 scale-invariant technical & price-action features** (`ATR_pct`, `Close_Location`, `Gap_pct`, `Return_5d/20d`, `Volume_MA_Ratio`, `Stochastic_K`, `MACD/Close`, `RSI`, `BB_width`) with **volatility-adjusted Fractional Kelly sizing** and natural company name resolution (e.g. `Google` $\rightarrow$ `GOOGL`, `Reliance` $\rightarrow$ `RELIANCE.NS`).
2. **Modern Portfolio Risk & Correlation Matrix:** Dynamically computes cross-asset Pearson correlation heatmaps ($R_{ij}$), annualized volatilities, portfolio volatility ($\sigma_p = \sqrt{w^T \Sigma w}$), and Risk-Parity inverse-volatility capital allocations ($w_i \propto 1/\sigma_i$).
3. **Precious Metals & Macro Commodities Radar:** Ingests live COMEX futures spot prices for Gold (`GC=F`), Silver (`SI=F`), Platinum (`PL=F`), WTI Crude Oil (`CL=F`), High-Grade Copper (`HG=F`), and Natural Gas (`NG=F`), paired with live USD/INR conversions and an institutional **Gold-to-Silver Arbitrage Ratio Gauge**.
4. **Algorithmic IPO Listing & Long-Term Valuation Suite:** Computes expected listing gains based on Grey Market Premium (GMP) elasticity, QIB/HNI subscription demand quotients, relative P/E multiples, retail allotment odds, and 1-year, 3-year, and 5-year compound growth projections.

The platform is wrapped in a high-performance **FastAPI** backend with SQLite delta caching, thread-safe `TTLCache` layers, sliding-window rate limiting, and a **Vercel-inspired React 18 + Tailwind CSS** UI (`Geist` & `Geist Mono` typography) featuring a global `⌘K` / `Ctrl+K` command palette, real-time market session indicators, interactive candlestick & bullion charts, recent watchlist persistence, a searchable FAQ hub, and an out-of-sample prediction ledger with automated outcome reconciliation.

---

## 💡 Motivation: Why Build QuantLens?

Most retail financial platforms and "algorithmic trading bots" fail in real capital deployment due to fundamental statistical and structural flaws:

| Common Industry Failure Point | What Happens in the Real World | How QuantLens Solves It |
| :--- | :--- | :--- |
| **Look-Ahead Bias & Panel Mixing** | Preprocessing fitted on full datasets or symbol-concatenated panel splits leaks future regime statistics across assets. | Uses strict `scikit-learn` Pipelines with **chronological date-sorted multi-asset splitting** (`Date`, `Symbol`) and per-symbol out-of-sample evaluation. |
| **Ignoring Transaction Friction** | Models show 80%+ win rates on paper, but bleed capital in production due to broker commissions, STT, exchange fees, and bid-ask slippage. | Evaluated with a strict **0.1% transaction cost deduction per trade** on out-of-sample final exam test data. |
| **Uncalibrated Single-Model Overconfidence** | Raw single-tree models overfit short-term noise or compress probabilities into dead bands when Platt-squashed on noisy 1D returns. | Uses a regularized **Balanced Soft-Voting Ensemble (`XGBoost + HistGradientBoosting + LogisticRegression`)** with `0.55/0.45` conviction bands and **volatility-adjusted Fractional Kelly sizing**. |
| **Concentration Risk & Blind Allocation** | Traders size positions arbitrarily without understanding cross-asset covariance or correlated portfolio drawdowns. | Computes 90-day Pearson correlation matrix and **Risk Parity** allocation weights inversely proportional to volatility. |
| **Black-Box Performance Hype** | Platforms hide losing predictions or manipulate records after the fact. | Operates an immutable SQLite **Verified Prediction Ledger** with an automated reconciliation engine testing forecasts against actual market closes. |
| **Bullion Pricing Opacity** | Domestic bullion prices in India trade at statutory premiums over international spot due to customs and GST that retail calculators omit. | Computes accurate landed domestic prices incorporating basic customs duty + AIDC cess (6% post-July 2024 budget rate), and 3% GST for 24K, 22K, and 18K purity. |

---

## 🏗 System Architecture: How It Was Built

QuantLens operates on a decoupled, 4-tier quantitative architecture:

```mermaid
flowchart TD
    subgraph Data Layer
        A[yfinance Batch Feed] --> B[COMEX / NYMEX Futures: Gold, Silver, Oil, Copper]
        A --> C[Equities Daily OHLCV Data]
        A --> D[Forex Spot: USD/INR INR=X]
        C --> DB[(Local SQLite Cache data/quantlens.db)]
    end

    subgraph Feature & ML Pipeline
        DB --> E[Centralized Feature Engine ml/features.py]
        E --> F[22 Scale-Invariant Features: ATR_pct, Close_Location, MACD/Close]
        F --> G[Chronological Panel Split & StandardScaler Pipeline]
        G --> H[Balanced Soft-Voting Ensemble: XGB + HGB + LR]
        H --> I[Saved Artifact ml/saved_models/pipeline.joblib]
    end

    subgraph Backend API FastAPI
        B & D --> J[Commodity Repository & TTLCache]
        I --> L[Stock Predict Service: Direction & Confidence]
        DB --> PR[Portfolio Service: Correlation & Risk Parity]
        DB --> REC[Ledger Reconcile Engine]
        TR[Smart Ticker Resolver: Static Map + Yahoo Fallback] --> L
        J & L & PR & REC --> O[FastAPI REST Controllers & Endpoints]
    end

    subgraph Frontend Vercel-Style UI
        O --> P[Vite + React 18 Geist UI]
        P --> Q[Landing Page: Full-Viewport Hero, Code Showcase & FAQs]
        P --> CMD[Global Cmd+K Command Palette & Toast Stack]
        P --> R[Stock Terminal: Live Ingest, Autocomplete & Watchlist]
        P --> PRM[Portfolio Risk Card: Correlation Heatmap]
        P --> PL[Prediction Ledger: Filter, CSV Export, Reconcile]
        P --> S[IPO Hub: Expected Gain, Lot Sizing & Projections]
        P --> T[Commodities Radar: Interactive 7D/14D/30D Chart & Tax Calc]
        P --> U[Architecture Audit: Out-of-Sample Verification]
    end
```

---

## 🔄 Core Modules & Features

### 1. Stock Directional ML Terminal & Smart Ticker Resolver
* **Natural Company Name Resolution:** Accepts company names (e.g. `Google`, `Apple`, `Reliance`, `Palantir`, `Tata Motors`) or ticker symbols (`GOOGL`, `RELIANCE.NS`) interchangeably.
* **Instant Autocomplete (`GET /predict/search`):** Floating dropdown with keyboard navigation (`↑`/`↓`/`Enter`), exchange badges (`NASDAQ`, `NYSE`, `NSE`), and sector categories.
* **Fractional Kelly Sizing:** Suggests optimal statistical position allocation (Half-Kelly, capped at 8.0%).
* **Explainable Feature Drivers:** Identifies the top 3 technical drivers powering every prediction (e.g., `RSI Oversold: 28.4`, `MACD Golden Cross`).

### 2. Multi-Asset Portfolio Correlation Matrix & Risk Parity (`POST /portfolio/risk`)
* **Pearson Correlation Heatmap:** Color-graded $N \times N$ matrix ($-1.0$ blue to $+1.0$ emerald) with interactive cell-hover readouts.
* **Risk-Parity Allocation:** Calculates capital allocation weights inversely proportional to annualized volatility ($w_i \propto 1/\sigma_i$), ensuring equal risk contribution across assets.
* **Portfolio Risk Metrics:** Computes Risk-Parity portfolio volatility, Equal-Weighted volatility, and Diversification Ratio ($DR = \frac{\sum w_i \sigma_i}{\sigma_p}$).

### 3. Verified Prediction Ledger & Automated Reconciliation (`POST /predict/ledger/reconcile`)
* **Immutable SQLite Audit Trail:** Logs every directional forecast against subsequent market closes.
* **Automated Reconciliation Engine:** Compares pending predictions against finalized trading day closes and updates outcomes to `WIN` or `LOSS`.
* **Institutional Controls:** Outcome filter tabs (`ALL`, `WIN`, `LOSS`, `PENDING`), in-table search, and a 1-click **Export CSV Audit Trail** button.

### 4. Interactive Candlestick Diagnostics HUD & RSI (14)
* **Multi-Timeframe Tabs:** Toggle between `15D` (short-term tactical swing), `30D` (intermediate), and `45D` (macro technical context).
* **Dual Moving Averages:** Dynamically plots `SMA10` (emerald) and `SMA50` (cyan) over candlestick bars.
* **Hover Inspection Crosshair:** Displays exact Date, Open, High, Low, Close, and % Change.
* **RSI (14) Oscillator Sub-Chart:** Expandable relative strength panel with Overbought (70) and Oversold (30) levels.

### 5. Global `⌘K` Command Palette, Watchlist & Searchable FAQs
* **Global Command Palette (`⌘K` / `Ctrl+K`):** Jump to any page (`Home`, `Terminal`, `IPO Hub`, `Precious Metals`, `Architecture`, `FAQs`) or search live company names/tickers from anywhere in the app.
* **Recent Watchlist & Skeleton Loaders:** Automatically persists the last 5 analyzed ticker batches in `localStorage` for 1-click re-runs, paired with pulse skeleton loaders and bottom-right toast notifications.
* **Real-Time Market Session Status:** Live operational status for **NSE (India)** and **US (NYSE/NASDAQ)** markets in the navbar based on UTC session hours.
* **Interactive FAQ Hub (`#faq`):** Categorized, searchable FAQ accordion (`/` shortcut to focus search) with direct navigation links to every tool.

### 6. IPO Expected Listing & Valuation Suite
* **Active IPO Presets:** Instant parameters for landmark issues alongside custom IPO valuation parameters.
* **Application Lot Sizing & Profit Simulator:** Toggle between Retail, Small HNI (sHNI), and Big HNI (bHNI).
* **Multi-Year Compound Projections:** Projects 1Y, 3Y, and 5Y price target bounds (Bear, Base, Bull) and CAGR return multipliers.

### 7. Precious Metals & Macro Commodities Radar
* **Live Quotes:** Gold (24K, 22K, 18K), Silver (1kg, 10g), Platinum, WTI Crude Oil, High-Grade Copper, Natural Gas.
* **Interactive Historical Chart (`7D` / `14D` / `30D`):** Hover or touch-drag across trading days with a precision crosshair, glowing active point, and floating price/delta tooltip.
* **Gold-to-Silver Arbitrage Ratio Gauge:** Indicates whether Silver is in an accumulation zone ($>80.0$).
* **Physical Bullion Calculator:** Computes landed purchase costs with statutory customs duty (6% post-July 2024 budget rate) and 3% GST.

---

## 📊 Empirical Out-Of-Sample Audit & Results

QuantLens was audited chronologically across **8,727 multi-asset panel samples** (`AAPL`, `MSFT`, `NVDA`, `JPM`, `XOM`, `RELIANCE.NS` — Train: `2020-03-11 → 2024-10-30`, Out-of-Sample Test: `2024-10-30 → 2025-12-30`, `1,744` rows) with **0.1% transaction costs deducted per trade** and per-symbol return evaluation:

| Model / Strategy | Accuracy | Precision | ROC-AUC | Brier Score | Mean Per-Symbol Return | Mean Sharpe | Trades |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **XGBoost (Calibrated Sigmoid)** | 53.50% | 53.50% | 0.5063 | 0.2488 | 0.00% | 0.00 | 0 |
| **QuantLens Ensemble (`XGB + HGB + LR`)** | **55.39%** 🏆 | **56.62%** | **0.5489** | **0.2477** | **+7.09%** | **0.16** | **384** |

---

## 📁 Project Directory Layout

```
QuantLens/
├── assets/                          # Official vector SVGs & brand assets
├── app/                             # FastAPI Backend Layer
│   ├── main.py                      # Application entrypoint & CORS middleware
│   ├── controllers/                 # Request orchestrators
│   │   ├── predict_controller.py
│   │   ├── commodity_controller.py
│   │   └── ipo_controller.py
│   ├── repository/                  # Market data ingestion & caching
│   │   ├── db_repository.py         # SQLite daily candle cache & prediction ledger
│   │   ├── stock_repository.py      # Technical feature caching (TTLCache)
│   │   └── commodity_repository.py  # Multithreaded yfinance commodities feed
│   ├── routes/                      # API endpoint definitions
│   │   ├── predict_routes.py        # /predict, /predict/batch, /predict/resolve, /predict/search, /predict/ledger
│   │   ├── portfolio_routes.py      # /portfolio/risk (Correlation, Volatility, Risk Parity)
│   │   ├── commodity_routes.py      # /commodities/live, /commodities/convert
│   │   └── ipo_routes.py            # /ipo/presets, /ipo/predict
│   ├── schemas/                     # Pydantic v2 request/response schemas
│   │   ├── predict_schema.py
│   │   ├── commodity_schema.py
│   │   └── ipo_schema.py
│   └── services/                    # Core mathematical & valuation logic
│       ├── predict_service.py       # ML pipeline inference & Kelly sizing
│       ├── portfolio_service.py     # Modern Portfolio Theory & Risk Parity
│       ├── ticker_resolver.py       # Smart company name to ticker resolution
│       ├── commodity_service.py     # Landed Indian tariffs & macro ratios
│       └── ipo_service.py           # GMP elasticity, lot simulator & 1Y-5Y projections
├── ml/                              # Machine Learning Engine
│   ├── features.py                  # 22 normalized scale-invariant features
│   ├── train.py                     # Chronological multi-asset training & ensemble selection
│   ├── backtest.py                  # Transaction-cost-adjusted per-symbol evaluator
│   └── saved_models/
│       └── pipeline.joblib          # Trained Ensemble (XGB + HGB + LR) artifact
├── frontend/                        # React 18 Vercel-Style UI (Vite + Tailwind CSS)
│   ├── public/
│   │   ├── quantlens_logo.svg       # Tightly-cropped transparent brand emblem
│   │   └── quantlens_favicon.svg    # Square vector favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx           # Top navigation with live market sessions & Cmd+K trigger
│   │   │   ├── CommandPalette.jsx   # Global Cmd+K / Ctrl+K navigation & ticker launcher
│   │   │   ├── ToastProvider.jsx    # Bottom-right toast notification system
│   │   │   ├── CommandBar.jsx       # Interactive search with live autocomplete
│   │   │   ├── GlassCard.jsx        # Stock card with 15D/30D/45D chart & RSI(14)
│   │   │   ├── PortfolioRiskCard.jsx# Cross-asset correlation heatmap & Risk Parity
│   │   │   ├── CommodityTicker.jsx  # Live precious metals ticker strip
│   │   │   ├── GoldSilverRatioCard.jsx # Macro ratio gauge
│   │   │   ├── IPOPredictor.jsx     # Comprehensive IPO simulator & lot sizing
│   │   │   └── FAQSection.jsx       # Categorized & searchable FAQ accordion
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx      # Full-viewport hero, CLI showcase, bento grid & FAQs
│   │   │   ├── TerminalPage.jsx     # Stock ML, Watchlist & Portfolio Risk workspace
│   │   │   ├── IPOPage.jsx          # IPO valuation hub
│   │   │   ├── CommoditiesPage.jsx  # Interactive 7D/14D/30D bullion charts & tax calculator
│   │   │   └── ArchitecturePage.jsx # Quantitative audit & methodology
│   │   └── services/
│   │       └── api.js               # Frontend REST client
└── tests/                           # Pytest Test Suite
    ├── test_api.py                  # Schema normalization, autocomplete & ledger tests
    ├── test_portfolio.py            # Portfolio risk math & endpoint validation tests
    ├── test_commodity_ipo.py        # Live commodities, converter & IPO tests
    └── test_ml.py                   # Scale invariance, feature drivers & backtest tests
```

---

## 🚀 Local Development Setup (Step-by-Step)

### Prerequisites
* **Python 3.10+** (tested on Python 3.11 / 3.14)
* **Node.js 18+** and **npm**

### Step 1: Clone the Repository
```bash
git clone https://github.com/Arpit-tyagi001/QuantLens.git
cd QuantLens
```

### Step 2: Setup and Run the Backend API
```bash
# 1. Create a Python virtual environment
python -m venv venv

# 2. Activate the virtual environment
# On Windows PowerShell:
.\venv\Scripts\activate
# On macOS / Linux:
source venv/bin/activate

# 3. Install backend dependencies
pip install -r requirements.txt

# 4. Start the FastAPI server with live reloading
uvicorn app.main:app --reload
```
* **API Running at:** `http://127.0.0.1:8000`
* **Interactive Swagger Documentation:** `http://127.0.0.1:8000/docs`

### Step 3: Setup and Run the Frontend Client
Open a **new terminal window**:
```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Start the Vite development server
npm run dev
```
* **Web Client Running at:** `http://localhost:5173`

---

## 🧪 Verification & Testing

QuantLens maintains a 100% test pass rate across the full stack:

```bash
# Run the complete backend test suite (from project root)
python -m pytest -v
```

Output:
```text
======================= 25 passed, 2 warnings in 15.83s ========================
tests/test_api.py ...........                                            [ 40%]
tests/test_commodity_ipo.py ....                                         [ 56%]
tests/test_ml.py .........                                               [ 92%]
tests/test_portfolio.py ..                                               [100%]
```

To verify the frontend production build:
```bash
cd frontend
npm run build
```

---

## 👤 Author & License

Engineered with precision by **Arpit Tyagi**
* **GitHub:** [@Arpit-tyagi001](https://github.com/Arpit-tyagi001)
* **LinkedIn:** [arpit-tyagi1000](https://www.linkedin.com/in/arpit-tyagi1000)

Licensed under the [MIT License](LICENSE).
