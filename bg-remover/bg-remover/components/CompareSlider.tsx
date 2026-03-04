'use client';
// components/CompareSlider.tsx
import { ReactCompareSlider, ReactCompareSliderImage } from 'react-compare-slider';
import { motion } from 'framer-motion';

interface CompareSliderProps {
  originalSrc: string;
  processedSrc: string;
}

export default function CompareSlider({ originalSrc, processedSrc }: CompareSliderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative w-full rounded-2xl overflow-hidden shadow-xl"
      style={{ maxHeight: '520px' }}
    >
      <ReactCompareSlider
        itemOne={
          <div className="relative w-full h-full">
            <ReactCompareSliderImage
              src={originalSrc}
              alt="Original"
              style={{ objectFit: 'contain', background: '#f9f6f0' }}
            />
            <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-ink-900/80 backdrop-blur-sm rounded-full text-xs font-mono text-white font-medium">
              Before
            </div>
          </div>
        }
        itemTwo={
          <div className="relative w-full h-full">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #e0e0e0 25%, transparent 25%), linear-gradient(-45deg, #e0e0e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e0e0e0 75%), linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)',
                backgroundSize: '20px 20px',
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
              }}
            />
            <ReactCompareSliderImage
              src={`data:image/png;base64,${processedSrc}`}
              alt="Processed"
              style={{ objectFit: 'contain', position: 'relative' }}
            />
            <div className="absolute bottom-3 right-3 px-3 py-1.5 bg-accent/90 backdrop-blur-sm rounded-full text-xs font-mono text-white font-medium">
              After
            </div>
          </div>
        }
        handle={
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-lg border-2 border-accent">
            <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-4 4 4 4M16 9l4 4-4 4" />
            </svg>
          </div>
        }
        style={{ height: '100%', maxHeight: '520px' }}
      />
    </motion.div>
  );
}
