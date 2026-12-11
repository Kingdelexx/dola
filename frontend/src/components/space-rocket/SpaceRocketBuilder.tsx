'use client';

import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Rocket, Compass, Flame, ArrowRight, Sparkles } from 'lucide-react';
import GameShell, { awardBrainGamePoints, gameAudio } from '@/components/brain-games/GameShell';

interface RocketLevel {
  level: number;
  name: string;
  planetEmoji: string;
  planetName: string;
  targetAngle: number;
  angleTolerance: number;
  targetThrust: number;
  thrustTolerance: number;
  planetX: number; // percentage 0-100
  planetY: number; // percentage 0-100
  asteroid?: { x: number; y: number };
  hint: string;
}

const LEVELS: RocketLevel[] = [
  {
    level: 1,
    name: 'Moon Hop',
    planetEmoji: '🌕',
    planetName: 'Luna Moon',
    targetAngle: 45,
    angleTolerance: 10,
    targetThrust: 60,
    thrustTolerance: 15,
    planetX: 78,
    planetY: 32,
    hint: 'Set your launch angle right in the middle at 45° and thrust around 60%!',
  },
  {
    level: 2,
    name: 'Mars Orbit',
    planetEmoji: '🔴',
    planetName: 'Red Mars',
    targetAngle: 60,
    angleTolerance: 8,
    targetThrust: 75,
    thrustTolerance: 12,
    planetX: 74,
    planetY: 22,
    asteroid: { x: 46, y: 58 },
    hint: 'Mars is high up! Aim steeper at 60° and boost thrust to 75% to clear the asteroid.',
  },
  {
    level: 3,
    name: 'Ringed Saturn',
    planetEmoji: '🪐',
    planetName: 'Saturn',
    targetAngle: 30,
    angleTolerance: 8,
    targetThrust: 85,
    thrustTolerance: 10,
    planetX: 84,
    planetY: 50,
    asteroid: { x: 45, y: 30 },
    hint: 'Fly low under the asteroid! Use a 30° angle with strong 85% thrust.',
  },
  {
    level: 4,
    name: 'Ice Neptune',
    planetEmoji: '🔵',
    planetName: 'Neptune',
    targetAngle: 75,
    angleTolerance: 7,
    targetThrust: 90,
    thrustTolerance: 10,
    planetX: 66,
    planetY: 18,
    asteroid: { x: 52, y: 46 },
    hint: 'Almost straight up! Try 75° angle and 90% max power.',
  },
  {
    level: 5,
    name: 'Galaxy Star Base',
    planetEmoji: '🌟',
    planetName: 'Star Base',
    targetAngle: 50,
    angleTolerance: 6,
    targetThrust: 95,
    thrustTolerance: 8,
    planetX: 86,
    planetY: 20,
    asteroid: { x: 48, y: 48 },
    hint: 'Precision launch: 50° angle and 95% thrust to reach the distant Star Base!',
  },
];

export default function SpaceRocketBuilder() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [angle, setAngle] = useState(45);
  const [thrust, setThrust] = useState(60);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [stars, setStars] = useState(0);
  const [muted, setMuted] = useState(false);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [flightProgress, setFlightProgress] = useState(0); // 0 to 1
  const [status, setStatus] = useState<'idle' | 'countdown' | 'flying' | 'success' | 'missed'>('idle');
  const [feedback, setFeedback] = useState('Adjust your launch angle & thrust, then hit LAUNCH!');

  const animRef = useRef<number | null>(null);
  const current = LEVELS[levelIdx];

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const resetLevel = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setCountdown(null);
    setFlightProgress(0);
    setStatus('idle');
    setFeedback('Adjust your launch angle & thrust, then hit LAUNCH!');
  };

  const selectLevel = (lvl: number) => {
    setLevelIdx(lvl - 1);
    resetLevel();
  };

  // Compute rocket XY (0-100%) along the chosen trajectory at t in [0, 1]
  const getPointOnTrajectory = (t: number, ang: number, thr: number) => {
    const startX = 12;
    const startY = 82;
    const rad = (ang * Math.PI) / 180;
    const reach = 28 + (thr / 100) * 68;
    const endX = Math.min(94, startX + Math.cos(rad) * reach);
    const endY = Math.max(8, startY - Math.sin(rad) * reach * 0.95);
    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.max(4, Math.min(startY, endY) - (thr / 100) * 18);

    const x = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * ctrlX + t * t * endX;
    const y = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * ctrlY + t * t * endY;
    return { x, y };
  };

  const handleLaunch = () => {
    if (status === 'countdown' || status === 'flying') return;
    setStatus('countdown');
    setFlightProgress(0);
    setCountdown(3);
    gameAudio.playPop();

    let count = 3;
    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
        gameAudio.playPop();
      } else {
        clearInterval(timer);
        setCountdown(null);
        startFlight();
      }
    }, 450);
  };

  const startFlight = () => {
    setStatus('flying');
    gameAudio.playLaunch();
    const startTime = performance.now();
    const duration = 1250;

    const angleOk = Math.abs(angle - current.targetAngle) <= current.angleTolerance;
    const thrustOk = Math.abs(thrust - current.targetThrust) <= current.thrustTolerance;
    const isHit = angleOk && thrustOk;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      setFlightProgress(t);

      if (t < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        if (isHit) {
          setStatus('success');
          setFeedback(`Bullseye! You landed on ${current.planetName} at ${angle}°!`);
          gameAudio.playSuccess();
          confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
          if (!completedLevels.includes(current.level)) {
            setCompletedLevels((prev) => [...prev, current.level]);
            setStars((s) => s + 20);
            awardBrainGamePoints(20);
          }
        } else {
          setStatus('missed');
          const angleHint =
            angle < current.targetAngle - current.angleTolerance
              ? 'Try a steeper (higher) angle!'
              : angle > current.targetAngle + current.angleTolerance
                ? 'Try a lower angle!'
                : 'Angle looks great — adjust your thrust!';
          setFeedback(`Almost there! ${angleHint}`);
          gameAudio.playBump();
        }
      }
    };

    animRef.current = requestAnimationFrame(tick);
  };

  const rocketPos =
    status === 'flying' || status === 'success' || status === 'missed'
      ? getPointOnTrajectory(flightProgress, angle, thrust)
      : { x: 12, y: 82 };

  // Build SVG dotted preview path
  const previewPoints = Array.from({ length: 21 }, (_, i) => {
    const p = getPointOnTrajectory(i / 20, angle, thrust);
    return `${p.x * 6},${p.y * 3.4}`;
  }).join(' ');

  return (
    <GameShell
      title="Space Rocket Builder"
      icon="🚀"
      subtitle={`Mission ${current.level}: Reach ${current.planetName} using Angles & Thrust!`}
      accentGradient="from-indigo-500 via-purple-600 to-fuchsia-600"
      bgGradient="bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950"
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
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        {/* Animated Space Arena */}
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border-4 border-indigo-200 bg-gradient-to-b from-slate-950 via-indigo-950 to-purple-950 min-h-[340px] sm:min-h-[380px] shadow-inner">
          {/* Twinkling Stars */}
          {[
            { top: '10%', left: '15%', delay: '0s' },
            { top: '22%', left: '40%', delay: '0.4s' },
            { top: '14%', left: '72%', delay: '0.8s' },
            { top: '38%', left: '24%', delay: '1.1s' },
            { top: '52%', left: '88%', delay: '0.2s' },
            { top: '68%', left: '62%', delay: '0.7s' },
            { top: '76%', left: '30%', delay: '1.3s' },
          ].map((st, idx) => (
            <div
              key={idx}
              className="absolute w-1.5 h-1.5 rounded-full bg-white animate-pulse"
              style={{ top: st.top, left: st.left, animationDelay: st.delay }}
            />
          ))}

          {/* SVG Dotted Trajectory */}
          <svg viewBox="0 0 600 340" className="absolute inset-0 w-full h-full pointer-events-none">
            <polyline
              fill="none"
              stroke="rgba(167, 139, 250, 0.55)"
              strokeWidth="3"
              strokeDasharray="8 8"
              points={previewPoints}
            />
          </svg>

          {/* Target Planet */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center animate-bounce"
            style={{ left: `${current.planetX}%`, top: `${current.planetY}%`, animationDuration: '3s' }}
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/10 border-2 border-white/30 backdrop-blur-xs flex items-center justify-center text-4xl sm:text-5xl shadow-[0_0_30px_rgba(255,255,255,0.25)]">
              {current.planetEmoji}
            </div>
            <span className="mt-1 px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-black uppercase tracking-wider border border-white/20">
              {current.planetName}
            </span>
          </div>

          {/* Spinning Asteroid */}
          {current.asteroid && (
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-4xl animate-spin"
              style={{ left: `${current.asteroid.x}%`, top: `${current.asteroid.y}%`, animationDuration: '8s' }}
              title="Asteroid Hazard"
            >
              ☄️
            </div>
          )}

          {/* Launch Pad */}
          <div className="absolute left-[12%] bottom-[10%] -translate-x-1/2 w-16 h-3 rounded-full bg-slate-400 border-2 border-slate-200 shadow-lg" />

          {/* Animated Rocket */}
          <div
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
              status === 'countdown' ? 'animate-pulse scale-110' : ''
            }`}
            style={{
              left: `${rocketPos.x}%`,
              top: `${rocketPos.y}%`,
              transform: `translate(-50%, -50%) rotate(${90 - angle}deg)`,
            }}
          >
            <div className="relative flex flex-col items-center">
              <span className="text-4xl sm:text-5xl drop-shadow-[0_0_15px_rgba(251,191,36,0.6)]">🚀</span>
              {(status === 'flying' || status === 'countdown') && (
                <Flame className="text-orange-400 fill-amber-300 animate-ping -mt-2" size={24} />
              )}
            </div>
          </div>

          {/* Countdown Overlay */}
          {countdown !== null && (
            <div className="absolute inset-0 bg-slate-950/45 flex items-center justify-center">
              <div className="text-7xl font-black text-amber-300 animate-ping">{countdown}</div>
            </div>
          )}
        </div>

        {/* Controls Panel */}
        <div className="lg:col-span-4 bg-slate-50 rounded-3xl border-2 border-slate-200 p-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs font-black uppercase text-slate-700 mb-2">
                <span className="flex items-center gap-1.5">
                  <Compass size={15} className="text-indigo-600" /> Launch Angle
                </span>
                <span className="text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full text-sm">{angle}°</span>
              </div>
              <input
                type="range"
                min={15}
                max={85}
                step={5}
                value={angle}
                onChange={(e) => {
                  setAngle(Number(e.target.value));
                  gameAudio.playStep();
                }}
                disabled={status === 'flying' || status === 'countdown'}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
                <span>15° (Low)</span>
                <span>45° (Mid)</span>
                <span>85° (Steep)</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-black uppercase text-slate-700 mb-2">
                <span className="flex items-center gap-1.5">
                  <Flame size={15} className="text-orange-500" /> Thruster Power
                </span>
                <span className="text-orange-700 bg-orange-100 px-2.5 py-0.5 rounded-full text-sm">{thrust}%</span>
              </div>
              <input
                type="range"
                min={30}
                max={100}
                step={5}
                value={thrust}
                onChange={(e) => {
                  setThrust(Number(e.target.value));
                  gameAudio.playStep();
                }}
                disabled={status === 'flying' || status === 'countdown'}
                className="w-full accent-orange-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-bold text-slate-400 mt-1">
                <span>30%</span>
                <span>65%</span>
                <span>100% Max</span>
              </div>
            </div>

            <div
              className={`p-3.5 rounded-2xl border-2 text-xs font-bold ${
                status === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : status === 'missed'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <Sparkles size={14} className="inline mr-1.5 text-purple-500" />
              {feedback}
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleLaunch}
              disabled={status === 'flying' || status === 'countdown'}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-600 to-fuchsia-600 hover:from-indigo-400 hover:to-fuchsia-500 text-white font-black text-sm uppercase tracking-wider shadow-[0_5px_0_#4c1d95] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Rocket size={18} />
              <span>{status === 'flying' ? 'Launching...' : 'Launch Rocket!'}</span>
            </button>

            {status === 'success' && levelIdx < LEVELS.length - 1 && (
              <button
                type="button"
                onClick={() => selectLevel(levelIdx + 2)}
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer animate-bounce"
              >
                <span>Next Planet</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
