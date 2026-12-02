import React, { useState } from 'react';
import CommodityTicker from '../components/CommodityTicker';
import FAQSection from '../components/FAQSection';
import { useToast } from '../components/ToastProvider';

const CODE_SNIPPETS = {
  cli: 'quantlens evaluate --tickers RELIANCE,TCS,NVDA --folds 5',
  python: `from quantlens.core import WalkForwardEnsemble, DynamicKelly
from quantlens.models import XGBoostEngine, LightGBMEngine

model = WalkForwardEnsemble(
    engines=[XGBoostEngine(n_estimators=300), LightGBMEngine(learning_rate=0.03)],
    validation_folds=5,
    purge_overlap_bars=5
)

signals, confidence = model.predict(symbol="NVDA")
sizer = DynamicKelly(win_rate=confidence, payout_ratio=1.65, fractional_cap=0.25)
print(f"Optimal Allocation: {sizer.compute():.2%}")`,
  risk: `{
  "portfolio_status": "OPTIMAL_RISK_PARITY",
  "expected_annualized_volatility": 0.1184,
  "forward_leakage_detected": false,
  "weights": {
    "RELIANCE": 0.285,
    "TCS": 0.245,
    "GOLD_MCX": 0.320,
    "USD_CASH": 0.150
  },
  "ledger_verified": true
}`,
};

export default function LandingPage({ onNavigate }) {
  const [activeCodeTab, setActiveCodeTab] = useState('cli');
  const [copiedTab, setCopiedTab] = useState(null);
  const { toast } = useToast();

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(CODE_SNIPPETS[activeCodeTab] || '');
      setCopiedTab(activeCodeTab);
      toast({
        title: 'Copied to clipboard',
        description: `${activeCodeTab === 'cli' ? 'terminal.sh' : activeCodeTab === 'python' ? 'predict.py' : 'risk_parity.json'} snippet ready`,
        type: 'success',
      });
      setTimeout(() => setCopiedTab(null), 1800);
    } catch {
      toast({ title: 'Clipboard unavailable', type: 'error' });
    }
  };

  const scrollToFaq = () => {
    const el = document.getElementById('faq-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-16 sm:space-y-20 animate-fade-in pb-4">

      {/* 1. VERCEL-STYLE HERO SECTION (Full Viewport Above-the-Fold) */}
      <section className="relative min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center text-center pb-12">

        {/* Vercel Changelog / Announcement Pill */}
        <button
          onClick={() => onNavigate('architecture')}
          className="group inline-flex items-center gap-2 mb-6 px-3.5 py-1.5 rounded-full bg-neutral-950/90 border border-neutral-800 hover:border-neutral-700 transition-all text-xs font-mono text-neutral-300 shadow-[0_0_15px_rgba(0,0,0,0.5)]"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>QuantLens v2.5 — Institutional Walk-Forward Engine</span>
          <span className="text-neutral-500 group-hover:text-white transition-colors">→</span>
        </button>

        {/* Brand Emblem & Vercel Headline */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-5">
          <img
            src="/quantlens_logo.svg"
            alt="QuantLens Emblem"
            className="h-14 sm:h-20 lg:h-24 w-auto object-contain shrink-0 drop-shadow-[0_0_28px_rgba(16,185,129,0.22)] hover:scale-105 transition-transform duration-300"
          />

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tighter leading-[1.08] text-center sm:text-left">
            <span className="block text-transparent bg-clip-text bg-gradient-to-b from-white via-neutral-100 to-neutral-400">
              The Quant Platform
            </span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-b from-neutral-200 via-neutral-400 to-neutral-600">
              Built for Alpha.
            </span>
          </h1>
        </div>

        <p className="text-sm sm:text-base text-neutral-400 max-w-2xl mx-auto leading-relaxed mb-7 tracking-tight font-normal">
          Empowering quantitative traders with zero-leakage walk-forward machine learning, cross-asset risk parity matrices, and algorithmic bullion tariff arbitrage.
        </p>

        {/* Vercel Primary & Secondary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 z-20">
          <button
            onClick={() => onNavigate('terminal')}
            className="px-5 py-2.5 rounded-md bg-white text-black hover:bg-neutral-200 font-medium text-sm transition-all shadow-[0_0_20px_rgba(255,255,255,0.18)] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] flex items-center gap-2 cursor-pointer"
          >
            <span>Start Analyzing</span>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>

          <button
            onClick={() => onNavigate('architecture')}
            className="px-5 py-2.5 rounded-md bg-neutral-950 border border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700 font-medium text-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
            <span>Architecture &amp; Audit</span>
          </button>

          <button
            onClick={scrollToFaq}
            className="px-4 py-2.5 rounded-md text-neutral-400 hover:text-white text-sm font-medium transition-colors"
          >
            Read FAQs →
          </button>
        </div>

        {/* Subtle Scroll Indicator */}
        <button
          type="button"
          onClick={() => document.getElementById('showcase-section')?.scrollIntoView({ behavior: 'smooth' })}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-neutral-600 hover:text-neutral-300 transition-colors flex flex-col items-center gap-1 cursor-pointer"
          aria-label="Scroll down"
        >
          <svg className="w-4 h-4 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </section>

      {/* 2. VERCEL CODE & CLI SHOWCASE WINDOW (Visible on Scroll) */}
      <section id="showcase-section" className="scroll-mt-24">
        <div className="w-full max-w-4xl mx-auto rounded-xl border border-neutral-800 bg-[#0a0a0a] shadow-2xl overflow-hidden text-left relative vercel-card-shine">
          {/* Window Chrome Titlebar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-800/80 bg-neutral-950/80">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f56]/80"></div>
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]/80"></div>
              <div className="w-3 h-3 rounded-full bg-[#27c93f]/80"></div>
              <span className="ml-2 text-xs font-mono text-neutral-400 select-none">
                quantlens-core — v2.5.0
              </span>
            </div>

            {/* Code Tabs */}
            <div className="flex items-center gap-1 font-mono text-xs">
              <button
                onClick={() => setActiveCodeTab('cli')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeCodeTab === 'cli' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                terminal.sh
              </button>
              <button
                onClick={() => setActiveCodeTab('python')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeCodeTab === 'python' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                predict.py
              </button>
              <button
                onClick={() => setActiveCodeTab('risk')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeCodeTab === 'risk' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                risk_parity.json
              </button>
              <button
                type="button"
                onClick={handleCopyCode}
                className="ml-2 px-2.5 py-1 rounded bg-neutral-900 border border-neutral-800 hover:border-neutral-600 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                title="Copy snippet"
              >
                {copiedTab === activeCodeTab ? 'Copied ✓' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Window Content */}
          <div className="p-5 font-mono text-xs sm:text-sm leading-relaxed overflow-x-auto text-neutral-300 bg-black/60">
            {activeCodeTab === 'cli' && (
              <div className="space-y-1.5">
                <p className="text-neutral-500"># Run multi-asset walk-forward inference with regime filters</p>
                <p className="text-white">
                  <span className="text-emerald-400">$</span> quantlens evaluate --tickers RELIANCE,TCS,NVDA --folds 5
                </p>
                <p className="text-neutral-400 pt-2">
                  [1/3] Calibrating Walk-Forward Split across 8,700 samples... <span className="text-emerald-400">✓ Done (0.12s)</span>
                </p>
                <p className="text-neutral-400">
                  [2/3] Computing SHAP Drivers (RSI_14: +0.28, Volatility_Breakout: +0.41)... <span className="text-emerald-400">✓ Done</span>
                </p>
                <p className="text-neutral-400">
                  [3/3] Solving Convex Risk-Parity Matrix (Target Vol: 12.0%)... <span className="text-emerald-400">✓ Converged</span>
                </p>
                <div className="p-3 mt-3 rounded border border-neutral-800 bg-neutral-950 text-xs">
                  <span className="text-emerald-400 font-bold">SIGNAL: STRONG BUY</span> &bull; Confidence: 78.4% &bull; Kelly Weight: 14.8% &bull; Sharpe: 1.84
                </div>
              </div>
            )}

            {activeCodeTab === 'python' && (
              <pre className="text-neutral-300">
                <code>{`from quantlens.core import WalkForwardEnsemble, DynamicKelly
from quantlens.models import XGBoostEngine, LightGBMEngine

# Zero forward-leakage rolling walk-forward cross validation
model = WalkForwardEnsemble(
    engines=[XGBoostEngine(n_estimators=300), LightGBMEngine(learning_rate=0.03)],
    validation_folds=5,
    purge_overlap_bars=5
)

signals, confidence = model.predict(symbol="NVDA")
sizer = DynamicKelly(win_rate=confidence, payout_ratio=1.65, fractional_cap=0.25)
print(f"Optimal Allocation: {sizer.compute():.2%}")`}</code>
              </pre>
            )}

            {activeCodeTab === 'risk' && (
              <pre className="text-neutral-300">
                <code>{`{
  "portfolio_status": "OPTIMAL_RISK_PARITY",
  "expected_annualized_volatility": 0.1184,
  "forward_leakage_detected": false,
  "weights": {
    "RELIANCE": 0.285,
    "TCS": 0.245,
    "GOLD_MCX": 0.320,
    "USD_CASH": 0.150
  },
  "ledger_verified": true
}`}</code>
              </pre>
            )}
          </div>
        </div>

      </section>

      {/* 3. VERCEL METRICS STRIP */}
      <section className="rounded-xl border border-neutral-800/80 bg-[#0a0a0a]/80 backdrop-blur-sm py-7 px-6 vercel-card-shine">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="space-y-1">
            <div className="text-3xl font-bold tracking-tight text-white font-mono">8,700+</div>
            <div className="text-xs text-neutral-400 font-mono">Calibrated Regime Samples</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-bold tracking-tight text-white font-mono">0.00%</div>
            <div className="text-xs text-neutral-400 font-mono">Forward Data Leakage</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-bold tracking-tight text-white font-mono">&lt; 1.2ms</div>
            <div className="text-xs text-neutral-400 font-mono">In-Memory SQLite Reconcile</div>
          </div>
          <div className="space-y-1">
            <div className="text-3xl font-bold tracking-tight text-white font-mono">1.84</div>
            <div className="text-xs text-neutral-400 font-mono">Walk-Forward Sharpe Ratio</div>
          </div>
        </div>
      </section>

      {/* 4. REAL-TIME BULLION TICKER */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Institutional Precious Metals Telemetry
            </h2>
            <p className="text-xs text-neutral-400">
              Live spot feeds calibrated with 6% BCD tariff, 3% GST, and parity premium
            </p>
          </div>
          <button
            onClick={() => onNavigate('commodities')}
            className="text-xs font-mono text-neutral-400 hover:text-white transition-colors flex items-center gap-1"
          >
            <span>View Full Arbitrage Desk</span>
            <span>→</span>
          </button>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-[#0a0a0a] p-4 shadow-sm">
          <CommodityTicker onNavigateCommodities={() => onNavigate('commodities')} />
        </div>
      </section>

      {/* 5. VERCEL BENTO GRID — THE 4 PILLARS OF QUANTLENS */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="text-xs font-mono uppercase text-neutral-400 tracking-wider">
            Architecture Matrix
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Engineered for Quantitative Precision
          </h2>
          <p className="text-sm text-neutral-400">
            A modular quantitative infrastructure that enforces mathematical rigor at every layer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Machine Learning */}
          <div
            onClick={() => onNavigate('terminal')}
            className="group p-6 rounded-xl border border-neutral-800 bg-[#0a0a0a] hover:border-neutral-700 hover:bg-neutral-900/40 transition-all cursor-pointer relative overflow-hidden vercel-card-shine"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-9 h-9 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
                <svg className="w-5 h-5 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.143 2.143L15 7.5" />
                </svg>
              </div>
              <span className="text-xs font-mono text-neutral-500 group-hover:text-white transition-colors">
                Terminal →
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 tracking-tight">
              Chronological ML Ensemble
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              XGBoost, HistGradientBoosting &amp; LogisticRegression soft-voting ensemble trained chronologically across 22 scale-invariant features. Zero lookahead bias with volatility-adjusted Kelly sizing.
            </p>
          </div>

          {/* Card 2: Risk-Parity Matrix */}
          <div
            onClick={() => onNavigate('terminal')}
            className="group p-6 rounded-xl border border-neutral-800 bg-[#0a0a0a] hover:border-neutral-700 hover:bg-neutral-900/40 transition-all cursor-pointer relative overflow-hidden vercel-card-shine"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-9 h-9 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
                <svg className="w-5 h-5 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
                </svg>
              </div>
              <span className="text-xs font-mono text-neutral-500 group-hover:text-white transition-colors">
                Portfolio Hub →
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 tracking-tight">
              Cross-Asset Risk-Parity Engine
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Real-time covariance regularization and inverse-volatility weighting across Indian Equities, US Tech, and Bullion. Dynamic Kelly sizing prevents gambler's ruin.
            </p>
          </div>

          {/* Card 3: Precious Metals Arbitrage */}
          <div
            onClick={() => onNavigate('commodities')}
            className="group p-6 rounded-xl border border-neutral-800 bg-[#0a0a0a] hover:border-neutral-700 hover:bg-neutral-900/40 transition-all cursor-pointer relative overflow-hidden vercel-card-shine"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-9 h-9 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
                <svg className="w-5 h-5 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
                </svg>
              </div>
              <span className="text-xs font-mono text-neutral-500 group-hover:text-white transition-colors">
                Precious Metals →
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 tracking-tight">
              Bullion Customs Arbitrage
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Real-time parity computation between global COMEX/LBMA spot prices and Indian MCX domestic rates. Evaluates statutory 6% Basic Customs Duty + 3% GST.
            </p>
          </div>

          {/* Card 4: IPO Valuation Engine */}
          <div
            onClick={() => onNavigate('ipo')}
            className="group p-6 rounded-xl border border-neutral-800 bg-[#0a0a0a] hover:border-neutral-700 hover:bg-neutral-900/40 transition-all cursor-pointer relative overflow-hidden vercel-card-shine"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-9 h-9 rounded-md bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
                <svg className="w-5 h-5 text-purple-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m0 0l2.699 2.7z" />
                </svg>
              </div>
              <span className="text-xs font-mono text-neutral-500 group-hover:text-white transition-colors">
                IPO Hub →
              </span>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 tracking-tight">
              Algorithmic IPO Valuation
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Multi-variate regression evaluating Grey Market Premium (GMP), QIB subscription ratios, and forward P/E balance sheet compression to predict Day-1 listing pop.
            </p>
          </div>
        </div>
      </section>

      {/* 6. EMBEDDED VERCEL FAQ SECTION */}
      <section id="faq-section" className="pt-8">
        <FAQSection onNavigate={onNavigate} />
      </section>

    </div>
  );
}
