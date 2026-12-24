import React from 'react';
import { Flame, Star, CheckCircle2, Clock } from 'lucide-react';
import { ChildProfile } from '../types';
import { URDU_ALPHABET } from '../data/urduAlphabet';

interface OverviewStripProps {
  activeChild: ChildProfile;
  childrenList: ChildProfile[];
  onSwitchChild: (childId: string) => void;
}

export const OverviewStrip: React.FC<OverviewStripProps> = ({
  activeChild,
  childrenList,
  onSwitchChild,
}) => {
  const todayEntry = activeChild.weeklyLog[activeChild.weeklyLog.length - 1];
  const todayMinutes = todayEntry?.minutes ?? 0;
  const goalPct = Math.min(100, Math.round((todayMinutes / Math.max(1, activeChild.dailyGoalMinutes)) * 100));
  const masteredCount = Object.values(activeChild.letterProgress).filter((p) => p.mastered).length;

  return (
    <section
      aria-label="Daily learning progress"
      className="bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        {/* Left: Child switcher + clean unboxed summary */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="group" aria-label="Switch child profile">
            {childrenList.map((child) => {
              const selected = child.id === activeChild.id;
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => onSwitchChild(child.id)}
                  className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {child.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">Age {activeChild.age}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {masteredCount} of {URDU_ALPHABET.length} letters mastered
            </span>
          </div>
        </div>

        {/* Right: Daily Streak, Goal Minutes, Stars (unboxed clean metrics with typographic separators) */}
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-900 tabular-nums">
              {activeChild.streakDays}-day streak
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span className="text-slate-700 font-medium tabular-nums whitespace-nowrap">
              {todayMinutes}/{activeChild.dailyGoalMinutes} min today
            </span>
            <div
              className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden hidden sm:block"
              role="progressbar"
              aria-valuenow={todayMinutes}
              aria-valuemin={0}
              aria-valuemax={activeChild.dailyGoalMinutes}
              aria-label="Daily practice goal progress"
            >
              <div
                className="h-full bg-emerald-700 rounded-full transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            {goalPct >= 100 && (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-label="Daily goal reached" />
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-slate-900 tabular-nums">
              {activeChild.totalStars} stars
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
