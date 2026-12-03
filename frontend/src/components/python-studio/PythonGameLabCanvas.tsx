'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { getPyodide } from '@/lib/pyodideLoader';
import { playAppSound } from '../app-studio/audioSynth';
import { Gamepad2, RotateCcw, Square, Trophy } from 'lucide-react';

export interface PyGameTemplate {
  id: string;
  title: string;
  description: string;
  code: string;
}

export const PYTHON_GAME_TEMPLATES: PyGameTemplate[] = [
  {
    id: 'coin-collector',
    title: '🪙 Coin Collector',
    description: 'Move the robot with Arrow Keys or the Touch Pad and collect coins!',
    code: `import random

game.set_backdrop("space")
hero = game.spawn("hero", x=240, y=180, size=40, emoji="🤖")
coin = game.spawn("coin", x=100, y=100, size=32, emoji="🪙")
alien = game.spawn("enemy", x=400, y=80, size=36, emoji="👾", vx=3, vy=2)

def tick():
    if game.is_key_down("left"):
        hero.move(-5, 0)
    if game.is_key_down("right"):
        hero.move(5, 0)
    if game.is_key_down("up"):
        hero.move(0, -5)
    if game.is_key_down("down"):
        hero.move(0, 5)

    alien.move(alien.vx, alien.vy)
    alien.bounce_edge()

    if hero.touching(coin):
        game.add_score(10)
        game.play_sound("coin")
        coin.go_to(random.randint(40, 440), random.randint(40, 320))
        if game.score >= 100:
            game.win("You collected 100 points! 🎉")

    if hero.touching(alien):
        game.play_sound("hit")
        game.lose_life(1)
        hero.go_to(240, 180)

game.on_update(tick)
print("Coin Collector started! Use Arrow keys to move.")
`,
  },
  {
    id: 'meteor-dodger',
    title: '🚀 Meteor Dodger',
    description: 'Pilot the rocket left & right to dodge falling meteors!',
    code: `import random

game.set_backdrop("cyber")
rocket = game.spawn("hero", x=240, y=310, size=40, emoji="🚀")
meteors = [
    game.spawn("meteor", x=random.randint(30, 450), y=random.randint(-120, 0), size=32, emoji="☄️", vy=3 + i)
    for i in range(4)
]

def tick():
    if game.is_key_down("left"):
        rocket.move(-6, 0)
    if game.is_key_down("right"):
        rocket.move(6, 0)

    for m in meteors:
        m.move(0, m.vy)
        if m.y > 380:
            m.go_to(random.randint(30, 450), -20)
            game.add_score(1)
        if rocket.touching(m):
            game.play_sound("hit")
            game.lose_life(1)
            m.go_to(random.randint(30, 450), -20)

game.on_update(tick)
print("Meteor Dodger ready! Dodge the meteors!")
`,
  },
  {
    id: 'paddle-bounce',
    title: '🏓 Paddle Bounce',
    description: 'Keep the energy ball bouncing with your paddle!',
    code: `game.set_backdrop("dungeon")
paddle = game.spawn("paddle", x=240, y=325, size=44, emoji="🛸")
ball = game.spawn("ball", x=240, y=120, size=28, emoji="⚡", vx=4, vy=4)

def tick():
    if game.is_key_down("left"):
        paddle.move(-7, 0)
    if game.is_key_down("right"):
        paddle.move(7, 0)

    ball.move(ball.vx, ball.vy)

    if ball.x <= 20 or ball.x >= 460:
        ball.vx = -ball.vx
    if ball.y <= 20:
        ball.vy = -ball.vy

    if ball.touching(paddle) and ball.vy > 0:
        ball.vy = -ball.vy
        game.add_score(1)
        game.play_sound("jump")

    if ball.y > 365:
        game.play_sound("hit")
        game.lose_life(1)
        ball.go_to(240, 120)

game.on_update(tick)
print("Paddle Bounce started! Keep the ball up!")
`,
  },
];

interface SpriteEntity {
  id: number;
  kind: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  emoji: string;
  visible: boolean;
}

interface PythonGameLabCanvasProps {
  code: string;
  runTrigger: number;
  stopTrigger: number;
  onLog: (msg: string, type?: 'log' | 'error' | 'success') => void;
  onRunningChange?: (running: boolean) => void;
}

const BACKDROP_STYLES: Record<string, { bg: string; grid: string }> = {
  space: { bg: '#0b1026', grid: 'rgba(99, 102, 241, 0.14)' },
  island: { bg: '#064e3b', grid: 'rgba(52, 211, 153, 0.14)' },
  cyber: { bg: '#1e1b4b', grid: 'rgba(56, 189, 248, 0.16)' },
  dungeon: { bg: '#1c1917', grid: 'rgba(245, 158, 11, 0.12)' },
};

const PYTHON_PRELUDE = `
import js

class _GameSprite:
    def __init__(self, sid, kind, x, y, size, emoji, vx=0, vy=0):
        self._id = sid
        self.kind = kind
        self.x = float(x)
        self.y = float(y)
        self.size = float(size)
        self.emoji = emoji
        self.vx = float(vx)
        self.vy = float(vy)
        self.visible = True

    def _sync(self):
        js.window._pyGameSyncSprite(self._id, self.x, self.y, self.size, self.emoji, self.visible)

    def move(self, dx, dy):
        self.x = max(16.0, min(464.0, self.x + float(dx)))
        self.y = self.y + float(dy)
        if self.kind in ("hero", "paddle"):
            self.y = max(16.0, min(344.0, self.y))
        self._sync()

    def go_to(self, x, y):
        self.x = float(x)
        self.y = float(y)
        self._sync()

    def bounce_edge(self):
        half = self.size / 2.0
        if self.x <= half or self.x >= 480 - half:
            self.vx = -self.vx
            self.x = max(half, min(480 - half, self.x))
        if self.y <= half or self.y >= 360 - half:
            self.vy = -self.vy
            self.y = max(half, min(360 - half, self.y))
        self._sync()

    def touching(self, other):
        if not self.visible or not other.visible:
            return False
        dx = self.x - other.x
        dy = self.y - other.y
        dist = (dx * dx + dy * dy) ** 0.5
        return dist < ((self.size + other.size) / 2.0) * 0.78

    def remove(self):
        self.visible = False
        js.window._pyGameRemoveSprite(self._id)

class _GameAPI:
    def __init__(self):
        self.score = 0
        self.lives = 3
        self._update_cb = None
        self._key_cbs = {}

    def set_backdrop(self, theme):
        js.window._pyGameSetBackdrop(str(theme))

    def spawn(self, kind="hero", x=240, y=180, size=36, emoji=None, vx=0, vy=0):
        defaults = {"hero": "🤖", "coin": "🪙", "enemy": "👾", "meteor": "☄️", "paddle": "🛸", "ball": "⚡"}
        chosen_emoji = emoji or defaults.get(kind, "⭐")
        sid = js.window._pyGameSpawnSprite(str(kind), float(x), float(y), float(size), str(chosen_emoji))
        return _GameSprite(sid, kind, x, y, size, chosen_emoji, vx, vy)

    def on_update(self, fn):
        self._update_cb = fn

    def on_key(self, key, fn):
        self._key_cbs[str(key).lower()] = fn

    def is_key_down(self, key):
        return bool(js.window._pyGameIsKeyDown(str(key).lower()))

    def add_score(self, points=1):
        self.score += int(points)
        js.window._pyGameSetHud(self.score, self.lives)

    def set_score(self, value):
        self.score = int(value)
        js.window._pyGameSetHud(self.score, self.lives)

    def lose_life(self, amount=1):
        self.lives = max(0, self.lives - int(amount))
        js.window._pyGameSetHud(self.score, self.lives)
        if self.lives == 0:
            self.game_over("Game Over!")

    def play_sound(self, name="coin"):
        js.window._pyGamePlaySound(str(name))

    def game_over(self, msg="Game Over!"):
        js.window._pyGameEnd(str(msg), False)

    def win(self, msg="You Win! 🎉"):
        js.window._pyGameEnd(str(msg), True)

game = _GameAPI()
`;

export default function PythonGameLabCanvas({
  code,
  runTrigger,
  stopTrigger,
  onLog,
  onRunningChange,
}: PythonGameLabCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const spritesRef = useRef<Map<number, SpriteEntity>>(new Map());
  const nextIdRef = useRef(1);
  const keysDownRef = useRef<Set<string>>(new Set());
  const backdropRef = useRef<string>('space');
  const isActiveRef = useRef(false);
  const pyodideRef = useRef<any>(null);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [endBanner, setEndBanner] = useState<{ msg: string; won: boolean } | null>(null);
  const [isEngineReady, setIsEngineReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState(true);

  const stopGame = useCallback(() => {
    isActiveRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsRunning(false);
    onRunningChange?.(false);
  }, [onRunningChange]);

  // Keyboard listeners
  useEffect(() => {
    const normalizeKey = (k: string) => {
      if (k === ' ') return 'space';
      if (k === 'ArrowLeft') return 'left';
      if (k === 'ArrowRight') return 'right';
      if (k === 'ArrowUp') return 'up';
      if (k === 'ArrowDown') return 'down';
      return k.toLowerCase();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inEditor = target?.closest('.monaco-editor') || target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      const nk = normalizeKey(e.key);
      if (isActiveRef.current && !inEditor && ['left', 'right', 'up', 'down', 'space'].includes(nk)) {
        e.preventDefault();
      }
      keysDownRef.current.add(nk);

      if (isActiveRef.current && pyodideRef.current) {
        try {
          pyodideRef.current.runPython(`
if "${nk}" in game._key_cbs:
    game._key_cbs["${nk}"]()
`);
        } catch {
          // ignore key callback errors
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDownRef.current.delete(normalizeKey(e.key));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Load Pyodide on mount
  useEffect(() => {
    let mounted = true;
    getPyodide()
      .then((py) => {
        if (mounted) {
          pyodideRef.current = py;
          setIsEngineReady(true);
        }
      })
      .catch((err) => {
        console.error('Pyodide init error in Game Lab:', err);
        onLog('Failed to load Python runtime for Game Maker.', 'error');
      });
    return () => {
      mounted = false;
      stopGame();
    };
  }, [onLog, stopGame]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = BACKDROP_STYLES[backdropRef.current];
    ctx.fillStyle = theme ? theme.bg : backdropRef.current || '#0f172a';
    ctx.fillRect(0, 0, 480, 360);

    // Subtle grid
    ctx.strokeStyle = theme ? theme.grid : 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= 480; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 360);
      ctx.stroke();
    }
    for (let y = 0; y <= 360; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(480, y);
      ctx.stroke();
    }

    // Draw sprites
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    spritesRef.current.forEach((sp) => {
      if (!sp.visible) return;
      ctx.font = `${Math.round(sp.size)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.fillText(sp.emoji, sp.x, sp.y);
    });
  }, []);

  // Run trigger
  useEffect(() => {
    if (runTrigger === 0) return;
    const py = pyodideRef.current;
    if (!py) {
      onLog('Python engine is still warming up—try again in a moment!', 'error');
      return;
    }

    stopGame();
    spritesRef.current.clear();
    nextIdRef.current = 1;
    backdropRef.current = 'space';
    setScore(0);
    setLives(3);
    setEndBanner(null);

    // Wire JS bridge
    (window as any)._pyGameSetBackdrop = (theme: string) => {
      backdropRef.current = theme;
    };
    (window as any)._pyGameSpawnSprite = (kind: string, x: number, y: number, size: number, emoji: string) => {
      const id = nextIdRef.current++;
      spritesRef.current.set(id, { id, kind, x, y, vx: 0, vy: 0, size, emoji, visible: true });
      return id;
    };
    (window as any)._pyGameSyncSprite = (id: number, x: number, y: number, size: number, emoji: string, visible: boolean) => {
      const sp = spritesRef.current.get(id);
      if (sp) {
        sp.x = x;
        sp.y = y;
        sp.size = size;
        sp.emoji = emoji;
        sp.visible = visible;
      }
    };
    (window as any)._pyGameRemoveSprite = (id: number) => {
      spritesRef.current.delete(id);
    };
    (window as any)._pyGameIsKeyDown = (key: string) => {
      return keysDownRef.current.has(key);
    };
    (window as any)._pyGameSetHud = (newScore: number, newLives: number) => {
      setScore(newScore);
      setLives(newLives);
    };
    (window as any)._pyGamePlaySound = (name: string) => {
      if (name === 'coin') playAppSound('chime');
      else if (name === 'jump') playAppSound('click');
      else if (name === 'win') playAppSound('cheer');
      else playAppSound('boing');
    };
    (window as any)._pyGameEnd = (msg: string, won: boolean) => {
      setEndBanner({ msg, won });
      if (won) playAppSound('cheer');
      stopGame();
    };

    try {
      py.runPython(`
import sys, io
sys.stdout = io.StringIO()
${PYTHON_PRELUDE}
${code}
`);
      const out = py.runPython('sys.stdout.getvalue()');
      if (out && out.trim()) {
        out.trim().split('\n').forEach((line: string) => onLog(line, 'log'));
      }
      isActiveRef.current = true;
      setIsRunning(true);
      onRunningChange?.(true);

      let lastTick = performance.now();
      const loop = (now: number) => {
        if (!isActiveRef.current) return;
        if (now - lastTick >= 33) {
          lastTick = now;
          try {
            py.runPython(`
if game._update_cb is not None:
    game._update_cb()
`);
          } catch (err: any) {
            onLog(`Runtime Error: ${err.message || err}`, 'error');
            stopGame();
            return;
          }
        }
        drawFrame();
        if (isActiveRef.current) {
          rafRef.current = requestAnimationFrame(loop);
        }
      };

      drawFrame();
      rafRef.current = requestAnimationFrame(loop);
    } catch (err: any) {
      onLog(`Python Error: ${err.message || err}`, 'error');
      stopGame();
    }
  }, [runTrigger, code, drawFrame, onLog, onRunningChange, stopGame]);

  // Stop trigger
  useEffect(() => {
    if (stopTrigger > 0) {
      stopGame();
      spritesRef.current.clear();
      setScore(0);
      setLives(3);
      setEndBanner(null);
      drawFrame();
    }
  }, [stopTrigger, stopGame, drawFrame]);

  useEffect(() => {
    drawFrame();
  }, [drawFrame]);

  const setVirtualKey = (key: string, down: boolean) => {
    if (down) keysDownRef.current.add(key);
    else keysDownRef.current.delete(key);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 rounded-2xl border border-slate-800 p-3 text-white">
      {/* HUD */}
      <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
        <div className="flex items-center gap-2">
          <Gamepad2 size={16} className="text-emerald-400" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
            Python Game Canvas
          </span>
          {!isEngineReady && (
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
              Loading Python...
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-extrabold">
            ⭐ {score}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-extrabold">
            ❤️ {lives}
          </span>
          {isRunning && (
            <button
              type="button"
              onClick={stopGame}
              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Square size={12} /> Stop
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTouchPad(v => !v)}
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
          >
            {showTouchPad ? 'Hide Pad' : 'Touch Pad'}
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative w-full max-w-[480px] mx-auto aspect-[4/3] rounded-xl overflow-hidden border-2 border-slate-800 bg-slate-900 shadow-inner">
        <canvas ref={canvasRef} width={480} height={360} className="w-full h-full block" />
        {endBanner && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center">
            <Trophy size={36} className={endBanner.won ? 'text-amber-400 mb-2' : 'text-rose-400 mb-2'} />
            <h4 className="text-xl font-black text-white mb-1">{endBanner.msg}</h4>
            <p className="text-amber-300 text-sm font-bold mb-3">Final Score: {score}</p>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <RotateCcw size={12} /> Click Run Code to play again
            </span>
          </div>
        )}
      </div>

      {/* On-screen Touch Pad */}
      {showTouchPad && (
        <div className="mt-3 flex items-center justify-center gap-6 bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2 select-none">
          <div className="grid grid-cols-3 gap-1 w-28">
            <div />
            <button
              type="button"
              onMouseDown={() => setVirtualKey('up', true)}
              onMouseUp={() => setVirtualKey('up', false)}
              onMouseLeave={() => setVirtualKey('up', false)}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKey('up', true); }}
              onTouchEnd={() => setVirtualKey('up', false)}
              className="h-8 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 font-bold text-white active:bg-emerald-600"
            >▲</button>
            <div />
            <button
              type="button"
              onMouseDown={() => setVirtualKey('left', true)}
              onMouseUp={() => setVirtualKey('left', false)}
              onMouseLeave={() => setVirtualKey('left', false)}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKey('left', true); }}
              onTouchEnd={() => setVirtualKey('left', false)}
              className="h-8 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 font-bold text-white active:bg-emerald-600"
            >◀</button>
            <button
              type="button"
              onMouseDown={() => setVirtualKey('down', true)}
              onMouseUp={() => setVirtualKey('down', false)}
              onMouseLeave={() => setVirtualKey('down', false)}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKey('down', true); }}
              onTouchEnd={() => setVirtualKey('down', false)}
              className="h-8 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 font-bold text-white active:bg-emerald-600"
            >▼</button>
            <button
              type="button"
              onMouseDown={() => setVirtualKey('right', true)}
              onMouseUp={() => setVirtualKey('right', false)}
              onMouseLeave={() => setVirtualKey('right', false)}
              onTouchStart={(e) => { e.preventDefault(); setVirtualKey('right', true); }}
              onTouchEnd={() => setVirtualKey('right', false)}
              className="h-8 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 font-bold text-white active:bg-emerald-600"
            >▶</button>
          </div>
          <button
            type="button"
            onMouseDown={() => setVirtualKey('space', true)}
            onMouseUp={() => setVirtualKey('space', false)}
            onMouseLeave={() => setVirtualKey('space', false)}
            onTouchStart={(e) => { e.preventDefault(); setVirtualKey('space', true); }}
            onTouchEnd={() => setVirtualKey('space', false)}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow active:translate-y-0.5"
          >
            SPACE
          </button>
        </div>
      )}
    </div>
  );
}
