'use client';

import React, { useState } from 'react';
import {
  CodeLine,
  CodeToken,
  MissionBlank,
  MissionDefinition,
} from '@/data/webMissions';
import {
  CheckSvg,
  ChevronRightSvg,
  CodeBracketsSvg,
  InfoCircleSvg,
  LockSvg,
  PencilSvg,
} from './icons';

interface CodePanelProps {
  mission: MissionDefinition;
  blanksValues: Record<string, string>;
  onChangeBlank: (blankId: string, value: string) => void;
  saveStatusText?: string;
}

export default function CodePanel({
  mission,
  blanksValues,
  onChangeBlank,
  saveStatusText = 'Saved',
}: CodePanelProps) {
  const [expandedFolds, setExpandedFolds] = useState<Record<number, boolean>>({});

  const toggleFold = (index: number) => {
    setExpandedFolds((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const blankMap: Record<string, MissionBlank> = {};
  for (const b of mission.blanks) {
    blankMap[b.id] = b;
  }

  const renderToken = (token: CodeToken, key: number) => {
    switch (token.type) {
      case 'tag':
        return (
          <span key={key} className="text-[#38BDF8]">
            {token.text}
          </span>
        );
      case 'attr':
        return (
          <span key={key} className="text-[#FFA62B]">
            {token.text}
          </span>
        );
      case 'string':
        return (
          <span key={key} className="text-[#34D399]">
            {token.text}
          </span>
        );
      case 'comment':
        return (
          <span key={key} className="text-[#7885B2] italic">
            {token.text}
          </span>
        );
      case 'plain':
        return (
          <span key={key} className="text-[#F4F6FF]">
            {token.text}
          </span>
        );
      case 'blank': {
        const meta = blankMap[token.blankId];
        if (!meta) return null;
        const val = blanksValues[meta.id] ?? '';
        const widthCh = Math.max(meta.placeholder.length + 3, val.length + 3, 10);

        return (
          <input
            key={key}
            type="text"
            value={val}
            maxLength={meta.maxLength}
            placeholder={meta.placeholder}
            aria-label={meta.ariaLabel}
            onChange={(e) => {
              const next = e.target.value;
              if (meta.allowedChars && !meta.allowedChars.test(next)) return;
              onChangeBlank(meta.id, next);
            }}
            style={{ width: `${Math.min(widthCh, 24)}ch` }}
            className="mx-1 px-2.5 py-1 min-h-[34px] rounded-lg bg-[#1A2547] border border-[#3B4E8A] focus:border-[#FFA62B] focus:outline-none focus:ring-2 focus:ring-[#FFA62B]/40 text-[#F4F6FF] placeholder-[#7C8AB8] font-code text-sm transition-colors"
          />
        );
      }
      default:
        return null;
    }
  };

  const renderCodeLine = (line: CodeLine) => (
    <div
      key={line.lineNumber}
      className="flex items-center gap-3 py-1 px-2 font-code text-sm leading-relaxed"
    >
      <span className="w-6 text-right text-[#62709E] select-none shrink-0 text-xs">
        {line.lineNumber}
      </span>
      <div
        className="flex flex-wrap items-center"
        style={{ paddingLeft: `${line.indent * 16}px` }}
      >
        {line.tokens.map((tok, i) => renderToken(tok, i))}
      </div>
    </div>
  );

  return (
    <section
      aria-label="HTML code editor"
      className="flex flex-col justify-between h-full bg-[#121A33] border border-[#26325A] rounded-[24px] overflow-hidden"
    >
      <div>
        {/* File Tabs Header */}
        <div className="px-4 py-3 border-b border-[#26325A] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Code files">
            <button
              type="button"
              role="tab"
              aria-selected="true"
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#0B1020] border border-[#26325A] text-[#F4F6FF] font-heading text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <CodeBracketsSvg size={15} className="text-[#38BDF8]" />
              <span>HTML</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected="false"
              aria-disabled="true"
              disabled={mission.lockedTabs.css}
              title="Unlocks in a later class"
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-[#7C8AB8] font-heading text-sm font-semibold inline-flex items-center gap-1.5 opacity-75 cursor-not-allowed"
            >
              {mission.lockedTabs.css && <LockSvg size={13} />}
              <span>CSS</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected="false"
              aria-disabled="true"
              disabled={mission.lockedTabs.js}
              title="Unlocks in a later class"
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-[#7C8AB8] font-heading text-sm font-semibold inline-flex items-center gap-1.5 opacity-75 cursor-not-allowed"
            >
              {mission.lockedTabs.js && <LockSvg size={13} />}
              <span>JavaScript</span>
            </button>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-body font-bold text-[#34D399]">
            <CheckSvg size={13} />
            <span>{saveStatusText}</span>
          </span>
        </div>

        {/* Code Body */}
        <div className="p-4 space-y-2.5 overflow-x-auto">
          {mission.codeTemplate.map((section, idx) => {
            if (section.type === 'line') {
              return <div key={idx}>{section.lines.map(renderCodeLine)}</div>;
            }

            if (section.type === 'fold') {
              const isExpanded = !!expandedFolds[idx];
              return (
                <div key={idx} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => toggleFold(idx)}
                    aria-expanded={isExpanded}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#0B1020]/70 hover:bg-[#0B1020] border border-[#26325A] text-[#A9B4DA] font-body text-sm font-semibold flex items-center gap-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFA62B]"
                  >
                    <ChevronRightSvg
                      size={15}
                      className={`text-[#7C8AB8] transition-transform shrink-0 ${
                        isExpanded ? 'rotate-90' : ''
                      }`}
                    />
                    <span>{section.label}</span>
                  </button>
                  {isExpanded && (
                    <div className="rounded-2xl bg-[#0B1020]/50 border border-[#26325A]/70 py-2">
                      {section.lines.map(renderCodeLine)}
                    </div>
                  )}
                </div>
              );
            }

            // "Your turn" dashed orange zone
            return (
              <div
                key={idx}
                className="rounded-[20px] border-2 border-dashed border-[#FFA62B]/80 bg-[#0B1020]/60 p-3 space-y-1"
              >
                {section.label && (
                  <div className="px-2 pb-1.5 flex items-center gap-1.5 text-xs font-heading font-bold text-[#FFA62B]">
                    <PencilSvg size={13} />
                    <span>{section.label}</span>
                  </div>
                )}
                {section.lines.map(renderCodeLine)}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom "What does this do?" strip */}
      <div className="mx-4 mb-4 px-4 py-3 rounded-2xl bg-[#0B1020]/70 border border-[#26325A] flex items-start gap-2.5">
        <InfoCircleSvg size={16} className="text-[#A9B4DA] shrink-0 mt-0.5" />
        <p className="font-body text-sm text-[#A9B4DA] leading-snug">
          {mission.whatDoesThisDo}
        </p>
      </div>
    </section>
  );
}
