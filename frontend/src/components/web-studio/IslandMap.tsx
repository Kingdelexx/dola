'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CLASSES_PATH,
  MissionDefinition,
  SHOP_THEMES,
  ShopTheme,
  ShopThemeId,
  TOTAL_MISSIONS_COUNT,
} from '@/data/webMissions';
import {
  ArrowRightSvg,
  CheckSvg,
  LockSvg,
  RobotBadgeSvg,
  RocketBadgeSvg,
  StarBadgeSvg,
} from './icons';

interface IslandMapProps {
  currentMission: MissionDefinition;
  completedMissionIds: number[];
  shopTheme: ShopTheme;
  onChangeShopTheme: (themeId: ShopThemeId) => void;
  onContinueMission: () => void;
  onSelectMissionId: (missionId: number) => void;
}

export default function IslandMap({
  currentMission,
  completedMissionIds,
  shopTheme,
  onChangeShopTheme,
  onContinueMission,
  onSelectMissionId,
}: IslandMapProps) {
  const [themePickerOpen, setThemePickerOpen] = useState(false);

  const currentClassId = currentMission.classId;
  const missionsLeftInClass = Math.max(
    1,
    TOTAL_MISSIONS_COUNT - currentMission.id + 1
  );

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F4F6FF] flex flex-col font-body">
      {/* Slim Top Bar */}
      <header className="px-4 md:px-8 py-4 flex items-center justify-between gap-4 max-w-[1440px] w-full mx-auto">
        <div className="flex items-center gap-3">
          <RocketBadgeSvg size={28} />
          <span className="font-heading text-xl font-bold text-[#F4F6FF]">
            Dolacode
          </span>
          <span className="px-3 py-1 rounded-full bg-[#121A33] border border-[#26325A] text-xs font-heading font-semibold text-[#A9B4DA]">
            Web Studio
          </span>
        </div>

        <Link
          href="/dashboard"
          className="min-h-[44px] px-5 py-2 rounded-full bg-[#121A33] hover:bg-[#1B2649] border border-[#26325A] text-[#F4F6FF] font-heading text-sm font-semibold inline-flex items-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
        >
          Dashboard
        </Link>
      </header>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-8 py-6 space-y-10">
        {/* Hero Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Headline & Primary CTA */}
          <div className="lg:col-span-6 space-y-5">
            <div className="font-heading text-xs font-bold tracking-widest uppercase text-[#FFA62B]">
              Class {currentClassId} · My Online Shop
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-[#F4F6FF] leading-[1.12]">
              Build your own online shop
            </h1>

            <p className="font-body text-base sm:text-lg text-[#A9B4DA] leading-relaxed max-w-xl">
              You’re doing great! You have {missionsLeftInClass} missions left in this class.
            </p>

            <div className="pt-2 space-y-2.5">
              <div className="font-heading text-sm font-bold text-[#F4F6FF]">
                Mission {currentMission.id} of {TOTAL_MISSIONS_COUNT}
              </div>

              <button
                type="button"
                onClick={onContinueMission}
                className="min-h-[60px] px-7 py-3.5 rounded-[24px] bg-[#FFA62B] hover:bg-[#FFB44D] text-[#0B1020] font-heading text-lg font-bold inline-flex items-center gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
              >
                <span>Continue: {currentMission.title}</span>
                <ArrowRightSvg size={20} />
              </button>
            </div>
          </div>

          {/* Right: My shop so far card */}
          <div className="lg:col-span-6">
            <section
              aria-label="My shop so far"
              className="bg-[#121A33] border border-[#26325A] rounded-[28px] p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-lg font-bold text-[#F4F6FF]">
                  My shop so far
                </h2>

                <div className="flex items-center gap-2.5 relative">
                  <span className="font-body text-sm text-[#A9B4DA]">
                    {shopTheme.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setThemePickerOpen((o) => !o)}
                    aria-expanded={themePickerOpen}
                    className="min-h-[44px] px-4 py-1.5 rounded-xl bg-[#0B1020] hover:bg-[#1B2649] border border-[#26325A] text-[#F4F6FF] font-heading text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
                  >
                    Change
                  </button>

                  {themePickerOpen && (
                    <div className="absolute right-0 top-full mt-2 w-60 rounded-[20px] bg-[#0B1020] border border-[#26325A] shadow-2xl p-2 z-30 space-y-1">
                      {(Object.values(SHOP_THEMES) as ShopTheme[]).map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            onChangeShopTheme(theme.id);
                            setThemePickerOpen(false);
                          }}
                          className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl text-left font-heading text-sm font-semibold transition-colors ${
                            theme.id === shopTheme.id
                              ? 'bg-[#FFA62B] text-[#0B1020]'
                              : 'text-[#F4F6FF] hover:bg-[#121A33]'
                          }`}
                        >
                          {theme.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Mini Preview Box */}
              <div className="rounded-[20px] bg-[#0B1020]/70 border border-[#26325A] p-4 space-y-4 text-center">
                <div className="font-heading text-sm font-bold tracking-wide text-[#F4F6FF]">
                  {shopTheme.storeTitle}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {shopTheme.existingItems.map((item, idx) => (
                    <div
                      key={item.name}
                      className="rounded-2xl bg-[#121A33] border border-[#26325A] p-3.5 flex flex-col items-center gap-2"
                    >
                      {idx === 0 ? (
                        <RocketBadgeSvg size={28} />
                      ) : item.icon === 'robot' ? (
                        <RobotBadgeSvg size={28} />
                      ) : (
                        <StarBadgeSvg size={28} />
                      )}
                      <div className="font-body text-sm font-bold text-[#F4F6FF]">
                        {item.name}
                      </div>
                      <div className="font-body text-sm font-extrabold text-[#FFA62B]">
                        ₦{item.price}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Your path: 5 class cards */}
        <section aria-label="Your path" className="space-y-4">
          <h2 className="font-heading text-xl font-bold text-[#F4F6FF]">
            Your path
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-stretch">
            {CLASSES_PATH.map((cls) => {
              const isDone = cls.id < currentClassId;
              const isCurrent = cls.id === currentClassId;
              const isLocked = cls.id > currentClassId;

              if (isCurrent) {
                return (
                  <div
                    key={cls.id}
                    className="lg:col-span-2 rounded-[24px] bg-[#121A33] border-2 border-[#FFA62B] p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-[#FFA62B] text-[#0B1020] font-heading text-base font-bold flex items-center justify-center shrink-0">
                          {cls.id}
                        </span>
                        <div>
                          <div className="font-heading text-[11px] font-bold uppercase tracking-wider text-[#A9B4DA]">
                            Class
                          </div>
                          <div className="font-heading text-lg font-bold text-[#F4F6FF] leading-tight">
                            {cls.title}
                          </div>
                        </div>
                      </div>

                      <div className="font-heading text-xs font-bold text-[#FFA62B]">
                        {currentMission.id} of {TOTAL_MISSIONS_COUNT} missions
                      </div>

                      {/* Numbered Mission Dots */}
                      <div className="flex flex-wrap gap-2">
                        {Array.from({ length: TOTAL_MISSIONS_COUNT }, (_, idx) => {
                          const num = idx + 1;
                          const dotDone =
                            num < currentMission.id ||
                            completedMissionIds.includes(num);
                          const dotCurrent = num === currentMission.id;
                          const isPlayable = num === 11 || num === 12;

                          return (
                            <button
                              key={num}
                              type="button"
                              disabled={!isPlayable && !dotCurrent}
                              onClick={() => {
                                if (isPlayable) onSelectMissionId(num);
                              }}
                              aria-label={`Mission ${num}`}
                              className={`w-8 h-8 rounded-full font-heading text-xs font-bold flex items-center justify-center transition-colors ${
                                dotCurrent
                                  ? 'bg-[#FFA62B] text-[#0B1020]'
                                  : dotDone
                                  ? 'bg-[#34D399] text-[#0B1020]'
                                  : 'bg-[#26325A] text-[#A9B4DA]'
                              } ${isPlayable ? 'cursor-pointer hover:opacity-90' : 'cursor-default'}`}
                            >
                              {dotDone && !dotCurrent ? (
                                <CheckSvg size={13} />
                              ) : (
                                num
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="font-body text-sm font-semibold text-[#A9B4DA]">
                      You are on mission {currentMission.id}: {currentMission.title}
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={cls.id}
                  className={`lg:col-span-1 rounded-[24px] bg-[#121A33] border border-[#26325A] p-5 flex flex-col justify-between gap-4 ${
                    isLocked ? 'opacity-75' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {isDone ? (
                      <span className="w-9 h-9 rounded-full bg-[#34D399] text-[#0B1020] flex items-center justify-center shrink-0">
                        <CheckSvg size={17} />
                      </span>
                    ) : (
                      <span className="w-9 h-9 rounded-full bg-[#26325A] text-[#A9B4DA] flex items-center justify-center shrink-0">
                        <LockSvg size={16} />
                      </span>
                    )}

                    <div>
                      <div className="font-heading text-[11px] font-bold uppercase tracking-wider text-[#A9B4DA]">
                        Class
                      </div>
                      <div className="font-heading text-base font-bold text-[#F4F6FF] leading-snug">
                        {cls.title}
                      </div>
                    </div>
                  </div>

                  <div
                    className={`font-heading text-sm font-bold ${
                      isDone ? 'text-[#34D399]' : 'text-[#A9B4DA]'
                    }`}
                  >
                    {isDone ? 'Done' : `Opens after Class ${cls.id - 1}`}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
