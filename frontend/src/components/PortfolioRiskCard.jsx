import React, { useState } from 'react';

export default function PortfolioRiskCard({ riskData, isLoading }) {
  const [hoveredCell, setHoveredCell] = useState(null);

  if (isLoading) {
    return (
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.05] backdrop-blur-xl shadow-2xl animate-pulse">
        <div className="h-6 w-48 bg-zinc-800 rounded mb-4"></div>
        <div className="h-40 bg-zinc-900/60 rounded-xl"></div>
      </div>
    );
  }

  if (!riskData || !riskData.tickers || riskData.tickers.length < 2) {
    return null;
  }

  const {
    tickers,
    correlation_matrix,
    individual_volatility_pct = {},
    risk_parity_weights_pct = {},
    equal_weights_pct = {},
    portfolio_volatility_rp_pct,
    portfolio_volatility_eq_pct,
    diversification_ratio,
    average_correlation,
  } = riskData;

  // Correlation color interpolation from -1.0 (blue) to 0.0 (zinc) to +1.0 (emerald)
  const getCellColor = (val) => {
    if (val >= 0.8) return 'bg-emerald-500/80 text-emerald-100 font-bold';
    if (val >= 0.5) return 'bg-emerald-600/50 text-emerald-200';
    if (val >= 0.2) return 'bg-emerald-700/30 text-emerald-300';
    if (val > -0.2) return 'bg-zinc-800/60 text-zinc-400';
    if (val > -0.5) return 'bg-blue-900/40 text-blue-300';
    return 'bg-blue-600/70 text-blue-100 font-bold';
  };

  return (
    <div className="p-6 rounded-2xl bg-[#0a0a0d] border border-white/[0.06] backdrop-blur-xl shadow-2xl space-y-6 relative overflow-hidden animate-fadeIn">
      {/* Subtle top glow */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>

      {/* Header & Portfolio Aggregate Metrics */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
              Multi-Asset Modern Portfolio Theory
            </span>
          </div>
          <h3 className="text-xl font-bold text-zinc-100">
            Portfolio Risk &amp; Cross-Asset Correlation Matrix
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Evaluates covariance across {tickers.length} assets to minimize portfolio drawdown and identify concentration risk.
          </p>
        </div>

        {/* Aggregate KPI Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 text-center">
            <span className="text-[10px] text-zinc-500 block">Risk-Parity Vol</span>
            <strong className="text-cyan-400 text-sm">{portfolio_volatility_rp_pct}%</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 text-center">
            <span className="text-[10px] text-zinc-500 block">Equal-Weight Vol</span>
            <strong className="text-zinc-300 text-sm">{portfolio_volatility_eq_pct}%</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 text-center">
            <span className="text-[10px] text-zinc-500 block">Diversification</span>
            <strong className="text-emerald-400 text-sm">{diversification_ratio}x</strong>
          </div>
          <div className="p-2.5 rounded-xl bg-black/50 border border-white/5 text-center">
            <span className="text-[10px] text-zinc-500 block">Avg Correlation</span>
            <strong className="text-amber-400 text-sm">{average_correlation}</strong>
          </div>
        </div>
      </div>

      {/* Grid: Heatmap (Left) + Risk Parity Sizing (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Correlation Heatmap */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span className="uppercase tracking-wider text-[11px] text-zinc-500">
              Pearson Correlation Matrix (90-Day Returns)
            </span>
            {hoveredCell && (
              <span className="text-cyan-400 font-bold">
                {hoveredCell.row} &times; {hoveredCell.col}: {hoveredCell.val}
              </span>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/5 bg-black/40 p-3">
            <table className="w-full text-center font-mono text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-1.5 text-zinc-600 text-[10px] text-left">Asset</th>
                  {tickers.map((t) => (
                    <th key={t} className="p-1.5 text-zinc-400 text-[11px] font-bold">
                      {t.replace('.NS', '')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlation_matrix.map((row) => (
                  <tr key={row.ticker}>
                    <td className="p-1.5 text-left text-zinc-300 font-bold text-[11px] whitespace-nowrap">
                      {row.ticker.replace('.NS', '')}
                    </td>
                    {tickers.map((colTicker) => {
                      const val = row.values[colTicker];
                      return (
                        <td
                          key={colTicker}
                          onMouseEnter={() =>
                            setHoveredCell({ row: row.ticker, col: colTicker, val })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          className="p-1"
                        >
                          <div
                            className={`py-1.5 px-2 rounded-lg text-[11px] transition-transform hover:scale-105 cursor-pointer ${getCellColor(
                              val
                            )}`}
                          >
                            {typeof val === 'number' ? val.toFixed(2) : '—'}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Color Scale Legend */}
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-1 px-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-blue-600/70 inline-block"></span>
              <span>-1.0 (Inverse)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-zinc-800 inline-block"></span>
              <span>0.0 (Uncorrelated)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500/80 inline-block"></span>
              <span>+1.0 (Co-moving)</span>
            </div>
          </div>
        </div>

        {/* Risk-Parity Allocation Weights */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
            <span className="uppercase tracking-wider text-[11px] text-zinc-500">
              Optimal Risk-Parity Allocation
            </span>
            <span className="text-[10px] text-zinc-500">Target 100% Capital</span>
          </div>

          <div className="rounded-xl border border-white/5 bg-black/40 p-4 space-y-3.5">
            {tickers.map((t) => {
              const weight = risk_parity_weights_pct[t] || 0;
              const eqWeight = equal_weights_pct[t] || 0;
              const vol = individual_volatility_pct[t] || 0;

              return (
                <div key={t} className="space-y-1 font-mono text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-zinc-200">{t}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-zinc-500">Vol: {vol}%</span>
                      <span className="text-cyan-400 font-bold">{weight}%</span>
                    </div>
                  </div>

                  {/* Weight Progress Bar */}
                  <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, weight)}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>Inverse-Vol Sized</span>
                    <span>Equal Wt: {eqWeight}%</span>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] font-mono text-zinc-500 leading-relaxed px-1">
            <strong>Risk Parity Rule:</strong> High-volatility assets receive lower capital weighting ($w_i \propto 1/\sigma_i$) so that each asset contributes equally to aggregate portfolio risk.
          </p>
        </div>
      </div>
    </div>
  );
}
