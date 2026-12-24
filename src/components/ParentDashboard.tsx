import React, { useMemo, useRef, useState } from 'react';
import {
  Flame,
  Clock,
  CheckCircle2,
  CircleDashed,
  Circle,
  Play,
  Square,
  Trash2,
  UserPlus,
  Volume2,
  Lock,
  RotateCcw,
  Mic,
  ArrowUpRight,
} from 'lucide-react';
import { ChildProfile, ParentSettings, VoiceRecording } from '../types';
import { URDU_ALPHABET } from '../data/urduAlphabet';
import { URDU_STORIES } from '../data/urduStories';

interface ParentDashboardProps {
  activeChild: ChildProfile;
  childrenList: ChildProfile[];
  settings: ParentSettings;
  onSwitchChild: (childId: string) => void;
  onAddChild: (name: string, age: number) => void;
  onUpdateDailyGoal: (minutes: number) => void;
  onUpdateSettings: (partial: Partial<ParentSettings>) => void;
  onDeleteRecording: (recordingId: string) => void;
  onPracticeLetter: (letterId: string) => void;
  onResetDemo: () => void;
}

const HERO_DESK_IMAGE = '/src/assets/images/hero_urdu_desk_1798094183500.jpg';

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  activeChild,
  childrenList,
  settings,
  onSwitchChild,
  onAddChild,
  onUpdateDailyGoal,
  onUpdateSettings,
  onDeleteRecording,
  onPracticeLetter,
  onResetDemo,
}) => {
  const [gateUnlocked, setGateUnlocked] = useState<boolean>(!settings.requireParentGate);
  const [gateInput, setGateInput] = useState<string>('');
  const [gateError, setGateError] = useState<boolean>(false);

  const [letterFilter, setLetterFilter] = useState<'all' | 'mastered' | 'practicing' | 'new'>('all');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newAge, setNewAge] = useState<number>(6);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [heroImgBroken, setHeroImgBroken] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const metrics = useMemo(() => {
    const entries = Object.values(activeChild.letterProgress);
    const masteredCount = entries.filter((e) => e.mastered).length;
    const practicingCount = entries.filter((e) => !e.mastered && e.attempts > 0).length;
    const avgTraceAccuracy =
      entries.length > 0
        ? Math.round(entries.reduce((acc, e) => acc + e.bestAccuracy, 0) / entries.length)
        : 0;
    const weeklyMinutes = activeChild.weeklyLog.reduce((acc, d) => acc + d.minutes, 0);
    const gameAccuracy =
      activeChild.gamesTotalQuestions > 0
        ? Math.round((activeChild.gamesCorrect / activeChild.gamesTotalQuestions) * 100)
        : 0;

    return {
      masteredCount,
      practicingCount,
      avgTraceAccuracy,
      weeklyMinutes,
      gameAccuracy,
    };
  }, [activeChild]);

  const filteredAlphabet = useMemo(() => {
    return URDU_ALPHABET.filter((letter) => {
      const prog = activeChild.letterProgress[letter.id];
      if (letterFilter === 'mastered') return Boolean(prog?.mastered);
      if (letterFilter === 'practicing') return Boolean(prog && !prog.mastered && prog.attempts > 0);
      if (letterFilter === 'new') return !prog || prog.attempts === 0;
      return true;
    });
  }, [activeChild.letterProgress, letterFilter]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateInput.trim() === '14') {
      setGateUnlocked(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  const handlePlayRecording = (rec: VoiceRecording) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingId === rec.id) {
      setPlayingId(null);
      return;
    }
    const audio = new Audio(rec.audioDataUrl);
    audioRef.current = audio;
    setPlayingId(rec.id);
    audio.onended = () => setPlayingId(null);
    audio.onerror = () => setPlayingId(null);
    audio.play().catch(() => setPlayingId(null));
  };

  const handleCreateChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddChild(newName, newAge);
    setNewName('');
    setNewAge(6);
    setShowAddForm(false);
  };

  if (settings.requireParentGate && !gateUnlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-slate-700" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Parent Access Check</h1>
            <p className="text-sm text-slate-600 mt-1">
              Answer this quick sum to open progress reports and settings.
            </p>
          </div>
          <form onSubmit={handleUnlock} className="space-y-4">
            <label className="block text-sm font-semibold text-slate-800">
              What is 8 + 6?
              <input
                type="number"
                inputMode="numeric"
                value={gateInput}
                onChange={(e) => {
                  setGateInput(e.target.value);
                  setGateError(false);
                }}
                placeholder="Enter answer"
                className="mt-2 w-full px-4 py-2.5 text-center text-base border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </label>
            {gateError && (
              <p className="text-xs text-rose-700">Not quite — try 8 + 6 again.</p>
            )}
            <button
              type="submit"
              className="w-full py-2.5 min-h-[44px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors"
            >
              Open Parent Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const maxLogMinutes = Math.max(
    activeChild.dailyGoalMinutes,
    ...activeChild.weeklyLog.map((d) => d.minutes),
    20
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Split Editorial Parent Summary Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-emerald-800">
              Parent Dashboard · Home Urdu Progress
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {activeChild.name}’s Urdu Learning Summary
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Track letter tracing accuracy, daily practice streaks, reading game comprehension, and voice recordings from one place. Tap any letter below to launch a guided tracing session together.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              {childrenList.map((child) => {
                const selected = child.id === activeChild.id;
                return (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => onSwitchChild(child.id)}
                    className={`px-3.5 py-2 min-h-[40px] text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {child.name} (Age {child.age})
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Add Child
              </button>
            </div>

            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Sample Data
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleCreateChild}
              className="flex flex-wrap items-end gap-3 p-4 bg-slate-50 border border-slate-200 rounded-xl"
            >
              <label className="flex-1 min-w-[160px] text-xs font-semibold text-slate-700">
                Child’s Name
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Bilal"
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </label>
              <label className="w-24 text-xs font-semibold text-slate-700">
                Age
                <input
                  type="number"
                  min={3}
                  max={14}
                  value={newAge}
                  onChange={(e) => setNewAge(Number(e.target.value))}
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </label>
              <button
                type="submit"
                className="px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
              >
                Create Profile
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden min-h-[200px]">
          {!heroImgBroken ? (
            <img
              src={HERO_DESK_IMAGE}
              alt="Urdu calligraphy notebook with bamboo reed pens and emerald ink"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgBroken(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-emerald-50 flex flex-col items-center justify-center p-6 text-center">
              <span className="font-urdu text-4xl font-bold text-emerald-900">ا ب پ</span>
              <p className="text-xs text-slate-600 mt-2">Daily Urdu Study Desk</p>
            </div>
          )}
        </div>
      </div>

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Current Streak</span>
            <Flame className="w-4 h-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {activeChild.streakDays} days
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {activeChild.totalStars} total stars earned
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>7-Day Practice</span>
            <Clock className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {metrics.weeklyMinutes} min
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            Daily goal: {activeChild.dailyGoalMinutes} min/day
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Letters Mastered</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {metrics.masteredCount}/{URDU_ALPHABET.length}
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            Avg trace accuracy: {metrics.avgTraceAccuracy}%
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Reading Games</span>
            <Volume2 className="w-4 h-4 text-sky-700" aria-hidden="true" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {metrics.gameAccuracy}%
          </p>
          <p className="text-xs text-slate-500 tabular-nums">
            {activeChild.completedStoryIds.length}/{URDU_STORIES.length} stories finished
          </p>
        </div>
      </div>

      {/* Weekly Activity Chart + Voice Clips & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Weekly Minutes Bar Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Weekly Practice Rhythm</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Minutes spent tracing letters, playing word games, and reading stories
              </p>
            </div>
            <span className="text-xs font-medium text-emerald-800 tabular-nums">
              Goal: {activeChild.dailyGoalMinutes} min/day
            </span>
          </div>

          <div className="relative pt-4 pb-2">
            {/* Goal Dashed Reference Line */}
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 border-t border-dashed border-emerald-400 pointer-events-none"
              style={{
                bottom: `${Math.min(
                  85,
                  Math.round((activeChild.dailyGoalMinutes / maxLogMinutes) * 140) + 34
                )}px`,
              }}
            />

            <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-[180px]">
              {activeChild.weeklyLog.map((day) => {
                const heightPx = Math.max(6, Math.round((day.minutes / maxLogMinutes) * 136));
                const metGoal = day.minutes >= activeChild.dailyGoalMinutes;
                return (
                  <div
                    key={day.dateKey}
                    className="flex flex-col items-center justify-end gap-2 h-full"
                  >
                    <span className="text-[11px] font-semibold text-slate-600 tabular-nums">
                      {day.minutes}m
                    </span>
                    <div
                      className={`w-full max-w-[38px] rounded-t-lg transition-all duration-300 ${
                        metGoal
                          ? 'bg-emerald-700'
                          : day.minutes > 0
                          ? 'bg-emerald-300'
                          : 'bg-slate-200'
                      }`}
                      style={{ height: `${heightPx}px` }}
                      title={`${day.dayLabel}: ${day.minutes} minutes, ${day.starsEarned} stars`}
                    />
                    <span className="text-xs font-medium text-slate-500">{day.dayLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Labeled Daily Goal Slider */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="daily-goal-slider" className="font-semibold text-slate-800">
                Daily Practice Goal
              </label>
              <span className="font-bold text-emerald-800 tabular-nums">
                {activeChild.dailyGoalMinutes} minutes / day
              </span>
            </div>
            <input
              id="daily-goal-slider"
              type="range"
              min={5}
              max={30}
              step={5}
              value={activeChild.dailyGoalMinutes}
              onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
              className="w-full accent-emerald-700 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>5 min</span>
              <span>15 min</span>
              <span>30 min</span>
            </div>
          </div>
        </div>

        {/* Right Column: Saved Voice Clips + Parent Preferences */}
        <div className="lg:col-span-5 space-y-5">
          {/* Child Voice Recordings */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                {activeChild.name}’s Voice Recordings
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {activeChild.recordings.length} saved
              </span>
            </div>

            {activeChild.recordings.length === 0 ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-1.5">
                <Mic className="w-5 h-5 text-slate-400 mx-auto" />
                <p className="text-sm font-medium text-slate-700">No voice clips saved yet</p>
                <p className="text-xs text-slate-500">
                  When {activeChild.name} records pronunciation in Trace or Stories and taps “Save for Parents”, clips appear right here to listen back.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {activeChild.recordings.map((rec) => {
                  const isPlaying = playingId === rec.id;
                  return (
                    <li
                      key={rec.id}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {rec.label}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {rec.context === 'letter' ? 'Letter Practice' : 'Story Reading'} ·{' '}
                          {rec.durationSec}s
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePlayRecording(rec)}
                          aria-label={isPlaying ? 'Stop playback' : `Play ${rec.label}`}
                          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          {isPlaying ? (
                            <Square className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecording(rec.id)}
                          aria-label={`Delete ${rec.label}`}
                          className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Learning Preferences */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Learning Preferences</h2>

            <div className="space-y-3">
              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-medium text-slate-900">Show Roman Urdu &amp; English hints</p>
                  <p className="text-xs text-slate-500">Helpful for beginners growing up abroad</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showRomanHelper}
                  onChange={(e) => onUpdateSettings({ showRomanHelper: e.target.checked })}
                  className="w-5 h-5 accent-emerald-700 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-4 cursor-pointer pt-3 border-t border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-900">Gentle chime feedback</p>
                  <p className="text-xs text-slate-500">Play soft tones on stroke check &amp; game stars</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.soundEffectsEnabled}
                  onChange={(e) => onUpdateSettings({ soundEffectsEnabled: e.target.checked })}
                  className="w-5 h-5 accent-emerald-700 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-4 cursor-pointer pt-3 border-t border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-900">Require parent math gate</p>
                  <p className="text-xs text-slate-500">Ask a quick addition check before opening Parents</p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.requireParentGate}
                  onChange={(e) => {
                    onUpdateSettings({ requireParentGate: e.target.checked });
                    setGateUnlocked(true);
                  }}
                  className="w-5 h-5 accent-emerald-700 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Full 36-Letter Mastery Matrix */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Urdu Alphabet Mastery Matrix</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any letter to open it directly in the Tracing Studio with {activeChild.name}.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start" role="tablist">
            {(
              [
                { id: 'all', label: `All (${URDU_ALPHABET.length})` },
                { id: 'mastered', label: `Mastered (${metrics.masteredCount})` },
                { id: 'practicing', label: `Practicing (${metrics.practicingCount})` },
                {
                  id: 'new',
                  label: `Not Started (${
                    URDU_ALPHABET.length - metrics.masteredCount - metrics.practicingCount
                  })`,
                },
              ] as const
            ).map((tab) => {
              const active = letterFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLetterFilter(tab.id)}
                  className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {filteredAlphabet.map((letter) => {
            const prog = activeChild.letterProgress[letter.id];
            const status = prog?.mastered
              ? 'mastered'
              : prog && prog.attempts > 0
              ? 'practicing'
              : 'new';

            return (
              <button
                key={letter.id}
                type="button"
                onClick={() => onPracticeLetter(letter.id)}
                className="group text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-500 bg-slate-50/50 hover:bg-white transition-all flex flex-col justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{letter.name}</p>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      {prog ? `${prog.bestAccuracy}% best` : 'Not traced'}
                    </p>
                  </div>
                  <span className="font-urdu-tight text-2xl font-bold text-slate-900">
                    {letter.char}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/70 text-[11px]">
                  {status === 'mastered' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mastered
                    </span>
                  )}
                  {status === 'practicing' && (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                      <CircleDashed className="w-3.5 h-3.5" />
                      Practicing
                    </span>
                  )}
                  {status === 'new' && (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Circle className="w-3.5 h-3.5" />
                      New
                    </span>
                  )}
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
