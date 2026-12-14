import { create } from 'zustand';
import { IntroPhase, SimMode } from '@/types/lab';
import { soundEngine } from '@/audio/soundEngine';

export interface CameraFocusTarget {
  position: [number, number, number];
  lookAt: [number, number, number];
  timestamp: number;
}

export interface LabState {
  // Simulation lifecycle
  introPhase: IntroPhase;
  mode: SimMode;
  doorOpen: boolean;
  lightsLevel: number;
  audioEnabled: boolean;
  narrationEnabled: boolean;
  isNarrating: boolean;

  // Spatial navigation & selection
  selectedEquipmentId: string | null;
  hoveredEquipmentId: string | null;
  nearbyEquipmentId: string | null;
  activeZoneId: string;
  cameraFocus: CameraFocusTarget | null;

  // Interactive machine states
  bscActive: boolean;
  centrifugeSpinning: boolean;
  vortexActive: boolean;
  microscopeIlluminated: boolean;
  incubatorDoorOpen: boolean;

  // Student & Progression
  studentName: string;
  xp: number;
  timeSpentSeconds: number;
  inspectedEquipmentIds: string[];
  learnedEquipmentIds: string[];
  equipmentNotes: Record<string, string>;

  // Practical Procedure
  currentProcedureIndex: number;
  completedProcedureIds: string[];
  procedureFeedback: { type: 'success' | 'error'; message: string } | null;

  // Equipment Identification Game
  gameQueue: string[];
  gameIndex: number;
  gameScore: number;
  gameStreak: number;
  gameFeedback: { type: 'correct' | 'wrong'; message: string } | null;

  // Task Matcher Simulation Game ("Select right equipment for a task")
  taskIndex: number;
  completedTaskIds: string[];
  taskFeedback: { type: 'correct' | 'wrong'; message: string } | null;

  // Safety Challenge
  completedSafetyIds: string[];
  safetyScore: number;

  // Quiz
  quizScore: number;
  quizCompleted: boolean;
  quizTotal: number;

  // Achievements
  unlockedBadges: string[];
  recentToast: { title: string; subtitle: string; type: 'xp' | 'badge' | 'info' } | null;

  // Actions
  setIntroPhase: (phase: IntroPhase) => void;
  setDoorOpen: (open: boolean) => void;
  setLightsLevel: (level: number) => void;
  setMode: (mode: SimMode) => void;
  toggleAudio: () => void;
  toggleNarration: () => void;
  setIsNarrating: (val: boolean) => void;
  setStudentName: (name: string) => void;
  tickSecond: () => void;

  selectEquipment: (id: string | null, focus?: CameraFocusTarget | null) => void;
  setHoveredEquipment: (id: string | null) => void;
  setNearbyEquipment: (id: string | null) => void;
  focusZone: (zoneId: string, position: [number, number, number], lookAt: [number, number, number]) => void;
  resetCamera: () => void;

  toggleBsc: () => void;
  triggerCentrifuge: () => void;
  toggleVortex: () => void;
  toggleMicroscopeLight: () => void;
  toggleIncubatorDoor: () => void;

  markEquipmentLearned: (id: string) => void;
  saveEquipmentNote: (id: string, note: string) => void;

  attemptProcedureEquipment: (
    equipmentId: string,
    expectedEquipmentId: string,
    stepId: string,
    xpReward: number,
    successMsg: string,
    wrongMsg: string
  ) => boolean;
  resetProcedure: () => void;

  initEquipmentGame: (equipmentIds: string[]) => void;
  answerEquipmentGame: (
    clickedId: string,
    clickedName: string,
    targetName: string
  ) => void;

  attemptTaskEquipment: (
    clickedId: string,
    expectedId: string,
    taskId: string,
    xpReward: number,
    successMsg: string,
    wrongMsg: string
  ) => boolean;
  nextTaskChallenge: () => void;
  resetTasks: () => void;

  completeSafetyScenario: (scenarioId: string, xpReward: number) => void;
  submitQuizResult: (score: number, total: number, xpEarned: number) => void;

  addXp: (amount: number, reason?: string) => void;
  unlockBadge: (badgeId: string, title: string) => void;
  clearToast: () => void;
  resetAllProgress: () => void;
}

const DEFAULT_CAMERA: CameraFocusTarget = {
  position: [0, 1.68, 3.8],
  lookAt: [0, 1.42, 1.0],
  timestamp: 0,
};

export const useLabStore = create<LabState>((set, get) => ({
  introPhase: 'idle',
  mode: 'explore',
  doorOpen: false,
  lightsLevel: 0.15,
  audioEnabled: true,
  narrationEnabled: true,
  isNarrating: false,

  selectedEquipmentId: null,
  hoveredEquipmentId: null,
  nearbyEquipmentId: null,
  activeZoneId: 'zone-entrance',
  cameraFocus: null,

  bscActive: true,
  centrifugeSpinning: false,
  vortexActive: false,
  microscopeIlluminated: true,
  incubatorDoorOpen: false,

  studentName: 'Dr. Researcher',
  xp: 0,
  timeSpentSeconds: 0,
  inspectedEquipmentIds: [],
  learnedEquipmentIds: [],
  equipmentNotes: {},

  currentProcedureIndex: 0,
  completedProcedureIds: [],
  procedureFeedback: null,

  gameQueue: [],
  gameIndex: 0,
  gameScore: 0,
  gameStreak: 0,
  gameFeedback: null,

  taskIndex: 0,
  completedTaskIds: [],
  taskFeedback: null,

  completedSafetyIds: [],
  safetyScore: 0,

  quizScore: 0,
  quizCompleted: false,
  quizTotal: 8,

  unlockedBadges: [],
  recentToast: null,

  setIntroPhase: (introPhase) => set({ introPhase }),
  setDoorOpen: (doorOpen) => set({ doorOpen }),
  setLightsLevel: (lightsLevel) => set({ lightsLevel }),

  setMode: (mode) => {
    soundEngine.playClick();
    set({ mode, procedureFeedback: null, gameFeedback: null, taskFeedback: null });
  },

  toggleAudio: () => {
    const next = !get().audioEnabled;
    soundEngine.setEnabled(next);
    if (next) soundEngine.startAmbientHum(0.045);
    set({ audioEnabled: next });
  },

  toggleNarration: () => {
    const next = !get().narrationEnabled;
    if (!next) soundEngine.stopNarration();
    set({ narrationEnabled: next, isNarrating: false });
  },

  setIsNarrating: (isNarrating) => set({ isNarrating }),
  setStudentName: (studentName) => set({ studentName }),
  tickSecond: () => set((s) => ({ timeSpentSeconds: s.timeSpentSeconds + 1 })),

  selectEquipment: (id, focus = null) => {
    if (id) soundEngine.playClick();
    const state = get();
    let nextInspected = state.inspectedEquipmentIds;
    let addedXp = 0;
    if (id && !state.inspectedEquipmentIds.includes(id)) {
      nextInspected = [...state.inspectedEquipmentIds, id];
      addedXp = 15;
    }

    set({
      selectedEquipmentId: id,
      cameraFocus: focus ? { ...focus, timestamp: Date.now() } : state.cameraFocus,
      inspectedEquipmentIds: nextInspected,
      xp: state.xp + addedXp,
      recentToast:
        addedXp > 0
          ? {
              title: '+15 XP Discovered',
              subtitle: 'New laboratory instrument inspected',
              type: 'xp',
            }
          : state.recentToast,
    });

    if (nextInspected.length >= 5 && !get().unlockedBadges.includes('curious-explorer')) {
      get().unlockBadge('curious-explorer', 'Lab Explorer');
    }
    if (nextInspected.length >= 15 && !get().unlockedBadges.includes('equipment-specialist')) {
      get().unlockBadge('equipment-specialist', 'Instrument Specialist');
    }
  },

  setHoveredEquipment: (hoveredEquipmentId) => set({ hoveredEquipmentId }),
  setNearbyEquipment: (nearbyEquipmentId) => set({ nearbyEquipmentId }),

  focusZone: (zoneId, position, lookAt) => {
    soundEngine.playClick();
    set({
      activeZoneId: zoneId,
      selectedEquipmentId: null,
      cameraFocus: { position, lookAt, timestamp: Date.now() },
    });
  },

  resetCamera: () => {
    soundEngine.playClick();
    set({
      selectedEquipmentId: null,
      cameraFocus: { ...DEFAULT_CAMERA, timestamp: Date.now() },
    });
  },

  toggleBsc: () => {
    const next = !get().bscActive;
    soundEngine.playClick();
    if (next) soundEngine.playMachineHum(195, 1800);
    set({ bscActive: next });
  },

  triggerCentrifuge: () => {
    const next = !get().centrifugeSpinning;
    soundEngine.playClick();
    if (next) soundEngine.playMachineHum(290, 3200);
    else soundEngine.stopMachineHum();
    set({ centrifugeSpinning: next });
  },

  toggleVortex: () => {
    const next = !get().vortexActive;
    soundEngine.playClick();
    if (next) soundEngine.playMachineHum(340, 2000);
    set({ vortexActive: next });
  },

  toggleMicroscopeLight: () => {
    soundEngine.playClick();
    set((s) => ({ microscopeIlluminated: !s.microscopeIlluminated }));
  },

  toggleIncubatorDoor: () => {
    soundEngine.playClick();
    set((s) => ({ incubatorDoorOpen: !s.incubatorDoorOpen }));
  },

  markEquipmentLearned: (id) => {
    const state = get();
    if (state.learnedEquipmentIds.includes(id)) return;
    soundEngine.playCorrect();
    const updated = [...state.learnedEquipmentIds, id];
    set({
      learnedEquipmentIds: updated,
      xp: state.xp + 30,
      recentToast: {
        title: '+30 XP Module Mastered',
        subtitle: `${updated.length} instruments completed`,
        type: 'xp',
      },
    });
    if (updated.length >= 10 && !get().unlockedBadges.includes('scholar')) {
      get().unlockBadge('scholar', 'Cell Culture Scholar');
    }
  },

  saveEquipmentNote: (id, note) =>
    set((s) => ({
      equipmentNotes: { ...s.equipmentNotes, [id]: note },
    })),

  attemptProcedureEquipment: (
    equipmentId,
    expectedEquipmentId,
    stepId,
    xpReward,
    successMsg,
    wrongMsg
  ) => {
    const state = get();
    if (equipmentId === expectedEquipmentId) {
      soundEngine.playCorrect();
      const completed = state.completedProcedureIds.includes(stepId)
        ? state.completedProcedureIds
        : [...state.completedProcedureIds, stepId];

      set({
        completedProcedureIds: completed,
        currentProcedureIndex: state.currentProcedureIndex + 1,
        procedureFeedback: { type: 'success', message: successMsg },
        xp: state.xp + xpReward,
      });

      if (completed.length >= 10 && !get().unlockedBadges.includes('aseptic-master')) {
        get().unlockBadge('aseptic-master', 'Aseptic Workflow Master');
      }
      return true;
    }

    soundEngine.playWrong();
    set({
      procedureFeedback: { type: 'error', message: wrongMsg },
    });
    return false;
  },

  resetProcedure: () => {
    soundEngine.playClick();
    set({
      currentProcedureIndex: 0,
      completedProcedureIds: [],
      procedureFeedback: null,
    });
  },

  initEquipmentGame: (equipmentIds) => {
    const shuffled = [...equipmentIds].sort(() => Math.random() - 0.5).slice(0, 8);
    set({
      gameQueue: shuffled,
      gameIndex: 0,
      gameScore: 0,
      gameStreak: 0,
      gameFeedback: null,
    });
  },

  answerEquipmentGame: (clickedId, clickedName, targetName) => {
    const state = get();
    const targetId = state.gameQueue[state.gameIndex];
    if (!targetId) return;

    if (clickedId === targetId) {
      soundEngine.playCorrect();
      const nextStreak = state.gameStreak + 1;
      const bonus = nextStreak >= 3 ? 35 : 25;
      const nextIndex = state.gameIndex + 1;
      set({
        gameScore: state.gameScore + 1,
        gameStreak: nextStreak,
        gameIndex: nextIndex,
        xp: state.xp + bonus,
        gameFeedback: {
          type: 'correct',
          message: `Correct! You identified the ${targetName} (+${bonus} XP).`,
        },
      });
      if (nextIndex >= state.gameQueue.length && !get().unlockedBadges.includes('eagle-eye')) {
        get().unlockBadge('eagle-eye', 'Equipment Spotter');
      }
    } else {
      soundEngine.playWrong();
      set({
        gameStreak: 0,
        gameFeedback: {
          type: 'wrong',
          message: `You selected the ${clickedName}. Look carefully for the ${targetName} in its dedicated lab zone and try again!`,
        },
      });
    }
  },

  attemptTaskEquipment: (
    clickedId,
    expectedId,
    taskId,
    xpReward,
    successMsg,
    wrongMsg
  ) => {
    const state = get();
    if (clickedId === expectedId) {
      soundEngine.playCorrect();
      // Trigger tactile machine feedback when matched
      if (clickedId === 'centrifuge') get().triggerCentrifuge();
      if (clickedId === 'biosafety-cabinet') set({ bscActive: true });
      if (clickedId === 'co2-incubator') set({ incubatorDoorOpen: true });
      if (clickedId === 'microscope') set({ microscopeIlluminated: true });

      const already = state.completedTaskIds.includes(taskId);
      const updated = already ? state.completedTaskIds : [...state.completedTaskIds, taskId];
      set({
        completedTaskIds: updated,
        taskFeedback: { type: 'correct', message: successMsg },
        xp: already ? state.xp : state.xp + xpReward,
      });
      return true;
    }

    soundEngine.playWrong();
    set({
      taskFeedback: { type: 'wrong', message: wrongMsg },
    });
    return false;
  },

  nextTaskChallenge: () => {
    soundEngine.playClick();
    set((s) => ({
      taskIndex: s.taskIndex + 1,
      taskFeedback: null,
      incubatorDoorOpen: false,
    }));
  },

  resetTasks: () => {
    soundEngine.playClick();
    set({
      taskIndex: 0,
      completedTaskIds: [],
      taskFeedback: null,
    });
  },

  completeSafetyScenario: (scenarioId, xpReward) => {
    const state = get();
    const already = state.completedSafetyIds.includes(scenarioId);
    const updated = already ? state.completedSafetyIds : [...state.completedSafetyIds, scenarioId];
    set({
      completedSafetyIds: updated,
      safetyScore: updated.length,
      xp: already ? state.xp : state.xp + xpReward,
    });
    if (updated.length >= 6 && !get().unlockedBadges.includes('biosafety-guardian')) {
      get().unlockBadge('biosafety-guardian', 'Biosafety Guardian');
    }
  },

  submitQuizResult: (score, total, xpEarned) => {
    set((s) => ({
      quizScore: Math.max(s.quizScore, score),
      quizTotal: total,
      quizCompleted: true,
      xp: s.xp + xpEarned,
    }));
    if (score >= Math.ceil(total * 0.75) && !get().unlockedBadges.includes('certified-scientist')) {
      get().unlockBadge('certified-scientist', 'Certified Cell Biologist');
    }
  },

  addXp: (amount, reason) =>
    set((s) => ({
      xp: s.xp + amount,
      recentToast: reason
        ? { title: `+${amount} XP`, subtitle: reason, type: 'xp' }
        : s.recentToast,
    })),

  unlockBadge: (badgeId, title) =>
    set((s) => {
      if (s.unlockedBadges.includes(badgeId)) return s;
      return {
        unlockedBadges: [...s.unlockedBadges, badgeId],
        xp: s.xp + 50,
        recentToast: {
          title: `Badge Unlocked: ${title}`,
          subtitle: '+50 Bonus XP earned',
          type: 'badge',
        },
      };
    }),

  clearToast: () => set({ recentToast: null }),

  resetAllProgress: () =>
    set({
      xp: 0,
      inspectedEquipmentIds: [],
      learnedEquipmentIds: [],
      completedProcedureIds: [],
      currentProcedureIndex: 0,
      completedSafetyIds: [],
      safetyScore: 0,
      quizScore: 0,
      quizCompleted: false,
      unlockedBadges: [],
    }),
}));
