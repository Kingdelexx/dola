'use client';

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Lock, Unlock, ShieldCheck, ArrowRight, Sparkles, Cpu } from 'lucide-react';
import GameShell, { awardBrainGamePoints, gameAudio } from '@/components/brain-games/GameShell';

type SpyMode = 'binary' | 'cipher' | 'logic';

interface SpyLevel {
  level: number;
  title: string;
  mode: SpyMode;
  prompt: string;
  // binary mode
  targetNumber?: number;
  // cipher mode
  encodedWord?: string;
  shift?: number;
  answerWord?: string;
  // logic mode
  gateType?: 'AND' | 'OR' | 'NOT_A_AND_B';
  hint: string;
}

const LEVELS: SpyLevel[] = [
  {
    level: 1,
    title: 'Binary Light Bulbs',
    mode: 'binary',
    prompt: 'Computers count with 1s (ON) and 0s (OFF)! Flip the 4 binary switches (8, 4, 2, 1) to make the number 5.',
    targetNumber: 5,
    hint: '4 + 1 = 5! Turn ON the 4 switch and the 1 switch (0101).',
  },
  {
    level: 2,
    title: 'Caesar Secret Code',
    mode: 'cipher',
    prompt: 'Each letter was shifted FORWARD by +1 in the alphabet (A→B, B→C). Decode "DPEF" to unlock the vault!',
    encodedWord: 'DPEF',
    shift: 1,
    answerWord: 'CODE',
    hint: 'Shift each letter BACK by 1: D→C, P→O, E→D, F→E.',
  },
  {
    level: 3,
    title: 'AND Gate Laser Vault',
    mode: 'logic',
    prompt: 'Wire the AND Gate! An AND gate only turns GREEN when BOTH Switch A and Switch B are ON (1).',
    gateType: 'AND',
    hint: 'Turn BOTH Switch A and Switch B to ON (1).',
  },
  {
    level: 4,
    title: 'Binary Vault #11',
    mode: 'binary',
    prompt: 'Flip the 4 binary switches (8, 4, 2, 1) to build the secret code 11!',
    targetNumber: 11,
    hint: '8 + 2 + 1 = 11! Turn ON 8, 2, and 1 (1011).',
  },
  {
    level: 5,
    title: 'NOT + AND Master Lock',
    mode: 'logic',
    prompt: 'Tricky spy circuit! The vault opens only when Switch A is OFF (0) AND Switch B is ON (1).',
    gateType: 'NOT_A_AND_B',
    hint: 'Keep Switch A OFF (0) so NOT A = 1, and turn Switch B ON (1)!',
  },
];

const BIT_VALUES = [8, 4, 2, 1];

export default function SpyDecoder() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0]);
  const [cipherInput, setCipherInput] = useState('');
  const [switchA, setSwitchA] = useState(false);
  const [switchB, setSwitchB] = useState(false);

  const [unlocked, setUnlocked] = useState(false);
  const [feedback, setFeedback] = useState('Solve the puzzle to crack the spy vault!');
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [stars, setStars] = useState(0);
  const [muted, setMuted] = useState(false);

  const current = LEVELS[levelIdx];

  const resetLevel = () => {
    setBits([0, 0, 0, 0]);
    setCipherInput('');
    setSwitchA(false);
    setSwitchB(false);
    setUnlocked(false);
    setFeedback('Solve the puzzle to crack the spy vault!');
  };

  const selectLevel = (lvl: number) => {
    setLevelIdx(lvl - 1);
    setBits([0, 0, 0, 0]);
    setCipherInput('');
    setSwitchA(false);
    setSwitchB(false);
    setUnlocked(false);
    setFeedback('Solve the puzzle to crack the spy vault!');
  };

  const binaryTotal = bits.reduce((sum, b, idx) => sum + (b ? BIT_VALUES[idx] : 0), 0);

  const logicOutput =
    current.gateType === 'AND'
      ? switchA && switchB
      : current.gateType === 'OR'
        ? switchA || switchB
        : !switchA && switchB;

  const handleCheck = () => {
    let ok = false;
    if (current.mode === 'binary') {
      ok = binaryTotal === current.targetNumber;
      if (!ok) {
        setFeedback(`Your switches add up to ${binaryTotal}. Aim for ${current.targetNumber}!`);
      }
    } else if (current.mode === 'cipher') {
      ok = cipherInput.trim().toUpperCase() === current.answerWord;
      if (!ok) {
        setFeedback('Not quite! Try shifting each letter back 1 spot in the alphabet.');
      }
    } else if (current.mode === 'logic') {
      ok = logicOutput;
      if (!ok) {
        setFeedback('The laser wire is still red! Check your A and B switches.');
      }
    }

    if (ok) {
      setUnlocked(true);
      setFeedback(`Vault Unlocked! Top-secret mission ${current.level} complete!`);
      gameAudio.playSuccess();
      confetti({ particleCount: 95, spread: 80, origin: { y: 0.6 } });
      if (!completedLevels.includes(current.level)) {
        setCompletedLevels((prev) => [...prev, current.level]);
        setStars((s) => s + 20);
        awardBrainGamePoints(20);
      }
    } else {
      gameAudio.playBump();
    }
  };

  return (
    <GameShell
      title="Secret Spy Decoder"
      icon="🔐"
      subtitle={`Mission ${current.level}: ${current.title} — Binary, Ciphers & Logic Gates`}
      accentGradient="from-slate-800 via-indigo-700 to-cyan-600"
      bgGradient="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950"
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
      <div className="grid lg:grid-cols-12 gap-6 items-center">
        {/* Animated Vault Door */}
        <div className="lg:col-span-5 bg-slate-950 rounded-3xl p-6 border-4 border-slate-800 flex flex-col items-center justify-center min-h-[290px] relative overflow-hidden">
          <div
            className={`absolute inset-0 transition-opacity duration-500 ${
              unlocked
                ? 'bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.28),transparent_70%)]'
                : 'bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.18),transparent_70%)]'
            }`}
          />
          <div
            className={`w-36 h-36 rounded-full border-8 flex items-center justify-center transition-all duration-700 relative z-10 ${
              unlocked
                ? 'border-emerald-400 bg-emerald-500/20 rotate-180 scale-110 shadow-[0_0_40px_rgba(16,185,129,0.5)]'
                : 'border-cyan-500/60 bg-slate-900 shadow-[0_0_25px_rgba(6,182,212,0.3)] animate-pulse'
            }`}
          >
            {unlocked ? (
              <Unlock size={52} className="text-emerald-300 -rotate-180 transition-transform duration-700" />
            ) : (
              <Lock size={52} className="text-cyan-300" />
            )}
          </div>
          <div className="mt-5 text-center relative z-10">
            <div className={`text-xs font-black uppercase tracking-widest ${unlocked ? 'text-emerald-300' : 'text-cyan-300'}`}>
              {unlocked ? 'ACCESS GRANTED' : 'VAULT LOCKED'}
            </div>
            <p className="text-xs text-slate-300 font-semibold mt-1 max-w-xs">{feedback}</p>
          </div>
        </div>

        {/* Interactive Decoder Console */}
        <div className="lg:col-span-7 bg-slate-50 rounded-3xl border-2 border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-sm font-bold">
            {current.prompt}
          </div>

          {current.mode === 'binary' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3">
                {bits.map((bit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      const next = [...bits];
                      next[idx] = bit ? 0 : 1;
                      setBits(next);
                      gameAudio.playPop();
                    }}
                    className={`p-4 rounded-2xl border-4 flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      bit === 1
                        ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-lg -translate-y-1'
                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-2xl">{bit === 1 ? '💡' : '🔌'}</span>
                    <span className="text-xl font-black">{bit}</span>
                    <span className="text-[11px] font-black uppercase bg-black/10 px-2 py-0.5 rounded-full">
                      Value {BIT_VALUES[idx]}
                    </span>
                  </button>
                ))}
              </div>
              <div className="text-center p-3 rounded-2xl bg-white border border-slate-200 text-sm font-black text-slate-800">
                Current Binary Total: <span className="text-indigo-600 text-lg">{binaryTotal}</span>{' '}
                <span className="text-slate-400 font-mono text-xs ml-2">({bits.join('')})</span>
              </div>
            </div>
          )}

          {current.mode === 'cipher' && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                {(current.encodedWord || '').split('').map((ch, i) => (
                  <div
                    key={i}
                    className="w-14 h-16 rounded-2xl bg-slate-900 text-cyan-300 font-mono font-black text-2xl flex items-center justify-center border-2 border-cyan-500 shadow-md animate-bounce"
                    style={{ animationDelay: `${i * 120}ms`, animationDuration: '2s' }}
                  >
                    {ch}
                  </div>
                ))}
              </div>
              <input
                type="text"
                value={cipherInput}
                onChange={(e) => setCipherInput(e.target.value.toUpperCase())}
                placeholder="Type decoded 4-letter word..."
                maxLength={6}
                className="w-full px-4 py-3.5 rounded-2xl bg-white border-2 border-slate-300 focus:border-indigo-500 text-center font-mono font-black text-lg tracking-widest uppercase outline-none"
              />
            </div>
          )}

          {current.mode === 'logic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 items-center">
                <button
                  type="button"
                  onClick={() => {
                    setSwitchA(!switchA);
                    gameAudio.playPop();
                  }}
                  className={`p-4 rounded-2xl border-4 font-black text-sm transition-all cursor-pointer ${
                    switchA ? 'bg-emerald-500 border-emerald-600 text-white shadow-md' : 'bg-white border-slate-300 text-slate-700'
                  }`}
                >
                  <div>Switch A</div>
                  <div className="text-2xl mt-1">{switchA ? 'ON (1)' : 'OFF (0)'}</div>
                </button>

                <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900 text-white border-2 border-slate-700">
                  <Cpu size={22} className={logicOutput ? 'text-emerald-400 animate-spin' : 'text-rose-400'} />
                  <span className="text-[11px] font-black mt-1">
                    {current.gateType === 'NOT_A_AND_B' ? 'NOT A & B' : `${current.gateType} GATE`}
                  </span>
                  <span className={`text-[10px] font-bold mt-0.5 ${logicOutput ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {logicOutput ? 'SIGNAL: 1' : 'SIGNAL: 0'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSwitchB(!switchB);
                    gameAudio.playPop();
                  }}
                  className={`p-4 rounded-2xl border-4 font-black text-sm transition-all cursor-pointer ${
                    switchB ? 'bg-emerald-500 border-emerald-600 text-white shadow-md' : 'bg-white border-slate-300 text-slate-700'
                  }`}
                >
                  <div>Switch B</div>
                  <div className="text-2xl mt-1">{switchB ? 'ON (1)' : 'OFF (0)'}</div>
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleCheck}
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-sm uppercase tracking-wider shadow-[0_4px_0_#1e3a8a] active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck size={18} />
              <span>Unlock Vault</span>
            </button>

            {unlocked && levelIdx < LEVELS.length - 1 && (
              <button
                type="button"
                onClick={() => selectLevel(levelIdx + 2)}
                className="px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer animate-bounce"
              >
                <Sparkles size={15} />
                <span>Next Mission</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
