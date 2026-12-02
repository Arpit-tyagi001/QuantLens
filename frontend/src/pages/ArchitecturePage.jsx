import React from 'react';

export default function ArchitecturePage() {
  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto pb-14">
      <div className="p-8 rounded-xl bg-[#0a0a0a] border border-neutral-800 shadow-2xl relative overflow-hidden space-y-6 vercel-card-shine">

        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
            <span className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              System Architecture &amp; Quant Methodology
            </span>
          </div>
          <h2 className="text-2xl font-bold text-zinc-100">
            Institutional Multi-Asset Quantitative Pipeline
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed mt-2">
            QuantLens combines cross-market calibrated machine learning with Modern Portfolio Theory, an incremental SQLite time-series cache, real-time commodity spot valuation, and a verified out-of-sample ledger reconciliation protocol.
          </p>
        </div>

        {/* Phase 1: Multi-Asset Panel Dataset */}
        <div className="space-y-3 pt-2 border-t border-white/[0.04]">
          <h4 className="text-xs font-mono text-zinc-300 uppercase tracking-widest">
            1. Chronological Multi-Asset Panel Training (8,727 Regime Samples)
          </h4>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Sorted strictly chronologically by <code className="text-zinc-300">Date</code> across a diversified institutional panel (<code className="text-zinc-300">NVDA, AAPL, MSFT, JPM, XOM, RELIANCE.NS</code>) to prevent cross-symbol or look-ahead leakage:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center font-mono text-xs">
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
              <span className="text-zinc-500 block text-[10px]">Features</span>
              <span className="text-zinc-300 font-bold">22 Scale-Invariant</span>
            </div>
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
              <span className="text-zinc-500 block text-[10px]">XGB (Sigmoid) AUC</span>
              <span className="text-zinc-300 font-bold">0.5063</span>
            </div>
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/5">
              <span className="text-zinc-500 block text-[10px]">OOS Precision</span>
              <span className="text-zinc-300 font-bold">56.62%</span>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
              <span className="text-emerald-400 block text-[10px]">XGB+HGB+LR Ensemble</span>
              <span className="text-emerald-300 font-bold">55.39% Acc 🏆</span>
            </div>
          </div>
        </div>

        {/* Phase 2: Live Out-Of-Sample Validation */}
        <div className="space-y-3 pt-2 border-t border-white/[0.04]">
          <h4 className="text-xs font-mono text-zinc-300 uppercase tracking-widest">
            2. Out-Of-Sample Per-Symbol Performance (0.1% Friction per Trade)
          </h4>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Our balanced soft-voting ensemble (<code className="text-zinc-300">XGBoost + HistGradientBoosting + LogisticRegression</code>) filters market noise and issues execution signals only when conviction exceeds statistical thresholds (≥0.55 / ≤0.45):
          </p>
          <div className="space-y-2.5">
            <div className="flex justify-between items-center p-3 rounded-xl bg-black/20 border border-white/[0.03] text-sm font-mono">
              <span className="text-zinc-400">Out-of-Sample ROC-AUC &amp; Brier</span>
              <span className="text-emerald-400 font-medium">0.5489 AUC &bull; 0.2477 Brier (1,744 Test Rows)</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-black/20 border border-white/[0.03] text-sm font-mono">
              <span className="text-zinc-400">Per-Symbol Backtest Return (0.1% Fee)</span>
              <span className="text-emerald-400 font-medium">+7.09% Mean Return (384 Selective Trades)</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-xl bg-black/20 border border-white/[0.03] text-sm font-mono">
              <span className="text-zinc-400">Risk Sizing Protocol</span>
              <span className="text-cyan-400 font-medium">Volatility-Adjusted Half-Kelly (Max 8% Cap)</span>
            </div>
          </div>
        </div>

        {/* Phase 3: Multi-Asset Portfolio Theory & Risk Parity */}
        <div className="space-y-3 pt-2 border-t border-white/[0.04]">
          <h4 className="text-xs font-mono text-zinc-300 uppercase tracking-widest">
            3. Multi-Asset Portfolio Risk &amp; Risk-Parity Allocation
          </h4>
          <p className="text-xs text-zinc-400 leading-relaxed">
            When evaluating multiple assets simultaneously, QuantLens computes the cross-asset Pearson correlation matrix and covariance tensor over a 90-day rolling window to construct an optimal inverse-volatility Risk Parity basket:
          </p>
          <div className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-2 font-mono text-xs text-zinc-300">
            <div className="flex justify-between">
              <span className="text-zinc-500">Correlation Coefficient:</span>
              <span>R_ij = Cov(r_i, r_j) / (σ_i · σ_j)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Risk-Parity Weighting:</span>
              <span>w_i ∝ 1 / σ_i (Equal Risk Contribution)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Portfolio Volatility:</span>
              <span>σ_p = √(w^T Σ w)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Diversification Ratio:</span>
              <span>DR = (Σ w_i σ_i) / σ_p (Higher = Superior Risk Reduction)</span>
            </div>
          </div>
        </div>

        {/* Phase 4: Automated Transparency & Ledger Reconciliation */}
        <div className="space-y-3 pt-2 border-t border-white/[0.04]">
          <h4 className="text-xs font-mono text-zinc-300 uppercase tracking-widest">
            4. Verified Prediction Ledger &amp; Automated Reconciliation
          </h4>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Unlike "black-box" advisory platforms, every directional forecast emitted by QuantLens is immutable and logged in an SQLite audit trail with status <code className="text-zinc-300">PENDING</code>. The automated reconciliation engine evaluates subsequent completed trading sessions against entry close prices:
          </p>
          <ul className="text-xs text-zinc-400 space-y-2 list-disc list-inside">
            <li>
              <strong className="text-zinc-200">Outcome Evaluation:</strong> Predictions are reconciled to <code className="text-emerald-400">WIN</code> (realized gain matching direction) or <code className="text-rose-400">LOSS</code> once official daily closes finalize.
            </li>
            <li>
              <strong className="text-zinc-200">1-Click CSV Audit Export:</strong> Quantitative analysts can download the full ledger for external backtest auditing and compliance.
            </li>
          </ul>
        </div>

        {/* Phase 5: Infrastructure & Production Governance */}
        <div className="space-y-3 pt-2 border-t border-white/[0.04]">
          <h4 className="text-xs font-mono text-zinc-300 uppercase tracking-widest">
            5. Production Engineering &amp; Platform Hygiene
          </h4>
          <ul className="text-xs text-zinc-400 space-y-2.5 list-disc list-inside">
            <li>
              <strong className="text-zinc-200">Natural Ticker Resolution:</strong> Hybrid mapping resolving plain-English names (<code className="text-zinc-300">Google</code>, <code className="text-zinc-300">Reliance</code>) and live global symbols with sub-millisecond cached autocomplete.
            </li>
            <li>
              <strong className="text-zinc-200">Scale-Invariant Indicators:</strong> 22 normalized technical &amp; price-action indicators (including <code className="text-zinc-300">ATR_pct</code>, <code className="text-zinc-300">Close_Location</code>, <code className="text-zinc-300">Gap_pct</code>, <code className="text-zinc-300">Return_5d/20d</code>, <code className="text-zinc-300">Volume_MA_Ratio</code>, and <code className="text-zinc-300">MACD / Close</code>) enabling seamless cross-asset inference regardless of whether an asset is $20 or ₹3,000.
            </li>
            <li>
              <strong className="text-zinc-200">Incremental SQLite Storage:</strong> Local persistence of daily OHLCV bars (<code className="text-zinc-300">data/quantlens.db</code>) with delta-only syncing, cutting inference latency from 2,000ms down to sub-50ms.
            </li>
            <li>
              <strong className="text-zinc-200">Market-Hours Session Guard:</strong> Automatically detects active intraday candles across US, UK, and Indian market timezones and excludes partial volume to prevent train-serve skew.
            </li>
            <li>
              <strong className="text-zinc-200">Statutory Bullion Tariffs:</strong> Real-time COMEX gold/silver feeds calibrated to the Indian Union Budget (statutory 6% customs duty + 3% GST).
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
