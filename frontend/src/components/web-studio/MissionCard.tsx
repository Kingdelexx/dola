'use client';

import React, { useState } from 'react';
import { MissionDefinition, MissionState } from '@/data/webMissions';
import { CheckSvg, LightbulbSvg, RocketBadgeSvg } from './icons';

interface MissionCardProps {
  mission: MissionDefinition;
  state: MissionState;
  isSuccess: boolean;
  onFillExample: () => void;
}

export default function MissionCard({
  mission,
  state,
  isSuccess,
  onFillExample,
}: MissionCardProps) {
  const [hintOpen, setHintOpen] = useState(false);

  if (isSuccess) {
    return (
      <section
        aria-label="Mission complete"
        className="flex flex-col justify-between h-full bg-[#121A33] border-2 border-[#34D399] rounded-[24px] p-6 text-[#F4F6FF]"
      >
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#34D399]/15 border border-[#34D399]/40 text-[#34D399] text-sm font-bold font-heading">
            <CheckSvg size={16} />
            <span>Mission complete!</span>
          </div>

          <h2 className="font-heading text-3xl font-bold text-[#F4F6FF] leading-tight">
            +{mission.xp} XP
          </h2>

          <p className="font-body text-base text-[#A9B4DA] leading-relaxed">
            Awesome work! Your new item is live on the shelf and ready for shoppers.
          </p>

          <ul className="space-y-2.5 pt-2" aria-label="Completed steps">
            {mission.steps.map((step) => (
              <li
                key={step.id}
                className="flex items-center gap-3 px-3.5 py-3 rounded-2xl bg-[#34D399]/10 border border-[#34D399]/30 text-[#F4F6FF] text-base font-body font-semibold"
              >
                <span className="w-6 h-6 rounded-full bg-[#34D399] text-[#0B1020] flex items-center justify-center shrink-0">
                  <CheckSvg size={14} />
                </span>
                <span>{step.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="font-body text-sm text-[#A9B4DA] pt-4">
          You can keep tweaking your code or head back to your island.
        </p>
      </section>
    );
  }

  const firstUnfinishedIdx = mission.steps.findIndex((s) => !s.isDone(state));

  return (
    <section
      aria-label={`Mission ${mission.id}: ${mission.title}`}
      className="flex flex-col justify-between h-full bg-[#121A33] border border-[#26325A] rounded-[24px] p-5 text-[#F4F6FF] gap-5"
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0B1020] border border-[#26325A] flex items-center justify-center shrink-0">
            <RocketBadgeSvg size={28} />
          </div>
          <div>
            <div className="font-heading text-xs font-bold tracking-wider uppercase text-[#FFA62B]">
              Mission {mission.id}
            </div>
            <h1 className="font-heading text-2xl font-bold text-[#F4F6FF] leading-tight mt-0.5">
              {mission.title}
            </h1>
          </div>
        </div>

        {/* One short kid-friendly instruction */}
        <p className="font-body text-base text-[#A9B4DA] leading-relaxed">
          {mission.instruction}
        </p>

        {/* 3-step checklist */}
        <ol className="space-y-2.5" aria-label="Mission checklist">
          {mission.steps.map((step, index) => {
            const done = step.isDone(state);
            const isCurrent = index === firstUnfinishedIdx;

            return (
              <li
                key={step.id}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl border transition-colors text-base font-body font-semibold ${
                  done
                    ? 'bg-[#34D399]/10 border-[#34D399]/40 text-[#F4F6FF]'
                    : isCurrent
                    ? 'bg-[#0B1020]/70 border-[#FFA62B] text-[#F4F6FF]'
                    : 'bg-[#0B1020]/30 border-[#26325A]/70 text-[#A9B4DA]'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-heading font-bold shrink-0 ${
                    done
                      ? 'bg-[#34D399] text-[#0B1020]'
                      : isCurrent
                      ? 'bg-[#FFA62B] text-[#0B1020]'
                      : 'bg-[#26325A] text-[#A9B4DA]'
                  }`}
                  aria-hidden="true"
                >
                  {done ? <CheckSvg size={14} /> : index + 1}
                </span>
                <span>{step.label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Hint Drawer */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => setHintOpen((o) => !o)}
          aria-expanded={hintOpen}
          className="min-h-[44px] px-4 py-2 rounded-2xl border border-[#26325A] bg-[#0B1020]/50 hover:bg-[#1A2547] text-[#F4F6FF] font-heading text-sm font-semibold inline-flex items-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
        >
          <LightbulbSvg size={16} className="text-[#FFA62B]" />
          <span>Need a hint?</span>
        </button>

        {hintOpen && (
          <div className="rounded-[20px] bg-[#0B1020]/80 border border-[#26325A] p-4 space-y-3">
            <p className="font-body text-base text-[#A9B4DA] leading-relaxed">
              {mission.hint}
            </p>
            <button
              type="button"
              onClick={onFillExample}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#FFA62B] bg-[#FFA62B]/10 hover:bg-[#FFA62B]/20 text-[#FFA62B] font-heading text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
            >
              Show me an example
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
