import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ChevronDown } from 'lucide-react';

const SUGGESTIONS = [
  'Show monthly sales trend',
  'Top 5 products by revenue',
  'Which region has highest sales?',
  'Average order value',
  'Sales distribution by category',
  'Compare revenue across regions',
  'Total revenue by product',
  'Count orders per customer',
];

export default function QueryBar({ onSubmit, loading, disabled }) {
  const [question, setQuestion] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const q = question.trim();
    if (!q || loading || disabled) return;
    onSubmit(q);
    setQuestion('');
    setShowSuggestions(false);
  };

  const handleSuggestion = (s) => {
    setQuestion(s);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') setShowSuggestions(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        {/* Sparkle icon */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
          <Sparkles className={`w-4 h-4 transition-colors duration-300 ${loading ? 'text-brand-400 animate-pulse' : 'text-white/30'}`} />
        </div>

        <input
          ref={inputRef}
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          placeholder={disabled ? 'Upload a CSV file first...' : 'Ask anything about your data...'}
          disabled={disabled || loading}
          className="
            ai-input w-full rounded-xl pl-11 pr-28 py-3.5
            text-sm font-body text-white/90 placeholder:text-white/25
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {/* Suggestions toggle */}
          <button
            type="button"
            onClick={() => setShowSuggestions(v => !v)}
            disabled={disabled}
            className="p-2 rounded-lg text-white/30 hover:text-white/60 hover:bg-white/5 transition-all disabled:opacity-30"
            title="Show suggestions"
          >
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showSuggestions ? 'rotate-180' : ''}`} />
          </button>

          {/* Submit */}
          <button
            type="submit"
            disabled={!question.trim() || loading || disabled}
            className="
              btn-primary px-4 py-2 rounded-lg text-xs font-display font-semibold
              flex items-center gap-1.5 text-white
              disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none
            "
          >
            {loading ? (
              <>
                <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                <span>Thinking</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Ask AI</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Suggestions dropdown */}
      {showSuggestions && !disabled && (
        <div className="
          absolute top-full left-0 right-0 mt-2 z-50
          glass-card rounded-xl overflow-hidden shadow-2xl
          animate-fade-up
        ">
          <div className="p-2">
            <p className="text-[10px] text-white/30 font-mono uppercase tracking-widest px-2 py-1.5">
              Suggested Questions
            </p>
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSuggestion(s)}
                className="
                  w-full text-left px-3 py-2.5 rounded-lg text-sm font-body
                  text-white/60 hover:text-white/90 hover:bg-brand-500/10
                  transition-all duration-150 flex items-center gap-2.5 group
                "
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-500/60 group-hover:text-brand-400 flex-shrink-0" />
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
