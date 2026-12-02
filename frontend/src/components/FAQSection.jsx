import React, { useState, useMemo, useEffect, useRef } from 'react';

const FAQ_ITEMS = [
  {
    id: 'how-it-works',
    category: 'Machine Learning',
    question: 'How does the QuantLens stock directional forecasting engine work?',
    answer:
      'QuantLens utilizes a chronological multi-asset soft-voting ensemble (XGBoost + HistGradientBoosting + LogisticRegression) trained across 8,700+ diverse market regime samples on 22 scale-invariant technical and price-action features (ATR_pct, Close_Location, Gap_pct, Return_5d/20d, Volume_MA_Ratio, Stochastic_K, MACD/Close, RSI, BB_width). Instead of trading every small fluctuation, the system filters out market noise and executes signals only when probability exceeds statistical conviction thresholds (≥55% Up or ≤45% Down), paired with volatility-adjusted Fractional Kelly sizing.',
    actionText: 'Explore Stock Terminal',
    actionTarget: 'terminal',
  },
  {
    id: 'natural-search',
    category: 'Terminal & Search',
    question: 'Can I type company names like "Google" or "Reliance" instead of ticker symbols?',
    answer:
      'Yes! QuantLens features a Smart Ticker Resolver. You can enter plain-English company names (e.g. "Google", "Apple", "Reliance", "Tesla", "Palantir", "Tata Motors") or raw exchange tickers ("GOOGL", "RELIANCE.NS", "NVDA") interchangeably. The system uses an instant in-memory lookup table for high-frequency assets and falls back to a live search API with 24-hour TTL caching for international equities.',
    actionText: 'Try Search in Terminal',
    actionTarget: 'terminal',
  },
  {
    id: 'fractional-kelly',
    category: 'Machine Learning',
    question: 'What is Fractional Kelly position sizing, and why is it capped at 8%?',
    answer:
      'The Kelly Criterion calculates the mathematically optimal capital fraction to allocate based on win probability and payout ratio. Because full Kelly is notoriously aggressive in volatile equities, QuantLens implements a conservative "Half-Kelly" buffer with an institutional risk cap of 8.0% per trade. If probability is inside the neutral band (45%–55%), the suggested risk is 0% (Cash Preservation / Flat).',
    actionText: 'View Methodology',
    actionTarget: 'architecture',
  },
  {
    id: 'portfolio-risk',
    category: 'Portfolio & Risk',
    question: 'How does the Multi-Asset Portfolio Correlation Matrix and Risk Parity work?',
    answer:
      'When you enter two or more stocks in the terminal, QuantLens aligns 90-day daily closing returns and computes the cross-asset Pearson correlation matrix (R_ij). It then calculates Risk-Parity allocation weights (w_i ∝ 1/σ_i) where capital is inversely proportional to asset volatility. This ensures each asset contributes equally to aggregate portfolio volatility (σ_p = √(w^T Σ w)), avoiding concentrated drawdown risk.',
    actionText: 'Launch Multi-Asset Terminal',
    actionTarget: 'terminal',
  },
  {
    id: 'prediction-ledger',
    category: 'Portfolio & Risk',
    question: 'What is the Verified Prediction Ledger and Automated Outcome Reconciliation?',
    answer:
      'To eliminate "black-box" claims, QuantLens maintains an immutable SQLite audit trail (data/quantlens.db) logging every forecast made with its entry price. The automated reconciliation engine evaluates completed trading days against subsequent finalized market closes, marking trades as WIN or LOSS with exact realized PnL %. You can filter by outcome, search historical records, and export a CSV audit trail with one click.',
    actionText: 'Inspect Verified Ledger',
    actionTarget: 'terminal',
  },
  {
    id: 'commodities-bullion',
    category: 'Bullion & IPOs',
    question: 'How does the Precious Metals Radar calculate Indian landed bullion prices?',
    answer:
      'QuantLens converts real-time COMEX futures spot prices for Gold (GC=F) and Silver (SI=F) into domestic Indian Rupee rates per 10 grams and 1 kilogram. It accurately models the post-July 2024 Union Budget customs regime: 6% statutory basic customs duty and AIDC cess, combined with 3% Goods and Services Tax (GST) for 24K, 22K, and 18K purities.',
    actionText: 'Open Bullion Radar',
    actionTarget: 'commodities',
  },
  {
    id: 'ipo-listing-gain',
    category: 'Bullion & IPOs',
    question: 'How is the IPO Expected Listing Gain and Valuation Multiple calculated?',
    answer:
      'The IPO valuation engine uses an elasticity formula that blends Grey Market Premium (GMP) with institutional Anchor and QIB subscription rates (50% weight), HNI/NII demand (15% weight), and retail oversubscription (35% weight). It computes required application capital for Retail, sHNI, and bHNI buckets and projects 1Y, 3Y, and 5Y compound target bands based on sector P/E peer benchmarks.',
    actionText: 'Access IPO Hub',
    actionTarget: 'ipo',
  },
  {
    id: 'market-status',
    category: 'Terminal & Search',
    question: 'What do the NSE and US market status indicators in the navigation bar mean?',
    answer:
      'The top navigation bar contains real-time UTC session clocks that monitor regular trading hours for the National Stock Exchange of India (NSE: 09:15–15:30 IST / 03:45–10:00 UTC) and the US markets (NYSE/NASDAQ: 09:30–16:00 EST / 14:30–21:00 UTC). A pulsing green dot indicates active trading, while a zinc dot denotes after-hours or weekend sessions.',
    actionText: 'View Terminal Header',
    actionTarget: 'terminal',
  },
  {
    id: 'is-open-source',
    category: 'General',
    question: 'Is QuantLens open-source, and can I run it locally or deploy it?',
    answer:
      'Yes, QuantLens is 100% open-source under the MIT License. You can clone the repository, run the FastAPI backend (`uvicorn app.main:app`), start the Vite React frontend (`npm run dev`), or retrain the pipeline with custom equity universes (`python -m ml.train`). Full documentation is available in our GitHub repository.',
    actionText: 'Read GitHub Docs',
    actionLink: 'https://github.com/Arpit-tyagi001/QuantLens#readme',
  },
];

const CATEGORIES = ['All', 'Machine Learning', 'Portfolio & Risk', 'Terminal & Search', 'Bullion & IPOs', 'General'];

export default function FAQSection({ onNavigate }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState('how-it-works');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleSlash = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      e.preventDefault();
      searchInputRef.current?.focus();
      searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    window.addEventListener('keydown', handleSlash);
    return () => window.removeEventListener('keydown', handleSlash);
  }, []);

  const filteredFaqs = useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory;
      const matchesQuery =
        !searchQuery.trim() ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const toggleAccordion = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="space-y-8 pt-4">
      {/* Vercel Section Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-950 border border-neutral-800 text-[11px] font-mono text-neutral-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          <span>Documentation &amp; FAQ</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-neutral-400 max-w-xl mx-auto">
          Deep-dive into our quantitative modeling, walk-forward validation, zero lookahead guarantees, and bullion customs mathematics.
        </p>
      </div>

      {/* Vercel Controls: Category Filter Tabs & Minimal Search Input */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-3xl mx-auto">
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-neutral-950 rounded-lg border border-neutral-800 font-mono text-xs overflow-x-auto w-full sm:w-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-md whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-neutral-800 text-white font-medium shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Minimal Search Input */}
        <div className="relative w-full sm:w-64">
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQs (press /)..."
            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3.5 py-1.5 text-xs font-mono text-neutral-200 placeholder-neutral-500 outline-none focus:border-neutral-600 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Vercel Accordion List */}
      <div className="max-w-3xl mx-auto divide-y divide-neutral-800 border-y border-neutral-800">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.id;
            return (
              <div
                key={faq.id}
                className="transition-colors group hover:bg-neutral-950/50"
              >
                {/* Accordion Question Header */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleAccordion(faq.id)}
                  className="w-full py-5 px-3 text-left flex items-start justify-between gap-4 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-neutral-600 rounded"
                >
                  <div className="space-y-1.5 flex-grow">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-400">
                        {faq.category}
                      </span>
                    </div>
                    <h3 className="text-base font-medium text-neutral-200 group-hover:text-white transition-colors leading-snug">
                      {faq.question}
                    </h3>
                  </div>

                  <div className="w-6 h-6 rounded flex items-center justify-center text-neutral-500 group-hover:text-neutral-300 transition-transform flex-shrink-0 mt-1">
                    <span className="text-lg font-light select-none">
                      {isExpanded ? '−' : '+'}
                    </span>
                  </div>
                </button>

                {/* Accordion Answer Content */}
                {isExpanded && (
                  <div className="px-3 pb-6 pt-1 space-y-3 animate-fade-in">
                    <p className="text-sm text-neutral-400 leading-relaxed font-normal">
                      {faq.answer}
                    </p>

                    {/* Action CTA Link */}
                    <div className="pt-2">
                      {faq.actionTarget && onNavigate ? (
                        <button
                          onClick={() => onNavigate(faq.actionTarget)}
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-white hover:underline transition-all cursor-pointer"
                        >
                          <span>{faq.actionText}</span>
                          <span>→</span>
                        </button>
                      ) : faq.actionLink ? (
                        <a
                          href={faq.actionLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-white hover:underline transition-all cursor-pointer"
                        >
                          <span>{faq.actionText}</span>
                          <span>↗</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-neutral-500 font-mono text-xs">
            No FAQs found matching &quot;{searchQuery}&quot;.
          </div>
        )}
      </div>
    </section>
  );
}
