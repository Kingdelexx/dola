'use client';

import React, { useState } from 'react';
import { MissionDefinition, MissionState, ShopTheme } from '@/data/webMissions';

interface PreviewPanelProps {
  mission: MissionDefinition;
  state: MissionState;
  shopTheme: ShopTheme;
  isSuccess: boolean;
}

export default function PreviewPanel({
  mission,
  state,
  shopTheme,
  isSuccess,
}: PreviewPanelProps) {
  const [viewMode, setViewMode] = useState<'mine' | 'goal'>('mine');

  const srcDoc = mission.renderPreview(state, shopTheme, viewMode === 'goal');

  return (
    <section
      aria-label="Live shop preview"
      className={`flex flex-col h-full bg-[#121A33] rounded-[24px] overflow-hidden border-2 transition-colors ${
        isSuccess ? 'border-[#34D399]' : 'border-[#26325A]'
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#26325A] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full bg-[#34D399] inline-block"
            aria-hidden="true"
          />
          <span className="font-heading text-sm font-bold text-[#F4F6FF]">
            Your shop, live
          </span>
        </div>

        {/* Segmented Toggle: My shop | Goal */}
        <div
          className="inline-flex items-center p-1 rounded-full bg-[#0B1020] border border-[#26325A]"
          role="group"
          aria-label="Preview mode"
        >
          <button
            type="button"
            onClick={() => setViewMode('mine')}
            aria-pressed={viewMode === 'mine'}
            className={`min-h-[36px] px-3.5 py-1 rounded-full font-heading text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B] ${
              viewMode === 'mine'
                ? 'bg-[#FFA62B] text-[#0B1020]'
                : 'text-[#A9B4DA] hover:text-[#F4F6FF]'
            }`}
          >
            My shop
          </button>
          <button
            type="button"
            onClick={() => setViewMode('goal')}
            aria-pressed={viewMode === 'goal'}
            className={`min-h-[36px] px-3.5 py-1 rounded-full font-heading text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B] ${
              viewMode === 'goal'
                ? 'bg-[#FFA62B] text-[#0B1020]'
                : 'text-[#A9B4DA] hover:text-[#F4F6FF]'
            }`}
          >
            Goal
          </button>
        </div>
      </div>

      {/* Sandboxed Preview Iframe (no external scripts) */}
      <div className="flex-1 min-h-[420px] bg-[#0B1020]">
        <iframe
          title={viewMode === 'goal' ? 'Goal shop preview' : 'My shop live preview'}
          srcDoc={srcDoc}
          sandbox=""
          className="w-full h-full border-0 block bg-[#0B1020]"
        />
      </div>
    </section>
  );
}
