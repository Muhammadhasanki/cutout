'use client';
// components/BatchUploader.tsx
import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';

interface BatchItem {
  id: string;
  file: File;
  base64: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  result?: string;
  error?: string;
  processingTime?: number;
}

export default function BatchUploader() {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((files: File[]) => {
    const newItems: BatchItem[] = [];
    files.slice(0, 5).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        const item: BatchItem = {
          id: Math.random().toString(36).slice(2),
          file,
          base64,
          status: 'pending',
        };
        setItems((prev) => [...prev, item]);
      };
      reader.readAsDataURL(file);
      newItems.push({ id: '', file, base64: '', status: 'pending' });
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    multiple: true,
    maxFiles: 5,
    maxSize: 10 * 1024 * 1024,
  });

  const processAll = async () => {
    if (items.length === 0) return;
    setIsProcessing(true);
    setError(null);

    try {
      const images = items.map((item) => item.base64);
      const response = await fetch('/api/batch-remove-bg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Batch processing failed');
        return;
      }

      setItems((prev) =>
        prev.map((item, i) => {
          const result = data.results[i];
          return {
            ...item,
            status: result.success ? 'done' : 'error',
            result: result.processed_image_base64,
            error: result.error,
            processingTime: result.processing_time_ms,
          };
        })
      );
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAll = () => {
    items.forEach((item) => {
      if (item.status === 'done' && item.result) {
        const link = document.createElement('a');
        link.href = `data:image/png;base64,${item.result}`;
        link.download = `${item.file.name.replace(/\.[^.]+$/, '')}_nobg.png`;
        link.click();
      }
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
          isDragActive ? 'border-accent bg-accent/5' : 'border-ink-200 hover:border-accent/50'
        }`}
      >
        <input {...getInputProps()} />
        <p className="text-sm text-ink-600">
          Drop up to <strong>5 images</strong> here or click to select
        </p>
      </div>

      {/* Item list */}
      <AnimatePresence>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-3 p-3 bg-cream-100 rounded-xl"
          >
            {/* Thumbnail */}
            <img
              src={item.base64}
              alt={item.file.name}
              className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
            />

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink-800 truncate">{item.file.name}</p>
              <p className="text-xs text-ink-400">
                {(item.file.size / 1024).toFixed(0)}KB
                {item.processingTime && ` · ${item.processingTime}ms`}
              </p>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2">
              {item.status === 'done' && item.result && (
                <a
                  href={`data:image/png;base64,${item.result}`}
                  download={`${item.file.name.replace(/\.[^.]+$/, '')}_nobg.png`}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Download
                </a>
              )}
              {item.status === 'error' && (
                <span className="text-xs text-red-500">{item.error}</span>
              )}
              {item.status === 'pending' && (
                <span className="text-xs text-ink-400">Pending</span>
              )}
              <button
                onClick={() => removeItem(item.id)}
                className="text-ink-300 hover:text-red-400 transition-colors ml-1"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {items.length > 0 && (
        <div className="flex gap-3">
          <button
            onClick={processAll}
            disabled={isProcessing || items.length === 0}
            className="flex-1 py-3 bg-ink-900 text-white rounded-xl text-sm font-medium hover:bg-ink-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Processing...' : `Process ${items.length} Image${items.length !== 1 ? 's' : ''}`}
          </button>
          {items.some((i) => i.status === 'done') && (
            <button
              onClick={downloadAll}
              className="px-4 py-3 bg-accent text-white rounded-xl text-sm font-medium hover:bg-accent-dark transition-colors"
            >
              Download All
            </button>
          )}
        </div>
      )}

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
}
