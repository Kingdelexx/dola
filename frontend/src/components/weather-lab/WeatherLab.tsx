'use client';

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { CloudRain, Sun, Wind, Thermometer, ArrowRight, CheckCircle2 } from 'lucide-react';
import GameShell, { awardBrainGamePoints, gameAudio } from '@/components/brain-games/GameShell';

interface WeatherLevel {
  level: number;
  title: string;
  city: string;
  days: { day: string; temp: number; rain: number; wind: number }[];
  question: string;
  options: { id: string; label: string }[];
  correctId: string;
  targetTemp: number;
  hint: string;
}

const LEVELS: WeatherLevel[] = [
  {
    level: 1,
    title: 'Heatwave Alert',
    city: 'Lagos',
    days: [
      { day: 'Mon', temp: 28, rain: 10, wind: 12 },
      { day: 'Tue', temp: 31, rain: 0, wind: 10 },
      { day: 'Wed', temp: 35, rain: 0, wind: 8 },
      { day: 'Thu', temp: 29, rain: 20, wind: 15 },
    ],
    question: 'Look at the chart! Which rule triggers an alert ONLY on the hottest day (35°C)?',
    options: [
      { id: 'a', label: 'IF temp > 33°C THEN Sun Hat Alert 🧢' },
      { id: 'b', label: 'IF temp > 25°C THEN Sun Hat Alert 🧢' },
      { id: 'c', label: 'IF rain > 15mm THEN Umbrella Alert ☂️' },
    ],
    correctId: 'a',
    targetTemp: 35,
    hint: 'Mon=28, Tue=31, Wed=35, Thu=29. Only 35 is greater than 33!',
  },
  {
    level: 2,
    title: 'Rainy Day Tracker',
    city: 'Port Harcourt',
    days: [
      { day: 'Mon', temp: 26, rain: 45, wind: 18 },
      { day: 'Tue', temp: 27, rain: 12, wind: 10 },
      { day: 'Wed', temp: 29, rain: 5, wind: 9 },
      { day: 'Thu', temp: 25, rain: 52, wind: 22 },
    ],
    question: 'How many days had heavy rainfall ABOVE 40mm?',
    options: [
      { id: 'a', label: '1 day' },
      { id: 'b', label: '2 days (Mon & Thu)' },
      { id: 'c', label: '3 days' },
    ],
    correctId: 'b',
    targetTemp: 25,
    hint: 'Check Mon (45mm) and Thu (52mm)—both are above 40mm!',
  },
  {
    level: 3,
    title: 'Windy Kite Forecast',
    city: 'Abuja',
    days: [
      { day: 'Mon', temp: 30, rain: 0, wind: 14 },
      { day: 'Tue', temp: 28, rain: 0, wind: 28 },
      { day: 'Wed', temp: 31, rain: 0, wind: 11 },
      { day: 'Thu', temp: 29, rain: 5, wind: 16 },
    ],
    question: 'Kites fly best when wind >= 25 km/h. Which day should the Kite Variable turn ON?',
    options: [
      { id: 'a', label: 'Monday' },
      { id: 'b', label: 'Tuesday (28 km/h)' },
      { id: 'c', label: 'Wednesday' },
    ],
    correctId: 'b',
    targetTemp: 28,
    hint: 'Tuesday has wind = 28 km/h, which is >= 25!',
  },
  {
    level: 4,
    title: 'Average Temperature',
    city: 'Kano',
    days: [
      { day: 'Mon', temp: 30, rain: 0, wind: 12 },
      { day: 'Tue', temp: 32, rain: 0, wind: 14 },
      { day: 'Wed', temp: 34, rain: 0, wind: 10 },
      { day: 'Thu', temp: 32, rain: 0, wind: 12 },
    ],
    question: 'What is the average temperature across all 4 days? (30 + 32 + 34 + 32) ÷ 4',
    options: [
      { id: 'a', label: '30°C' },
      { id: 'b', label: '32°C' },
      { id: 'c', label: '34°C' },
    ],
    correctId: 'b',
    targetTemp: 32,
    hint: '30 + 32 + 34 + 32 = 128. Divide 128 by 4 to get 32°C!',
  },
  {
    level: 5,
    title: 'Smart City Storm Rule',
    city: 'Enugu',
    days: [
      { day: 'Mon', temp: 27, rain: 15, wind: 12 },
      { day: 'Tue', temp: 24, rain: 60, wind: 35 },
      { day: 'Wed', temp: 28, rain: 10, wind: 14 },
      { day: 'Thu', temp: 26, rain: 30, wind: 18 },
    ],
    question: 'Which compound IF rule catches Tuesday’s storm without false alarms?',
    options: [
      { id: 'a', label: 'IF rain > 40mm AND wind > 30 km/h' },
      { id: 'b', label: 'IF rain > 5mm OR temp > 20°C' },
      { id: 'c', label: 'IF wind < 15 km/h' },
    ],
    correctId: 'a',
    targetTemp: 24,
    hint: 'Tuesday is the only day with rain > 40mm (60) AND wind > 30 km/h (35)!',
  },
];

export default function WeatherLab() {
  const [levelIdx, setLevelIdx] = useState(0);
  const [selectedDay, setSelectedDay] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState('Click any day bar to inspect the sky, then answer the data challenge!');
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [stars, setStars] = useState(0);
  const [muted, setMuted] = useState(false);

  const current = LEVELS[levelIdx];
  const activeDay = current.days[selectedDay] || current.days[0];
  const isRainy = activeDay.rain >= 25;
  const isWindy = activeDay.wind >= 22;

  const resetLevel = () => {
    setSelectedDay(0);
    setSelectedOpt(null);
    setSolved(false);
    setFeedback('Click any day bar to inspect the sky, then answer the data challenge!');
  };

  const selectLevel = (lvl: number) => {
    setLevelIdx(lvl - 1);
    setSelectedDay(0);
    setSelectedOpt(null);
    setSolved(false);
    setFeedback('Inspect the weather chart and pick the right rule!');
  };

  const handleSubmit = (optId: string) => {
    setSelectedOpt(optId);
    if (optId === current.correctId) {
      setSolved(true);
      setFeedback(`Spot on! Your ${current.city} Weather Station rule is live!`);
      gameAudio.playSuccess();
      confetti({ particleCount: 85, spread: 75, origin: { y: 0.6 } });
      if (!completedLevels.includes(current.level)) {
        setCompletedLevels((prev) => [...prev, current.level]);
        setStars((s) => s + 20);
        awardBrainGamePoints(20);
      }
    } else {
      setFeedback('Check the numbers on the bars again and try another option!');
      gameAudio.playBump();
    }
  };

  return (
    <GameShell
      title="Weather Station Lab"
      icon="🌦️"
      subtitle={`Station ${current.level}: ${current.city} — Variables, Charts & IF Rules`}
      accentGradient="from-sky-500 via-cyan-500 to-teal-500"
      bgGradient="bg-gradient-to-br from-sky-100 via-cyan-50 to-emerald-50"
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
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Animated Live Sky + Bar Chart */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className={`rounded-3xl p-6 border-4 border-white shadow-lg relative overflow-hidden transition-colors duration-500 ${
              isRainy
                ? 'bg-gradient-to-b from-slate-700 via-slate-600 to-sky-800 text-white'
                : 'bg-gradient-to-b from-sky-400 via-cyan-300 to-amber-200 text-slate-900'
            }`}
          >
            {/* Animated Weather Elements */}
            {!isRainy && (
              <div className="absolute top-4 right-6 animate-spin" style={{ animationDuration: '12s' }}>
                <Sun size={54} className="text-amber-300 fill-amber-300 drop-shadow-[0_0_20px_rgba(251,191,36,0.9)]" />
              </div>
            )}
            {isRainy && (
              <div className="absolute top-4 right-6 flex gap-2 animate-bounce">
                <CloudRain size={50} className="text-sky-200" />
              </div>
            )}

            <div className="relative z-10 space-y-2">
              <div className="text-xs font-black uppercase tracking-wider opacity-80">
                {current.city} &bull; {activeDay.day} Live Variables
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <div className="bg-white/90 text-slate-900 px-3.5 py-2 rounded-2xl font-black text-sm flex items-center gap-1.5 shadow-sm">
                  <Thermometer size={16} className="text-rose-500" /> temp = {activeDay.temp}°C
                </div>
                <div className="bg-white/90 text-slate-900 px-3.5 py-2 rounded-2xl font-black text-sm flex items-center gap-1.5 shadow-sm">
                  <CloudRain size={16} className="text-sky-500" /> rain = {activeDay.rain}mm
                </div>
                <div className="bg-white/90 text-slate-900 px-3.5 py-2 rounded-2xl font-black text-sm flex items-center gap-1.5 shadow-sm">
                  <Wind size={16} className={`text-teal-600 ${isWindy ? 'animate-pulse' : ''}`} /> wind = {activeDay.wind} km/h
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Animated Bar Chart */}
          <div className="bg-slate-50 rounded-3xl border-2 border-slate-200 p-5">
            <div className="text-xs font-black uppercase text-slate-500 mb-4">
              Weekly Data Chart (Click a day to inspect)
            </div>
            <div className="grid grid-cols-4 gap-3 items-end h-40">
              {current.days.map((d, idx) => {
                const heightPct = Math.min(100, Math.max(25, (d.temp / 40) * 100));
                const isSelected = selectedDay === idx;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => {
                      setSelectedDay(idx);
                      gameAudio.playStep();
                    }}
                    className="flex flex-col items-center justify-end h-full gap-1.5 cursor-pointer group"
                  >
                    <span className="text-[11px] font-black text-slate-700">{d.temp}°C</span>
                    <div
                      className={`w-full rounded-t-2xl transition-all duration-500 flex items-end justify-center pb-1.5 text-[10px] font-bold text-white ${
                        isSelected
                          ? 'bg-gradient-to-t from-sky-600 to-cyan-400 ring-4 ring-sky-200 scale-105'
                          : 'bg-gradient-to-t from-slate-400 to-slate-300 group-hover:from-sky-500 group-hover:to-cyan-300'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    >
                      {d.rain > 0 ? `${d.rain}mm` : ''}
                    </div>
                    <span className="text-xs font-black text-slate-600">{d.day}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Question & Rule Builder */}
        <div className="lg:col-span-5 bg-slate-50 rounded-3xl border-2 border-slate-200 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white border-2 border-sky-200 text-slate-900 font-black text-sm leading-relaxed">
              {current.question}
            </div>

            <div className="space-y-2.5">
              {current.options.map((opt) => {
                const isChosen = selectedOpt === opt.id;
                const isRight = solved && opt.id === current.correctId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSubmit(opt.id)}
                    className={`w-full text-left p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isRight
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-md'
                        : isChosen
                          ? 'bg-rose-50 border-rose-300 text-rose-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400 hover:bg-sky-50/40'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {isRight && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-600">
              {feedback}
            </div>

            {solved && levelIdx < LEVELS.length - 1 && (
              <button
                type="button"
                onClick={() => selectLevel(levelIdx + 2)}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer animate-bounce"
              >
                <span>Next Weather Station</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
