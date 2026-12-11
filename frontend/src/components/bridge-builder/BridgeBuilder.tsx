'use client';

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Truck, Plus, Minus, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import GameShell, { awardBrainGamePoints, gameAudio } from '@/components/brain-games/GameShell';

interface BridgeLevel {
  level: number;
  title: string;
  vehicleEmoji: string;
  vehicleName: string;
  vehicleWeight: number;
  beamCapacity: number;
  requireSymmetry: boolean;
  hint: string;
}

const LEVELS: BridgeLevel[] = [
  {
    level: 1,
    title: 'Delivery Van Crossing',
    vehicleEmoji: '🚐',
    vehicleName: 'Delivery Van',
    vehicleWeight: 60,
    beamCapacity: 20,
    requireSymmetry: false,
    hint: 'Each beam holds 20 kg. 3 × 20 = 60 kg! Place at least 3 beams.',
  },
  {
    level: 2,
    title: 'School Bus Balance',
    vehicleEmoji: '🚌',
    vehicleName: 'School Bus',
    vehicleWeight: 100,
    beamCapacity: 25,
    requireSymmetry: true,
    hint: '4 × 25 = 100 kg! Place 2 beams on the Left side and 2 beams on the Right side for symmetry.',
  },
  {
    level: 3,
    title: 'Fire Truck Rescue',
    vehicleEmoji: '🚒',
    vehicleName: 'Fire Truck',
    vehicleWeight: 120,
    beamCapacity: 20,
    requireSymmetry: true,
    hint: '120 ÷ 20 = 6 beams total! Put 3 on the Left and 3 on the Right.',
  },
  {
    level: 4,
    title: 'Cargo Lorry',
    vehicleEmoji: '🚚',
    vehicleName: 'Cargo Lorry',
    vehicleWeight: 180,
    beamCapacity: 30,
    requireSymmetry: true,
    hint: '6 × 30 = 180 kg! Balance 3 beams on the Left and 3 on the Right.',
  },
  {
    level: 5,
    title: 'Express Train Bridge',
    vehicleEmoji: '🚂',
    vehicleName: 'Express Train',
    vehicleWeight: 240,
    beamCapacity: 30,
    requireSymmetry: true,
    hint: '8 × 30 = 240 kg! Place 4 beams on the Left and 4 beams on the Right.',
  },
];

export default function BridgeBuilder() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [leftBeams, setLeftBeams] = useState(1);
  const [rightBeams, setRightBeams] = useState(1);
  const [drivingState, setDrivingState] = useState<'idle' | 'driving' | 'crossed' | 'wobbled'>('idle');
  const [feedback, setFeedback] = useState('Add steel beams to match the vehicle weight, then click TEST BRIDGE!');
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [stars, setStars] = useState(0);
  const [muted, setMuted] = useState(false);

  const current = LEVELS[levelIdx];
  const totalBeams = leftBeams + rightBeams;
  const totalCapacity = totalBeams * current.beamCapacity;
  const isBalanced = !current.requireSymmetry || leftBeams === rightBeams;

  const resetLevel = () => {
    setLeftBeams(1);
    setRightBeams(1);
    setDrivingState('idle');
    setFeedback('Add steel beams to match the vehicle weight, then click TEST BRIDGE!');
  };

  const selectLevel = (lvl: number) => {
    setLevelIdx(lvl - 1);
    setLeftBeams(1);
    setRightBeams(1);
    setDrivingState('idle');
    setFeedback('Calculate the beams needed and test the bridge!');
  };

  const handleTest = () => {
    if (drivingState === 'driving') return;
    setDrivingState('driving');
    gameAudio.playStep();

    setTimeout(() => {
      const strongEnough = totalCapacity >= current.vehicleWeight;
      if (strongEnough && isBalanced) {
        setDrivingState('crossed');
        setFeedback(`Success! ${totalBeams} × ${current.beamCapacity} kg = ${totalCapacity} kg held the ${current.vehicleName}!`);
        gameAudio.playSuccess();
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
        if (!completedLevels.includes(current.level)) {
          setCompletedLevels((prev) => [...prev, current.level]);
          setStars((s) => s + 20);
          awardBrainGamePoints(20);
        }
      } else {
        setDrivingState('wobbled');
        if (!strongEnough) {
          setFeedback(`Bridge too weak (${totalCapacity} kg < ${current.vehicleWeight} kg)! Add more beams.`);
        } else {
          setFeedback(`Bridge is lopsided! Make Left (${leftBeams}) equal Right (${rightBeams}) for symmetry.`);
        }
        gameAudio.playBump();
      }
    }, 900);
  };

  return (
    <GameShell
      title="Bridge Builder"
      icon="🌉"
      subtitle={`Bridge ${current.level}: ${current.title} — Multiplication & Structural Balance`}
      accentGradient="from-amber-500 via-orange-500 to-rose-500"
      bgGradient="bg-gradient-to-br from-amber-100 via-orange-50 to-sky-100"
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
      {/* Animated River & Bridge Arena */}
      <div className="relative rounded-3xl overflow-hidden border-4 border-sky-200 bg-gradient-to-b from-sky-200 via-sky-100 to-cyan-200 h-64 sm:h-72 flex flex-col justify-end shadow-inner">
        {/* Drifting Clouds */}
        <div className="absolute top-4 left-10 text-4xl opacity-80 animate-pulse">☁️</div>
        <div className="absolute top-7 right-16 text-5xl opacity-70 animate-pulse" style={{ animationDelay: '0.6s' }}>☁️</div>

        {/* Vehicle */}
        <div
          className={`absolute bottom-[86px] z-20 text-5xl transition-all duration-1000 ease-in-out ${
            drivingState === 'wobbled' ? 'animate-bounce' : ''
          }`}
          style={{
            left:
              drivingState === 'idle'
                ? '6%'
                : drivingState === 'driving'
                  ? '46%'
                  : drivingState === 'crossed'
                    ? '84%'
                    : '22%',
          }}
        >
          <span className="inline-block scale-x-[-1] drop-shadow-md">{current.vehicleEmoji}</span>
        </div>

        {/* Bridge Deck + Left/Right Support Beams */}
        <div className="relative z-10 flex items-end justify-between w-full">
          {/* Left Cliff */}
          <div className="w-[18%] h-24 bg-gradient-to-b from-emerald-500 to-emerald-700 border-t-4 border-emerald-400 rounded-tr-2xl" />

          {/* Bridge Span */}
          <div
            className={`w-[64%] flex flex-col items-center transition-transform duration-300 ${
              drivingState === 'wobbled' ? 'rotate-2' : ''
            }`}
          >
            <div className="w-full h-4 bg-slate-800 border-y-2 border-amber-400 rounded-sm shadow-md" />
            <div className="w-full flex justify-between px-4 py-1.5 bg-amber-900/15">
              {/* Left Beams */}
              <div className="flex gap-1.5 items-center">
                {Array.from({ length: leftBeams }, (_, i) => (
                  <div
                    key={i}
                    className="w-4 h-12 rounded-md bg-gradient-to-b from-amber-400 to-orange-600 border-2 border-white shadow-sm animate-fadeIn"
                    title={`${current.beamCapacity} kg`}
                  />
                ))}
              </div>
              {/* Right Beams */}
              <div className="flex gap-1.5 items-center">
                {Array.from({ length: rightBeams }, (_, i) => (
                  <div
                    key={i}
                    className="w-4 h-12 rounded-md bg-gradient-to-b from-amber-400 to-orange-600 border-2 border-white shadow-sm animate-fadeIn"
                    title={`${current.beamCapacity} kg`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Cliff */}
          <div className="w-[18%] h-24 bg-gradient-to-b from-emerald-500 to-emerald-700 border-t-4 border-emerald-400 rounded-tl-2xl" />
        </div>

        {/* Flowing Animated River */}
        <div className="w-full h-10 bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-500 flex items-center justify-around text-white/70 text-xs font-black tracking-widest animate-pulse">
          <span>〰️</span>
          <span>〰️</span>
          <span>〰️</span>
          <span>〰️</span>
        </div>
      </div>

      {/* Math & Controls Row */}
      <div className="grid md:grid-cols-3 gap-4 items-center">
        {/* Left Supports */}
        <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-black uppercase text-slate-500">Left Beams</div>
            <div className="text-xl font-black text-slate-900">{leftBeams} beams</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (leftBeams > 0) {
                  setLeftBeams((b) => b - 1);
                  setDrivingState('idle');
                  gameAudio.playStep();
                }
              }}
              className="w-9 h-9 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
            >
              <Minus size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (leftBeams < 6) {
                  setLeftBeams((b) => b + 1);
                  setDrivingState('idle');
                  gameAudio.playPop();
                }
              }}
              className="w-9 h-9 rounded-xl bg-amber-400 border-2 border-amber-500 text-slate-950 flex items-center justify-center hover:bg-amber-300 cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Live Multiplication Equation */}
        <div className="bg-indigo-50 rounded-2xl border-2 border-indigo-200 p-4 text-center">
          <div className="text-[11px] font-black uppercase text-indigo-700">
            Target: {current.vehicleWeight} kg {current.requireSymmetry ? '• Must be Balanced!' : ''}
          </div>
          <div className="text-lg font-black text-slate-900 mt-0.5">
            {totalBeams} &times; {current.beamCapacity} kg ={' '}
            <span className={totalCapacity >= current.vehicleWeight ? 'text-emerald-600' : 'text-rose-600'}>
              {totalCapacity} kg
            </span>
          </div>
        </div>

        {/* Right Supports */}
        <div className="bg-slate-50 rounded-2xl border-2 border-slate-200 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-black uppercase text-slate-500">Right Beams</div>
            <div className="text-xl font-black text-slate-900">{rightBeams} beams</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (rightBeams > 0) {
                  setRightBeams((b) => b - 1);
                  setDrivingState('idle');
                  gameAudio.playStep();
                }
              }}
              className="w-9 h-9 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
            >
              <Minus size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                if (rightBeams < 6) {
                  setRightBeams((b) => b + 1);
                  setDrivingState('idle');
                  gameAudio.playPop();
                }
              }}
              className="w-9 h-9 rounded-xl bg-amber-400 border-2 border-amber-500 text-slate-950 flex items-center justify-center hover:bg-amber-300 cursor-pointer"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Feedback & Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <div className="text-xs sm:text-sm font-bold text-slate-700 flex items-center gap-2">
          <Sparkles size={16} className="text-amber-500 shrink-0" />
          <span>{feedback}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleTest}
            disabled={drivingState === 'driving'}
            className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black text-sm uppercase tracking-wider shadow-[0_4px_0_#c2410c] active:translate-y-0.5 active:shadow-none flex items-center gap-2 cursor-pointer"
          >
            <Truck size={18} />
            <span>{drivingState === 'driving' ? 'Testing...' : 'Test Bridge!'}</span>
          </button>

          {drivingState === 'crossed' && levelIdx < LEVELS.length - 1 && (
            <button
              type="button"
              onClick={() => selectLevel(levelIdx + 2)}
              className="px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer animate-bounce"
            >
              <ShieldCheck size={15} />
              <span>Next Bridge</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </GameShell>
  );
}
