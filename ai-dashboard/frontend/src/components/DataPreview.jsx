import React, { useState } from 'react';
import { Table, ChevronLeft, ChevronRight, Info } from 'lucide-react';

export default function DataPreview({ sessionData }) {
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;

  if (!sessionData) return null;
  const { columns, columnTypes, stats, preview, totalRows, fileName } = sessionData;
  const pageData = preview.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(preview.length / PAGE_SIZE);

  const chipClass = (type) => {
    if (type === 'numeric') return 'chip chip-numeric';
    if (type === 'date') return 'chip chip-date';
    return 'chip chip-string';
  };

  return (
    <div className="glass-card rounded-2xl border border-white/[0.07] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent-500/15 flex items-center justify-center">
            <Table className="w-4 h-4 text-accent-400" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-white/90 text-sm">{fileName}</h3>
            <p className="text-xs text-white/35 font-body">{totalRows.toLocaleString()} rows · {columns.length} columns</p>
          </div>
        </div>

        {/* Column chips */}
        <div className="flex flex-wrap gap-1.5 max-w-lg">
          {columns.map(col => (
            <span key={col} className={chipClass(columnTypes[col])}>
              {col}
            </span>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="px-6 py-3 border-b border-white/[0.04] flex gap-6 overflow-x-auto">
        {Object.entries(stats).slice(0, 5).map(([col, s]) => (
          <div key={col} className="flex-shrink-0">
            <p className="text-[10px] text-white/30 font-mono uppercase tracking-wider mb-0.5">{col}</p>
            {s.sum !== undefined ? (
              <p className="text-xs text-white/60 font-body">
                Σ <span className="text-white/80 font-medium">{s.sum.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                <span className="text-white/30 mx-1">·</span>
                avg <span className="text-white/80 font-medium">{s.avg.toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
              </p>
            ) : (
              <p className="text-xs text-white/60 font-body">
                <span className="text-white/80 font-medium">{s.uniqueCount}</span> unique
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full data-table text-sm">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col} className="px-4 py-3 text-left text-xs font-mono text-white/40 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    {col}
                    <span className={`chip text-[9px] px-1.5 py-0 ${chipClass(columnTypes[col])}`}>
                      {columnTypes[col]}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((row, i) => (
              <tr key={i} className="transition-colors duration-100">
                {columns.map(col => (
                  <td key={col} className="px-4 py-2.5 text-xs text-white/55 font-body whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis">
                    {row[col] !== null && row[col] !== undefined ? String(row[col]) : (
                      <span className="text-white/20">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-3 border-t border-white/[0.04] flex items-center justify-between">
          <p className="text-xs text-white/30 font-body">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, preview.length)} of {preview.length} preview rows
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 disabled:opacity-30 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-white/40 px-2 font-mono">{page + 1} / {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page === totalPages - 1}
              className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 disabled:opacity-30 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
