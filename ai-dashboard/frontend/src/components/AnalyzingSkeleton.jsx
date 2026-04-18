import React from 'react';
import { Sparkles } from 'lucide-react';

export default function AnalyzingSkeleton({ question }) {
  return (
    <div className="glass-card rounded-2xl border border-white/[0.07] overflow-hidden animate-fade-up">
      {/* Header shimmer */}
      <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
        <div className="space-y-2">
          <div className="shimmer h-4 w-48 rounded-lg" />
          <div className="shimmer h-3 w-24 rounded-lg" />
        </div>
        <div className="flex gap-1">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="shimmer w-8 h-8 rounded-lg" />
          ))}
        </div>
      </div>

      {/* Metrics shimmer */}
      <div className="px-6 pt-4 grid grid-cols-3 gap-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="glass-card rounded-xl p-4 border border-white/[0.04]">
            <div className="shimmer h-3 w-20 rounded mb-2" />
            <div className="shimmer h-5 w-16 rounded" />
          </div>
        ))}
      </div>

      {/* Chart shimmer */}
      <div className="px-6 py-4">
        <div className="shimmer rounded-xl" style={{ height: 280 }} />
      </div>

      {/* Insight thinking state */}
      <div className="mx-6 mb-6 p-4 rounded-xl bg-brand-500/[0.05] border border-brand-500/15 flex items-start gap-2.5">
        <div className="w-6 h-6 rounded-lg bg-brand-500/20 flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-brand-400 animate-pulse" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] text-brand-400/60 font-mono uppercase tracking-widest mb-1.5">AI Analyzing</p>
          <p className="text-xs text-white/40 font-body italic">"{question}"</p>
          <div className="flex gap-1 mt-2.5">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="w-1.5 h-1.5 rounded-full bg-brand-400/40 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
