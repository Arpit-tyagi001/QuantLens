import React, { useState, useMemo } from 'react';

const FAQ_ITEMS = [
  {
    id: 'how-it-works',
    category: 'Machine Learning',
    categoryColor: 'emerald',
    question: 'How does the QuantLens stock directional forecasting engine work?',
    answer:
      'QuantLens utilizes a multi-asset panel XGBoost classifier trained across 8,700+ diverse market regime samples (tech, financials, energy, emerging markets). Crucially, predictions are calibrated using Platt Scaling (CalibratedClassifierCV). Instead of trading every small fluctuation, the system filters out market noise and executes signals only when calibrated probability exceeds statistical conviction thresholds (≥55% Up or ≤45% Down).',
    actionText: 'Explore Stock Terminal',
    actionTarget: 'terminal',
  },
  {
    id: 'natural-search',
    category: 'Terminal & Search',
    categoryColor: 'cyan',
    question: 'Can I type company names like "Google" or "Reliance" instead of ticker symbols?',
    answer:
      'Yes! QuantLens features a Smart Ticker Resolver. You can enter plain-English company names (e.g. "Google", "Apple", "Reliance", "Tesla", "Palantir", "Tata Motors") or raw exchange tickers ("GOOGL", "RELIANCE.NS", "NVDA") interchangeably. The system uses an instant in-memory lookup table for high-frequency assets and falls back to a live search API with 24-hour TTL caching for international equities.',
    actionText: 'Try Search in Terminal',
    actionTarget: 'terminal',
  },
  {
    id: 'fractional-kelly',
    category: 'Machine Learning',
    categoryColor: 'emerald',
    question: 'What is Fractional Kelly position sizing, and why is it capped at 8%?',
    answer:
      'The Kelly Criterion calculates the mathematically optimal capital fraction to allocate based on win probability and payout ratio. Because full Kelly is notoriously aggressive in volatile equities, QuantLens implements a conservative "Half-Kelly" buffer with an institutional risk cap of 8.0% per trade. If probability is inside the neutral band (45%–55%), the suggested risk is 0% (Cash Preservation / Flat).',
    actionText: 'View Methodology',
    actionTarget: 'architecture',
  },
  {
    id: 'portfolio-risk',
    category: 'Portfolio & Risk',
    categoryColor: 'cyan',
    question: 'How does the Multi-Asset Portfolio Correlation Matrix and Risk Parity work?',
    answer:
      'When you enter two or more stocks in the terminal, QuantLens aligns 90-day daily closing returns and computes the cross-asset Pearson correlation matrix (R_ij). It then calculates Risk-Parity allocation weights (w_i ∝ 1/σ_i) where capital is inversely proportional to asset volatility. This ensures each asset contributes equally to aggregate portfolio volatility (σ_p = √(w^T Σ w)), avoiding concentrated drawdown risk.',
    actionText: 'Launch Multi-Asset Terminal',
    actionTarget: 'terminal',
  },
  {
    id: 'prediction-ledger',
    category: 'Portfolio & Risk',
    categoryColor: 'cyan',
    question: 'What is the Verified Prediction Ledger and Automated Outcome Reconciliation?',
    answer:
      'To eliminate "black-box" claims, QuantLens maintains an immutable SQLite audit trail (data/quantlens.db) logging every forecast made with its entry price. The automated reconciliation engine evaluates completed trading days against subsequent finalized market closes, marking trades as WIN or LOSS with exact realized PnL %. You can filter by outcome, search historical records, and export a CSV audit trail with one click.',
    actionText: 'Inspect Verified Ledger',
    actionTarget: 'terminal',
  },
  {
    id: 'commodities-bullion',
    category: 'Bullion & IPOs',
    categoryColor: 'amber',
    question: 'How does the Precious Metals Radar calculate Indian landed bullion prices?',
    answer:
      'QuantLens converts real-time COMEX futures spot prices for Gold (GC=F) and Silver (SI=F) into domestic Indian Rupee rates per 10 grams and 1 kilogram. It accurately models the post-July 2024 Union Budget customs regime: 6% statutory basic customs duty and AIDC cess, combined with 3% Goods and Services Tax (GST) for 24K, 22K, and 18K purities.',
    actionText: 'Open Bullion Radar',
    actionTarget: 'commodities',
  },
  {
    id: 'ipo-listing-gain',
    category: 'Bullion & IPOs',
    categoryColor: 'purple',
    question: 'How is the IPO Expected Listing Gain and Valuation Multiple calculated?',
    answer:
      'The IPO valuation engine uses an elasticity formula that blends Grey Market Premium (GMP) with institutional Anchor and QIB subscription rates (50% weight), HNI/NII demand (15% weight), and retail oversubscription (35% weight). It computes required application capital for Retail, sHNI, and bHNI buckets and projects 1Y, 3Y, and 5Y compound target bands based on sector P/E peer benchmarks.',
    actionText: 'Access IPO Hub',
    actionTarget: 'ipo',
  },
  {
    id: 'market-status',
    category: 'Terminal & Search',
    categoryColor: 'cyan',
    question: 'What do the NSE and US market status indicators in the navigation bar mean?',
    answer:
      'The top navigation bar contains real-time UTC session clocks that monitor regular trading hours for the National Stock Exchange of India (NSE: 09:15–15:30 IST / 03:45–10:00 UTC) and the US markets (NYSE/NASDAQ: 09:30–16:00 EST / 14:30–21:00 UTC). A pulsing green dot indicates active trading, while a zinc dot denotes after-hours or weekend sessions.',
    actionText: 'View Terminal Header',
    actionTarget: 'terminal',
  },
  {
    id: 'is-open-source',
    category: 'General',
    categoryColor: 'zinc',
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

  const getBadgeStyle = (color) => {
    switch (color) {
      case 'emerald':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'cyan':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30';
      case 'purple':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'amber':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700/50';
    }
  };

  return (
    <section className="space-y-8 pt-6">
      {/* Section Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/10 text-[11px] font-mono uppercase tracking-widest text-cyan-400">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          Knowledge Base &amp; Documentation
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-100 tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-zinc-400 max-w-xl mx-auto">
          Everything you need to know about the machine learning pipeline, portfolio risk models, bullion tax math, and transparency protocols.
        </p>
      </div>

      {/* Interactive Controls: Search Bar & Category Pills */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 max-w-3xl mx-auto">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-xl border border-white/5 font-mono text-xs overflow-x-auto w-full sm:w-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-zinc-800 text-zinc-100 font-bold border border-zinc-700/60 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQs..."
            className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-1.5 text-xs font-mono text-zinc-200 placeholder-zinc-600 outline-none focus:border-zinc-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Accordion List */}
      <div className="max-w-3xl mx-auto space-y-3">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-[#0a0a0d] border border-white/[0.06] hover:border-white/10 transition-all duration-300 overflow-hidden shadow-lg relative group"
              >
                {/* Subtle top shimmer */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-zinc-800 to-transparent group-hover:via-zinc-600 transition-colors"></div>

                {/* Accordion Header / Question Trigger */}
                <button
                  type="button"
                  onClick={() => toggleAccordion(faq.id)}
                  className="w-full p-5 text-left flex items-start justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-1.5 flex-grow">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getBadgeStyle(
                          faq.categoryColor
                        )}`}
                      >
                        {faq.category}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-zinc-100 group-hover:text-cyan-300 transition-colors leading-snug">
                      {faq.question}
                    </h3>
                  </div>

                  <div
                    className={`w-7 h-7 rounded-lg bg-zinc-900 border border-white/5 flex items-center justify-center text-zinc-400 group-hover:text-white transition-all transform flex-shrink-0 mt-1 ${
                      isExpanded ? 'rotate-180 bg-zinc-800 text-cyan-400' : ''
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </button>

                {/* Accordion Body / Answer */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-white/[0.04] space-y-3 animate-fadeIn">
                    <p className="text-sm text-zinc-400 leading-relaxed font-light">
                      {faq.answer}
                    </p>

                    {/* Action Link or CTA */}
                    <div className="pt-2">
                      {faq.actionTarget && onNavigate ? (
                        <button
                          onClick={() => onNavigate(faq.actionTarget)}
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 font-bold transition-colors cursor-pointer group/link"
                        >
                          <span>{faq.actionText}</span>
                          <span className="group-hover/link:translate-x-1 transition-transform">→</span>
                        </button>
                      ) : faq.actionLink ? (
                        <a
                          href={faq.actionLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300 font-bold transition-colors cursor-pointer group/link"
                        >
                          <span>{faq.actionText}</span>
                          <span className="group-hover/link:translate-x-1 transition-transform">↗</span>
                        </a>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="text-center py-12 text-zinc-600 font-mono text-sm bg-black/20 rounded-2xl border border-white/5">
            No FAQs found matching &quot;{searchQuery}&quot;. Try another term.
          </div>
        )}
      </div>
    </section>
  );
}
