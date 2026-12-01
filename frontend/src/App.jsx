import React, { useState, useEffect } from 'react';
import NavBar from './components/NavBar';
import CommandPalette from './components/CommandPalette';
import { ToastProvider } from './components/ToastProvider';
import LandingPage from './pages/LandingPage';
import TerminalPage from './pages/TerminalPage';
import IPOPage from './pages/IPOPage';
import CommoditiesPage from './pages/CommoditiesPage';
import ArchitecturePage from './pages/ArchitecturePage';

export default function App() {
  const getInitialPage = () => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (['home', 'terminal', 'ipo', 'commodities', 'architecture'].includes(hash)) {
      return hash;
    }
    if (hash === 'faq') {
      setTimeout(() => {
        document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 300);
      return 'home';
    }
    return 'home';
  };

  const [activePage, setActivePage] = useState(getInitialPage);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pendingTicker, setPendingTicker] = useState(null);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (['home', 'terminal', 'ipo', 'commodities', 'architecture'].includes(hash)) {
        setActivePage(hash);
      } else if (hash === 'faq') {
        setActivePage('home');
        setTimeout(() => {
          document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    };

    const handleGlobalKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('keydown', handleGlobalKey);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('keydown', handleGlobalKey);
    };
  }, []);

  const handleNavigate = (pageId) => {
    if (pageId === 'faq') {
      setActivePage('home');
      window.location.hash = 'faq';
      setTimeout(() => {
        document.getElementById('faq-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    setActivePage(pageId);
    window.location.hash = pageId === 'home' ? '' : pageId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRunTickerFromPalette = (symbol) => {
    setPendingTicker(symbol);
    handleNavigate('terminal');
  };

  return (
    <ToastProvider>
    <div className="min-h-screen bg-black text-[#ededed] font-sans flex flex-col selection:bg-white selection:text-black relative overflow-x-hidden">

      {/* VERCEL SIGNATURE TOP SPOTLIGHT CONE */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] pointer-events-none z-0"
        style={{
          background: 'radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 40%, transparent 70%)',
        }}
      ></div>

      {/* VERCEL HAIRLINE GRID PATTERN */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.14] z-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)
          `,
          backgroundSize: '36px 36px',
          maskImage: 'radial-gradient(ellipse 90% 60% at 50% 0%, black 20%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 60% at 50% 0%, black 20%, transparent 80%)',
        }}
      ></div>

      {/* FIXED TOP NAVIGATION BAR */}
      <NavBar
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      {/* GLOBAL COMMAND PALETTE (Cmd+K / Ctrl+K) */}
      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onRunTicker={handleRunTickerFromPalette}
      />

      {/* MAIN CONTAINER */}
      <main className="flex-grow container mx-auto px-6 pt-24 pb-10 max-w-6xl relative z-10">
        {activePage === 'home' && <LandingPage onNavigate={handleNavigate} />}
        {activePage === 'terminal' && (
          <TerminalPage
            pendingTicker={pendingTicker}
            onConsumePendingTicker={() => setPendingTicker(null)}
          />
        )}
        {activePage === 'ipo' && <IPOPage />}
        {activePage === 'commodities' && <CommoditiesPage />}
        {activePage === 'architecture' && <ArchitecturePage />}
      </main>

      {/* VERCEL SITEMAP FOOTER */}
      <footer className="border-t border-[#222222] bg-black/90 backdrop-blur-xl mt-auto relative z-10 pt-12 pb-10">
        <div className="container mx-auto px-6 max-w-6xl">
          {/* Top Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 pb-12 border-b border-[#1f1f1f]">
            {/* Col 1: Brand & Status */}
            <div className="col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <img src="/quantlens_logo.svg" alt="QuantLens" className="h-5 w-auto object-contain shrink-0" />
                <span className="font-semibold text-white tracking-tight text-sm">QuantLens</span>
              </div>
              <p className="text-xs text-neutral-400 max-w-sm leading-relaxed">
                The institutional quantitative market intelligence engine. Walk-forward calibrated machine learning, cross-asset risk parity, and statutory bullion arbitrage.
              </p>
              {/* Vercel Status Badge */}
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-neutral-950 border border-neutral-800 text-xs font-mono text-neutral-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
                <span>All Systems Operational</span>
              </div>
            </div>

            {/* Col 2: Platform */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-neutral-500 uppercase tracking-wider">Platform</div>
              <ul className="space-y-2 text-xs font-medium text-neutral-400">
                <li>
                  <button onClick={() => handleNavigate('terminal')} className="hover:text-white transition-colors">
                    Stock Terminal
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavigate('ipo')} className="hover:text-white transition-colors">
                    IPO Valuation Hub
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavigate('commodities')} className="hover:text-white transition-colors">
                    Precious Metals
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNavigate('architecture')} className="hover:text-white transition-colors">
                    System Architecture
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Models */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-neutral-500 uppercase tracking-wider">Models</div>
              <ul className="space-y-2 text-xs font-medium text-neutral-400">
                <li className="hover:text-white cursor-pointer" onClick={() => handleNavigate('architecture')}>
                  XGBoost + LightGBM
                </li>
                <li className="hover:text-white cursor-pointer" onClick={() => handleNavigate('architecture')}>
                  Risk-Parity Matrix
                </li>
                <li className="hover:text-white cursor-pointer" onClick={() => handleNavigate('architecture')}>
                  Dynamic Kelly Sizer
                </li>
                <li className="hover:text-white cursor-pointer" onClick={() => handleNavigate('architecture')}>
                  Gold/Silver Customs Arb
                </li>
              </ul>
            </div>

            {/* Col 4: Resources */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-neutral-500 uppercase tracking-wider">Resources</div>
              <ul className="space-y-2 text-xs font-medium text-neutral-400">
                <li>
                  <button onClick={() => handleNavigate('faq')} className="hover:text-white transition-colors">
                    FAQ Hub
                  </button>
                </li>
                <li>
                  <a
                    href="https://github.com/Arpit-tyagi001/QuantLens#readme"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/Arpit-tyagi001/QuantLens"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/arpit-tyagi1000"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-neutral-500">
            <div>
              &copy; {new Date().getFullYear()} QuantLens Technologies Inc. All rights reserved.
            </div>

            <div className="flex items-center gap-6">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-600"></span>
                <span>Region: Global Edge</span>
              </span>
              <span>v2.5.0-prod</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
    </ToastProvider>
  );
}
