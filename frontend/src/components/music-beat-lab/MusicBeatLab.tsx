'use client';

import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Play, Square, Music, Sparkles, ArrowRight, Repeat } from 'lucide-react';
import GameShell, { awardBrainGamePoints, gameAudio } from '@/components/brain-games/GameShell';

type TrackId = 'kick' | 'snare' | 'clap' | 'synth';

interface BeatLevel {
  level: number;
  title: string;
  tempoMs: number;
  target: Record<TrackId, number[]>; // 8 steps (0 or 1)
  hint: string;
}

const TRACKS: { id: TrackId; label: string; emoji: string; color: string; activeBg: string }[] = [
  { id: 'kick', label: 'Bass Kick', emoji: '🥁', color: 'text-rose-700', activeBg: 'bg-rose-500 border-rose-600 shadow-rose-300' },
  { id: 'snare', label: 'Snare Snap', emoji: '⚡', color: 'text-amber-700', activeBg: 'bg-amber-400 border-amber-500 shadow-amber-200' },
  { id: 'clap', label: 'Hand Clap', emoji: '👏', color: 'text-sky-700', activeBg: 'bg-sky-500 border-sky-600 shadow-sky-300' },
  { id: 'synth', label: 'Star Synth', emoji: '🎹', color: 'text-purple-700', activeBg: 'bg-purple-500 border-purple-600 shadow-purple-300' },
];

const LEVELS: BeatLevel[] = [
  {
    level: 1,
    title: 'Steady Heartbeat',
    tempoMs: 360,
    target: {
      kick: [1, 0, 1, 0, 1, 0, 1, 0],
      snare: [0, 0, 0, 0, 0, 0, 0, 0],
      clap: [0, 1, 0, 1, 0, 1, 0, 1],
      synth: [0, 0, 0, 0, 0, 0, 0, 0],
    },
    hint: 'Put Bass Kick on odd beats (1, 3, 5, 7) and Hand Clap on even beats (2, 4, 6, 8)!',
  },
  {
    level: 2,
    title: 'Robot Groove',
    tempoMs: 330,
    target: {
      kick: [1, 0, 0, 0, 1, 0, 0, 0],
      snare: [0, 0, 1, 0, 0, 0, 1, 0],
      clap: [0, 0, 0, 0, 0, 0, 0, 0],
      synth: [1, 0, 1, 0, 1, 0, 1, 0],
    },
    hint: 'Notice the 4-beat repeat loop! Kick on 1 & 5, Snare on 3 & 7, and Synth every other beat.',
  },
  {
    level: 3,
    title: 'Afrobeat Bounce',
    tempoMs: 300,
    target: {
      kick: [1, 0, 0, 1, 0, 0, 1, 0],
      snare: [0, 0, 1, 0, 0, 1, 0, 0],
      clap: [0, 1, 0, 0, 1, 0, 0, 1],
      synth: [0, 0, 0, 0, 0, 0, 0, 0],
    },
    hint: 'A classic syncopated pattern! Watch the highlighted target dots and match each row.',
  },
  {
    level: 4,
    title: 'Starship Pop',
    tempoMs: 280,
    target: {
      kick: [1, 0, 1, 0, 1, 0, 1, 0],
      snare: [0, 0, 1, 0, 0, 0, 1, 0],
      clap: [0, 0, 0, 1, 0, 0, 0, 1],
      synth: [1, 1, 0, 0, 1, 1, 0, 0],
    },
    hint: 'Double-tap Star Synth on beats 1–2 and 5–6 while keeping Kick & Snare steady.',
  },
  {
    level: 5,
    title: 'Master DJ Remix',
    tempoMs: 260,
    target: {
      kick: [1, 0, 0, 1, 1, 0, 0, 0],
      snare: [0, 0, 1, 0, 0, 0, 1, 0],
      clap: [0, 1, 0, 1, 0, 1, 0, 1],
      synth: [1, 0, 1, 0, 0, 1, 0, 1],
    },
    hint: 'All 4 instruments work together! Match each glowing target ring step-by-step.',
  },
];

const emptyGrid = (): Record<TrackId, number[]> => ({
  kick: [0, 0, 0, 0, 0, 0, 0, 0],
  snare: [0, 0, 0, 0, 0, 0, 0, 0],
  clap: [0, 0, 0, 0, 0, 0, 0, 0],
  synth: [0, 0, 0, 0, 0, 0, 0, 0],
});

export default function MusicBeatLab() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [grid, setGrid] = useState<Record<TrackId, number[]>>(emptyGrid);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playStep, setPlayStep] = useState<number>(-1);
  const [loopCount, setLoopCount] = useState<1 | 2>(1);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [stars, setStars] = useState(0);
  const [muted, setMuted] = useState(false);
  const [feedback, setFeedback] = useState('Tap the beat pads to match the glowing target rings, then hit Play!');

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const current = LEVELS[levelIdx];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const stopPlayback = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setIsPlaying(false);
    setPlayStep(-1);
  };

  const resetLevel = () => {
    stopPlayback();
    setGrid(emptyGrid());
    setFeedback('Tap the beat pads to match the glowing target rings, then hit Play!');
  };

  const selectLevel = (lvl: number) => {
    stopPlayback();
    setLevelIdx(lvl - 1);
    setGrid(emptyGrid());
    setFeedback('Match the glowing target pattern on the grid!');
  };

  const toggleCell = (track: TrackId, stepIdx: number) => {
    setGrid((prev) => {
      const nextVal = prev[track][stepIdx] ? 0 : 1;
      if (nextVal) gameAudio.playDrum(track);
      else gameAudio.playStep();
      const updated = [...prev[track]];
      updated[stepIdx] = nextVal;
      return { ...prev, [track]: updated };
    });
  };

  const checkMatch = () => {
    return TRACKS.every((t) =>
      grid[t.id].every((val, idx) => val === current.target[t.id][idx])
    );
  };

  const startPlayback = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    setIsPlaying(true);
    let step = 0;
    const totalSteps = 8 * loopCount;

    const runStep = (idx: number) => {
      const barStep = idx % 8;
      setPlayStep(barStep);
      TRACKS.forEach((t) => {
        if (grid[t.id][barStep] === 1) {
          gameAudio.playDrum(t.id);
        }
      });
    };

    runStep(0);
    timerRef.current = setInterval(() => {
      step += 1;
      if (step >= totalSteps) {
        stopPlayback();
        if (checkMatch()) {
          setFeedback(`Awesome groove! You mastered "${current.title}"!`);
          gameAudio.playSuccess();
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
          if (!completedLevels.includes(current.level)) {
            setCompletedLevels((prev) => [...prev, current.level]);
            setStars((s) => s + 20);
            awardBrainGamePoints(20);
          }
        } else {
          setFeedback('Nice beat! Check the glowing target rings to match the exact pattern.');
        }
        return;
      }
      runStep(step);
    }, current.tempoMs);
  };

  return (
    <GameShell
      title="Music Beat Lab"
      icon="🎵"
      subtitle={`Track ${current.level}: "${current.title}" — Patterns, Loops & Rhythm`}
      accentGradient="from-pink-500 via-rose-500 to-amber-500"
      bgGradient="bg-gradient-to-br from-rose-100 via-pink-50 to-amber-50"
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
      {/* Animated Equalizer Bars */}
      <div className="bg-slate-900 rounded-3xl p-4 sm:p-5 border-4 border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-500 to-amber-400 flex items-center justify-center text-white shadow-lg">
            <Music size={22} className={isPlaying ? 'animate-spin' : ''} />
          </div>
          <div>
            <div className="text-white font-black text-sm sm:text-base">{current.title}</div>
            <div className="text-slate-400 text-xs font-semibold">{feedback}</div>
          </div>
        </div>

        {/* Dancing Visualizer */}
        <div className="flex items-end gap-1.5 h-10 px-3">
          {Array.from({ length: 12 }, (_, i) => {
            const active = isPlaying && ((playStep + i) % 3 === 0);
            return (
              <div
                key={i}
                className={`w-2 rounded-full transition-all duration-150 ${
                  active ? 'bg-gradient-to-t from-pink-500 to-amber-300 h-9' : 'bg-slate-700 h-3'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* 8-Beat Sequencer Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[560px] space-y-2.5">
          {/* Beat Number Header */}
          <div className="grid grid-cols-9 gap-2 items-center text-center text-[11px] font-black text-slate-400 uppercase">
            <div className="text-left pl-2">Instrument</div>
            {Array.from({ length: 8 }, (_, i) => (
              <div
                key={i}
                className={`py-1 rounded-lg transition-all ${
                  playStep === i ? 'bg-pink-500 text-white scale-110 shadow-md' : 'bg-slate-100 text-slate-500'
                }`}
              >
                Beat {i + 1}
              </div>
            ))}
          </div>

          {TRACKS.map((track) => (
            <div key={track.id} className="grid grid-cols-9 gap-2 items-center">
              <div className={`flex items-center gap-2 font-black text-xs sm:text-sm pl-2 ${track.color}`}>
                <span className="text-lg">{track.emoji}</span>
                <span className="hidden sm:inline">{track.label}</span>
              </div>

              {grid[track.id].map((val, stepIdx) => {
                const isTarget = current.target[track.id][stepIdx] === 1;
                const isCurrentCol = playStep === stepIdx;
                return (
                  <button
                    key={stepIdx}
                    type="button"
                    onClick={() => toggleCell(track.id, stepIdx)}
                    className={`h-12 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-center relative ${
                      val === 1
                        ? `${track.activeBg} text-white shadow-md scale-105`
                        : isTarget
                          ? 'bg-amber-50 border-amber-400 border-dashed hover:bg-amber-100 animate-pulse'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    } ${isCurrentCol ? 'ring-4 ring-pink-300' : ''}`}
                  >
                    {val === 1 ? (
                      <Sparkles size={16} className="animate-pulse" />
                    ) : isTarget ? (
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Playback & Loop Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-600 flex items-center gap-1">
            <Repeat size={14} className="text-purple-600" /> Repeat Loop:
          </span>
          {([1, 2] as const).map((cnt) => (
            <button
              key={cnt}
              type="button"
              onClick={() => setLoopCount(cnt)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 cursor-pointer transition-all ${
                loopCount === cnt
                  ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
            >
              {cnt}x
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={startPlayback}
            className={`px-7 py-3.5 rounded-2xl font-black text-sm uppercase tracking-wider text-white shadow-lg flex items-center gap-2 cursor-pointer transition-all ${
              isPlaying
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-gradient-to-r from-pink-500 to-amber-500 hover:from-pink-400 hover:to-amber-400 shadow-[0_5px_0_#be185d] active:translate-y-1 active:shadow-none'
            }`}
          >
            {isPlaying ? <Square size={16} /> : <Play size={16} className="fill-white" />}
            <span>{isPlaying ? 'Stop Beat' : 'Play & Check!'}</span>
          </button>

          {completedLevels.includes(current.level) && levelIdx < LEVELS.length - 1 && (
            <button
              type="button"
              onClick={() => selectLevel(levelIdx + 2)}
              className="px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer animate-bounce"
            >
              <span>Next Track</span>
              <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </GameShell>
  );
}
