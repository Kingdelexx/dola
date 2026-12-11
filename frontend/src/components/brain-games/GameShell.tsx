'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Star,
  Trophy,
  Lightbulb,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

// Shared Web Audio synthesizer for all Brain Developer games
class BrainGameAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq: number, duration = 0.1, type: OscillatorType = 'sine', volume = 0.18, endFreq?: number) {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playPop() {
    this.playTone(420, 0.08, 'triangle', 0.18, 680);
  }

  playStep() {
    this.playTone(300, 0.07, 'triangle', 0.15, 480);
  }

  playBump() {
    this.playTone(220, 0.22, 'sine', 0.2, 110);
  }

  playLaunch() {
    if (this.muted) return;
    this.playTone(120, 0.45, 'sawtooth', 0.14, 520);
  }

  playSuccess() {
    if (this.muted) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 0.18, 'triangle', 0.2), idx * 80);
    });
  }

  playDrum(kind: 'kick' | 'snare' | 'clap' | 'synth') {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'kick') {
      this.playTone(150, 0.14, 'sine', 0.3, 45);
    } else if (kind === 'snare') {
      this.playTone(240, 0.09, 'triangle', 0.2, 120);
      this.playTone(680, 0.06, 'square', 0.06, 300);
    } else if (kind === 'clap') {
      this.playTone(880, 0.07, 'square', 0.08, 440);
      setTimeout(() => this.playTone(920, 0.06, 'triangle', 0.1, 480), 25);
    } else {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }
  }
}

export const gameAudio = new BrainGameAudio();

export async function awardBrainGamePoints(pointsEarned = 20) {
  if (typeof window === 'undefined') return;
  const token = localStorage.getItem('token');
  if (!token) return;
  try {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/user/progress/`, {
      method: 'POST',
      headers: {
        Authorization: `Token ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ points_earned: pointsEarned }),
    });
  } catch {
    // Non-blocking progress sync
  }
}

interface GameShellProps {
  title: string;
  icon: string;
  subtitle: string;
  accentGradient: string;
  bgGradient: string;
  level: number;
  totalLevels: number;
  completedLevels: number[];
  stars: number;
  muted: boolean;
  onToggleMute: () => void;
  onSelectLevel: (lvl: number) => void;
  onReset: () => void;
  hint?: string;
  children: React.ReactNode;
}

export default function GameShell({
  title,
  icon,
  subtitle,
  accentGradient,
  bgGradient,
  level,
  totalLevels,
  completedLevels,
  stars,
  muted,
  onToggleMute,
  onSelectLevel,
  onReset,
  hint,
  children,
}: GameShellProps) {
  const [showHint, setShowHint] = React.useState(false);

  return (
    <div className={`min-h-screen ${bgGradient} p-3 sm:p-6 flex flex-col justify-between relative overflow-hidden`}>
      {/* Top Nav */}
      <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 mb-4 relative z-20">
        <Link
          href="/brain-developer"
          className="text-slate-700 hover:text-slate-950 font-black flex items-center gap-2 text-xs sm:text-sm bg-white/90 px-4 py-2 rounded-full border-2 border-white shadow-sm transition-all hover:scale-105"
        >
          <ArrowLeft size={16} /> Brain Developer Arcade
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-amber-100 border-2 border-amber-300 text-amber-900 px-3.5 py-1.5 rounded-full text-xs font-black shadow-xs">
            <Star size={14} className="fill-amber-500 text-amber-500 animate-pulse" />
            <span>{stars} Stars</span>
          </div>
          {hint && (
            <button
              type="button"
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-1.5 bg-white/90 hover:bg-white text-indigo-700 px-3.5 py-1.5 rounded-full text-xs font-black border-2 border-indigo-200 shadow-xs cursor-pointer transition-transform hover:scale-105"
            >
              <Lightbulb size={14} className="text-amber-500" />
              <span>Hint</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="p-2 rounded-full bg-white/90 hover:bg-white text-slate-700 border-2 border-slate-200 shadow-xs cursor-pointer transition-transform hover:rotate-90"
            title="Reset Level"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="p-2 rounded-full bg-white/90 hover:bg-white text-slate-700 border-2 border-slate-200 shadow-xs cursor-pointer"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>
      </div>

      {/* Main Card */}
      <main className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-center relative z-10">
        <div className="bg-white/95 backdrop-blur-md rounded-[2.5rem] border-4 border-white shadow-[0_20px_50px_rgba(15,23,42,0.12)] p-4 sm:p-7 space-y-5">
          {/* Header & Level Pills */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3.5">
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${accentGradient} flex items-center justify-center text-3xl shadow-lg border-2 border-white animate-bounce`}>
                {icon}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{title}</h1>
                <p className="text-xs sm:text-sm font-semibold text-slate-500">{subtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {Array.from({ length: totalLevels }, (_, i) => i + 1).map((lvl) => {
                const done = completedLevels.includes(lvl);
                const active = level === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onSelectLevel(lvl)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 border-2 transition-all cursor-pointer ${
                      active
                        ? `bg-gradient-to-r ${accentGradient} text-white border-transparent shadow-md scale-105`
                        : done
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {done && <CheckCircle2 size={12} />}
                    <span>Lvl {lvl}</span>
                  </button>
                );
              })}
              <div className="ml-1 hidden sm:flex items-center gap-1 text-xs font-black text-purple-600 bg-purple-50 px-2.5 py-1.5 rounded-xl border border-purple-200">
                <Trophy size={13} /> {completedLevels.length}/{totalLevels}
              </div>
            </div>
          </div>

          {showHint && hint && (
            <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-amber-900 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-fadeIn">
              <Lightbulb size={18} className="text-amber-500 shrink-0" />
              <span>{hint}</span>
            </div>
          )}

          {children}
        </div>
      </main>

      <footer className="text-center py-4 text-xs font-bold text-slate-600/70 relative z-10">
        DolaCode Brain Developer Arcade &bull; Visual Math, Logic &amp; Computational Thinking
      </footer>
    </div>
  );
}
