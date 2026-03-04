'use client';
// components/OptionsPanel.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface ProcessingOptions {
  edge_smoothing: number;
  add_shadow: boolean;
  background_color: string | null;
  background_image_base64: string | null;
}

interface OptionsPanelProps {
  options: ProcessingOptions;
  onChange: (options: ProcessingOptions) => void;
  disabled?: boolean;
}

const PRESET_COLORS = [
  { label: 'White', value: '#ffffff' },
  { label: 'Black', value: '#000000' },
  { label: 'Sky', value: '#e0f2fe' },
  { label: 'Mint', value: '#d1fae5' },
  { label: 'Rose', value: '#ffe4e6' },
  { label: 'Sand', value: '#fef3c7' },
];

export default function OptionsPanel({ options, onChange, disabled }: OptionsPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [customColor, setCustomColor] = useState('#ffffff');
  const [bgMode, setBgMode] = useState<'transparent' | 'color' | 'image'>('transparent');

  const handleBgMode = (mode: 'transparent' | 'color' | 'image') => {
    setBgMode(mode);
    if (mode === 'transparent') {
      onChange({ ...options, background_color: null, background_image_base64: null });
    } else if (mode === 'color') {
      onChange({ ...options, background_color: customColor, background_image_base64: null });
    }
  };

  const handleColorChange = (color: string) => {
    setCustomColor(color);
    if (bgMode === 'color') {
      onChange({ ...options, background_color: color });
    }
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string;
      onChange({ ...options, background_image_base64: base64, background_color: null });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full">
      <button
        onClick={() => setExpanded(!expanded)}
        disabled={disabled}
        className="flex items-center gap-2 text-sm font-medium text-ink-600 hover:text-ink-900 transition-colors disabled:opacity-50"
      >
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        Advanced Options
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="pt-4 space-y-5">
              {/* Edge Smoothing */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-ink-700">Edge Smoothing</label>
                  <span className="text-xs font-mono text-ink-400">{options.edge_smoothing}/10</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={options.edge_smoothing}
                  onChange={(e) => onChange({ ...options, edge_smoothing: Number(e.target.value) })}
                  disabled={disabled}
                  className="w-full h-1.5 bg-cream-200 rounded-full appearance-none cursor-pointer accent-accent disabled:opacity-50"
                />
              </div>

              {/* Shadow Toggle */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-ink-700">Drop Shadow</label>
                <button
                  onClick={() => onChange({ ...options, add_shadow: !options.add_shadow })}
                  disabled={disabled}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 disabled:opacity-50 ${
                    options.add_shadow ? 'bg-accent' : 'bg-ink-200'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      options.add_shadow ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Background Mode */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-ink-700">Background</label>

                <div className="flex gap-2">
                  {(['transparent', 'color', 'image'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => handleBgMode(mode)}
                      disabled={disabled}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-medium capitalize transition-all disabled:opacity-50 ${
                        bgMode === mode
                          ? 'bg-ink-900 text-white'
                          : 'bg-cream-200 text-ink-600 hover:bg-cream-200'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  {bgMode === 'color' && (
                    <motion.div
                      key="color"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="space-y-3"
                    >
                      <div className="flex flex-wrap gap-2">
                        {PRESET_COLORS.map((c) => (
                          <button
                            key={c.value}
                            onClick={() => handleColorChange(c.value)}
                            title={c.label}
                            className={`w-7 h-7 rounded-lg border-2 transition-transform hover:scale-110 ${
                              customColor === c.value ? 'border-accent scale-110' : 'border-transparent'
                            }`}
                            style={{ background: c.value, boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={customColor}
                          onChange={(e) => handleColorChange(e.target.value)}
                          className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                        />
                        <span className="text-xs font-mono text-ink-400">{customColor}</span>
                      </div>
                    </motion.div>
                  )}

                  {bgMode === 'image' && (
                    <motion.div
                      key="image"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      <label className="flex items-center gap-3 p-3 bg-cream-200 rounded-xl cursor-pointer hover:bg-cream-100 transition-colors">
                        <svg className="w-5 h-5 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                        </svg>
                        <span className="text-sm text-ink-600">
                          {options.background_image_base64 ? '✓ Background uploaded' : 'Choose background image'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBgImageUpload}
                          className="hidden"
                        />
                      </label>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
