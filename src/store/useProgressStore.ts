import { useCallback, useEffect, useState } from 'react';
import { ChildProfile, DailyActivity, ParentSettings, VoiceRecording } from '../types';

const STORAGE_KEY = 'alifbay_progress_v1';

interface PersistedState {
  activeChildId: string;
  children: ChildProfile[];
  settings: ParentSettings;
}

function buildLastSevenDays(minutesArr: number[], starsArr: number[]): DailyActivity[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const result: DailyActivity[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const idx = 6 - i;
    result.push({
      dateKey: key,
      dayLabel: days[d.getDay()],
      minutes: minutesArr[idx] ?? 0,
      starsEarned: starsArr[idx] ?? 0,
    });
  }
  return result;
}

function createInitialState(): PersistedState {
  const nowIso = new Date().toISOString();
  const zoya: ChildProfile = {
    id: 'child-zoya',
    name: 'Zoya',
    age: 6,
    avatarInitial: 'Z',
    dailyGoalMinutes: 15,
    streakDays: 5,
    totalStars: 42,
    gamesPlayed: 8,
    gamesCorrect: 41,
    gamesTotalQuestions: 48,
    completedStoryIds: ['nani-mango-garden'],
    letterProgress: {
      alif: { letterId: 'alif', attempts: 4, bestAccuracy: 96, stars: 3, mastered: true, lastPracticedAt: nowIso },
      bay: { letterId: 'bay', attempts: 5, bestAccuracy: 92, stars: 3, mastered: true, lastPracticedAt: nowIso },
      pay: { letterId: 'pay', attempts: 3, bestAccuracy: 89, stars: 3, mastered: true, lastPracticedAt: nowIso },
      tay: { letterId: 'tay', attempts: 4, bestAccuracy: 85, stars: 2, mastered: true, lastPracticedAt: nowIso },
      ttay: { letterId: 'ttay', attempts: 2, bestAccuracy: 74, stars: 2, mastered: false, lastPracticedAt: nowIso },
      say: { letterId: 'say', attempts: 2, bestAccuracy: 81, stars: 2, mastered: true, lastPracticedAt: nowIso },
      jeem: { letterId: 'jeem', attempts: 3, bestAccuracy: 78, stars: 2, mastered: false, lastPracticedAt: nowIso },
      chay: { letterId: 'chay', attempts: 1, bestAccuracy: 68, stars: 1, mastered: false, lastPracticedAt: nowIso },
      daal: { letterId: 'daal', attempts: 3, bestAccuracy: 91, stars: 3, mastered: true, lastPracticedAt: nowIso },
      ray: { letterId: 'ray', attempts: 2, bestAccuracy: 88, stars: 3, mastered: true, lastPracticedAt: nowIso },
      seen: { letterId: 'seen', attempts: 2, bestAccuracy: 72, stars: 2, mastered: false, lastPracticedAt: nowIso },
    },
    weeklyLog: buildLastSevenDays([12, 0, 14, 18, 15, 20, 11], [6, 0, 7, 9, 8, 10, 5]),
    recordings: [],
  };

  const ayaan: ChildProfile = {
    id: 'child-ayaan',
    name: 'Ayaan',
    age: 8,
    avatarInitial: 'A',
    dailyGoalMinutes: 20,
    streakDays: 3,
    totalStars: 68,
    gamesPlayed: 14,
    gamesCorrect: 76,
    gamesTotalQuestions: 84,
    completedStoryIds: ['nani-mango-garden', 'chand-raat-joy'],
    letterProgress: {
      alif: { letterId: 'alif', attempts: 3, bestAccuracy: 97, stars: 3, mastered: true, lastPracticedAt: nowIso },
      bay: { letterId: 'bay', attempts: 3, bestAccuracy: 94, stars: 3, mastered: true, lastPracticedAt: nowIso },
      pay: { letterId: 'pay', attempts: 3, bestAccuracy: 91, stars: 3, mastered: true, lastPracticedAt: nowIso },
      tay: { letterId: 'tay', attempts: 2, bestAccuracy: 90, stars: 3, mastered: true, lastPracticedAt: nowIso },
      ttay: { letterId: 'ttay', attempts: 3, bestAccuracy: 86, stars: 3, mastered: true, lastPracticedAt: nowIso },
      say: { letterId: 'say', attempts: 2, bestAccuracy: 89, stars: 3, mastered: true, lastPracticedAt: nowIso },
      jeem: { letterId: 'jeem', attempts: 4, bestAccuracy: 88, stars: 3, mastered: true, lastPracticedAt: nowIso },
      chay: { letterId: 'chay', attempts: 3, bestAccuracy: 85, stars: 2, mastered: true, lastPracticedAt: nowIso },
      hay: { letterId: 'hay', attempts: 2, bestAccuracy: 90, stars: 3, mastered: true, lastPracticedAt: nowIso },
      khay: { letterId: 'khay', attempts: 2, bestAccuracy: 84, stars: 2, mastered: true, lastPracticedAt: nowIso },
      daal: { letterId: 'daal', attempts: 2, bestAccuracy: 93, stars: 3, mastered: true, lastPracticedAt: nowIso },
      ray: { letterId: 'ray', attempts: 2, bestAccuracy: 92, stars: 3, mastered: true, lastPracticedAt: nowIso },
      seen: { letterId: 'seen', attempts: 3, bestAccuracy: 87, stars: 3, mastered: true, lastPracticedAt: nowIso },
      sheen: { letterId: 'sheen', attempts: 2, bestAccuracy: 82, stars: 2, mastered: true, lastPracticedAt: nowIso },
      kaaf: { letterId: 'kaaf', attempts: 2, bestAccuracy: 79, stars: 2, mastered: false, lastPracticedAt: nowIso },
      laam: { letterId: 'laam', attempts: 3, bestAccuracy: 89, stars: 3, mastered: true, lastPracticedAt: nowIso },
      meem: { letterId: 'meem', attempts: 2, bestAccuracy: 84, stars: 2, mastered: true, lastPracticedAt: nowIso },
      noon: { letterId: 'noon', attempts: 2, bestAccuracy: 91, stars: 3, mastered: true, lastPracticedAt: nowIso },
    },
    weeklyLog: buildLastSevenDays([22, 18, 0, 0, 16, 21, 14], [11, 9, 0, 0, 8, 12, 7]),
    recordings: [],
  };

  return {
    activeChildId: zoya.id,
    children: [zoya, ayaan],
    settings: {
      showRomanHelper: true,
      soundEffectsEnabled: true,
      requireParentGate: false,
    },
  };
}

function loadState(): PersistedState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed.children?.length) return createInitialState();
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function useProgressStore() {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., if many audio clips stored)
    }
  }, [state]);

  const activeChild =
    state.children.find((c) => c.id === state.activeChildId) || state.children[0];

  const updateActiveChild = useCallback((updater: (child: ChildProfile) => ChildProfile) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.map((c) =>
        c.id === prev.activeChildId ? updater(c) : c
      ),
    }));
  }, []);

  const recordMinutesAndStars = (child: ChildProfile, addMinutes: number, addStars: number): ChildProfile => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const updatedLog = child.weeklyLog.map((entry, idx) => {
      if (entry.dateKey === todayKey || idx === child.weeklyLog.length - 1) {
        return {
          ...entry,
          minutes: entry.minutes + addMinutes,
          starsEarned: entry.starsEarned + addStars,
        };
      }
      return entry;
    });

    const todayEntry = updatedLog[updatedLog.length - 1];
    const previousEntryHadZeroToday =
      child.weeklyLog[child.weeklyLog.length - 1]?.minutes === 0;
    const streakDays =
      previousEntryHadZeroToday && todayEntry.minutes > 0
        ? child.streakDays + 1
        : Math.max(1, child.streakDays);

    return {
      ...child,
      streakDays,
      totalStars: child.totalStars + addStars,
      weeklyLog: updatedLog,
    };
  };

  const logLetterTrace = useCallback(
    (letterId: string, accuracy: number, stars: number) => {
      updateActiveChild((child) => {
        const existing = child.letterProgress[letterId];
        const prevStars = existing?.stars ?? 0;
        const starDelta = Math.max(0, stars - prevStars) + (stars > 0 ? 1 : 0);
        const bestAccuracy = Math.max(existing?.bestAccuracy ?? 0, accuracy);
        const bestStars = Math.max(prevStars, stars);

        const nextChild: ChildProfile = {
          ...child,
          letterProgress: {
            ...child.letterProgress,
            [letterId]: {
              letterId,
              attempts: (existing?.attempts ?? 0) + 1,
              bestAccuracy,
              stars: bestStars,
              mastered: bestAccuracy >= 80,
              lastPracticedAt: new Date().toISOString(),
            },
          },
        };
        return recordMinutesAndStars(nextChild, 2, starDelta);
      });
    },
    [updateActiveChild]
  );

  const logGameRound = useCallback(
    (correct: number, total: number) => {
      updateActiveChild((child) => {
        const earnedStars = Math.max(1, Math.round((correct / Math.max(1, total)) * 4));
        const nextChild: ChildProfile = {
          ...child,
          gamesPlayed: child.gamesPlayed + 1,
          gamesCorrect: child.gamesCorrect + correct,
          gamesTotalQuestions: child.gamesTotalQuestions + total,
        };
        return recordMinutesAndStars(nextChild, 3, earnedStars);
      });
    },
    [updateActiveChild]
  );

  const logStoryComplete = useCallback(
    (storyId: string) => {
      updateActiveChild((child) => {
        const alreadyDone = child.completedStoryIds.includes(storyId);
        const nextChild: ChildProfile = {
          ...child,
          completedStoryIds: alreadyDone
            ? child.completedStoryIds
            : [...child.completedStoryIds, storyId],
        };
        return recordMinutesAndStars(nextChild, 4, alreadyDone ? 1 : 4);
      });
    },
    [updateActiveChild]
  );

  const saveVoiceRecording = useCallback(
    (recording: Omit<VoiceRecording, 'id' | 'createdAt'>) => {
      updateActiveChild((child) => {
        const entry: VoiceRecording = {
          ...recording,
          id: `rec-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        const updatedRecordings = [entry, ...child.recordings].slice(0, 12);
        return recordMinutesAndStars(
          {
            ...child,
            recordings: updatedRecordings,
          },
          1,
          1
        );
      });
    },
    [updateActiveChild]
  );

  const deleteRecording = useCallback(
    (recordingId: string) => {
      updateActiveChild((child) => ({
        ...child,
        recordings: child.recordings.filter((r) => r.id !== recordingId),
      }));
    },
    [updateActiveChild]
  );

  const switchChild = useCallback((childId: string) => {
    setState((prev) => ({ ...prev, activeChildId: childId }));
  }, []);

  const addChildProfile = useCallback((name: string, age: number) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const newChild: ChildProfile = {
      id: `child-${Date.now()}`,
      name: trimmed,
      age,
      avatarInitial: trimmed.charAt(0).toUpperCase(),
      dailyGoalMinutes: 15,
      streakDays: 1,
      totalStars: 0,
      gamesPlayed: 0,
      gamesCorrect: 0,
      gamesTotalQuestions: 0,
      completedStoryIds: [],
      letterProgress: {},
      weeklyLog: buildLastSevenDays([0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]),
      recordings: [],
    };
    setState((prev) => ({
      ...prev,
      activeChildId: newChild.id,
      children: [...prev.children, newChild],
    }));
  }, []);

  const updateDailyGoal = useCallback(
    (minutes: number) => {
      updateActiveChild((child) => ({ ...child, dailyGoalMinutes: minutes }));
    },
    [updateActiveChild]
  );

  const updateSettings = useCallback((partial: Partial<ParentSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
  }, []);

  return {
    activeChild,
    children: state.children,
    settings: state.settings,
    switchChild,
    addChildProfile,
    logLetterTrace,
    logGameRound,
    logStoryComplete,
    saveVoiceRecording,
    deleteRecording,
    updateDailyGoal,
    updateSettings,
    resetDemoData,
  };
}
