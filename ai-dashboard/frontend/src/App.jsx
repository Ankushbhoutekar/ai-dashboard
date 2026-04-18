import React, { useState, useCallback, useRef, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import Sidebar from './components/Sidebar';
import QueryBar from './components/QueryBar';
import ChartPanel from './components/ChartPanel';
import DataPreview from './components/DataPreview';
import AnalyzingSkeleton from './components/AnalyzingSkeleton';
import { analyzeData } from './utils/api';
import { Database, ChevronDown, ChevronUp } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState(null); // { sessionId, fileName, totalRows, columns, ... }
  const [history, setHistory] = useState([]);
  const [results, setResults] = useState([]); // array of analysis results
  const [analyzing, setAnalyzing] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const resultsEndRef = useRef(null);

  // Scroll to latest result
  useEffect(() => {
    if (results.length > 0) {
      resultsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [results.length, analyzing]);

  const handleUploadSuccess = useCallback((data) => {
    setSession(data);
    setResults([]);
    setHistory([]);
    setShowPreview(true);
    toast.success(`Loaded "${data.fileName}" — ${data.totalRows.toLocaleString()} rows`, {
      style: { background: '#132033', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)' },
      icon: '📊'
    });
  }, []);

  const handleQuestion = useCallback(async (question) => {
    if (!session || analyzing) return;
    setAnalyzing(true);
    setPendingQuestion(question);

    try {
      const result = await analyzeData(session.sessionId, question);
      setResults(prev => [...prev, { ...result, id: Date.now() }]);
      setHistory(prev => [...prev, { question, timestamp: new Date() }]);
    } catch (e) {
      toast.error(e.message || 'Analysis failed. Please try again.', {
        style: { background: '#1a0a0a', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.2)' }
      });
    } finally {
      setAnalyzing(false);
      setPendingQuestion('');
    }
  }, [session, analyzing]);

  const handleReset = () => {
    setSession(null);
    setResults([]);
    setHistory([]);
    setShowPreview(false);
  };

  return (
    <div className="min-h-screen grid-bg relative">
      <Toaster position="top-right" />
      <Navbar hasSession={!!session} />

      {!session ? (
        <main className="pt-14">
          <HeroSection onUploadSuccess={handleUploadSuccess} />
        </main>
      ) : (
        <main className="pt-14 min-h-screen">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex gap-5" style={{ minHeight: 'calc(100vh - 56px)' }}>
            {/* Sidebar */}
            <div className="hidden lg:flex" style={{ width: '256px', flexShrink: 0 }}>
              <div className="w-full sticky top-20 flex flex-col gap-4" style={{ maxHeight: 'calc(100vh - 88px)' }}>
                <Sidebar
                  session={session}
                  history={history}
                  onSelectQuestion={handleQuestion}
                  onClearHistory={() => setHistory([])}
                  onReset={handleReset}
                />
              </div>
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0 flex flex-col gap-5">
              {/* Query bar — sticky */}
              <div className="sticky top-[72px] z-40">
                <div className="glass-card rounded-2xl p-3 border border-white/[0.07] shadow-2xl">
                  <QueryBar
                    onSubmit={handleQuestion}
                    loading={analyzing}
                    disabled={!session}
                  />
                </div>
              </div>

              {/* Data preview toggle */}
              <button
                onClick={() => setShowPreview(v => !v)}
                className="flex items-center gap-2 text-xs text-white/30 hover:text-white/60 font-body transition-colors group"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{showPreview ? 'Hide' : 'Show'} data preview</span>
                {showPreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showPreview && (
                <div className="animate-fade-up">
                  <DataPreview sessionData={session} />
                </div>
              )}

              {/* Empty state */}
              {results.length === 0 && !analyzing && (
                <div className="flex-1 flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-brand-500/10 flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-brand-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-display font-semibold text-white/60 text-lg mb-2">Ask your first question</h3>
                  <p className="text-sm text-white/25 font-body max-w-xs leading-relaxed">
                    Try "Show me the top 5 items by value" or "What's the monthly trend?"
                  </p>
                </div>
              )}

              {/* Results list */}
              <div className="flex flex-col gap-5">
                {results.map((result) => (
                  <div key={result.id}>
                    {/* Question label */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 rounded-full bg-accent-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-[11px] text-accent-400">Q</span>
                      </div>
                      <p className="text-sm text-white/60 font-body">{result.question}</p>
                    </div>
                    <ChartPanel result={result} />
                  </div>
                ))}

                {/* Analyzing skeleton */}
                {analyzing && (
                  <div ref={resultsEndRef}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-6 h-6 rounded-full bg-accent-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-[11px] text-accent-400">Q</span>
                      </div>
                      <p className="text-sm text-white/60 font-body">{pendingQuestion}</p>
                    </div>
                    <AnalyzingSkeleton question={pendingQuestion} />
                  </div>
                )}

                <div ref={resultsEndRef} />
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
