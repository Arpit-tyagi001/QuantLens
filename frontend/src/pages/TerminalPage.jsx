import React, { useState, useEffect, useMemo, useCallback } from 'react';
import CommandBar from '../components/CommandBar';
import GlassCard from '../components/GlassCard';
import PortfolioRiskCard from '../components/PortfolioRiskCard';
import { useToast } from '../components/ToastProvider';
import {
  fetchBatchPredictions,
  fetchPredictionLedger,
  fetchPortfolioRisk,
  reconcilePredictionLedger,
} from '../services/api';

const QUICK_TICKERS = ['NVDA', 'AAPL', 'RELIANCE.NS', 'MSFT', 'TSLA', 'TCS.NS'];
const RECENT_STORAGE_KEY = 'quantlens_recent_searches';

export default function TerminalPage({ pendingTicker, onConsumePendingTicker }) {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  // Watchlist / Recent Searches from localStorage
  const [recentBatches, setRecentBatches] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Multi-Asset Portfolio Risk State
  const [portfolioRiskData, setPortfolioRiskData] = useState(null);
  const [portfolioRiskLoading, setPortfolioRiskLoading] = useState(false);

  // Verified Prediction Ledger State
  const [ledgerData, setLedgerData] = useState(null);
  const [ledgerLoading, setLedgerLoading] = useState(false);
  const [showLedger, setShowLedger] = useState(false);
  const [ledgerFilter, setLedgerFilter] = useState('ALL'); // 'ALL' | 'WIN' | 'LOSS' | 'PENDING'
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [isReconciling, setIsReconciling] = useState(false);
  const [reconcileMessage, setReconcileMessage] = useState(null);

  const saveRecentBatch = useCallback((tickers) => {
    if (!tickers || tickers.length === 0) return;
    const key = tickers.join(', ');
    setRecentBatches((prev) => {
      const next = [key, ...prev.filter((item) => item !== key)].slice(0, 5);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const loadLedger = async () => {
    try {
      setLedgerLoading(true);
      const res = await fetchPredictionLedger();
      setLedgerData(res);
    } catch (err) {
      console.warn('Failed to load ledger:', err);
    } finally {
      setLedgerLoading(false);
    }
  };

  useEffect(() => {
    loadLedger();
  }, []);

  const handleSearch = useCallback(async (tickers) => {
    setIsLoading(true);
    setError(null);
    setPortfolioRiskData(null);

    try {
      const data = await fetchBatchPredictions(tickers);
      if (data && data.length > 0) {
        setResults(data);
        saveRecentBatch(tickers);
        // Refresh ledger after new prediction is logged
        loadLedger();

        // If >= 2 valid predictions returned, trigger portfolio risk analysis
        const validTickers = data.filter((d) => !d.error && d.ticker).map((d) => d.ticker);
        if (validTickers.length >= 2) {
          setPortfolioRiskLoading(true);
          try {
            const riskRes = await fetchPortfolioRisk(validTickers);
            setPortfolioRiskData(riskRes);
          } catch (riskErr) {
            console.warn('Portfolio risk calculation error:', riskErr);
          } finally {
            setPortfolioRiskLoading(false);
          }
        }
      } else {
        setResults([]);
        setError('No predictions returned for the entered tickers.');
      }
    } catch (err) {
      setResults([]);
      const msg = err?.message || 'API Connection Failed.';
      setError(msg);
      toast({ title: 'Inference Request Failed', description: msg, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  }, [saveRecentBatch, toast]);

  useEffect(() => {
    if (pendingTicker) {
      handleSearch([pendingTicker]);
      onConsumePendingTicker?.();
    }
  }, [pendingTicker, onConsumePendingTicker, handleSearch]);

  const handleQuickSelect = (ticker) => {
    handleSearch([ticker]);
  };

  // Reconcile pending predictions against latest market closes
  const handleReconcile = async () => {
    try {
      setIsReconciling(true);
      setReconcileMessage(null);
      const res = await reconcilePredictionLedger();
      const count = res?.reconciled_count || 0;
      setReconcileMessage(
        count > 0
          ? `Successfully reconciled ${count} pending prediction${count > 1 ? 's' : ''}!`
          : 'All predictions are up to date. No pending candles to reconcile.'
      );
      await loadLedger();
    } catch (err) {
      setReconcileMessage('Reconciliation failed. Upstream market data unavailable.');
    } finally {
      setIsReconciling(false);
      setTimeout(() => setReconcileMessage(null), 6000);
    }
  };

  // Filtered ledger rows based on tab and search
  const filteredLedger = useMemo(() => {
    if (!ledgerData?.ledger) return [];
    return ledgerData.ledger.filter((item) => {
      if (ledgerFilter !== 'ALL') {
        if (ledgerFilter === 'WIN' && item.outcome !== 'WIN') return false;
        if (ledgerFilter === 'LOSS' && item.outcome !== 'LOSS') return false;
        if (ledgerFilter === 'PENDING' && item.outcome !== 'PENDING') return false;
      }
      if (ledgerSearch.trim()) {
        const q = ledgerSearch.trim().toLowerCase();
        return (
          item.ticker.toLowerCase().includes(q) ||
          item.date.toLowerCase().includes(q) ||
          item.direction.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [ledgerData, ledgerFilter, ledgerSearch]);

  // Download audit ledger as CSV
  const handleExportCSV = () => {
    if (!ledgerData?.ledger || ledgerData.ledger.length === 0) return;
    const headers = [
      'ID',
      'Date',
      'Asset',
      'Signal',
      'Confidence',
      'Entry Close',
      'Exit Close',
      'Return Pct',
      'Outcome',
    ];
    const rows = ledgerData.ledger.map((item) => [
      item.id,
      item.date,
      item.ticker,
      item.direction,
      (item.confidence * 100).toFixed(1) + '%',
      item.close_at_pred ?? '',
      item.next_close ?? '',
      item.actual_return_pct !== null ? item.actual_return_pct + '%' : 'Pending',
      item.outcome,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `quantlens_verified_ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: 'Ledger Exported',
      description: `Downloaded ${ledgerData.ledger.length} verified records as CSV`,
      type: 'success',
    });
  };

  return (
    <div className="space-y-8 animate-fade-in pb-14">
      {/* Terminal Header */}
      <div className="p-6 rounded-xl bg-[#0a0a0a] border border-neutral-800 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 vercel-card-shine">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
              22-Feature Multi-Asset Ensemble Terminal
            </span>
          </div>
          <h2 className="text-2xl font-bold text-zinc-100">
            Real-Time Directional Inference
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Infers next-day close direction using a chronological XGBoost + HistGradientBoosting + LogisticRegression ensemble across 22 scale-invariant features with volatility-adjusted Fractional Kelly sizing.
          </p>
        </div>

        {/* Quick Tickers */}
        <div className="flex flex-col sm:items-end">
          <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest mb-1.5">
            Quick Ingest
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TICKERS.map((t) => (
              <button
                key={t}
                onClick={() => handleQuickSelect(t)}
                className="px-2.5 py-1 rounded-lg text-xs font-mono bg-black/40 border border-white/10 hover:border-emerald-500/40 text-zinc-300 hover:text-emerald-300 transition-colors"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Command Bar Search */}
      <CommandBar onSearch={handleSearch} isLoading={isLoading} />

      {/* Recent Watchlist Quick-Chips */}
      {recentBatches.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 -mt-6 mb-4 text-xs font-mono">
          <span className="text-[10px] uppercase tracking-wider text-neutral-500">Recent:</span>
          {recentBatches.map((batch) => (
            <button
              key={batch}
              type="button"
              onClick={() => handleSearch(batch.split(',').map((t) => t.trim()).filter(Boolean))}
              className="px-2.5 py-1 rounded-md bg-neutral-950 border border-neutral-800 hover:border-neutral-600 text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              {batch}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="text-rose-400 text-sm text-center p-3.5 rounded-xl border border-rose-900/50 bg-rose-950/20 max-w-md mx-auto backdrop-blur-md">
          {error}
        </div>
      )}

      {/* Multi-Asset Portfolio Risk & Correlation Card */}
      {(portfolioRiskLoading || portfolioRiskData) && (
        <PortfolioRiskCard riskData={portfolioRiskData} isLoading={portfolioRiskLoading} />
      )}

      {/* Skeleton Loaders while running inference */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="p-5 rounded-xl bg-[#0a0a0a] border border-neutral-800 space-y-4 animate-pulse vercel-card-shine"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="h-6 w-24 bg-neutral-800 rounded" />
                  <div className="h-3 w-32 bg-neutral-900 rounded" />
                </div>
                <div className="h-6 w-14 bg-neutral-800 rounded" />
              </div>
              <div className="h-7 w-28 bg-neutral-900 rounded" />
              <div className="h-2 w-full bg-neutral-900 rounded-full" />
              <div className="h-20 w-full bg-neutral-950 rounded-lg border border-neutral-900" />
            </div>
          ))}
        </div>
      )}

      {/* Individual Asset Cards Grid */}
      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {results.map((item, index) => (
            <GlassCard key={item.ticker || index} {...item} />
          ))}
        </div>
      )}

      {results.length === 0 && !isLoading && !error && (
        <div className="text-center text-zinc-600 mt-12 font-mono text-sm tracking-widest uppercase">
          Enter company names or tickers above (e.g. Google, Reliance, NVDA, Apple)
        </div>
      )}

      {/* Verified Prediction Ledger Section */}
      <div className="pt-6 border-t border-neutral-800">
        <div className="p-6 rounded-xl bg-[#0a0a0a] border border-neutral-800 shadow-2xl space-y-5 vercel-card-shine">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                  Transparency Protocol
                </span>
              </div>
              <h3 className="text-lg font-bold text-zinc-100">
                Verified Prediction Ledger &amp; Out-of-Sample Track Record
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Real-time SQLite audit trail tracking every directional forecast against subsequent market closes.
              </p>
            </div>

            {ledgerData && (
              <div className="flex items-center gap-2 sm:gap-4 font-mono text-xs">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-center">
                  <span className="text-[10px] text-zinc-500 block">Hit Rate</span>
                  <strong className="text-emerald-400 text-sm">{ledgerData.win_rate_pct}%</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-center">
                  <span className="text-[10px] text-zinc-500 block">Wins</span>
                  <strong className="text-emerald-400 text-sm">{ledgerData.wins}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-center">
                  <span className="text-[10px] text-zinc-500 block">Losses</span>
                  <strong className="text-rose-400 text-sm">{ledgerData.losses}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-center">
                  <span className="text-[10px] text-zinc-500 block">Pending</span>
                  <strong className="text-amber-400 text-sm">{ledgerData.pending}</strong>
                </div>
              </div>
            )}
          </div>

          {/* Action Row: Expand/Collapse, Reconcile & CSV Export */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              onClick={() => setShowLedger(!showLedger)}
              className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{showLedger ? '▲ Collapse Historical Ledger Table' : '▼ Expand Full Historical Ledger Table'}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                onClick={handleReconcile}
                disabled={isReconciling}
                className="px-3 py-1.5 rounded-lg text-xs font-mono bg-emerald-950/40 border border-emerald-700/50 hover:border-emerald-500 text-emerald-300 hover:text-emerald-200 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <svg className={`w-3.5 h-3.5 ${isReconciling ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>{isReconciling ? 'Reconciling...' : 'Reconcile Realized Outcomes'}</span>
              </button>

              {ledgerData?.ledger && ledgerData.ledger.length > 0 && (
                <button
                  onClick={handleExportCSV}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-zinc-900 border border-zinc-700/60 hover:border-zinc-500 text-zinc-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {reconcileMessage && (
            <div className="text-xs font-mono p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/40 text-emerald-300 animate-fadeIn">
              {reconcileMessage}
            </div>
          )}

          {/* Ledger Table & Controls */}
          {showLedger && ledgerData?.ledger && (
            <div className="space-y-3 animate-fadeIn">
              {/* Filter Tabs & Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-lg border border-white/5 font-mono text-xs">
                  {['ALL', 'WIN', 'LOSS', 'PENDING'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setLedgerFilter(tab)}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        ledgerFilter === tab
                          ? 'bg-zinc-800 text-zinc-100 font-bold border border-zinc-700/50'
                          : 'text-zinc-500 hover:text-zinc-300'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                    placeholder="Filter by asset or date..."
                    className="w-full sm:w-56 bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-500"
                  />
                  {ledgerSearch && (
                    <button
                      onClick={() => setLedgerSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl border border-white/5 bg-black/40">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-white/5 text-zinc-500 text-[11px] uppercase tracking-wider">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Asset</th>
                      <th className="py-2.5 px-3">Signal</th>
                      <th className="py-2.5 px-3">Confidence</th>
                      <th className="py-2.5 px-3">Entry Close</th>
                      <th className="py-2.5 px-3">Exit Close</th>
                      <th className="py-2.5 px-3">Return</th>
                      <th className="py-2.5 px-3">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.03] text-zinc-300">
                    {filteredLedger.length > 0 ? (
                      filteredLedger.map((item) => (
                        <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-2 px-3 text-zinc-500">{item.date}</td>
                          <td className="py-2 px-3 font-bold text-zinc-100">{item.ticker}</td>
                          <td className="py-2 px-3">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                                item.direction === 'Up'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : item.direction === 'Down'
                                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {item.direction}
                            </span>
                          </td>
                          <td className="py-2 px-3">{(item.confidence * 100).toFixed(1)}%</td>
                          <td className="py-2 px-3">{item.close_at_pred ? item.close_at_pred.toLocaleString() : '—'}</td>
                          <td className="py-2 px-3">{item.next_close ? item.next_close.toLocaleString() : '—'}</td>
                          <td className="py-2 px-3">
                            {item.actual_return_pct !== null ? (
                              <span className={item.actual_return_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                                {item.actual_return_pct >= 0 ? '+' : ''}{item.actual_return_pct}%
                              </span>
                            ) : (
                              <span className="text-zinc-600">Pending</span>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                item.outcome === 'WIN'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : item.outcome === 'LOSS'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : item.outcome === 'HOLD'
                                  ? 'bg-zinc-800 text-zinc-400'
                                  : 'bg-amber-500/10 text-amber-400'
                              }`}
                            >
                              {item.outcome}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-zinc-600 font-mono text-xs">
                          No ledger records match the selected filter or search query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
