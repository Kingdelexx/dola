'use client';

import React, { useState, useCallback } from 'react';
import {
  CLASSES_PATH,
  MissionState,
  SHOP_THEMES,
  ShopThemeId,
  getMissionById,
} from '@/data/webMissions';
import IslandMap from './IslandMap';
import MissionScreen from './MissionScreen';
import SavedProjectsModal from '../SavedProjectsModal';

export default function WebStudioApp() {
  const [screen, setScreen] = useState<'island' | 'mission'>('island');
  const [activeMissionId, setActiveMissionId] = useState<number>(11);
  const [shopThemeId, setShopThemeId] = useState<ShopThemeId>('toys');
  const [completedMissionIds, setCompletedMissionIds] = useState<number[]>([]);

  const [missionStates, setMissionStates] = useState<Record<number, MissionState>>({
    11: { blanks: {}, submitted: false },
    12: { blanks: {}, submitted: false },
  });

  const [projectsOpen, setProjectsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const currentMission = getMissionById(activeMissionId);
  const currentState: MissionState = missionStates[activeMissionId] || {
    blanks: {},
    submitted: false,
  };
  const shopTheme = SHOP_THEMES[shopThemeId];
  const classInfo =
    CLASSES_PATH.find((c) => c.id === currentMission.classId) || CLASSES_PATH[3];

  const isSuccess = currentState.submitted && currentMission.checkRule(currentState);

  const handleChangeBlank = useCallback(
    (blankId: string, value: string) => {
      setMissionStates((prev) => {
        const prevMission = prev[activeMissionId] || { blanks: {}, submitted: false };
        return {
          ...prev,
          [activeMissionId]: {
            ...prevMission,
            blanks: {
              ...prevMission.blanks,
              [blankId]: value,
            },
          },
        };
      });
    },
    [activeMissionId]
  );

  const handleFillExample = useCallback(() => {
    setMissionStates((prev) => {
      const prevMission = prev[activeMissionId] || { blanks: {}, submitted: false };
      return {
        ...prev,
        [activeMissionId]: {
          ...prevMission,
          blanks: { ...currentMission.example },
        },
      };
    });
  }, [activeMissionId, currentMission.example]);

  const handleStartOver = useCallback(() => {
    setMissionStates((prev) => ({
      ...prev,
      [activeMissionId]: { blanks: {}, submitted: false },
    }));
  }, [activeMissionId]);

  const handleCheckWork = useCallback(() => {
    if (!currentMission.checkRule(currentState)) return;

    setMissionStates((prev) => ({
      ...prev,
      [activeMissionId]: {
        ...currentState,
        submitted: true,
      },
    }));

    setCompletedMissionIds((prev) =>
      prev.includes(activeMissionId) ? prev : [...prev, activeMissionId]
    );
  }, [activeMissionId, currentMission, currentState]);

  const handleKeepEditing = useCallback(() => {
    setMissionStates((prev) => ({
      ...prev,
      [activeMissionId]: {
        ...currentState,
        submitted: false,
      },
    }));
  }, [activeMissionId, currentState]);

  const handleSecondaryAction = (action: 'projects' | 'guide' | 'new') => {
    if (action === 'projects') setProjectsOpen(true);
    if (action === 'guide') setGuideOpen(true);
    if (action === 'new') handleStartOver();
  };

  return (
    <>
      {screen === 'island' ? (
        <IslandMap
          currentMission={currentMission}
          completedMissionIds={completedMissionIds}
          shopTheme={shopTheme}
          onChangeShopTheme={setShopThemeId}
          onContinueMission={() => setScreen('mission')}
          onSelectMissionId={(id) => {
            setActiveMissionId(id);
            setScreen('mission');
          }}
        />
      ) : (
        <MissionScreen
          mission={currentMission}
          classTitle={classInfo.title}
          state={currentState}
          shopTheme={shopTheme}
          isSuccess={isSuccess}
          onChangeBlank={handleChangeBlank}
          onFillExample={handleFillExample}
          onStartOver={handleStartOver}
          onCheckWork={handleCheckWork}
          onKeepEditing={handleKeepEditing}
          onBackToIsland={() => setScreen('island')}
          onSecondaryAction={handleSecondaryAction}
        />
      )}

      <SavedProjectsModal
        isOpen={projectsOpen}
        onClose={() => setProjectsOpen(false)}
        onOpenProject={() => setProjectsOpen(false)}
        onNewProject={() => {
          handleStartOver();
          setProjectsOpen(false);
        }}
      />

      {guideOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1020]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Class Guide"
        >
          <div className="w-full max-w-md rounded-[24px] bg-[#121A33] border border-[#26325A] p-6 space-y-4 text-[#F4F6FF]">
            <h2 className="font-heading text-xl font-bold">
              Class {classInfo.id}: {classInfo.title}
            </h2>
            <p className="font-body text-base text-[#A9B4DA] leading-relaxed">
              Fill in the highlighted blanks in the HTML code to build your online shop. Your live preview updates with every keystroke!
            </p>
            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              className="min-h-[48px] w-full rounded-2xl bg-[#FFA62B] text-[#0B1020] font-heading text-base font-bold"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
