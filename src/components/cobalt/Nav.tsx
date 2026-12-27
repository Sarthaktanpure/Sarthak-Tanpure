import React from 'react';
import { DATA } from '../../data';

interface NavProps {
  onOpenResume?: () => void;
}

export default function Nav({ onOpenResume }: NavProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-primary text-white border-b-2 border-white/25 transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-12 py-2 sm:py-4 flex items-center justify-between gap-2">
        {/* Brand Lockup */}
        <button
          onClick={() => scrollTo('hero')}
          className="text-left group flex min-h-11 shrink-0 items-center gap-2.5 sm:gap-3 focus:outline-none cursor-pointer"
          aria-label="Sarthak Tanpure Home"
        >
          <div className="w-3.5 h-3.5 bg-accent-1 rounded-full group-hover:scale-125 transition-transform" />
          <div className="flex flex-col">
            <span className="font-black text-xs sm:text-base tracking-tight leading-none uppercase">
              {DATA.name}
            </span>
            <span className="caption-mono text-[9px] sm:text-[10px] text-paper/70 mt-0.5">
              <span className="text-white/80">APPLIED ML &amp; SYSTEMS</span>
            </span>
          </div>
            <span className="nav-snow-teddy" aria-hidden="true">
              <svg viewBox="0 0 40 44" fill="none">
                <circle cx="10" cy="10" r="6" fill="white" /><circle cx="30" cy="10" r="6" fill="white" />
                <circle cx="20" cy="15" r="13" fill="white" /><ellipse cx="20" cy="32" rx="12" ry="10" fill="white" />
                <circle cx="16" cy="15" r="1.3" fill="#1a0a0d" /><circle cx="24" cy="15" r="1.3" fill="#1a0a0d" />
                <ellipse cx="20" cy="20" rx="4" ry="2.7" fill="#f3e9dc" /><circle cx="20" cy="19" r="1.3" fill="#6b1022" />
                <path d="M10 27q10 6 20 0" stroke="#e8c468" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
        </button>

        {/* Action Links */}
        <nav className="flex min-w-0 items-center justify-end gap-1 sm:gap-8 caption-mono text-[9px] sm:text-xs">
          <button
            onClick={() => scrollTo('work')}
            className="hidden sm:inline-block hover:text-accent-2 transition-colors font-bold uppercase py-1 cursor-pointer"
          >
            SELECTED WORK
          </button>
          <button
            onClick={() => scrollTo('about')}
            className="hidden sm:inline-block hover:text-accent-2 transition-colors font-bold uppercase py-1 cursor-pointer"
          >
            ABOUT
          </button>
          <button onClick={() => scrollTo('craft')} className="hidden md:inline-block hover:text-accent-2 transition-colors font-bold uppercase py-1 cursor-pointer">CAPABILITIES</button>
          <button
            onClick={() => scrollTo('notes')}
            className="hidden md:inline-block hover:text-accent-2 transition-colors font-bold uppercase py-1 cursor-pointer"
          >
            RECORDS
          </button>
          
          <a
            href={DATA.links.resumePdf}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-2 sm:px-3 py-1 sm:py-1.5 border-2 border-white text-white hover:bg-white hover:text-ink font-bold transition-all uppercase"
            aria-label="View Sarthak Tanpure Résumé PDF"
          >
            RÉSUMÉ
          </a>

          <button
            onClick={() => scrollTo('contact')}
            className="min-h-11 px-2 sm:px-3.5 py-1 sm:py-1.5 bg-accent-2 text-ink font-black hover:bg-white transition-all uppercase cursor-pointer"
          >
            SAY HELLO
          </button>
        </nav>
      </div>
    </header>
  );
}
