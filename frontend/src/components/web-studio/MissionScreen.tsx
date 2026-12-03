'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  MissionDefinition,
  MissionState,
  ShopTheme,
  TOTAL_MISSIONS_COUNT,
} from '@/data/webMissions';
import { ArrowLeftSvg, CheckSvg, KebabSvg, ResetSvg } from './icons';
import MissionCard from './MissionCard';
import CodePanel from './CodePanel';
import PreviewPanel from './PreviewPanel';

interface MissionScreenProps {
  mission: MissionDefinition;
  classTitle: string;
  state: MissionState;
  shopTheme: ShopTheme;
  isSuccess: boolean;
  onChangeBlank: (blankId: string, value: string) => void;
  onFillExample: () => void;
  onStartOver: () => void;
  onCheckWork: () => void;
  onKeepEditing: () => void;
  onBackToIsland: () => void;
  onSecondaryAction: (action: 'projects' | 'guide' | 'new') => void;
}

export default function MissionScreen({
  mission,
  classTitle,
  state,
  shopTheme,
  isSuccess,
  onChangeBlank,
  onFillExample,
  onStartOver,
  onCheckWork,
  onKeepEditing,
  onBackToIsland,
  onSecondaryAction,
}: MissionScreenProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  const canCheck = mission.checkRule(state);

  // Build status message for unfinished steps
  const unfinishedNumbers = mission.steps
    .slice(0, -1) // exclude final "Press Check my work" step
    .map((s, idx) => (!s.isDone(state) ? idx + 1 : null))
    .filter((n): n is number => n !== null);

  const statusText =
    unfinishedNumbers.length > 0
      ? `Fill in ${
          unfinishedNumbers.length === 1
            ? `step ${unfinishedNumbers[0]}`
            : `steps ${unfinishedNumbers.join(' and ')}`
        } first`
      : 'Ready to check!';

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F4F6FF] flex flex-col font-body">
      {/* 1. Slim Top Bar */}
      <header className="px-4 md:px-6 py-3 border-b border-[#26325A]/70 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Island map back link + Class name */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToIsland}
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#121A33] hover:bg-[#1B2649] border border-[#26325A] text-[#F4F6FF] font-heading text-sm font-semibold inline-flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
          >
            <ArrowLeftSvg size={16} />
            <span>Island map</span>
          </button>

          <div>
            <div className="font-heading text-[11px] font-bold uppercase tracking-wider text-[#A9B4DA]">
              Class {mission.classId}
            </div>
            <div className="font-heading text-base font-bold text-[#F4F6FF] leading-tight">
              {classTitle}
            </div>
          </div>
        </div>

        {/* Right: Segmented progress bar + XP + Kebab menu */}
        <div className="flex items-center gap-4 ml-auto">
          <div className="flex flex-col gap-1.5 min-w-[200px] sm:min-w-[280px]">
            <div className="flex items-center justify-between text-xs font-heading font-bold">
              <span className="text-[#F4F6FF]">
                Mission {mission.id} of {TOTAL_MISSIONS_COUNT}
              </span>
              <span className="text-[#FFA62B]">+{mission.xp} XP to win</span>
            </div>

            <div
              className="flex items-center gap-1"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={TOTAL_MISSIONS_COUNT}
              aria-valuenow={mission.id}
              aria-label={`Mission ${mission.id} of ${TOTAL_MISSIONS_COUNT}`}
            >
              {Array.from({ length: TOTAL_MISSIONS_COUNT }, (_, idx) => {
                const num = idx + 1;
                const done = num < mission.id || (num === mission.id && isSuccess);
                const current = num === mission.id && !isSuccess;
                return (
                  <span
                    key={num}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      done
                        ? 'bg-[#34D399]'
                        : current
                        ? 'bg-[#FFA62B]'
                        : 'bg-[#26325A]'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Kebab Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="More options"
              className="w-11 h-11 rounded-full bg-[#121A33] hover:bg-[#1B2649] border border-[#26325A] text-[#F4F6FF] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
            >
              <KebabSvg size={18} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-2 w-48 rounded-[20px] bg-[#121A33] border border-[#26325A] shadow-2xl p-2 z-40 space-y-1"
              >
                {(
                  [
                    { id: 'projects', label: 'My Projects' },
                    { id: 'guide', label: 'Class Guide' },
                    { id: 'new', label: 'New Project' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSecondaryAction(item.id);
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-left font-heading text-sm font-semibold text-[#F4F6FF] hover:bg-[#1B2649] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2. Three Columns Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-3">
          <MissionCard
            mission={mission}
            state={state}
            isSuccess={isSuccess}
            onFillExample={onFillExample}
          />
        </div>

        <div className="lg:col-span-5">
          <CodePanel
            mission={mission}
            blanksValues={state.blanks}
            onChangeBlank={onChangeBlank}
          />
        </div>

        <div className="lg:col-span-4">
          <PreviewPanel
            mission={mission}
            state={state}
            shopTheme={shopTheme}
            isSuccess={isSuccess}
          />
        </div>
      </main>

      {/* 3. Bottom Action Bar */}
      <footer className="px-4 md:px-6 py-4 border-t border-[#26325A]/70 bg-[#0B1020]">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {isSuccess ? (
            <>
              <button
                type="button"
                onClick={onKeepEditing}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl border border-[#26325A] bg-[#121A33] hover:bg-[#1B2649] text-[#F4F6FF] font-heading text-base font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
              >
                Keep editing
              </button>

              <button
                type="button"
                onClick={onBackToIsland}
                className="min-h-[60px] px-8 py-3 rounded-[22px] bg-[#34D399] hover:bg-[#2EC28C] text-[#0B1020] font-heading text-lg font-bold inline-flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34D399]"
              >
                <span>Back to my island</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onStartOver}
                className="min-h-[44px] px-4 py-2 rounded-2xl border border-[#26325A] bg-transparent hover:bg-[#121A33] text-[#A9B4DA] hover:text-[#F4F6FF] font-heading text-sm font-semibold inline-flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
              >
                <ResetSvg size={16} />
                <span>Start over</span>
              </button>

              <div className="flex items-center gap-4 ml-auto">
                <span className="font-body text-sm font-semibold text-[#A9B4DA]">
                  {statusText}
                </span>

                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={onCheckWork}
                  className={`min-h-[60px] px-7 py-3 rounded-[22px] font-heading text-lg font-bold inline-flex items-center gap-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B] ${
                    canCheck
                      ? 'bg-[#FFA62B] hover:bg-[#FFB44D] text-[#0B1020] cursor-pointer'
                      : 'bg-[#1A2444] text-[#8E9AC4] border border-[#26325A] cursor-not-allowed'
                  }`}
                >
                  <CheckSvg size={18} />
                  <span>Check my work</span>
                </button>
              </div>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
