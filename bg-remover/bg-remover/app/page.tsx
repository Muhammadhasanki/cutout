'use client';
// app/page.tsx
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UploadZone from '@/components/UploadZone';
import CompareSlider from '@/components/CompareSlider';
import ProcessingSpinner from '@/components/ProcessingSpinner';
import OptionsPanel, { ProcessingOptions } from '@/components/OptionsPanel';
import BatchUploader from '@/components/BatchUploader';

type AppState = 'idle' | 'preview' | 'processing' | 'result' | 'error';

const DEFAULT_OPTIONS: ProcessingOptions = {
  edge_smoothing: 5,
  add_shadow: false,
  background_color: null,
  background_image_base64: null,
};

export default function Home() {
  const [state, setState] = useState<AppState>('idle');
  const [originalSrc, setOriginalSrc] = useState<string | null>(null);
  const [processedBase64, setProcessedBase64] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('image');
  const [options, setOptions] = useState<ProcessingOptions>(DEFAULT_OPTIONS);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [processingTime, setProcessingTime] = useState<number | null>(null);
  const [showBatch, setShowBatch] = useState(false);

  const handleImageSelect = useCallback((file: File, base64: string) => {
    setOriginalSrc(base64);
    setFileName(file.name.replace(/\.[^.]+$/, ''));
    setProcessedBase64(null);
    setErrorMessage(null);
    setState('preview');
  }, []);

  const handleRemoveBg = async () => {
    if (!originalSrc) return;
    setState('processing');
    setErrorMessage(null);

    try {
      const response = await fetch('/api/remove-bg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_base64: originalSrc,
          options,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(data.error || 'Processing failed. Please try again.');
        setState('error');
        return;
      }

      setProcessedBase64(data.processed_image_base64);
      setProcessingTime(data.processing_time_ms);
      setState('result');
    } catch {
      setErrorMessage('Network error. Please check your connection.');
      setState('error');
    }
  };

  const handleDownload = () => {
    if (!processedBase64) return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${processedBase64}`;
    link.download = `${fileName}_nobg.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setState('idle');
    setOriginalSrc(null);
    setProcessedBase64(null);
    setErrorMessage(null);
    setProcessingTime(null);
    setOptions(DEFAULT_OPTIONS);
  };

  const handleReprocess = () => {
    setProcessedBase64(null);
    setState('preview');
  };

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-cream-50/80 backdrop-blur-md border-b border-cream-200">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <span className="font-display font-semibold text-ink-900 text-lg">CutOut</span>
          </div>

          <div className="flex items-center gap-4">
            <a href="#how-it-works" className="text-sm text-ink-400 hover:text-ink-800 transition-colors hidden sm:block">
              How it works
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-800 transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-16 px-6 text-center relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full opacity-30"
            style={{
              background: 'radial-gradient(ellipse at center, #fde8d8 0%, transparent 70%)',
            }}
          />
          <svg className="absolute top-24 left-1/4 opacity-10" width="120" height="120" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="58" stroke="#e85d26" strokeWidth="1" fill="none" strokeDasharray="4 6" />
          </svg>
          <svg className="absolute top-16 right-1/4 opacity-10" width="80" height="80" viewBox="0 0 80 80">
            <rect x="4" y="4" width="72" height="72" stroke="#e85d26" strokeWidth="1" fill="none" strokeDasharray="4 6" rx="8" />
          </svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative max-w-3xl mx-auto space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full text-sm text-accent font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            Free · No sign-up · AI-powered
          </div>

          <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-ink-900 leading-tight text-balance">
            Remove backgrounds{' '}
            <span className="relative inline-block">
              <span className="relative z-10 text-accent">instantly.</span>
              <svg
                className="absolute -bottom-2 left-0 w-full"
                height="6"
                viewBox="0 0 200 6"
                preserveAspectRatio="none"
              >
                <path d="M0 5 Q50 0 100 5 Q150 10 200 5" stroke="#e85d26" strokeWidth="2" fill="none" />
              </svg>
            </span>
          </h1>

          <p className="text-lg text-ink-400 max-w-xl mx-auto font-body leading-relaxed">
            Upload any photo. Our AI cuts out the background in seconds.
            Download a transparent PNG — completely free.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {[
              { icon: '⚡', label: '2-5 second processing' },
              { icon: '🎨', label: 'Transparent PNG output' },
              { icon: '🔒', label: 'No storage, no login' },
            ].map((feature) => (
              <div key={feature.label} className="flex items-center gap-2 text-sm text-ink-400">
                <span>{feature.icon}</span>
                <span>{feature.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Main Tool */}
      <section id="tool" className="flex-1 px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          {/* Tab: Single / Batch */}
          <div className="flex items-center gap-1 p-1 bg-cream-200 rounded-xl w-fit mx-auto mb-8">
            {[
              { label: 'Single Image', value: false },
              { label: 'Batch (up to 5)', value: true },
            ].map((tab) => (
              <button
                key={String(tab.value)}
                onClick={() => setShowBatch(tab.value)}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                  showBatch === tab.value
                    ? 'bg-white text-ink-900 shadow-sm'
                    : 'text-ink-400 hover:text-ink-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Batch mode */}
          <AnimatePresence mode="wait">
            {showBatch ? (
              <motion.div
                key="batch"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-3xl shadow-sm border border-cream-200 p-8"
              >
                <BatchUploader />
              </motion.div>
            ) : (
              <motion.div
                key="single"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="bg-white rounded-3xl shadow-sm border border-cream-200 overflow-hidden">
                  {/* Card header */}
                  <div className="px-8 pt-8 pb-0">
                    <AnimatePresence mode="wait">
                      {/* IDLE: Upload zone */}
                      {state === 'idle' && (
                        <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <UploadZone onImageSelect={handleImageSelect} />
                        </motion.div>
                      )}

                      {/* PREVIEW: Image loaded, ready to process */}
                      {state === 'preview' && originalSrc && (
                        <motion.div
                          key="preview"
                          initial={{ opacity: 0, scale: 0.97 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          <div className="relative rounded-2xl overflow-hidden bg-cream-100" style={{ maxHeight: '420px' }}>
                            <img
                              src={originalSrc}
                              alt="Preview"
                              className="w-full h-full object-contain"
                              style={{ maxHeight: '420px' }}
                            />
                            <button
                              onClick={handleReset}
                              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-ink-900/60 backdrop-blur-sm flex items-center justify-center text-white hover:bg-ink-900/80 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {/* PROCESSING */}
                      {state === 'processing' && (
                        <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                          <ProcessingSpinner />
                        </motion.div>
                      )}

                      {/* RESULT: Before/After slider */}
                      {state === 'result' && originalSrc && processedBase64 && (
                        <motion.div
                          key="result"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          <CompareSlider
                            originalSrc={originalSrc}
                            processedSrc={processedBase64}
                          />
                          {processingTime && (
                            <p className="text-xs text-ink-400 text-center">
                              Processed in {processingTime}ms
                            </p>
                          )}
                        </motion.div>
                      )}

                      {/* ERROR */}
                      {state === 'error' && (
                        <motion.div
                          key="error"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="py-12 text-center space-y-4"
                        >
                          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto">
                            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                            </svg>
                          </div>
                          <div>
                            <p className="font-medium text-ink-800">Processing failed</p>
                            <p className="text-sm text-ink-400 mt-1">{errorMessage}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Options & Actions */}
                  {(state === 'preview' || state === 'result' || state === 'error') && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="px-8 py-6 space-y-5 border-t border-cream-200 mt-6"
                    >
                      {/* Options panel (only in preview/error) */}
                      {(state === 'preview' || state === 'error') && (
                        <OptionsPanel
                          options={options}
                          onChange={setOptions}
                          disabled={state === 'processing'}
                        />
                      )}

                      {/* Action buttons */}
                      <div className="flex flex-col sm:flex-row gap-3">
                        {(state === 'preview' || state === 'error') && (
                          <button
                            onClick={handleRemoveBg}
                            disabled={state === 'processing'}
                            className="flex-1 py-3.5 px-6 bg-accent text-white rounded-xl font-medium text-sm hover:bg-accent-dark active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-accent/20"
                          >
                            ✨ Remove Background
                          </button>
                        )}

                        {state === 'result' && (
                          <>
                            <button
                              onClick={handleDownload}
                              className="flex-1 py-3.5 px-6 bg-ink-900 text-white rounded-xl font-medium text-sm hover:bg-ink-800 active:scale-95 transition-all shadow-lg shadow-ink-900/10"
                            >
                              ↓ Download PNG
                            </button>
                            <button
                              onClick={handleReprocess}
                              className="py-3.5 px-5 bg-cream-200 text-ink-700 rounded-xl font-medium text-sm hover:bg-cream-100 transition-colors"
                            >
                              Re-process
                            </button>
                          </>
                        )}

                        <button
                          onClick={handleReset}
                          className="py-3.5 px-5 bg-cream-200 text-ink-600 rounded-xl font-medium text-sm hover:bg-cream-100 transition-colors"
                        >
                          {state === 'result' ? 'New Image' : 'Clear'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="px-6 py-20 bg-white border-t border-cream-200">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-3xl font-bold text-ink-900 mb-3">
              How it works
            </h2>
            <p className="text-ink-400 text-base max-w-md mx-auto">
              Powered by RMBG-1.4 — a state-of-the-art open-source model from BRIA AI.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Upload your image',
                desc: 'Drag & drop or browse. Supports JPG, PNG, and WEBP up to 10MB.',
                icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                ),
              },
              {
                step: '02',
                title: 'AI removes the background',
                desc: 'Our model precisely separates the subject from the background using deep learning.',
                icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                ),
              },
              {
                step: '03',
                title: 'Download transparent PNG',
                desc: 'Get a clean PNG with full transparency. Optionally add a custom background.',
                icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                ),
              },
            ].map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative p-6 rounded-2xl bg-cream-50 border border-cream-200"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 text-accent">
                    {step.icon}
                  </div>
                  <div>
                    <span className="text-xs font-mono font-bold text-accent">{step.step}</span>
                    <h3 className="font-display font-semibold text-ink-900 mt-1 mb-2">{step.title}</h3>
                    <p className="text-sm text-ink-400 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-10 border-t border-cream-200">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-accent flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 3.75H6A2.25 2.25 0 003.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0120.25 6v1.5m0 9V18A2.25 2.25 0 0118 20.25h-1.5m-9 0H6A2.25 2.25 0 013.75 18v-1.5" />
              </svg>
            </div>
            <span className="font-display font-semibold text-ink-900">CutOut</span>
          </div>

          <p className="text-sm text-ink-400">
            Powered by{' '}
            <a href="https://huggingface.co/briaai/RMBG-1.4" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              RMBG-1.4
            </a>{' '}
            · Free & open-source
          </p>

          <div className="flex items-center gap-6">
            <a href="/api/remove-bg" className="text-sm text-ink-400 hover:text-ink-700 transition-colors">
              API Docs
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm text-ink-400 hover:text-ink-700 transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
