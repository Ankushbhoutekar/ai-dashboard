import React from 'react';
import { Brain, Github, Zap } from 'lucide-react';

export default function Navbar({ hasSession }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.06]"
      style={{ background: 'rgba(8,14,26,0.85)', backdropFilter: 'blur(20px)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-900/50">
            <Brain className="w-4.5 h-4.5 text-white" style={{ width: '18px', height: '18px' }} />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-bold text-base text-white tracking-tight">DataMind</span>
            <span className="text-[10px] font-mono text-brand-400/70 uppercase tracking-widest">AI</span>
          </div>
        </div>

        {/* Center status */}
        {hasSession && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
            </span>
            <span className="text-[11px] text-emerald-400 font-mono">Dataset loaded</span>
          </div>
        )}

        {/* Right */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-white/30 font-mono">
            <Zap className="w-3 h-3 text-brand-500/60" />
            {/* Powered by Claude AI */}
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center text-white/30 hover:text-white/70 hover:bg-white/[0.08] transition-all border border-white/[0.06]"
          >
            <Github className="w-4 h-4" />
          </a>
        </div>
      </div>
    </nav>
  );
}
