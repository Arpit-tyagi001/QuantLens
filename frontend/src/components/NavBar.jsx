import React, { useState, useEffect } from 'react';

function getMarketStatus() {
  const now = new Date();
  const utcDay = now.getUTCDay(); // 0 = Sun, 6 = Sat
  const isWeekday = utcDay >= 1 && utcDay <= 5;
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();

  // NSE Market Hours (IST 09:15 to 15:30 => UTC 03:45 to 10:00)
  const isNseOpen = isWeekday && utcMinutes >= 225 && utcMinutes <= 600;

  // US NYSE/NASDAQ Market Hours (EST 09:30 to 16:00 => UTC 14:30 to 21:00)
  const isUsOpen = isWeekday && utcMinutes >= 870 && utcMinutes <= 1260;

  return { isNseOpen, isUsOpen };
}

export default function NavBar({ activePage, onNavigate, onOpenCommandPalette }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [marketStatus, setMarketStatus] = useState(getMarketStatus);

  useEffect(() => {
    const timer = setInterval(() => {
      setMarketStatus(getMarketStatus());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'terminal', label: 'Stock Terminal' },
    { id: 'ipo', label: 'IPO Hub', badge: 'v2' },
    { id: 'commodities', label: 'Precious Metals' },
    { id: 'architecture', label: 'Architecture' },
    { id: 'faq', label: 'FAQs' },
  ];

  const handleNav = (id) => {
    onNavigate?.(id);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-[#222222] transition-colors">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between max-w-6xl">

        {/* Brand & Workspace Indicator */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 cursor-pointer group text-left focus:outline-none"
          >
            {/* QuantLens Natural Emblem */}
            <img
              src="/quantlens_logo.svg"
              alt="QuantLens Emblem"
              className="h-6 sm:h-7 w-auto object-contain shrink-0 filter group-hover:drop-shadow-[0_0_10px_rgba(16,185,129,0.45)] transition-all"
            />
            <span className="font-semibold text-white tracking-tight text-sm">
              QuantLens
            </span>
          </button>

          {/* Vercel Slash Hierarchy Divider */}
          <span className="text-[#333333] font-light text-base select-none">/</span>

          {/* Active Scope Tag */}
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono text-neutral-400 bg-neutral-950 border border-neutral-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>prod-us-east-1</span>
          </span>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'text-white bg-neutral-900 border border-neutral-800'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900/50'
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1 py-0.2 rounded text-[9px] font-mono font-medium bg-neutral-800 text-neutral-300 border border-neutral-700/50">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Market Sessions Status & Action Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Market Status Badges */}
          <div className="flex items-center gap-2 bg-neutral-950 px-2.5 py-1 rounded-md border border-neutral-800 font-mono text-[11px]">
            <div
              className="flex items-center gap-1.5"
              title={marketStatus.isNseOpen ? 'NSE (India) is currently OPEN' : 'NSE (India) is CLOSED'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${marketStatus.isNseOpen ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-neutral-600'}`}></span>
              <span className={marketStatus.isNseOpen ? 'text-emerald-400 font-medium' : 'text-neutral-500'}>
                NSE
              </span>
            </div>

            <span className="text-neutral-800">|</span>

            <div
              className="flex items-center gap-1.5"
              title={marketStatus.isUsOpen ? 'NYSE/NASDAQ (US) is currently OPEN' : 'NYSE/NASDAQ (US) is CLOSED'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${marketStatus.isUsOpen ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-neutral-600'}`}></span>
              <span className={marketStatus.isUsOpen ? 'text-emerald-400 font-medium' : 'text-neutral-500'}>
                US
              </span>
            </div>
          </div>

          <div className="h-4 w-px bg-neutral-800"></div>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-neutral-950 border border-neutral-800 hover:border-neutral-600 text-[11px] font-mono text-neutral-400 hover:text-white transition-colors cursor-pointer"
            title="Open Command Palette (Ctrl+K / ⌘K)"
          >
            <span>Search</span>
            <kbd className="px-1 py-0.2 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-300">
              ⌘K
            </kbd>
          </button>

          {/* GitHub Icon */}
          <a
            href="https://github.com/Arpit-tyagi001/QuantLens"
            target="_blank"
            rel="noreferrer"
            className="text-neutral-400 hover:text-white transition-colors p-1"
            title="GitHub Repository"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path>
            </svg>
          </a>

          {/* Vercel-Style Primary Action CTA */}
          <button
            type="button"
            onClick={() => handleNav('terminal')}
            className="bg-white text-black hover:bg-neutral-200 text-xs font-medium px-3.5 py-1.5 rounded-md transition-all shadow-[0_0_12px_rgba(255,255,255,0.15)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] flex items-center gap-1.5"
          >
            <span>Launch Terminal</span>
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-neutral-400 hover:text-white p-1"
          aria-label="Toggle Navigation Menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-black border-b border-[#222222] px-6 py-4 space-y-3 backdrop-blur-xl animate-fade-in">
          {/* Mobile Market Status */}
          <div className="flex items-center justify-around bg-neutral-950 p-2.5 rounded-md border border-neutral-800 font-mono text-xs mb-2">
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${marketStatus.isNseOpen ? 'bg-emerald-500' : 'bg-neutral-600'}`}></span>
              <span className={marketStatus.isNseOpen ? 'text-emerald-400' : 'text-neutral-500'}>
                NSE {marketStatus.isNseOpen ? 'OPEN' : 'CLOSED'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${marketStatus.isUsOpen ? 'bg-emerald-500' : 'bg-neutral-600'}`}></span>
              <span className={marketStatus.isUsOpen ? 'text-emerald-400' : 'text-neutral-500'}>
                US {marketStatus.isUsOpen ? 'OPEN' : 'CLOSED'}
              </span>
            </div>
          </div>

          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center justify-between ${
                activePage === item.id
                  ? 'bg-neutral-900 text-white border border-neutral-800'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900/50'
              }`}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-neutral-800 text-neutral-300">
                  {item.badge}
                </span>
              )}
            </button>
          ))}

          <div className="pt-2 border-t border-neutral-900">
            <button
              onClick={() => handleNav('terminal')}
              className="w-full bg-white text-black py-2 rounded-md font-medium text-sm text-center"
            >
              Launch Terminal →
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
