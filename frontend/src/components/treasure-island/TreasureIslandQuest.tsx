'use client';

import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Play, Trash2, ArrowRight, Sparkles, Compass } from 'lucide-react';
import GameShell, { awardBrainGamePoints, gameAudio } from '@/components/brain-games/GameShell';

type Cmd = 'F' | 'R' | 'L' | 'F1';
type Dir = 0 | 1 | 2 | 3; // 0: Right, 1: Down, 2: Left, 3: Up

interface IslandLevel {
  level: number;
  title: string;
  size: number;
  start: { x: number; y: number; dir: Dir };
  gems: { x: number; y: number }[];
  rocks: { x: number; y: number }[];
  maxMainSteps: number;
  hint: string;
}

const LEVELS: IslandLevel[] = [
  {
    level: 1,
    title: 'Gem Line Cove',
    size: 5,
    start: { x: 0, y: 2, dir: 0 },
    gems: [
      { x: 2, y: 2 },
      { x: 4, y: 2 },
    ],
    rocks: [{ x: 2, y: 0 }, { x: 3, y: 4 }],
    maxMainSteps: 4,
    hint: 'Put Forward + Forward inside Power Move F1, then call F1 twice in Main!',
  },
  {
    level: 2,
    title: 'L-Turn Lagoon',
    size: 5,
    start: { x: 0, y: 0, dir: 0 },
    gems: [
      { x: 2, y: 0 },
      { x: 2, y: 2 },
    ],
    rocks: [{ x: 1, y: 2 }, { x: 4, y: 3 }],
    maxMainSteps: 4,
    hint: 'Put F, F, Turn Right in F1! Calling F1 twice takes you right and then down!',
  },
  {
    level: 3,
    title: 'Staircase Reef',
    size: 5,
    start: { x: 0, y: 4, dir: 3 },
    gems: [
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 1 },
    ],
    rocks: [{ x: 0, y: 1 }, { x: 4, y: 4 }],
    maxMainSteps: 5,
    hint: 'Make a stair-step Power Move F1: Forward, Turn Right, Forward, Turn Left. Call F1 three times!',
  },
  {
    level: 4,
    title: 'Square Atoll',
    size: 5,
    start: { x: 1, y: 1, dir: 0 },
    gems: [
      { x: 3, y: 1 },
      { x: 3, y: 3 },
      { x: 1, y: 3 },
    ],
    rocks: [{ x: 2, y: 2 }],
    maxMainSteps: 4,
    hint: 'F1 = F, F, Turn Right! Call F1 three times to walk around the center rock.',
  },
  {
    level: 5,
    title: 'Captain’s Grand Vault',
    size: 5,
    start: { x: 0, y: 0, dir: 0 },
    gems: [
      { x: 2, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 2 },
      { x: 4, y: 4 },
    ],
    rocks: [{ x: 2, y: 2 }, { x: 1, y: 3 }],
    maxMainSteps: 5,
    hint: 'Put F, F in F1. Main: F1, F1, Turn Right, F1, F1!',
  },
];

const CMD_META: Record<Cmd, { label: string; badge: string; cls: string }> = {
  F: { label: 'Move', badge: '⬆️', cls: 'bg-sky-500 text-white border-sky-600' },
  R: { label: 'Right', badge: '↪️', cls: 'bg-amber-400 text-slate-950 border-amber-500' },
  L: { label: 'Left', badge: '↩️', cls: 'bg-purple-500 text-white border-purple-600' },
  F1: { label: 'Power F1', badge: '⚡', cls: 'bg-emerald-500 text-white border-emerald-600' },
};

const DIR_ROTATION = [0, 90, 180, 270];

export default function TreasureIslandQuest() {
  const [levelIdx, setLevelIdx] = useState(0);
  const current = LEVELS[levelIdx];

  const [fnQueue, setFnQueue] = useState<Exclude<Cmd, 'F1'>[]>(['F', 'F']);
  const [mainQueue, setMainQueue] = useState<Cmd[]>([]);
  const [player, setPlayer] = useState(current.start);
  const [collected, setCollected] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState('Build your reusable Power Move (F1), then call it in Main!');
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [stars, setStars] = useState(0);
  const [muted, setMuted] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const resetRunOnly = (lvl = current) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
    setPlayer(lvl.start);
    setCollected([]);
    setSolved(false);
  };

  const resetLevel = () => {
    resetRunOnly();
    setMainQueue([]);
    setFeedback('Build your reusable Power Move (F1), then call it in Main!');
  };

  const selectLevel = (lvlNum: number) => {
    const nextLvl = LEVELS[lvlNum - 1];
    setLevelIdx(lvlNum - 1);
    resetRunOnly(nextLvl);
    setMainQueue([]);
    setFnQueue(['F', 'F']);
    setFeedback(`Level ${lvlNum}: Collect all gems using Main + Power Move F1!`);
  };

  const runProgram = () => {
    if (isRunning || mainQueue.length === 0) return;
    resetRunOnly();
    setIsRunning(true);

    // Expand F1 calls
    const expanded: Exclude<Cmd, 'F1'>[] = [];
    for (const c of mainQueue) {
      if (c === 'F1') expanded.push(...fnQueue);
      else expanded.push(c);
    }

    if (expanded.length === 0) {
      setIsRunning(false);
      setFeedback('Your Power Move F1 is empty! Add blocks to F1 first.');
      return;
    }

    let pos = { ...current.start };
    const found = new Set<string>();
    let stepIdx = 0;

    timerRef.current = setInterval(() => {
      if (stepIdx >= expanded.length) {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsRunning(false);
        if (found.size === current.gems.length) {
          setSolved(true);
          setFeedback(`Treasure Found! You collected all ${current.gems.length} gems using functions!`);
          gameAudio.playSuccess();
          confetti({ particleCount: 95, spread: 80, origin: { y: 0.6 } });
          if (!completedLevels.includes(current.level)) {
            setCompletedLevels((prev) => [...prev, current.level]);
            setStars((s) => s + 20);
            awardBrainGamePoints(20);
          }
        } else {
          setFeedback(`Collected ${found.size}/${current.gems.length} gems. Adjust F1 or Main and try again!`);
          gameAudio.playBump();
        }
        return;
      }

      const cmd = expanded[stepIdx];
      stepIdx += 1;

      if (cmd === 'R') {
        pos = { ...pos, dir: ((pos.dir + 1) % 4) as Dir };
        gameAudio.playStep();
      } else if (cmd === 'L') {
        pos = { ...pos, dir: ((pos.dir + 3) % 4) as Dir };
        gameAudio.playStep();
      } else if (cmd === 'F') {
        const dx = pos.dir === 0 ? 1 : pos.dir === 2 ? -1 : 0;
        const dy = pos.dir === 1 ? 1 : pos.dir === 3 ? -1 : 0;
        const nx = pos.x + dx;
        const ny = pos.y + dy;
        const hitRock = current.rocks.some((r) => r.x === nx && r.y === ny);
        if (nx < 0 || ny < 0 || nx >= current.size || ny >= current.size || hitRock) {
          if (timerRef.current) clearInterval(timerRef.current);
          setIsRunning(false);
          setFeedback('Bonk! Watch out for rocks and the ocean edge!');
          gameAudio.playBump();
          return;
        }
        pos = { ...pos, x: nx, y: ny };
        gameAudio.playStep();
        const gemHit = current.gems.find((g) => g.x === nx && g.y === ny);
        if (gemHit) {
          found.add(`${nx},${ny}`);
          setCollected(Array.from(found));
          gameAudio.playPop();
        }
      }
      setPlayer({ ...pos });
    }, 340);
  };

  return (
    <GameShell
      title="Treasure Island Quest"
      icon="🗺️"
      subtitle={`Island ${current.level}: ${current.title} — Functions & Code Reuse`}
      accentGradient="from-teal-500 via-emerald-500 to-amber-500"
      bgGradient="bg-gradient-to-br from-cyan-100 via-teal-50 to-amber-100"
      level={current.level}
      totalLevels={LEVELS.length}
      completedLevels={completedLevels}
      stars={stars}
      muted={muted}
      onToggleMute={() => {
        const next = !muted;
        setMuted(next);
        gameAudio.muted = next;
      }}
      onSelectLevel={selectLevel}
      onReset={resetLevel}
      hint={current.hint}
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Animated Island Grid */}
        <div className="lg:col-span-6 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-3xl p-4 sm:p-6 border-4 border-cyan-300 shadow-inner">
          <div
            className="grid gap-1.5 mx-auto max-w-[340px] aspect-square bg-amber-100/95 p-2.5 rounded-2xl border-4 border-amber-300 shadow-xl"
            style={{ gridTemplateColumns: `repeat(${current.size}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: current.size * current.size }, (_, idx) => {
              const x = idx % current.size;
              const y = Math.floor(idx / current.size);
              const isPlayer = player.x === x && player.y === y;
              const isRock = current.rocks.some((r) => r.x === x && r.y === y);
              const isGem = current.gems.some((g) => g.x === x && g.y === y) && !collected.includes(`${x},${y}`);

              return (
                <div
                  key={idx}
                  className={`rounded-xl flex items-center justify-center text-2xl relative border transition-all ${
                    isRock
                      ? 'bg-slate-300 border-slate-400'
                      : 'bg-amber-50 border-amber-200/80'
                  }`}
                >
                  {isRock && <span>🪨</span>}
                  {isGem && <span className="animate-bounce">💎</span>}
                  {isPlayer && (
                    <div
                      className="transition-transform duration-300 text-2xl sm:text-3xl drop-shadow"
                      style={{ transform: `rotate(${DIR_ROTATION[player.dir]}deg)` }}
                    >
                      🧭
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-3 text-center text-white text-xs font-black flex items-center justify-center gap-2">
            <Compass size={14} className="animate-spin" style={{ animationDuration: '6s' }} />
            <span>Gems Collected: {collected.length} / {current.gems.length}</span>
          </div>
        </div>

        {/* Function F1 + Main Program Builder */}
        <div className="lg:col-span-6 space-y-4">
          {/* Power Move F1 */}
          <div className="bg-emerald-50 rounded-3xl border-2 border-emerald-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-black uppercase text-emerald-900">
                ⚡ Power Move Function (F1) — Max 4 blocks
              </div>
              <button
                type="button"
                onClick={() => setFnQueue([])}
                disabled={isRunning}
                className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} /> Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 min-h-[40px] p-2 rounded-xl bg-white border border-emerald-200">
              {fnQueue.length === 0 ? (
                <span className="text-xs text-slate-400 font-semibold self-center">Add steps to F1...</span>
              ) : (
                fnQueue.map((c, i) => (
                  <span key={i} className={`px-2.5 py-1 rounded-lg text-xs font-black border ${CMD_META[c].cls}`}>
                    {CMD_META[c].badge} {CMD_META[c].label}
                  </span>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {(['F', 'R', 'L'] as const).map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    if (fnQueue.length < 4) {
                      setFnQueue((q) => [...q, cmd]);
                      gameAudio.playPop();
                    }
                  }}
                  disabled={isRunning}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer hover:scale-105 transition-transform ${CMD_META[cmd].cls}`}
                >
                  + {CMD_META[cmd].badge} {CMD_META[cmd].label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Program */}
          <div className="bg-slate-50 rounded-3xl border-2 border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-black uppercase text-slate-700">
                Main Program ({mainQueue.length}/{current.maxMainSteps} slots)
              </div>
              <button
                type="button"
                onClick={() => setMainQueue([])}
                disabled={isRunning}
                className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} /> Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 min-h-[42px] p-2 rounded-xl bg-white border border-slate-200">
              {mainQueue.length === 0 ? (
                <span className="text-xs text-slate-400 font-semibold self-center">Add moves or ⚡ Power F1...</span>
              ) : (
                mainQueue.map((c, i) => (
                  <span key={i} className={`px-2.5 py-1 rounded-lg text-xs font-black border ${CMD_META[c].cls}`}>
                    {CMD_META[c].badge} {CMD_META[c].label}
                  </span>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {(['F', 'R', 'L', 'F1'] as const).map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => {
                    if (mainQueue.length < current.maxMainSteps) {
                      setMainQueue((q) => [...q, cmd]);
                      gameAudio.playPop();
                    }
                  }}
                  disabled={isRunning}
                  className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer hover:scale-105 transition-transform ${CMD_META[cmd].cls}`}
                >
                  + {CMD_META[cmd].badge} {CMD_META[cmd].label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2">
            <Sparkles size={15} className="text-amber-500 shrink-0" />
            <span>{feedback}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={runProgram}
              disabled={isRunning || mainQueue.length === 0}
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-black text-sm uppercase tracking-wider shadow-[0_4px_0_#0f766e] active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Play size={16} className="fill-white" />
              <span>{isRunning ? 'Exploring...' : 'Run Quest!'}</span>
            </button>

            {solved && levelIdx < LEVELS.length - 1 && (
              <button
                type="button"
                onClick={() => selectLevel(levelIdx + 2)}
                className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer animate-bounce"
              >
                <span>Next Island</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
