import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadCSV } from '../utils/api';

export default function FileUpload({ onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [dragFile, setDragFile] = useState(null);

  const onDrop = useCallback(async (accepted) => {
    const file = accepted[0];
    if (!file) return;
    setDragFile(file);
    setError(null);
    setUploading(true);
    setProgress(0);
    try {
      const result = await uploadCSV(file, setProgress);
      onUploadSuccess(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1,
    disabled: uploading
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        {...getRootProps()}
        className={`
          relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer
          transition-all duration-300 group
          ${isDragActive
            ? 'border-brand-400 bg-brand-500/10 scale-[1.01]'
            : 'border-white/10 hover:border-brand-500/40 hover:bg-brand-900/20'
          }
          ${uploading ? 'pointer-events-none opacity-60' : ''}
        `}
      >
        <input {...getInputProps()} />

        {/* Animated background glow when dragging */}
        {isDragActive && (
          <div className="absolute inset-0 rounded-2xl bg-brand-400/5 animate-pulse-slow pointer-events-none" />
        )}

        <div className="flex flex-col items-center gap-5">
          <div className={`
            w-20 h-20 rounded-2xl flex items-center justify-center
            transition-all duration-300
            ${isDragActive ? 'bg-brand-500/20 scale-110' : 'bg-white/5 group-hover:bg-brand-500/10 group-hover:scale-105'}
          `}>
            {uploading ? (
              <div className="relative w-10 h-10">
                <svg className="w-10 h-10 animate-spin text-brand-400" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              </div>
            ) : (
              <Upload className={`w-9 h-9 transition-colors ${isDragActive ? 'text-brand-300' : 'text-white/40 group-hover:text-brand-400'}`} />
            )}
          </div>

          {uploading ? (
            <div className="w-full max-w-xs">
              <p className="text-sm text-white/60 mb-3 font-body">Processing <span className="text-brand-300">{dragFile?.name}</span>...</p>
              <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                <div
                  className="h-2 bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-white/40 mt-2">{progress}% uploaded</p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-lg font-display font-semibold text-white/80 mb-1">
                  {isDragActive ? 'Drop your CSV file here' : 'Drop your CSV file'}
                </p>
                <p className="text-sm text-white/40 font-body">
                  or <span className="text-brand-400 underline underline-offset-2">browse files</span>
                  {' '}— up to 10MB
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-white/25 font-body">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>.csv format only</span>
                <span>·</span>
                <span>UTF-8 encoding</span>
              </div>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 animate-fade-up">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-300">Upload failed</p>
            <p className="text-xs text-red-400/70 mt-0.5">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="ml-auto text-red-400/60 hover:text-red-300">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sample data hint */}
      <div className="mt-6 p-4 rounded-xl bg-white/[0.03] border border-white/[0.05]">
        <p className="text-xs text-white/40 font-body">
          <span className="text-white/60 font-medium">💡 Try with sample data:</span>
          {' '}Sales data with columns like <code className="text-brand-400/80 font-mono text-[11px]">date, product, region, revenue, quantity</code>
        </p>
      </div>
    </div>
  );
}
