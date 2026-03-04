'use client';
// components/ProcessingSpinner.tsx
import { motion } from 'framer-motion';

interface ProcessingSpinnerProps {
  progress?: number;
  message?: string;
}

export default function ProcessingSpinner({
  progress,
  message = 'Removing background...',
}: ProcessingSpinnerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center py-16 gap-6"
    >
      {/* Animated rings */}
      <div className="relative w-20 h-20">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-2 rounded-full border-2 border-transparent border-t-accent/40"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-5 h-5 rounded-full bg-accent/20"
          />
        </div>
      </div>

      <div className="space-y-2 text-center">
        <p className="text-sm font-medium text-ink-700">{message}</p>
        {progress !== undefined && (
          <div className="w-48 h-1 bg-cream-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
              className="h-full bg-accent rounded-full"
            />
          </div>
        )}
        <p className="text-xs text-ink-400">This usually takes 2–5 seconds</p>
      </div>
    </motion.div>
  );
}
