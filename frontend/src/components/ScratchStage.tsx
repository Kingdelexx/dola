'use client';
import { useEffect, useRef, useState } from 'react';
import Engine from '../engine/main';
import { playPop, playLaunch, playSuccessFanfare, playTryAgain } from '@/components/stage2/soundFx';

export default function ScratchStage({ 
  onRun,
  levelId,
  startBackdrop,
  startSprites,
  onActiveSpriteChange,
  activeSpriteIdProp,
  gameLabMode = false,
  onStopAll,
}: { 
  onRun?: () => void;
  levelId?: number;
  startBackdrop?: string | null;
  startSprites?: { name: string, url: string }[];
  onActiveSpriteChange?: (id: string) => void;
  activeSpriteIdProp?: string | null;
  gameLabMode?: boolean;
  onStopAll?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [activeSpriteId, setActiveSpriteId] = useState<string | null>(null);
  const [spritesList, setSpritesList] = useState<{id: string, name: string, url: string|null}[]>([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOverMessage, setGameOverMessage] = useState<string | null>(null);
  const [showTouchPad, setShowTouchPad] = useState(false);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  // Initialize engine once
  useEffect(() => {
    if (canvasRef.current && !engine) {
      const initEngine = new Engine(canvasRef.current);
      initEngine.start();
      setEngine(initEngine);
      
      initEngine.onActiveSpriteChange = (id: string) => {
          setActiveSpriteId(id);
          if (onActiveSpriteChange) onActiveSpriteChange(id);
      };
      
      // Expose globally so Pyodide can call window engine methods directly
      (window as any).move = async (spriteId: string, steps: number) => {
          await initEngine.runCommand(spriteId, 'move', steps);
      };
      (window as any).turn = async (spriteId: string, degrees: number) => {
          await initEngine.runCommand(spriteId, 'turn', degrees);
      };
      (window as any).goTo = async (spriteId: string, x: number, y: number) => {
          await initEngine.runCommand(spriteId, 'goTo', x, y);
      };
      (window as any).say = async (spriteId: string, msg: string, dur: number) => {
          await initEngine.runCommand(spriteId, 'say', msg, dur);
      };
      (window as any).wait = async (spriteId: string, durMs: number) => {
          await initEngine.runCommand(spriteId, 'wait', durMs);
      };
      (window as any).activateSprite = async (spriteId: string, spriteName: string) => {
          await initEngine.runCommand(spriteId, 'activateSprite', spriteName);
      };
      (window as any).setX = async (spriteId: string, x: number) => {
          await initEngine.runCommand(spriteId, 'setX', x);
      };
      (window as any).setY = async (spriteId: string, y: number) => {
          await initEngine.runCommand(spriteId, 'setY', y);
      };
      (window as any).changeX = async (spriteId: string, dx: number) => {
          await initEngine.runCommand(spriteId, 'changeX', dx);
      };
      (window as any).changeY = async (spriteId: string, dy: number) => {
          await initEngine.runCommand(spriteId, 'changeY', dy);
      };
      (window as any).teleport = async (spriteId: string, x: number, y: number) => {
          await initEngine.runCommand(spriteId, 'teleport', x, y);
      };
      (window as any).switchBackdrop = async (spriteId: string, url: string) => {
          await initEngine.runCommand(spriteId, 'switchBackdrop', url);
      };
      (window as any).hideSprite = async (spriteId: string) => {
          await initEngine.runCommand(spriteId, 'hide');
      };
      (window as any).showSprite = async (spriteId: string) => {
          await initEngine.runCommand(spriteId, 'show');
      };
      (window as any).goToLayer = async (spriteId: string, layer: string) => {
          await initEngine.runCommand(spriteId, 'goToLayer', layer);
      };
      (window as any).createClone = async (spriteId: string) => {
          await initEngine.runCommand(spriteId, 'createClone');
      };
      (window as any).deleteClone = async (spriteId: string) => {
          await initEngine.runCommand(spriteId, 'deleteClone');
      };
      (window as any).stopAll = async () => {
          await initEngine.runCommand(null, 'stopAll');
      };
      
      // Synchronous sensing
      (window as any).isTouching = (spriteId: string, targetName: string) => {
          return initEngine.isTouching(spriteId, targetName);
      };
      
      (window as any).isTouchingColor = (spriteId: string, hexColor: string) => {
          return initEngine.isTouchingColor(spriteId, hexColor);
      };

      // Event sensing
      if (!(window as any)._scratchKeys) {
          (window as any)._scratchKeys = new Set();
          window.addEventListener('keydown', (e) => (window as any)._scratchKeys.add(e.key === ' ' ? 'space' : e.key));
          window.addEventListener('keyup', (e) => (window as any)._scratchKeys.delete(e.key === ' ' ? 'space' : e.key));
      }
      (window as any).isKeyPressed = (key: string) => {
          if (key === 'any') return (window as any)._scratchKeys.size > 0;
          return (window as any)._scratchKeys.has(key);
      };

      (window as any).isSpriteClicked = (spriteId: string) => {
          return (window as any)._lastClickedSprite === spriteId;
      };

      (window as any).getCurrentBackdrop = () => {
          return initEngine.stage.backdropImg ? initEngine.stage.backdropImg.src : null;
      };

      // Game Lab Helpers
      (window as any).isTouchingEdge = (spriteId: string) => {
          return initEngine.isTouchingEdge(spriteId);
      };
      (window as any).bounceOffEdge = (spriteId: string) => {
          initEngine.bounceOffEdge(spriteId);
      };
      (window as any).getSpriteX = (spriteId: string) => {
          const sp = initEngine.sprites.find(s => s.id === spriteId);
          return sp ? Math.round(sp.x) : 0;
      };
      (window as any).getSpriteY = (spriteId: string) => {
          const sp = initEngine.sprites.find(s => s.id === spriteId);
          return sp ? Math.round(sp.y) : 0;
      };
      (window as any).gameAddScore = (delta: number) => {
          scoreRef.current = scoreRef.current + (Number(delta) || 0);
          setScore(scoreRef.current);
      };
      (window as any).gameSetScore = (val: number) => {
          scoreRef.current = Number(val) || 0;
          setScore(scoreRef.current);
      };
      (window as any).gameGetScore = () => {
          return scoreRef.current;
      };
      (window as any).gameLoseLife = (delta: number) => {
          const next = Math.max(0, livesRef.current - (Number(delta) || 1));
          livesRef.current = next;
          setLives(next);
          if (next === 0) {
              setGameOverMessage('Game Over!');
              initEngine.runCommand(null, 'stopAll');
          }
      };
      (window as any).gameResetHud = () => {
          scoreRef.current = 0;
          livesRef.current = 3;
          setScore(0);
          setLives(3);
          setGameOverMessage(null);
      };
      (window as any).gameTriggerOver = (msg: string) => {
          setGameOverMessage(msg || 'Game Over!');
          initEngine.runCommand(null, 'stopAll');
      };
      (window as any).gamePlaySound = (soundName: string) => {
          if (soundName === 'launch') playLaunch(false);
          else if (soundName === 'fanfare') playSuccessFanfare(false);
          else if (soundName === 'boing') playTryAgain(false);
          else playPop(false);
      };
    }
    return () => {
      // Don't stop engine on rerender, only on unmount
      if (engine && !canvasRef.current) engine.stop();
    };
  }, [engine]);

  // Handle level changes via props
  useEffect(() => {
    if (!engine) return;
    
    // Clear and reset according to level config
    engine.clearSprites();
    engine.setBackdrop(startBackdrop || null);
    
    if (startSprites && startSprites.length > 0) {
        startSprites.forEach((spriteData, index) => {
            const added = engine.addSprite(`sprite_${levelId}_${index}`, spriteData.name, spriteData.url);
            if (index > 0) {
                added.setPos(120 * index, 0);
            }
            if (index === 0) {
               engine.activeSpriteId = added.id;
               setActiveSpriteId(added.id);
               if (onActiveSpriteChange) onActiveSpriteChange(added.id);
            }
        });
    }

    setSpritesList(engine.sprites.map(s => ({id: s.id, name: s.name, url: s.img?.src || null})));

  }, [engine, levelId, startBackdrop, startSprites]); // Excluded onActiveSpriteChange on purpose to avoid infinite loop
  
  useEffect(() => {
      if (engine && activeSpriteIdProp) {
          engine.activeSpriteId = activeSpriteIdProp;
          setActiveSpriteId(activeSpriteIdProp);
      }
  }, [engine, activeSpriteIdProp]);

  const pressVirtualKey = (key: string, down: boolean) => {
    if (!(window as any)._scratchKeys) {
      (window as any)._scratchKeys = new Set();
    }
    if (down) {
      (window as any)._scratchKeys.add(key);
    } else {
      (window as any)._scratchKeys.delete(key);
    }
  };

  return (
    <div className="w-full flex flex-col items-center bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-slate-200 mt-2 sm:mt-4">
      <div className="w-full flex justify-between items-center mb-3 sm:mb-4 border-b border-slate-100 pb-2 gap-2 flex-wrap">
        <h3 className="font-bold text-slate-600 text-sm sm:text-base">
          {gameLabMode ? '🎮 Game Stage' : 'Stage Display'}
        </h3>
        {gameLabMode && (
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
              ⭐ Score: {score}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-extrabold">
              ❤️ Lives: {lives}
            </span>
            <button
              type="button"
              onClick={() => setShowTouchPad(v => !v)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${showTouchPad ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
            >
              🕹️ {showTouchPad ? 'Hide Pad' : 'Touch Pad'}
            </button>
          </div>
        )}
      </div>
      
      {/* 480x360 is the classic Scratch stage proportion */}
      <div className="relative w-full max-w-[480px] mx-auto border-[3px] sm:border-[4px] border-slate-200 rounded-lg overflow-hidden bg-white shadow-inner flex justify-center items-center aspect-[4/3]">
        <canvas 
          ref={canvasRef} 
          width={480} 
          height={360} 
          className="block bg-white w-full h-full object-contain"
          onClick={(e) => {
              const rect = canvasRef.current?.getBoundingClientRect();
              if (!rect || !engine) return;
              const scaleX = 480 / rect.width;
              const scaleY = 360 / rect.height;
              const x = (e.clientX - rect.left - rect.width / 2) * scaleX;
              const y = -(e.clientY - rect.top - rect.height / 2) * scaleY;
              
              const sprites = [...engine.sprites].reverse();
              for (const sprite of sprites) {
                  if (!sprite.visible) continue;
                  const size = sprite.size;
                  if (x >= sprite.x - size/2 && x <= sprite.x + size/2 &&
                      y >= sprite.y - size/2 && y <= sprite.y + size/2) {
                      (window as any)._lastClickedSprite = sprite.id;
                      setTimeout(() => { (window as any)._lastClickedSprite = null; }, 150);
                      break;
                  }
              }
          }}
        />
        {gameLabMode && gameOverMessage && (
          <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center z-10">
            <div className="text-3xl mb-2">🏆</div>
            <h4 className="text-xl font-black text-white mb-1">{gameOverMessage}</h4>
            <p className="text-amber-300 font-bold text-sm mb-4">Final Score: {score}</p>
            <button
              type="button"
              onClick={() => {
                (window as any).gameResetHud?.();
                if (onRun) onRun();
              }}
              className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow cursor-pointer"
            >
              Play Again
            </button>
          </div>
        )}
      </div>
      {gameLabMode && showTouchPad && (
        <div className="mt-3 flex items-center justify-center gap-6 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 select-none">
          <div className="grid grid-cols-3 gap-1 w-28">
            <div />
            <button
              type="button"
              onMouseDown={() => pressVirtualKey('ArrowUp', true)}
              onMouseUp={() => pressVirtualKey('ArrowUp', false)}
              onMouseLeave={() => pressVirtualKey('ArrowUp', false)}
              onTouchStart={(e) => { e.preventDefault(); pressVirtualKey('ArrowUp', true); }}
              onTouchEnd={() => pressVirtualKey('ArrowUp', false)}
              className="h-8 rounded bg-white border border-slate-300 font-bold text-slate-700 active:bg-indigo-100"
            >▲</button>
            <div />
            <button
              type="button"
              onMouseDown={() => pressVirtualKey('ArrowLeft', true)}
              onMouseUp={() => pressVirtualKey('ArrowLeft', false)}
              onMouseLeave={() => pressVirtualKey('ArrowLeft', false)}
              onTouchStart={(e) => { e.preventDefault(); pressVirtualKey('ArrowLeft', true); }}
              onTouchEnd={() => pressVirtualKey('ArrowLeft', false)}
              className="h-8 rounded bg-white border border-slate-300 font-bold text-slate-700 active:bg-indigo-100"
            >◀</button>
            <button
              type="button"
              onMouseDown={() => pressVirtualKey('ArrowDown', true)}
              onMouseUp={() => pressVirtualKey('ArrowDown', false)}
              onMouseLeave={() => pressVirtualKey('ArrowDown', false)}
              onTouchStart={(e) => { e.preventDefault(); pressVirtualKey('ArrowDown', true); }}
              onTouchEnd={() => pressVirtualKey('ArrowDown', false)}
              className="h-8 rounded bg-white border border-slate-300 font-bold text-slate-700 active:bg-indigo-100"
            >▼</button>
            <button
              type="button"
              onMouseDown={() => pressVirtualKey('ArrowRight', true)}
              onMouseUp={() => pressVirtualKey('ArrowRight', false)}
              onMouseLeave={() => pressVirtualKey('ArrowRight', false)}
              onTouchStart={(e) => { e.preventDefault(); pressVirtualKey('ArrowRight', true); }}
              onTouchEnd={() => pressVirtualKey('ArrowRight', false)}
              className="h-8 rounded bg-white border border-slate-300 font-bold text-slate-700 active:bg-indigo-100"
            >▶</button>
          </div>
          <button
            type="button"
            onMouseDown={() => pressVirtualKey('space', true)}
            onMouseUp={() => pressVirtualKey('space', false)}
            onMouseLeave={() => pressVirtualKey('space', false)}
            onTouchStart={(e) => { e.preventDefault(); pressVirtualKey('space', true); }}
            onTouchEnd={() => pressVirtualKey('space', false)}
            className="px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow active:translate-y-0.5"
          >
            SPACE
          </button>
        </div>
      )}
      <p className="text-xs text-slate-400 mt-2 mb-4">Center is (0,0). Width: 480, Height: 360</p>
      
      {/* Assets Manager Panel */}
      <div className="w-full flex flex-col sm:flex-row gap-4 mt-2">
          {/* Sprites Manager */}
          <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-bold text-slate-600">Sprites</h4>
              </div>
              <div className="flex gap-2 mb-3 overflow-x-auto py-1">
                  {spritesList.map(s => (
                      <div 
                        key={s.id} 
                        onClick={() => {
                            if (engine) engine.activeSpriteId = s.id;
                            setActiveSpriteId(s.id);
                            if (onActiveSpriteChange) onActiveSpriteChange(s.id);
                        }}
                        className={`w-16 h-16 rounded-md border-2 cursor-pointer flex flex-col justify-center items-center bg-white shadow-sm overflow-hidden ${activeSpriteId === s.id ? 'border-blue-500' : 'border-transparent hover:border-slate-300'}`}
                      >
                          {s.url ? <img src={s.url} alt={s.name} className="w-10 h-10 object-contain" /> : <div className="w-10 h-10 bg-blue-400"></div>}
                      </div>
                  ))}
              </div>
              <div className="flex gap-2 flex-wrap">
                  <button onClick={() => {
                      if (engine) {
                          const id = engine.addSprite(`sprite_${Date.now()}`, 'Cat', '/assets/sprites/cat.png').id;
                          setActiveSpriteId(id);
                          if (onActiveSpriteChange) onActiveSpriteChange(id);
                      }
                      setSpritesList(engine!.sprites.map(sp => ({id: sp.id, name: sp.name, url: sp.img?.src || null})));
                  }} className="text-xs px-2 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">+ Cat</button>
                  <button onClick={() => {
                      if (engine) {
                          const id = engine.addSprite(`sprite_${Date.now()}`, 'Robot', '/assets/sprites/robot.png').id;
                          setActiveSpriteId(id);
                          if (onActiveSpriteChange) onActiveSpriteChange(id);
                      }
                      setSpritesList(engine!.sprites.map(sp => ({id: sp.id, name: sp.name, url: sp.img?.src || null})));
                  }} className="text-xs px-2 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">+ Robot</button>
                  <button onClick={() => {
                      if (engine) {
                          const id = engine.addSprite(`sprite_${Date.now()}`, 'Dog', '/assets/sprites/dog.png').id;
                          setActiveSpriteId(id);
                          if (onActiveSpriteChange) onActiveSpriteChange(id);
                      }
                      setSpritesList(engine!.sprites.map(sp => ({id: sp.id, name: sp.name, url: sp.img?.src || null})));
                  }} className="text-xs px-2 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">+ Dog</button>
                  <button onClick={() => {
                      if (engine) {
                          const id = engine.addSprite(`sprite_${Date.now()}`, 'Alien', '/assets/sprites/alien.png').id;
                          setActiveSpriteId(id);
                          if (onActiveSpriteChange) onActiveSpriteChange(id);
                      }
                      setSpritesList(engine!.sprites.map(sp => ({id: sp.id, name: sp.name, url: sp.img?.src || null})));
                  }} className="text-xs px-2 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">+ Alien</button>
                  <button onClick={() => {
                      if (engine) {
                          const id = engine.addSprite(`sprite_${Date.now()}`, 'Rocket', '/assets/sprites/rocket.png').id;
                          setActiveSpriteId(id);
                          if (onActiveSpriteChange) onActiveSpriteChange(id);
                      }
                      setSpritesList(engine!.sprites.map(sp => ({id: sp.id, name: sp.name, url: sp.img?.src || null})));
                  }} className="text-xs px-2 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">+ Rocket</button>
                  <button onClick={() => {
                      if (engine) {
                          const id = engine.addSprite(`sprite_${Date.now()}`, 'Wizard', '/assets/sprites/wizard.png').id;
                          setActiveSpriteId(id);
                          if (onActiveSpriteChange) onActiveSpriteChange(id);
                      }
                      setSpritesList(engine!.sprites.map(sp => ({id: sp.id, name: sp.name, url: sp.img?.src || null})));
                  }} className="text-xs px-2 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">+ Wizard</button>
                  <button onClick={() => {
                      if (engine) {
                          const id = engine.addSprite(`sprite_${Date.now()}`, 'Dinosaur', '/assets/sprites/dinosaur.png').id;
                          setActiveSpriteId(id);
                          if (onActiveSpriteChange) onActiveSpriteChange(id);
                      }
                      setSpritesList(engine!.sprites.map(sp => ({id: sp.id, name: sp.name, url: sp.img?.src || null})));
                  }} className="text-xs px-2 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">+ Dinosaur</button>
              </div>
          </div>
          
          {/* Backdrop Manager */}
          <div className="w-full sm:w-48 bg-slate-50 border border-slate-200 rounded-lg p-3">
              <h4 className="text-sm font-bold text-slate-600 mb-2">Stage (Backdrops)</h4>
              <div className="flex flex-col gap-2">
                  <button onClick={() => engine?.setBackdrop('/assets/backdrops/space.png')} className="text-xs w-full py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">🔭 Space</button>
                  <button onClick={() => engine?.setBackdrop('/assets/backdrops/meadow.png')} className="text-xs w-full py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">🌿 Meadow</button>
                  <button onClick={() => engine?.setBackdrop('/assets/backdrops/desert.png')} className="text-xs w-full py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">🏜️ Desert</button>
                  <button onClick={() => engine?.setBackdrop('/assets/backdrops/underwater.png')} className="text-xs w-full py-1 bg-white border border-slate-300 rounded hover:bg-slate-100">🌊 Underwater</button>
                  <button onClick={() => engine?.setBackdrop(null)} className="text-xs w-full py-1 bg-white border border-slate-300 rounded hover:bg-slate-100 text-red-500">🚫 Clear</button>
              </div>
          </div>
      </div>
      
    </div>
  );
}
