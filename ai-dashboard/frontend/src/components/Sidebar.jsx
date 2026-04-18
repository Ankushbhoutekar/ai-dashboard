import React from 'react';
import { History, Trash2, FileSpreadsheet, ChevronRight, Sparkles } from 'lucide-react';

export default function Sidebar({ session, history, onSelectQuestion, onClearHistory, onReset }) {
  return (
    <aside className="w-64 flex-shrink-0 flex flex-col gap-4 h-full">
      {/* Dataset info */}
      {session && (
        <div className="glass-card rounded-2xl p-4 border border-white/[0.07]">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-display font-semibold text-white/80 truncate">{session.fileName}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                </span>
                <p className="text-[10px] text-emerald-400/70 font-mono">Active session</p>
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-[11px] text-white/30 font-body">Rows</span>
              <span className="text-[11px] text-white/70 font-mono font-medium">{session.totalRows?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[11px] text-white/30 font-body">Columns</span>
              <span className="text-[11px] text-white/70 font-mono font-medium">{session.columns?.length}</span>
            </div>
          </div>
          <button
            onClick={onReset}
            className="mt-3 w-full text-[11px] text-white/25 hover:text-red-400 font-body transition-colors flex items-center gap-1.5 group"
          >
            <Trash2 className="w-3 h-3" />
            Upload different file
          </button>
        </div>
      )}

      {/* Query History */}
      <div className="glass-card rounded-2xl p-4 border border-white/[0.07] flex-1 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <History className="w-3.5 h-3.5 text-white/30" />
            <span className="text-xs font-display font-semibold text-white/50 uppercase tracking-wider">History</span>
          </div>
          {history.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-[10px] text-white/20 hover:text-red-400 font-body transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
            <Sparkles className="w-6 h-6 text-white/10 mb-2" />
            <p className="text-xs text-white/20 font-body">Your questions will appear here</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-1 -mr-1 pr-1">
            {[...history].reverse().map((item, i) => (
              <button
                key={i}
                onClick={() => onSelectQuestion(item.question)}
                className="
                  w-full text-left p-2.5 rounded-xl group
                  hover:bg-brand-500/10 transition-all duration-150
                  border border-transparent hover:border-brand-500/15
                "
              >
                <p className="text-xs text-white/55 font-body line-clamp-2 group-hover:text-white/80 transition-colors leading-relaxed">
                  {item.question}
                </p>
                <p className="text-[10px] text-white/20 font-mono mt-1">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
