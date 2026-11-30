'use client';

import React, { useState } from 'react';
import { Info, X } from 'lucide-react';

interface InfoButtonProps {
  title: string;
  description: string;
  features?: string[];
}

export default function InfoButton({ title, description, features }: InfoButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        type="button"
        title="About this view"
        className="w-7 h-7 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-neutral-500 text-neutral-300 hover:text-white flex items-center justify-center transition shadow-lg group relative"
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-end p-6 pointer-events-none animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl bg-neutral-950/95 border border-neutral-800 p-5 shadow-2xl backdrop-blur-2xl pointer-events-auto space-y-3 relative text-left">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-white">
                  <Info className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-sm font-bold text-white tracking-tight">{title}</h4>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-neutral-500 hover:text-white p-1 rounded-lg hover:bg-neutral-900 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed font-sans">{description}</p>

            {features && features.length > 0 && (
              <div className="pt-2 border-t border-neutral-800/80 space-y-1.5 font-mono text-[11px]">
                <span className="text-[10px] text-neutral-500 uppercase tracking-wider block font-bold">
                  Key Capabilities
                </span>
                <ul className="space-y-1 text-neutral-400">
                  {features.map((feat, idx) => (
                    <li key={idx} className="flex items-start space-x-1.5">
                      <span className="text-white">▸</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
