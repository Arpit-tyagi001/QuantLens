import React, { useState, useEffect, useRef, useMemo } from 'react';
import { searchSuggestions } from '../services/api';

const PAGE_ACTIONS = [
  { id: 'home', label: 'Home Overview', section: 'Navigation', shortcut: 'G H' },
  { id: 'terminal', label: 'Stock Inference Terminal', section: 'Navigation', shortcut: 'G T' },
  { id: 'ipo', label: 'IPO Valuation Hub', section: 'Navigation', shortcut: 'G I' },
  { id: 'commodities', label: 'Precious Metals & Bullion Radar', section: 'Navigation', shortcut: 'G M' },
  { id: 'architecture', label: 'System Architecture & Audit', section: 'Navigation', shortcut: 'G A' },
  { id: 'faq', label: 'Frequently Asked Questions', section: 'Navigation', shortcut: 'G F' },
];

export default function CommandPalette({ isOpen, onClose, onNavigate, onRunTicker }) {
  const [query, setQuery] = useState('');
  const [tickerResults, setTickerResults] = useState([]);
  const [loadingTickers, setLoadingTickers] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTickerResults([]);
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setTickerResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoadingTickers(true);
        const res = await searchSuggestions(trimmed);
        setTickerResults(Array.isArray(res) ? res.slice(0, 5) : []);
      } catch {
        setTickerResults([]);
      } finally {
        setLoadingTickers(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PAGE_ACTIONS;
    return PAGE_ACTIONS.filter((p) => p.label.toLowerCase().includes(q));
  }, [query]);

  const combinedItems = useMemo(() => {
    const items = [
      ...tickerResults.map((t) => ({
        kind: 'ticker',
        key: `ticker-${t.symbol}`,
        symbol: t.symbol,
        label: `${t.symbol} — ${t.name}`,
        badge: t.exchange || 'EQUITY',
      })),
      ...filteredPages.map((p) => ({
        kind: 'page',
        key: `page-${p.id}`,
        id: p.id,
        label: p.label,
        shortcut: p.shortcut,
      })),
    ];
    return items;
  }, [tickerResults, filteredPages]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [combinedItems.length]);

  const executeItem = (item) => {
    if (!item) return;
    if (item.kind === 'ticker') {
      onRunTicker?.(item.symbol);
    } else {
      onNavigate?.(item.id);
    }
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (combinedItems.length > 0) {
        setSelectedIndex((prev) => (prev + 1) % combinedItems.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (combinedItems.length > 0) {
        setSelectedIndex((prev) => (prev <= 0 ? combinedItems.length - 1 : prev - 1));
      }
    } else if (e.key === 'Enter' && combinedItems[selectedIndex]) {
      e.preventDefault();
      executeItem(combinedItems[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center pt-[14vh] px-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global Command Palette"
    >
      <div
        className="w-full max-w-xl rounded-xl bg-[#0a0a0a] border border-neutral-800 shadow-2xl overflow-hidden vercel-card-shine"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-neutral-800">
          <svg className="w-4 h-4 text-neutral-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to page or run ticker (e.g. Google, NVDA, Reliance)..."
            className="w-full bg-transparent text-sm text-white placeholder-neutral-500 outline-none font-mono"
            autoComplete="off"
          />
          <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono text-neutral-400 bg-neutral-900 border border-neutral-800">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto divide-y divide-neutral-900">
          {loadingTickers && (
            <div className="px-4 py-2 text-[11px] font-mono text-neutral-500">
              Searching market tickers...
            </div>
          )}

          {combinedItems.length > 0 ? (
            combinedItems.map((item, idx) => {
              const isActive = idx === selectedIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => executeItem(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                    isActive ? 'bg-neutral-900 text-white' : 'text-neutral-300 hover:bg-neutral-900/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-400 shrink-0">
                      {item.kind === 'ticker' ? 'Run' : 'Go'}
                    </span>
                    <span className="text-xs font-mono truncate">{item.label}</span>
                  </div>

                  {item.badge ? (
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded shrink-0">
                      {item.badge}
                    </span>
                  ) : item.shortcut ? (
                    <span className="text-[10px] font-mono text-neutral-500 shrink-0">{item.shortcut}</span>
                  ) : null}
                </button>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center text-xs font-mono text-neutral-500">
              No matching pages or tickers found.
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2 bg-neutral-950 border-t border-neutral-900 flex items-center justify-between text-[10px] font-mono text-neutral-500">
          <span>↑↓ Navigate &bull; ↵ Execute</span>
          <span>QuantLens Command</span>
        </div>
      </div>
    </div>
  );
}
