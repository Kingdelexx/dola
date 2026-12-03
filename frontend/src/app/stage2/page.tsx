'use client';
import { useState, useRef, useEffect } from 'react';
import BlocklyEditor from '@/components/BlocklyEditor';
import PyodideRunner from '@/components/PyodideRunner';
import ScratchStage from '@/components/ScratchStage';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FeedbackModal from '@/components/FeedbackModal';
import LizzyChat from '@/components/LizzyChat';
import { useAuth } from '@/context/AuthContext';
import { STAGE2_BLOCK_LEVELS } from '@/data/stage2BlockLevels';
import { Trophy, Volume2, VolumeX, Sparkles, Play, RotateCcw, CheckCircle2, Gamepad2, Save, FolderOpen, Trash2, X } from 'lucide-react';
import { playPop, playLaunch, playSuccessFanfare, playTryAgain } from '@/components/stage2/soundFx';
import dynamic from 'next/dynamic';
import PaywallGuard from '@/components/subscription/PaywallGuard';

// Dynamically import Lottie to avoid SSR issues
const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

const GAME_LAB_TEMPLATES = [
  {
    id: 'catch-star',
    title: '⭐ Catch the Alien',
    description: 'Move your Cat with arrow keys and catch the Alien to score points!',
    backdrop: '/assets/backdrops/meadow.png',
    sprites: [
      { name: 'Cat', url: '/assets/sprites/cat.png' },
      { name: 'Alien', url: '/assets/sprites/alien.png' },
    ],
    buildWorkspaces: (levelId: number) => ({
      [`sprite_${levelId}_0`]: {
        state: {
          blocks: {
            languageVersion: 0,
            blocks: [
              {
                type: 'controls_forever',
                x: 20,
                y: 20,
                inputs: {
                  DO: {
                    block: {
                      type: 'controls_if',
                      inputs: {
                        IF0: { block: { type: 'sensing_key_pressed', fields: { KEY: 'ArrowRight' } } },
                        DO0: { block: { type: 'motion_change_x_by', inputs: { DX: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } } },
                      },
                      next: {
                        block: {
                          type: 'controls_if',
                          inputs: {
                            IF0: { block: { type: 'sensing_key_pressed', fields: { KEY: 'ArrowLeft' } } },
                            DO0: { block: { type: 'motion_change_x_by', inputs: { DX: { shadow: { type: 'math_number', fields: { NUM: -10 } } } } } },
                          },
                          next: {
                            block: {
                              type: 'controls_if',
                              inputs: {
                                IF0: { block: { type: 'sensing_key_pressed', fields: { KEY: 'ArrowUp' } } },
                                DO0: { block: { type: 'motion_change_y_by', inputs: { DY: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } } },
                              },
                              next: {
                                block: {
                                  type: 'controls_if',
                                  inputs: {
                                    IF0: { block: { type: 'sensing_key_pressed', fields: { KEY: 'ArrowDown' } } },
                                    DO0: { block: { type: 'motion_change_y_by', inputs: { DY: { shadow: { type: 'math_number', fields: { NUM: -10 } } } } } },
                                  },
                                  next: {
                                    block: {
                                      type: 'motion_bounce_edge',
                                      next: {
                                        block: {
                                          type: 'control_wait',
                                          inputs: { SECS: { shadow: { type: 'math_number', fields: { NUM: 0.03 } } } },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
        code: '',
      },
      [`sprite_${levelId}_1`]: {
        state: {
          blocks: {
            languageVersion: 0,
            blocks: [
              {
                type: 'controls_forever',
                x: 20,
                y: 20,
                inputs: {
                  DO: {
                    block: {
                      type: 'controls_if',
                      inputs: {
                        IF0: { block: { type: 'sensing_touching', fields: { TARGET: 'Cat' } } },
                        DO0: {
                          block: {
                            type: 'game_change_score',
                            inputs: { DELTA: { shadow: { type: 'math_number', fields: { NUM: 1 } } } },
                            next: {
                              block: {
                                type: 'game_play_sound',
                                fields: { SOUND: 'pop' },
                                next: {
                                  block: { type: 'motion_goto_random' },
                                },
                              },
                            },
                          },
                        },
                      },
                      next: {
                        block: {
                          type: 'control_wait',
                          inputs: { SECS: { shadow: { type: 'math_number', fields: { NUM: 0.05 } } } },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
        code: '',
      },
    }),
  },
  {
    id: 'space-dodger',
    title: '🚀 Space Dodger',
    description: 'Steer the Rocket with Up/Down arrows and dodge the Alien!',
    backdrop: '/assets/backdrops/space.png',
    sprites: [
      { name: 'Rocket', url: '/assets/sprites/rocket.png' },
      { name: 'Alien', url: '/assets/sprites/alien.png' },
    ],
    buildWorkspaces: (levelId: number) => ({
      [`sprite_${levelId}_0`]: {
        state: {
          blocks: {
            languageVersion: 0,
            blocks: [
              {
                type: 'controls_forever',
                x: 20,
                y: 20,
                inputs: {
                  DO: {
                    block: {
                      type: 'controls_if',
                      inputs: {
                        IF0: { block: { type: 'sensing_key_pressed', fields: { KEY: 'ArrowUp' } } },
                        DO0: { block: { type: 'motion_change_y_by', inputs: { DY: { shadow: { type: 'math_number', fields: { NUM: 10 } } } } } },
                      },
                      next: {
                        block: {
                          type: 'controls_if',
                          inputs: {
                            IF0: { block: { type: 'sensing_key_pressed', fields: { KEY: 'ArrowDown' } } },
                            DO0: { block: { type: 'motion_change_y_by', inputs: { DY: { shadow: { type: 'math_number', fields: { NUM: -10 } } } } } },
                          },
                          next: {
                            block: {
                              type: 'motion_bounce_edge',
                              next: {
                                block: {
                                  type: 'control_wait',
                                  inputs: { SECS: { shadow: { type: 'math_number', fields: { NUM: 0.03 } } } },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
        code: '',
      },
      [`sprite_${levelId}_1`]: {
        state: {
          blocks: {
            languageVersion: 0,
            blocks: [
              {
                type: 'controls_forever',
                x: 20,
                y: 20,
                inputs: {
                  DO: {
                    block: {
                      type: 'motion_change_x_by',
                      inputs: { DX: { shadow: { type: 'math_number', fields: { NUM: -8 } } } },
                      next: {
                        block: {
                          type: 'controls_if',
                          inputs: {
                            IF0: { block: { type: 'sensing_touching_edge' } },
                            DO0: {
                              block: {
                                type: 'game_change_score',
                                inputs: { DELTA: { shadow: { type: 'math_number', fields: { NUM: 1 } } } },
                                next: { block: { type: 'motion_goto_random' } },
                              },
                            },
                          },
                          next: {
                            block: {
                              type: 'controls_if',
                              inputs: {
                                IF0: { block: { type: 'sensing_touching', fields: { TARGET: 'Rocket' } } },
                                DO0: {
                                  block: {
                                    type: 'game_play_sound',
                                    fields: { SOUND: 'boing' },
                                    next: {
                                      block: {
                                        type: 'game_lose_life',
                                        inputs: { LIVES: { shadow: { type: 'math_number', fields: { NUM: 1 } } } },
                                        next: { block: { type: 'motion_goto_random' } },
                                      },
                                    },
                                  },
                                },
                              },
                              next: {
                                block: {
                                  type: 'control_wait',
                                  inputs: { SECS: { shadow: { type: 'math_number', fields: { NUM: 0.04 } } } },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            ],
          },
        },
        code: '',
      },
    }),
  },
  {
    id: 'blank-game',
    title: '✨ Blank Game',
    description: 'Start from scratch with your own sprites, backdrop, and rules!',
    backdrop: '/assets/backdrops/desert.png',
    sprites: [{ name: 'Cat', url: '/assets/sprites/cat.png' }],
    buildWorkspaces: () => ({}),
  },
];

export default function Stage2Page() {
  const router = useRouter();
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [pythonCode, setPythonCode] = useState('');
  const [output, setOutput] = useState('');
  const runnerRef = useRef<any>(null);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [maxUnlockedLevel, setMaxUnlockedLevel] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const { user, updateUser, loading } = useAuth();
  const [progressLoaded, setProgressLoaded] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login');
      } else if (user.profile?.role === 'parent' || user.role === 'parent') {
        router.push('/parent-dashboard');
      }
    }
  }, [user, loading, router]);

  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<any[]>([]);
  const [showBadgeCelebration, setShowBadgeCelebration] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [streakCount, setStreakCount] = useState(0);
  const [animationData, setAnimationData] = useState<any>(null);
  const [activeSpriteId, setActiveSpriteId] = useState<string | null>(null);
  const [spriteWorkspaces, setSpriteWorkspaces] = useState<Record<string, {state: any, code: string}>>({});
  const [runFeedback, setRunFeedback] = useState<{ type: 'hint' | 'success' | 'error' | null, message: string }>({ type: null, message: '' });
  const [isGameLabMode, setIsGameLabMode] = useState(false);
  const [gameLabTemplateId, setGameLabTemplateId] = useState('catch-star');
  const [gameLabSessionKey, setGameLabSessionKey] = useState(9000);
  const [gameProjectTitle, setGameProjectTitle] = useState('My Block Game');
  const [activeGameProjectId, setActiveGameProjectId] = useState<number | string | null>(null);
  const [gameSaveStatus, setGameSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showSavedGamesModal, setShowSavedGamesModal] = useState(false);
  const [savedBlockGames, setSavedBlockGames] = useState<any[]>([]);
  const [loadingSavedGames, setLoadingSavedGames] = useState(false);
  const [customGameConfig, setCustomGameConfig] = useState<{ backdrop: string | null; sprites: { name: string; url: string }[] } | null>(null);

  // Unplugged Logic States
  const [unpluggedAnswers, setUnpluggedAnswers] = useState<any>(null);
  const [unpluggedRunning, setUnpluggedRunning] = useState(false);
  const [unpluggedFeedback, setUnpluggedFeedback] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [activeCommandStep, setActiveCommandStep] = useState<number | null>(null);
  const [stageGlow, setStageGlow] = useState(false);

  // Capstone Plan & Reflection States
  const [capstonePlan, setCapstonePlan] = useState<{type: string, forWho: string, behavior: string} | null>(null);
  const [editingPlan, setEditingPlan] = useState({ type: '', forWho: '', behavior: '' });
  const [showReflectStep, setShowReflectStep] = useState(false);
  const [reflectData, setReflectData] = useState({ didWork: '', changes: '', proudOf: '' });

  // Load success lottie on mount
  useEffect(() => {
    fetch('/assets/success.json')
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch success lottie");
        return res.json();
      })
      .then(data => setAnimationData(data))
      .catch(e => console.error("Could not load lottie json", e));
  }, []);

  useEffect(() => {
    if (!loading && user && !progressLoaded) {
      // Load persisted progress
      const savedLevel = user?.profile?.stage2_progress ?? (localStorage.getItem('stage2_progress') ? parseInt(localStorage.getItem('stage2_progress') || '0', 10) : 0);
      setCurrentLevelIndex(savedLevel);
      setMaxUnlockedLevel(savedLevel);
      setProgressLoaded(true);
    }
  }, [user, loading, progressLoaded]);

  const level = STAGE2_BLOCK_LEVELS[currentLevelIndex] || STAGE2_BLOCK_LEVELS[0];

  // Initialize unplugged answers when level changes
  useEffect(() => {
    setUnpluggedFeedback(null);
    setUnpluggedRunning(false);
    setRunFeedback({ type: null, message: '' });

    if (level.startSprites && level.startSprites.length > 0) {
      setActiveSpriteId(`sprite_${level.id}_0`);
    }
    
    if (level.isUnplugged) {
      if (level.unpluggedType === 'matching') {
        setUnpluggedAnswers({ rain: '', light: '', correct: '' });
      } else if (level.unpluggedType === 'instructions') {
        setUnpluggedAnswers([]);
      } else if (level.unpluggedType === 'loops') {
        setUnpluggedAnswers('');
      } else if (level.unpluggedType === 'debugging') {
        setUnpluggedAnswers(level.puzzleData?.brokenSequence ? [...level.puzzleData.brokenSequence] : []);
      } else if (level.unpluggedType === 'decisions') {
        setUnpluggedAnswers({ yes: '', no: '' });
      } else if (level.unpluggedType === 'ai_detective') {
        setUnpluggedAnswers({ correctness: '', privacy: '' });
      } else if (level.unpluggedType === 'treasure') {
        setUnpluggedAnswers([]);
      }
    } else {
      setUnpluggedAnswers(null);
    }

    if (level.isCapstone) {
      setCapstonePlan(null);
      setEditingPlan({ type: '', forWho: '', behavior: '' });
      setShowReflectStep(false);
      setReflectData({ didWork: '', changes: '', proudOf: '' });
    }
  }, [currentLevelIndex, level]);

  const triggerConfetti = () => {
    import('canvas-confetti').then((confetti) => {
      // First burst from center
      confetti.default({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });
      // Side bursts
      setTimeout(() => {
        confetti.default({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 }
        });
      }, 250);
      setTimeout(() => {
        confetti.default({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 }
        });
      }, 400);
    });
  };

  const triggerLevelComplete = (nextLevel: number) => {
    if (nextLevel > maxUnlockedLevel && nextLevel <= STAGE2_BLOCK_LEVELS.length) {
        setMaxUnlockedLevel(nextLevel);
        localStorage.setItem('stage2_progress', nextLevel.toString());
    }

    // Call backend progress update
    const token = localStorage.getItem('token');
    if (token) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/user/progress/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`
        },
        body: JSON.stringify({
          stage: 2,
          progress: nextLevel
        })
      })
      .then(res => {
        if (!res.ok) throw new Error(`Network response was not ok: ${res.status}`);
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          return res.json();
        }
        throw new Error("Response is not JSON");
      })
      .then(data => {
        if (data.success) {
          updateUser(data.user);
          setPointsEarned(data.points_earned);
          setStreakCount(data.current_streak);
          if (data.newly_unlocked_badges && data.newly_unlocked_badges.length > 0) {
            setNewlyUnlockedBadges(data.newly_unlocked_badges);
            setTimeout(() => {
              setShowBadgeCelebration(true);
            }, 2000);
          }
        }
      })
      .catch(err => console.error("Error updating progress on backend:", err));
    } else {
      setPointsEarned(0);
      setStreakCount(0);
    }

    triggerConfetti();
    playSuccessFanfare(isMuted);
    setStageGlow(true);
    setTimeout(() => setStageGlow(false), 2200);
    setShowModal(true);
  };

  const handleOutput = (out: string) => {
      console.log("Pyodide Output/Error:", out);
      setOutput(out);

      // Aggregate all code across all sprites plus current pythonCode
      const allSpriteCodes = Object.values(spriteWorkspaces).map(w => w.code).join('\n');
      const combinedCode = (allSpriteCodes + '\n' + pythonCode).trim();

      // Let the animation play a bit, then pop up success modal or friendly hint
      setTimeout(() => {
          const isValid = level.validate(combinedCode);
          if (isValid) {
            setRunFeedback({ type: 'success', message: 'Awesome job! Challenge completed! 🎉' });
            if (level.isCapstone) {
              setShowReflectStep(true);
            } else {
              triggerLevelComplete(currentLevelIndex + 1);
            }
          } else {
            setRunFeedback({
              type: 'hint',
              message: level.hint || `Almost there! Check the objective: ${level.objective}`
            });
          }
      }, 1500);
  };

  const compileUnpluggedToPython = (answers: any, lvl: any) => {
    if (lvl.unpluggedType === 'instructions') {
      let script = `
import asyncio
import js
async def run_instr():
    print("DolaBot starting sequence...")
`;
      if (Array.isArray(answers)) {
        answers.forEach(cmd => {
          if (cmd === 'Forward 1 Step') {
            script += `    await window.move('sprite_${lvl.id}_0', 50)\n`;
          } else if (cmd === 'Forward 2 Steps') {
            script += `    await window.move('sprite_${lvl.id}_0', 100)\n`;
          } else if (cmd === 'Forward 3 Steps') {
            script += `    await window.move('sprite_${lvl.id}_0', 150)\n`;
          } else if (cmd === 'Turn Right') {
            script += `    await window.turn('sprite_${lvl.id}_0', 90)\n`;
          } else if (cmd === 'Turn Left') {
            script += `    await window.turn('sprite_${lvl.id}_0', -90)\n`;
          }
        });
      }
      script += `    print("Sequence Complete! DolaBot reached the goal! 🎉")\nawait run_instr()`;
      return script;
    }

    if (lvl.unpluggedType === 'treasure') {
      let script = `
import asyncio
import js
async def run_project():
    print("Executing Golden Maze sequence...")
`;
      if (Array.isArray(answers)) {
        answers.forEach(cmd => {
          if (cmd === 'Move Forward') {
            script += `    await window.move('sprite_${lvl.id}_0', 50)\n`;
          } else if (cmd === 'Turn Right') {
            script += `    await window.turn('sprite_${lvl.id}_0', 90)\n`;
          } else if (cmd === 'Move Forward 2 Steps') {
            script += `    await window.move('sprite_${lvl.id}_0', 100)\n`;
          } else if (cmd === 'Open Chest') {
            script += `    await window.say('sprite_${lvl.id}_0', "Treasure Unlocked! 🏆 Gold found!", 2)\n`;
          }
        });
      }
      script += `    print("Treasure Hunt Project Complete! 🎉")\nawait run_project()`;
      return script;
    }

    if (lvl.unpluggedType === 'matching') {
      return `
import asyncio
import js
async def run_match():
    await window.say('sprite_${lvl.id}_0', "Conditions Linked! 💡 Grab umbrella, Stop, Star!", 2.5)
await run_match()
`;
    }

    if (lvl.unpluggedType === 'loops') {
      return `
import asyncio
import js
async def run_loop():
    for i in range(5):
        await window.move('sprite_${lvl.id}_0', 20)
        await window.move('sprite_${lvl.id}_0', -20)
        await window.wait('sprite_${lvl.id}_0', 100)
    await window.say('sprite_${lvl.id}_0', "Perfect! Loop Iterator executed 5 times! 🔄", 2)
await run_loop()
`;
    }

    if (lvl.unpluggedType === 'debugging') {
      let isCorrect = Array.isArray(answers) && answers[2] === "RIGHT";
      if (isCorrect) {
        return `
import asyncio
import js
async def run_correct():
    await window.move('sprite_${lvl.id}_0', 50)
    await window.move('sprite_${lvl.id}_0', 50)
    await window.turn('sprite_${lvl.id}_0', 90)
    await window.move('sprite_${lvl.id}_0', 50)
    await window.say('sprite_${lvl.id}_0', "Bug fixed! Found the treasure chest! 🐞✨", 2)
await run_correct()
`;
      } else {
        return `
import asyncio
import js
async def run_crash():
    await window.move('sprite_${lvl.id}_0', 50)
    await window.move('sprite_${lvl.id}_0', 50)
    direction = 90 if "${answers[2]}" == "RIGHT" else (-90 if "${answers[2]}" == "LEFT" else 0)
    await window.turn('sprite_${lvl.id}_0', direction)
    await window.move('sprite_${lvl.id}_0', 50)
    await window.say('sprite_${lvl.id}_0', "Oh no! Crashed into the block! 🌳💥", 2)
await run_crash()
`;
      }
    }

    if (lvl.unpluggedType === 'decisions') {
      let isYesStop = answers.yes === "Stop";
      let isNoContinue = answers.no === "Continue";
      if (isYesStop && isNoContinue) {
        return `
import asyncio
import js
async def run_decision():
    await window.say('sprite_${lvl.id}_0', "Traffic red? Yes = Stop. Otherwise, Continue! 🚦", 3)
await run_decision()
`;
      } else {
        return `
import asyncio
import js
async def run_bad_decision():
    await window.say('sprite_${lvl.id}_0', "DolaBot got confused at the intersection!", 3.5)
await run_bad_decision()
`;
      }
    }

    if (lvl.unpluggedType === 'ai_detective') {
      let isCorrectnessOk = answers.correctness === "No, AI can make mistakes!";
      let isPrivacyOk = answers.privacy === "Never give AI private information!";
      if (isCorrectnessOk && isPrivacyOk) {
        return `
import asyncio
import js
async def run_ai_det():
    await window.say('sprite_${lvl.id}_0', "AI Literacy Verified! You protected the data! 🛡️🤖", 3.0)
await run_ai_det()
`;
      } else {
        return `
import asyncio
import js
async def run_bad_ai_det():
    await window.say('sprite_${lvl.id}_0', "Check machine responses again to spot the error!", 3.0)
await run_bad_ai_det()
`;
      }
    }

    return 'pass';
  };

  const handleRunUnplugged = async () => {
    if (!runnerRef.current || unpluggedRunning) return;
    setUnpluggedRunning(true);
    setUnpluggedFeedback(null);
    setActiveCommandStep(0);
    playLaunch(isMuted);

    // Animate step-by-step highlight for sequence levels
    let stepTimer: ReturnType<typeof setInterval> | null = null;
    if (Array.isArray(unpluggedAnswers) && unpluggedAnswers.length > 0) {
      let stepIdx = 0;
      stepTimer = setInterval(() => {
        stepIdx += 1;
        if (stepIdx < unpluggedAnswers.length) {
          setActiveCommandStep(stepIdx);
        } else if (stepTimer) {
          clearInterval(stepTimer);
        }
      }, 650);
    }

    let serialized = '';
    if (level.unpluggedType === 'loops') {
      serialized = unpluggedAnswers || '';
    } else {
      serialized = JSON.stringify(unpluggedAnswers || {});
    }

    const pyScript = compileUnpluggedToPython(unpluggedAnswers, level);
    await runnerRef.current.runCode(pyScript);

    setTimeout(() => {
      if (stepTimer) clearInterval(stepTimer);
      setActiveCommandStep(null);
      const isValid = level.validate(serialized);
      setUnpluggedRunning(false);
      
      if (isValid) {
        setUnpluggedFeedback("Correct! DolaBot executed successfully! 🎉");
        triggerLevelComplete(currentLevelIndex + 1);
      } else {
        playTryAgain(isMuted);
        setUnpluggedFeedback("Oops! That plan didn't quite work. Try editing your commands!");
      }
    }, 2500);
  };

  const handleNextLevel = () => {
    setShowModal(false);
    setPythonCode('');
    setSpriteWorkspaces({});
    if (currentLevelIndex === STAGE2_BLOCK_LEVELS.length - 1) {
      setShowFeedbackModal(true);
    } else {
      setCurrentLevelIndex(currentLevelIndex + 1);
    }
  };

  const handleFeedbackClose = () => {
    setShowFeedbackModal(false);
    router.push('/python-studio');
  };

  const handleWorkspaceChange = (spriteId: string, state: any, code: string) => {
      setSpriteWorkspaces(prev => ({
          ...prev,
          [spriteId]: { state, code }
      }));
  };

  // Compile the concurrent script for all sprites
  const superScript = `
import asyncio
import js
import random

${Object.entries(spriteWorkspaces).map(([spriteId, data], index) => {
    const codeWithId = data.code.replace(/__SPRITE_ID__/g, `'${spriteId}'`);
    const lines = codeWithId.split('\n').map(line => line.trimEnd());
    const hasCode = lines.some(line => line !== '');
    const indentedCode = hasCode 
        ? lines.filter(line => line !== '').map(line => '    ' + line).join('\n') 
        : '    pass';
    return `
async def run_sprite_${index}():
${indentedCode}
`;
}).join('\n')}

async def main():
${isGameLabMode ? '    js.window.gameResetHud()\n' : ''}    await asyncio.gather(
${Object.keys(spriteWorkspaces).map((_, index) => `        run_sprite_${index}(),`).join('\n')}
    )

await main()
  `;

  const activeGameTemplate = GAME_LAB_TEMPLATES.find(t => t.id === gameLabTemplateId) || GAME_LAB_TEMPLATES[0];

  const enterGameLab = (templateId = gameLabTemplateId) => {
    const nextKey = gameLabSessionKey + 1;
    const tpl = GAME_LAB_TEMPLATES.find(t => t.id === templateId) || GAME_LAB_TEMPLATES[0];
    setGameLabTemplateId(tpl.id);
    setGameLabSessionKey(nextKey);
    setCustomGameConfig(null);
    setActiveGameProjectId(null);
    setGameProjectTitle(tpl.title.replace(/^[^\w]+/, '').trim() || 'My Block Game');
    setIsGameLabMode(true);
    setRunFeedback({ type: null, message: '' });
    setSpriteWorkspaces(tpl.buildWorkspaces(nextKey));
    setActiveSpriteId(`sprite_${nextKey}_0`);
    (window as any).gameResetHud?.();
  };

  const getLocalBlockGames = () => {
    try {
      const raw = localStorage.getItem('dolacode_block_games');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const setLocalBlockGames = (games: any[]) => {
    try {
      localStorage.setItem('dolacode_block_games', JSON.stringify(games));
    } catch {
      // ignore storage errors
    }
  };

  const handleSaveGameLab = async () => {
    setGameSaveStatus('saving');
    const payloadData = {
      templateId: gameLabTemplateId,
      backdrop: customGameConfig?.backdrop ?? activeGameTemplate.backdrop,
      sprites: customGameConfig?.sprites ?? activeGameTemplate.sprites,
      spriteWorkspaces,
    };
    const body = {
      title: gameProjectTitle.trim() || 'My Block Game',
      description: 'Stage 2 Block Game Lab project',
      workspace_xml: JSON.stringify(payloadData),
      python_code: superScript,
      level_index: gameLabSessionKey,
      sprites_data: payloadData.sprites,
    };

    const token = localStorage.getItem('token');
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    let savedToServer = false;

    if (token) {
      try {
        const isNumericId = typeof activeGameProjectId === 'number';
        const url = isNumericId
          ? `${apiBase}/api/block-coding/projects/${activeGameProjectId}/`
          : `${apiBase}/api/block-coding/projects/`;
        const res = await fetch(url, {
          method: isNumericId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`,
          },
          body: JSON.stringify(body),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.project?.id) setActiveGameProjectId(data.project.id);
          savedToServer = true;
        }
      } catch (err) {
        console.warn('Backend block game save failed, falling back to localStorage:', err);
      }
    }

    if (!savedToServer) {
      const localGames = getLocalBlockGames();
      const localId = typeof activeGameProjectId === 'string' ? activeGameProjectId : `local_${Date.now()}`;
      const record = {
        id: localId,
        ...body,
        updated_at: new Date().toISOString(),
      };
      const idx = localGames.findIndex((g: any) => g.id === localId);
      if (idx >= 0) localGames[idx] = record;
      else localGames.unshift(record);
      setLocalBlockGames(localGames);
      setActiveGameProjectId(localId);
    }

    playPop(isMuted);
    setGameSaveStatus('saved');
    setTimeout(() => setGameSaveStatus('idle'), 2500);
  };

  const handleOpenSavedGames = async () => {
    setShowSavedGamesModal(true);
    setLoadingSavedGames(true);
    const localGames = getLocalBlockGames();
    const token = localStorage.getItem('token');
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

    if (token) {
      try {
        const res = await fetch(`${apiBase}/api/block-coding/projects/`, {
          headers: { 'Authorization': `Token ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setSavedBlockGames([...(data.projects || []), ...localGames]);
          setLoadingSavedGames(false);
          return;
        }
      } catch (err) {
        console.warn('Failed to load server block games:', err);
      }
    }

    setSavedBlockGames(localGames);
    setLoadingSavedGames(false);
  };

  const handleLoadSavedGame = (proj: any) => {
    try {
      const parsed = JSON.parse(proj.workspace_xml || '{}');
      const nextKey = Number(proj.level_index) || gameLabSessionKey + 1;
      setGameLabSessionKey(nextKey);
      if (parsed.templateId) setGameLabTemplateId(parsed.templateId);
      setCustomGameConfig({
        backdrop: parsed.backdrop ?? null,
        sprites: parsed.sprites ?? activeGameTemplate.sprites,
      });
      setSpriteWorkspaces(parsed.spriteWorkspaces || {});
      const firstSpriteId = Object.keys(parsed.spriteWorkspaces || {})[0] || `sprite_${nextKey}_0`;
      setActiveSpriteId(firstSpriteId);
      setActiveGameProjectId(proj.id);
      setGameProjectTitle(proj.title || 'My Block Game');
      setShowSavedGamesModal(false);
      (window as any).gameResetHud?.();
      playPop(isMuted);
    } catch (err) {
      console.error('Failed to parse saved game:', err);
    }
  };

  const handleDeleteSavedGame = async (projId: number | string) => {
    if (typeof projId === 'string') {
      const filtered = getLocalBlockGames().filter((g: any) => g.id !== projId);
      setLocalBlockGames(filtered);
      setSavedBlockGames(prev => prev.filter(g => g.id !== projId));
      return;
    }
    const token = localStorage.getItem('token');
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    if (token) {
      try {
        const res = await fetch(`${apiBase}/api/block-coding/projects/${projId}/`, {
          method: 'DELETE',
          headers: { 'Authorization': `Token ${token}` },
        });
        if (res.ok) {
          setSavedBlockGames(prev => prev.filter(g => g.id !== projId));
        }
      } catch (err) {
        console.error('Failed to delete saved game:', err);
      }
    }
  };

  return (
    <PaywallGuard feature="stage2">
      <div className="min-h-screen bg-slate-50 p-3 sm:p-6 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <Link href="/" className="text-blue-500 hover:text-blue-700 inline-block font-bold text-sm sm:text-base shrink-0 transition-transform hover:-translate-x-0.5">&larr; Back to Dashboard</Link>
              <button
                type="button"
                onClick={() => setIsMuted(m => !m)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 shadow-sm text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
                title={isMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} className="text-indigo-500" />}
                <span className="hidden xs:inline">{isMuted ? 'Muted' : 'Sound On'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isGameLabMode) {
                    setIsGameLabMode(false);
                    setSpriteWorkspaces({});
                    setRunFeedback({ type: null, message: '' });
                  } else {
                    enterGameLab('catch-star');
                  }
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                  isGameLabMode
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-500'
                }`}
              >
                <Gamepad2 size={15} />
                <span>{isGameLabMode ? 'Back to Missions' : '🎮 Game Lab (Create Game)'}</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 w-full sm:w-auto sm:max-w-xl scrollbar-none sm:justify-end">
                {STAGE2_BLOCK_LEVELS.map((lvm, idx) => {
                    const isUnlocked = idx <= maxUnlockedLevel;
                    return (
                        <div 
                            key={lvm.id} 
                            onClick={() => { if (isUnlocked) { playPop(isMuted); setPythonCode(''); setSpriteWorkspaces({}); setRunFeedback({ type: null, message: '' }); setCurrentLevelIndex(idx); } }}
                            className={`w-7 h-7 sm:w-8 sm:h-8 shrink-0 text-xs sm:text-sm rounded-full flex items-center justify-center font-bold transition-all duration-200 ${isUnlocked ? 'cursor-pointer hover:scale-110 active:scale-95 shadow-sm' : 'cursor-not-allowed opacity-50'} ${idx === currentLevelIndex ? 'bg-green-500 text-white ring-2 sm:ring-4 ring-green-200 scale-110' : isUnlocked ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' : 'bg-slate-200 text-slate-400'}`}
                            title={isUnlocked ? `Go to ${lvm.title}` : "Locked"}
                        >
                            {idx + 1}
                        </div>
                    );
                })}
            </div>
        </div>
        
        {isGameLabMode ? (
          <div className="animate-stage2-pop bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl p-4 sm:p-6 text-white mb-6 sm:mb-8 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold flex items-center gap-2">
                  <span>🎮 Block Game Lab</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/20 font-black uppercase">Free Create</span>
                </h1>
                <p className="text-sm text-emerald-50 mt-1">{activeGameTemplate.description}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {GAME_LAB_TEMPLATES.map(tpl => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => enterGameLab(tpl.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      gameLabTemplateId === tpl.id
                        ? 'bg-amber-400 text-slate-950 shadow'
                        : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                    }`}
                  >
                    {tpl.title}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-emerald-100 mb-3">
              Tip: Use <strong>Game</strong> blocks (score, lives, sounds), <strong>Sensing</strong> (keys, touching), and <strong>Sprites</strong> on the right, then click <strong>Run Python Code</strong> to play!
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/20">
              <input
                type="text"
                value={gameProjectTitle}
                onChange={(e) => setGameProjectTitle(e.target.value)}
                placeholder="Name your game..."
                className="px-3 py-1.5 rounded-xl bg-white/95 text-slate-900 text-xs font-extrabold outline-none focus:ring-2 focus:ring-amber-300 w-48 sm:w-60"
              />
              <button
                type="button"
                onClick={handleSaveGameLab}
                disabled={gameSaveStatus === 'saving'}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Save size={14} />
                <span>{gameSaveStatus === 'saving' ? 'Saving...' : gameSaveStatus === 'saved' ? 'Saved!' : 'Save Game'}</span>
              </button>
              <button
                type="button"
                onClick={handleOpenSavedGames}
                className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <FolderOpen size={14} />
                <span>My Saved Games</span>
              </button>
            </div>
          </div>
        ) : (
        <div key={`banner-${level.id}`} className="animate-stage2-pop bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-2xl p-4 sm:p-6 text-white mb-6 sm:mb-8 shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between gap-4 mb-2">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold">Stage 2: Logic &amp; Blocks <span className="opacity-85 text-sm sm:text-lg font-medium block sm:inline mt-1 sm:mt-0">| {level.theme} - {level.title}</span></h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-extrabold shrink-0">
              <Sparkles size={13} className="text-amber-300 animate-pulse" />
              Level {currentLevelIndex + 1} / {STAGE2_BLOCK_LEVELS.length}
            </span>
          </div>
          <p className="text-sm sm:text-base md:text-lg"><strong>Objective:</strong> {level.objective}</p>
          {level.hint && (
            <div className="mt-2.5 sm:mt-3 text-xs sm:text-sm bg-white/20 backdrop-blur-sm px-3 sm:px-3.5 py-1.5 rounded-xl w-fit text-blue-50 font-semibold flex items-center gap-2 border border-white/20">
              <span className="text-sm sm:text-base animate-stage2-float inline-block">💡</span>
              <span><strong>Tip:</strong> {level.hint}</span>
            </div>
          )}
          {/* Animated Progress Track */}
          <div className="mt-4 h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-300 to-emerald-300 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${Math.round(((currentLevelIndex + 1) / STAGE2_BLOCK_LEVELS.length) * 100)}%` }}
            />
          </div>
        </div>
        )}
        
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-slate-700 mb-4">Workspace</h2>
            {!isGameLabMode && level.isUnplugged ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm min-h-[480px] flex flex-col justify-between">
                
                {/* 1. MATCHING CARD CHALLENGE */}
                {level.unpluggedType === 'matching' && (
                  <div className="flex flex-col gap-5 animate-stage2-pop">
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 text-sm font-semibold">
                      💡 Tap the matching action for each situation!
                    </div>
                    {level.puzzleData.challenges.map((ch: any) => (
                      <div key={ch.id} className="flex flex-col gap-3 p-4 border border-slate-100 rounded-2xl bg-slate-50/80 transition-all">
                        <span className="font-extrabold text-slate-800 text-base">{ch.condition}</span>
                        <div className="flex flex-wrap gap-2">
                          {ch.options.map((opt: string) => {
                            const selected = unpluggedAnswers?.[ch.id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => {
                                  playPop(isMuted);
                                  setUnpluggedAnswers((prev: any) => ({ ...prev, [ch.id]: opt }));
                                }}
                                className={`px-3.5 py-2 rounded-xl border-2 text-sm font-bold transition-all active:scale-95 ${
                                  selected
                                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm scale-[1.03]'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50/40'
                                }`}
                              >
                                {selected && <span className="mr-1.5">✓</span>}
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 2. DolaBot DIRECTIONS PATH BUILDER */}
                {level.unpluggedType === 'instructions' && (
                  <div className="flex flex-col gap-6 animate-stage2-pop">
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 text-sm font-semibold">
                      🤖 Build consecutive instructions to guide DolaBot. Click commands below to queue them up!
                    </div>
                    
                    <div className="min-h-[120px] bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-wrap gap-2 items-center">
                      {Array.isArray(unpluggedAnswers) && unpluggedAnswers.length === 0 ? (
                        <span className="text-slate-400 font-bold text-sm mx-auto">No instructions added yet.</span>
                      ) : (
                        Array.isArray(unpluggedAnswers) && unpluggedAnswers.map((cmd: string, idx: number) => {
                          const isActiveStep = unpluggedRunning && activeCommandStep === idx;
                          return (
                            <div
                              key={`${cmd}-${idx}`}
                              className={`animate-stage2-pop flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-sm shadow-sm transition-all ${
                                isActiveStep
                                  ? 'bg-amber-400 text-slate-900 border-2 border-amber-500 scale-110 ring-4 ring-amber-200'
                                  : 'bg-indigo-50 border border-indigo-200 text-indigo-700'
                              }`}
                            >
                              <span>{idx + 1}. {cmd}</span>
                              <button 
                                onClick={() => {
                                  playPop(isMuted);
                                  setUnpluggedAnswers((prev: any) => prev.filter((_: any, i: number) => i !== idx));
                                }}
                                className="text-indigo-400 hover:text-indigo-700 font-black ml-1 font-sans"
                              >
                                ×
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="flex gap-2 flex-wrap items-center">
                      {level.puzzleData.commands.map((cmd: string) => (
                        <button
                          key={cmd}
                          onClick={() => {
                            playPop(isMuted);
                            setUnpluggedAnswers((prev: any) => [...(prev || []), cmd]);
                          }}
                          className="px-3.5 py-2 bg-white border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 rounded-xl font-bold text-slate-700 text-sm shadow-sm transition-all hover:scale-105 active:scale-95"
                        >
                          + {cmd}
                        </button>
                      ))}
                      <button 
                        onClick={() => { playPop(isMuted); setUnpluggedAnswers([]); }}
                        className="px-3 py-2 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl font-bold text-sm ml-auto hover:bg-rose-100 flex items-center gap-1 active:scale-95"
                      >
                        <RotateCcw size={13} />
                        Reset
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. REPEAT LOOPS OPTIMIZER */}
                {level.unpluggedType === 'loops' && (
                  <div className="flex flex-col gap-5 animate-stage2-pop">
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 text-sm font-semibold">
                      🔄 Spot the repeating pattern! Choose the loop command that optimizes the sequence.
                    </div>
                    {unpluggedAnswers === 'Repeat JUMP 5 times' && (
                      <div className="flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl bg-emerald-50 border border-emerald-200 animate-stage2-pop">
                        <span className="text-xs font-extrabold text-emerald-700 mr-1">5× Loop Preview:</span>
                        {[0, 1, 2, 3, 4].map((dot) => (
                          <span
                            key={dot}
                            className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs font-black flex items-center justify-center animate-bounce shadow-sm"
                            style={{ animationDelay: `${dot * 100}ms` }}
                          >
                            {dot + 1}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-col gap-3">
                      {level.puzzleData.options.map((opt: string) => {
                        const isSelected = unpluggedAnswers === opt;
                        return (
                          <div
                            key={opt}
                            onClick={() => { playPop(isMuted); setUnpluggedAnswers(opt); }}
                            className={`cursor-pointer p-4 border-2 rounded-xl font-extrabold text-base transition-all flex items-center gap-3 active:scale-[0.98] ${isSelected ? 'border-blue-500 bg-blue-50/70 text-blue-700 shadow-md scale-[1.02]' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'}`}
                          >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${isSelected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'}`}>
                              {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                            </div>
                            <span>{opt}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. GRID PATH DEBUGGING */}
                {level.unpluggedType === 'debugging' && (
                  <div className="flex flex-col gap-6 animate-stage2-pop">
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 text-sm font-semibold">
                      {"🐞 Fix the crash! The sequence (Forward -> Forward -> LEFT -> Forward) fails. Click a patch below to fix Step 3!"}
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-4 justify-center bg-slate-50 border border-slate-100 p-6 rounded-xl">
                      {Array.isArray(unpluggedAnswers) && unpluggedAnswers.map((step: string, idx: number) => {
                        const isBugSlot = idx === 2;
                        const isPatched = isBugSlot && step === 'RIGHT';
                        return (
                          <div 
                            key={idx}
                            className={`px-4 py-3 rounded-xl border-2 flex flex-col items-center transition-all ${
                              isPatched
                                ? 'border-emerald-400 bg-emerald-50 scale-105 shadow-md'
                                : isBugSlot
                                ? 'border-amber-400 bg-amber-50 animate-stage2-wiggle'
                                : 'border-slate-200 bg-white'
                            }`}
                          >
                            <span className="text-[10px] text-slate-400 font-bold uppercase">Step {idx + 1}</span>
                            <span className={`font-black ${isPatched ? 'text-emerald-700 text-lg' : isBugSlot ? 'text-amber-800 text-lg' : 'text-slate-700'}`}>{step}</span>
                            {isBugSlot && (
                              <span className={`text-[9px] font-bold uppercase mt-1 ${isPatched ? 'text-emerald-600' : 'text-amber-600'}`}>
                                {isPatched ? '✓ Patched!' : '⚠️ Change Me'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-slate-600 mb-3">Available Patches:</h3>
                      <div className="flex gap-3">
                        {level.puzzleData.fixes.map((fix: string) => (
                          <button
                            key={fix}
                            onClick={() => {
                              playPop(isMuted);
                              setUnpluggedAnswers((prev: any) => {
                                const copy = [...prev];
                                copy[2] = fix;
                                return copy;
                              });
                            }}
                            className={`flex-1 py-3 border-2 font-black rounded-xl transition-all shadow-sm hover:scale-105 active:scale-95 ${
                              Array.isArray(unpluggedAnswers) && unpluggedAnswers[2] === fix
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'bg-white border-slate-200 hover:border-blue-500 hover:bg-blue-50/20 text-slate-700 hover:text-blue-600'
                            }`}
                          >
                            🔧 Use {fix}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. MAKE A DECISION RED LIGHT */}
                {level.unpluggedType === 'decisions' && (
                  <div className="flex flex-col gap-5 animate-stage2-pop">
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 text-sm font-semibold flex items-center justify-between gap-3">
                      <span>🚥 Traffic logic! Pick what DolaBot should do at the traffic light.</span>
                      <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1.5 rounded-full shrink-0">
                        <span className="w-3 h-3 rounded-full bg-rose-500 animate-pulse" />
                        <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" style={{ animationDelay: '500ms' }} />
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-4">
                      {level.puzzleData.branches.map((br: any) => {
                        const key = br.label.includes("YES") ? "yes" : "no";
                        return (
                          <div key={key} className="flex flex-col gap-3 p-4 border border-slate-100 rounded-2xl bg-slate-50">
                            <span className="font-extrabold text-slate-800 text-base">{br.label}</span>
                            <div className="flex flex-wrap gap-2">
                              {br.choices.map((opt: string) => {
                                const chosen = unpluggedAnswers?.[key] === opt;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      playPop(isMuted);
                                      setUnpluggedAnswers((prev: any) => ({ ...prev, [key]: opt }));
                                    }}
                                    className={`px-4 py-2 rounded-xl border-2 font-bold text-sm transition-all active:scale-95 ${
                                      chosen
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm scale-[1.03]'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400'
                                    }`}
                                  >
                                    {chosen && <span className="mr-1.5">✓</span>}
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 6. DolaBot Treasure Hunt Project */}
                {level.unpluggedType === 'treasure' && (
                  <div className="flex flex-col gap-6 animate-stage2-pop">
                    <div className="bg-blue-50 border border-blue-150 p-4 rounded-xl text-blue-800 text-sm font-semibold">
                      {"🏆 Final Project! Program the steps (Forward -> Right -> Forward 2 Steps -> Open Chest) to win the gold!"}
                    </div>
                    
                    <div className="min-h-[120px] bg-amber-50/50 border-2 border-dashed border-amber-200 rounded-xl p-4 flex flex-wrap gap-2 items-center">
                      {Array.isArray(unpluggedAnswers) && unpluggedAnswers.length === 0 ? (
                        <span className="text-amber-700/60 font-black text-sm mx-auto">Build the route instructions...</span>
                      ) : (
                        Array.isArray(unpluggedAnswers) && unpluggedAnswers.map((step: string, idx: number) => {
                          const isActiveStep = unpluggedRunning && activeCommandStep === idx;
                          return (
                            <div
                              key={`${step}-${idx}`}
                              className={`animate-stage2-pop flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black text-sm shadow-sm transition-all ${
                                isActiveStep
                                  ? 'bg-amber-400 text-slate-900 border-2 border-amber-500 scale-110 ring-4 ring-amber-200'
                                  : 'bg-yellow-50 border border-yellow-200 text-yellow-800'
                              }`}
                            >
                              <span>{idx + 1}. {step}</span>
                              <button 
                                onClick={() => { playPop(isMuted); setUnpluggedAnswers((prev: any) => prev.filter((_: any, i: number) => i !== idx)); }}
                                className="text-yellow-600 hover:text-yellow-800 font-black ml-1"
                              >
                                ×
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="flex gap-2 flex-wrap items-center">
                      {level.puzzleData.choices.map((chOption: string) => (
                        <button
                          key={chOption}
                          onClick={() => { playPop(isMuted); setUnpluggedAnswers((prev: any) => [...(prev || []), chOption]); }}
                          className="px-3.5 py-2 bg-white border-2 border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 rounded-xl font-bold text-slate-700 text-sm shadow-sm transition-all hover:scale-105 active:scale-95"
                        >
                          + {chOption}
                        </button>
                      ))}
                      <button 
                        onClick={() => { playPop(isMuted); setUnpluggedAnswers([]); }}
                        className="px-3 py-2 bg-rose-50 text-rose-600 border border-rose-200 rounded-xl font-bold text-sm ml-auto hover:bg-rose-100 flex items-center gap-1 active:scale-95"
                      >
                        <RotateCcw size={13} />
                        Reset
                      </button>
                    </div>
                  </div>
                )}

                {/* AI DETECTIVE LITERACY */}
                {level.unpluggedType === 'ai_detective' && (
                  <div className="flex flex-col gap-6 animate-stage2-pop">
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 text-sm font-semibold">
                      🕵️‍♂️ Inspect the machine responses. Identify mistakes and prevent personal details from leaking!
                    </div>
                    {level.puzzleData.questions.map((q: any) => (
                      <div key={q.id} className="flex flex-col gap-3 p-4 border border-slate-100 rounded-2xl bg-slate-50">
                        <span className="font-extrabold text-slate-700 text-base">{q.prompt}</span>
                        <div className="flex flex-col sm:flex-row gap-3">
                          {q.choices.map((choice: string) => {
                            const isChosen = unpluggedAnswers?.[q.id] === choice;
                            return (
                              <button
                                key={choice}
                                onClick={() => { playPop(isMuted); setUnpluggedAnswers((prev: any) => ({ ...prev, [q.id]: choice })); }}
                                className={`flex-1 py-3 px-4 border-2 rounded-xl text-sm font-bold transition-all active:scale-95 ${isChosen ? 'border-indigo-500 bg-indigo-50 text-indigo-800 font-black shadow-sm scale-[1.02]' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-indigo-300'}`}
                              >
                                {isChosen && <span className="mr-1.5">✓</span>}
                                {choice}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Footer bar for unplugged runner */}
                <div className="border-t border-slate-100 pt-4 mt-6 flex justify-between items-center gap-4 flex-wrap">
                  <div className={`text-sm font-bold ${unpluggedFeedback?.includes("Correct") ? 'text-green-600' : 'text-slate-500'}`}>
                    {unpluggedFeedback || "Ready to execute DolaBot?"}
                  </div>
                  <button
                    onClick={handleRunUnplugged}
                    disabled={unpluggedRunning}
                    className={`px-6 py-2.5 rounded-xl font-extrabold text-white shadow-md transition-all active:scale-95 ${unpluggedRunning ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-orange-400 to-amber-500 hover:from-orange-500 hover:to-amber-600'}`}
                  >
                    {unpluggedRunning ? "Playing..." : "▶ Run & Test DolaBot"}
                  </button>
                </div>
              </div>
            ) : !isGameLabMode && level.isCapstone && !capstonePlan ? (
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-150 rounded-2xl p-6 shadow-lg min-h-[480px] flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-4 bg-indigo-100 border border-indigo-200 px-3 py-1 rounded-full text-indigo-700 font-extrabold text-xs w-fit">
                    ✨ MY FIRST DOLACODE CREATION
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">SOLVE Phase 1: Planning</h3>
                  <p className="text-sm font-semibold text-slate-500 mb-6">Before we touch any blocks, let's make a blueprint for your project!</p>
                  
                  <div className="space-y-4 text-left">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-extrabold text-slate-600">1. What are you making?</label>
                      <select 
                        value={editingPlan.type}
                        onChange={(e) => setEditingPlan(prev => ({ ...prev, type: e.target.value }))}
                        className="px-4 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-slate-700 font-bold focus:border-indigo-500 focus:outline-none"
                      >
                        <option value="">-- Choose Type --</option>
                        <option value="Maths Game">Maths Game</option>
                        <option value="Interactive Story">Interactive Story</option>
                        <option value="Maze">Maze</option>
                        <option value="Quiz">Quiz</option>
                        <option value="Simple Animation">Simple Animation</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-extrabold text-slate-600">2. Who is it for?</label>
                      <input 
                        type="text"
                        placeholder="e.g. My mom, my friend, DolaBot..."
                        value={editingPlan.forWho}
                        onChange={(e) => setEditingPlan(prev => ({ ...prev, forWho: e.target.value }))}
                        className="px-4 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-slate-700 font-bold focus:border-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-extrabold text-slate-600">3. What should it do?</label>
                      <textarea 
                        rows={2}
                        placeholder="Describe how it behaves when you play it..."
                        value={editingPlan.behavior}
                        onChange={(e) => setEditingPlan(prev => ({ ...prev, behavior: e.target.value }))}
                        className="px-4 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-slate-700 font-bold focus:border-indigo-500 focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>

                <button
                  disabled={!editingPlan.type || !editingPlan.forWho || !editingPlan.behavior}
                  onClick={() => setCapstonePlan(editingPlan)}
                  className="w-full py-4.5 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-black text-lg rounded-2xl shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-4 animate-pulse"
                >
                  🚀 Start Building!
                </button>
              </div>
            ) : (
              <>
                <BlocklyEditor 
                    key={isGameLabMode ? `gamelab-${gameLabSessionKey}` : level.id} 
                    onCodeChange={(code) => {
                        setPythonCode(code);
                        if (activeSpriteId) {
                            setSpriteWorkspaces(prev => ({
                                ...prev,
                                [activeSpriteId]: { state: prev[activeSpriteId]?.state, code }
                            }));
                        }
                    }} 
                    allowedBlocks={isGameLabMode ? undefined : level.allowedBlocks} 
                    activeSpriteId={activeSpriteId}
                    workspaceStates={Object.fromEntries(Object.entries(spriteWorkspaces).map(([k, v]) => [k, v.state]))}
                    onWorkspaceChange={handleWorkspaceChange}
                />
                <PyodideRunner ref={runnerRef} code={superScript} onOutput={handleOutput} />
                {runFeedback.message && (
                  <div className={`mt-3 p-3.5 rounded-xl text-sm font-bold flex items-center gap-2.5 transition-all shadow-sm ${
                    runFeedback.type === 'success' 
                      ? 'bg-emerald-50 text-emerald-800 border-2 border-emerald-300' 
                      : 'bg-amber-50 text-amber-800 border-2 border-amber-300'
                  }`}>
                    <span className="text-lg">{runFeedback.type === 'success' ? '🎉' : '💡'}</span>
                    <span className="flex-1">{runFeedback.message}</span>
                    {runFeedback.type !== 'success' && (
                      <button 
                        onClick={() => setRunFeedback({ type: null, message: '' })}
                        className="text-amber-600 hover:text-amber-800 text-xs font-black uppercase px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 transition-colors"
                      >
                        Got it
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
            
            {/* Mount PyodideRunner in background for Unplugged levels */}
            {!isGameLabMode && level.isUnplugged && (
              <PyodideRunner ref={runnerRef} />
            )}
          </div>
          <div className="flex flex-col gap-3">
            {unpluggedRunning && (
              <div className="animate-stage2-pop flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-extrabold">
                <Play size={14} className="text-amber-600 fill-amber-500 animate-pulse" />
                <span>DolaBot is running your plan...</span>
              </div>
            )}
            <div className={`rounded-2xl transition-all duration-500 ${stageGlow ? 'ring-4 ring-emerald-400 shadow-[0_0_30px_rgba(52,211,153,0.45)]' : ''}`}>
              <ScratchStage 
                  levelId={isGameLabMode ? gameLabSessionKey : level.id} 
                  startBackdrop={isGameLabMode ? (customGameConfig ? customGameConfig.backdrop : activeGameTemplate.backdrop) : level.startBackdrop} 
                  startSprites={isGameLabMode ? (customGameConfig ? customGameConfig.sprites : activeGameTemplate.sprites) : level.startSprites} 
                  activeSpriteIdProp={activeSpriteId}
                  onActiveSpriteChange={setActiveSpriteId}
                  gameLabMode={isGameLabMode}
              />
            </div>
            {stageGlow && (
              <div className="animate-stage2-pop flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-black">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <span>Mission Cleared! Great coding!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {showSavedGamesModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full max-h-[80vh] flex flex-col shadow-2xl border-4 border-emerald-400">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <FolderOpen className="text-emerald-600" size={20} />
                <span>My Saved Block Games</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowSavedGamesModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5">
              {loadingSavedGames ? (
                <p className="text-sm text-slate-500 text-center py-8 font-bold">Loading your games...</p>
              ) : savedBlockGames.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8 font-bold">No saved games yet. Click &quot;Save Game&quot; to save your first creation!</p>
              ) : (
                savedBlockGames.map((proj) => (
                  <div key={proj.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="min-w-0">
                      <p className="font-extrabold text-slate-800 text-sm truncate">{proj.title}</p>
                      <p className="text-xs text-slate-400">
                        {typeof proj.id === 'string' ? 'Saved locally' : 'Saved to cloud'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadSavedGame(proj)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedGame(proj.id)}
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        title="Delete game"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showReflectStep && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-white rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col justify-between animate-in fade-in zoom-in duration-300 border-4 border-indigo-400">
            <div>
              <div className="flex items-center gap-2 mb-4 bg-indigo-100 border border-indigo-200 px-3 py-1 rounded-full text-indigo-700 font-extrabold text-xs w-fit mx-auto">
                🌟 SOLVE Phase 4: Reflection & Improvement
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-800 text-center mb-1">Your Project is Alive!</h2>
              <p className="text-center text-slate-500 text-xs sm:text-sm font-semibold mb-6">Let's reflect on your first DolaCode creation.</p>
              
              <div className="space-y-4 text-left">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm font-extrabold text-slate-600">1. Did it work as planned?</label>
                  <select 
                    value={reflectData.didWork}
                    onChange={(e) => setReflectData(prev => ({ ...prev, didWork: e.target.value }))}
                    className="px-3.5 sm:px-4 py-2 sm:py-2.5 border-2 border-slate-200 rounded-xl bg-white text-slate-700 font-bold focus:border-indigo-500 focus:outline-none text-xs sm:text-sm"
                  >
                    <option value="">-- Choose Option --</option>
                    <option value="Yes, perfectly!">Yes, perfectly!</option>
                    <option value="Mostly, with a few tweaks">Mostly, with a few tweaks</option>
                    <option value="No, but I learned a lot">No, but I learned a lot</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm font-extrabold text-slate-600">2. What did you end up changing during build?</label>
                  <input 
                    type="text"
                    placeholder="e.g. Added a loop, changed the sprite path..."
                    value={reflectData.changes}
                    onChange={(e) => setReflectData(prev => ({ ...prev, changes: e.target.value }))}
                    className="px-3.5 sm:px-4 py-2 sm:py-2.5 border-2 border-slate-200 rounded-xl bg-white text-slate-750 font-bold focus:border-indigo-500 focus:outline-none text-xs sm:text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs sm:text-sm font-extrabold text-slate-600">3. What are you most proud of in this project?</label>
                  <input 
                    type="text"
                    placeholder="e.g. Making my rocket turn, fixing my debugging blocks..."
                    value={reflectData.proudOf}
                    onChange={(e) => setReflectData(prev => ({ ...prev, proudOf: e.target.value }))}
                    className="px-3.5 sm:px-4 py-2 sm:py-2.5 border-2 border-slate-200 rounded-xl bg-white text-slate-750 font-bold focus:border-indigo-500 focus:outline-none text-xs sm:text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              disabled={!reflectData.didWork || !reflectData.changes || !reflectData.proudOf}
              onClick={() => {
                setShowReflectStep(false);
                triggerLevelComplete(currentLevelIndex + 1);
              }}
              className="w-full mt-6 py-3.5 sm:py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-base sm:text-lg rounded-2xl shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              🎉 Finish & Claim Rewards!
            </button>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4">
            <div className="bg-white rounded-3xl p-5 sm:p-8 max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col items-center animate-in fade-in zoom-in duration-300 border-4 border-indigo-200">
                <div className="relative w-32 h-32 sm:w-40 sm:h-40 mb-4 sm:mb-6 flex items-center justify-center pointer-events-none">
                  {/* Outer glowing pulsing circles */}
                  <div className="absolute inset-0 bg-yellow-400/20 rounded-full animate-ping" />
                  <div className="absolute inset-4 bg-yellow-400/30 rounded-full animate-pulse" />
                  <div className="absolute inset-8 bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-500 rounded-full shadow-[0_0_30px_rgba(234,179,8,0.6)] flex items-center justify-center border-4 border-white">
                    <Trophy size={48} className="text-white drop-shadow-[0_4px_6px_rgba(0,0,0,0.15)] animate-bounce duration-1000" />
                  </div>
                </div>
                
                <span className="text-indigo-600 text-xs font-black tracking-widest uppercase mb-1">Quest Completed!</span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2">Level Complete!</h2>
                
                {pointsEarned > 0 && (
                  <div className="flex gap-3 sm:gap-4 mb-4">
                    <span className="flex items-center gap-1.5 bg-yellow-50 border-2 border-yellow-200 px-3 py-1 rounded-full text-yellow-700 font-black text-xs sm:text-sm shadow-sm">
                      ⭐ +{pointsEarned} Stars
                    </span>
                    {streakCount > 0 && (
                      <span className="flex items-center gap-1.5 bg-orange-50 border-2 border-orange-200 px-3 py-1 rounded-full text-orange-700 font-black text-xs sm:text-sm shadow-sm">
                        🔥 {streakCount} Day Streak
                      </span>
                    )}
                  </div>
                )}

                {level.unlockedAbility && (
                    <p className="text-center text-slate-600 mb-6 text-base sm:text-lg">
                        You unlocked a new ability:<br/>
                        <span className="font-bold text-indigo-600 text-lg sm:text-xl">{level.unlockedAbility}</span>
                    </p>
                )}
                <div className="w-full flex gap-3 sm:gap-4">
                    <button onClick={() => setShowModal(false)} className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors text-sm sm:text-base">
                        Stay Here
                    </button>
                    {currentLevelIndex < STAGE2_BLOCK_LEVELS.length - 1 ? (
                        <button onClick={handleNextLevel} className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold rounded-xl shadow-md transition-all transform hover:scale-105 text-sm sm:text-base">
                            Next Level
                        </button>
                    ) : (
                        <button onClick={handleNextLevel} className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-md transition-all transform hover:scale-105 text-center text-sm sm:text-base">
                            Go to Stage 3
                        </button>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Badge Celebration Modal */}
      {showBadgeCelebration && newlyUnlockedBadges.length > 0 && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-md p-3 sm:p-4">
          <div className="bg-white rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 max-w-md w-full max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col items-center animate-in fade-in zoom-in duration-300 border-4 border-yellow-400 relative overflow-hidden text-center">
            {/* Glimmer background */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-50 via-white to-orange-50 pointer-events-none" />
            <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-yellow-200/30 rounded-full blur-[60px]" />
            
            {/* Confetti & sparkles */}
            <div className="relative z-10 w-32 h-32 mb-6 bg-gradient-to-br from-yellow-100 to-amber-200 rounded-full border-4 border-yellow-300 flex items-center justify-center shadow-xl animate-bounce">
              <span className="text-7xl">{newlyUnlockedBadges[0].icon}</span>
            </div>
            
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-black mb-3 border border-yellow-300 uppercase tracking-widest">
                🏆 Achievement Unlocked
              </span>
              
              <h2 className="text-3xl font-black text-slate-800 mb-2">
                {newlyUnlockedBadges[0].name}
              </h2>
              
              <p className="text-slate-600 font-bold mb-8 text-base px-4">
                {newlyUnlockedBadges[0].description}
              </p>
              
              <button 
                onClick={() => {
                  const remaining = newlyUnlockedBadges.slice(1);
                  setNewlyUnlockedBadges(remaining);
                  if (remaining.length === 0) {
                    setShowBadgeCelebration(false);
                  }
                }} 
                className="w-full py-4 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-white font-black text-lg rounded-2xl shadow-lg shadow-yellow-100 transition-all active:scale-95"
              >
                {newlyUnlockedBadges.length > 1 ? "Next Badge! 🚀" : "Awesome! 🌟"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      <FeedbackModal 
        isOpen={showFeedbackModal} 
        stage={2} 
        part={1} 
        onClose={handleFeedbackClose} 
      />

      {/* Lizzy AI Tutor Floating Chatbox */}
      <LizzyChat 
        stage={2} 
        level={currentLevelIndex + 1} 
        contextInfo={`Stage 2 Level ${currentLevelIndex + 1} (${level.title}): ${level.objective}. Theme: ${level.theme}. Current Generated Code: "${pythonCode}"`} 
      />
    </div>
    </PaywallGuard>
  );
}
