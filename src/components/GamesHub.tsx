import React, { useCallback, useMemo, useState } from 'react';
import {
  Volume2,
  Star,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Delete,
  Sparkles,
} from 'lucide-react';
import { WordVocab } from '../types';
import { URDU_VOCAB } from '../data/urduVocab';
import { URDU_ALPHABET } from '../data/urduAlphabet';
import { VocabIllustration } from './VocabIllustration';
import {
  playGentleTryAgain,
  playSoftTap,
  playStarFanfare,
  playSuccessChime,
  speakUrdu,
} from '../utils/audio';

type GameMode = 'picture-match' | 'sound-detective' | 'word-builder';

interface GamesHubProps {
  showRomanHelper: boolean;
  soundEffectsEnabled: boolean;
  onLogGameRound: (correct: number, total: number) => void;
}

const ROUND_LENGTH = 6;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface QuestionItem {
  target: WordVocab;
  options: WordVocab[];
  letterPool: { id: string; char: string }[];
}

function buildRound(mode: GameMode): QuestionItem[] {
  const pool =
    mode === 'word-builder'
      ? URDU_VOCAB.filter((w) => w.letters.length <= 4)
      : URDU_VOCAB;
  const targets = shuffle(pool).slice(0, ROUND_LENGTH);

  return targets.map((target) => {
    const distractors = shuffle(URDU_VOCAB.filter((w) => w.id !== target.id)).slice(0, 3);
    const options = shuffle([target, ...distractors]);

    // For Word Builder, combine target letters with 2 distractor letters
    const extraLetters = shuffle(
      URDU_ALPHABET.map((l) => l.char).filter((ch) => !target.letters.includes(ch))
    ).slice(0, 2);

    const letterPool = shuffle(
      [...target.letters, ...extraLetters].map((char, idx) => ({
        id: `${target.id}-${idx}-${char}`,
        char,
      }))
    );

    return { target, options, letterPool };
  });
}

export const GamesHub: React.FC<GamesHubProps> = ({
  showRomanHelper,
  soundEffectsEnabled,
  onLogGameRound,
}) => {
  const [mode, setMode] = useState<GameMode>('picture-match');
  const [round, setRound] = useState<QuestionItem[]>(() => buildRound('picture-match'));
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [answerState, setAnswerState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [builtTiles, setBuiltTiles] = useState<{ id: string; char: string }[]>([]);
  const [roundFinished, setRoundFinished] = useState<boolean>(false);

  const currentQ = round[questionIdx];

  const startMode = useCallback(
    (nextMode: GameMode) => {
      playSoftTap(soundEffectsEnabled);
      setMode(nextMode);
      setRound(buildRound(nextMode));
      setQuestionIdx(0);
      setScore(0);
      setStreak(0);
      setSelectedOptionId(null);
      setAnswerState('idle');
      setBuiltTiles([]);
      setRoundFinished(false);
    },
    [soundEffectsEnabled]
  );

  const handleRestart = () => startMode(mode);

  const advanceQuestion = (updatedScore: number) => {
    if (questionIdx + 1 >= round.length) {
      setRoundFinished(true);
      onLogGameRound(updatedScore, round.length);
      playStarFanfare(soundEffectsEnabled);
    } else {
      setQuestionIdx((i) => i + 1);
      setSelectedOptionId(null);
      setAnswerState('idle');
      setBuiltTiles([]);
    }
  };

  const handleSelectOption = (option: WordVocab) => {
    if (answerState !== 'idle') return;
    setSelectedOptionId(option.id);
    const isCorrect = option.id === currentQ.target.id;

    if (isCorrect) {
      const nextScore = score + 1;
      setScore(nextScore);
      setStreak((s) => s + 1);
      setAnswerState('correct');
      playSuccessChime(soundEffectsEnabled);
      speakUrdu(currentQ.target.urdu, currentQ.target.roman);
    } else {
      setStreak(0);
      setAnswerState('wrong');
      playGentleTryAgain(soundEffectsEnabled);
    }
  };

  const handleTapTile = (tile: { id: string; char: string }) => {
    if (answerState !== 'idle') return;
    if (builtTiles.some((t) => t.id === tile.id)) return;
    playSoftTap(soundEffectsEnabled);
    const nextBuilt = [...builtTiles, tile];
    setBuiltTiles(nextBuilt);

    if (nextBuilt.length === currentQ.target.letters.length) {
      const builtWord = nextBuilt.map((t) => t.char).join('');
      const expected = currentQ.target.letters.join('');
      if (builtWord === expected) {
        const nextScore = score + 1;
        setScore(nextScore);
        setStreak((s) => s + 1);
        setAnswerState('correct');
        playSuccessChime(soundEffectsEnabled);
        speakUrdu(currentQ.target.urdu, currentQ.target.roman);
      } else {
        setStreak(0);
        setAnswerState('wrong');
        playGentleTryAgain(soundEffectsEnabled);
      }
    }
  };

  const handleRemoveLastTile = () => {
    if (answerState === 'correct') return;
    setBuiltTiles((prev) => prev.slice(0, -1));
    if (answerState === 'wrong') setAnswerState('idle');
  };

  const assembledPreview = useMemo(
    () => builtTiles.map((t) => t.char).join(''),
    [builtTiles]
  );

  const earnedStars = Math.max(1, Math.round((score / ROUND_LENGTH) * 3));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header + Game Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-800">
            Interactive Reading Games · {ROUND_LENGTH} questions per round
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Play &amp; Read Urdu Words
          </h1>
        </div>

        <div
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Choose reading game"
        >
          {[
            { id: 'picture-match', label: 'Picture Match' },
            { id: 'sound-detective', label: 'Sound Detective' },
            { id: 'word-builder', label: 'Word Builder' },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => startMode(tab.id as GameMode)}
                className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Round Complete Summary */}
      {roundFinished ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200">
            <Sparkles className="w-8 h-8 text-emerald-700" />
          </div>

          <div className="space-y-2">
            <p className="font-urdu-tight text-4xl font-bold text-emerald-800">شاباش!</p>
            <h2 className="text-2xl font-bold text-slate-900">
              Round Complete — {score} of {ROUND_LENGTH} Correct
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Every game round builds stronger Nastaliq word recognition and adds to your daily streak.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2" aria-label={`Earned ${earnedStars} out of 3 stars`}>
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-8 h-8 ${
                  s <= earnedStars ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
            <button
              type="button"
              onClick={() =>
                startMode(
                  mode === 'picture-match'
                    ? 'sound-detective'
                    : mode === 'sound-detective'
                    ? 'word-builder'
                    : 'picture-match'
                )
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors"
            >
              Try Next Game
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 space-y-6">
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="font-semibold text-slate-900 tabular-nums">
                Question {questionIdx + 1} of {ROUND_LENGTH}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Score: {score}</span>
              {streak >= 2 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-700 tabular-nums">
                    {streak} in a row
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5" aria-hidden="true">
              {round.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 w-6 rounded-full transition-colors ${
                    idx < questionIdx
                      ? 'bg-emerald-700'
                      : idx === questionIdx
                      ? 'bg-amber-500'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Prompt Stage */}
          {mode === 'picture-match' && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex items-center gap-5">
                <div className="w-24 h-24 rounded-2xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  <VocabIllustration iconKey={currentQ.target.iconKey} className="w-20 h-20" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">{currentQ.target.category}</p>
                  <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                    {currentQ.target.english}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">{currentQ.target.hint}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => speakUrdu(currentQ.target.urdu, currentQ.target.roman)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-emerald-800 bg-white hover:bg-emerald-50 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                Hear Hint
              </button>
            </div>
          )}

          {mode === 'sound-detective' && (
            <div className="flex flex-col items-center text-center gap-4 p-6 bg-slate-50 border border-slate-200 rounded-xl">
              <p className="text-xs font-medium text-slate-500">
                Listen carefully and pick the matching Urdu word
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => speakUrdu(currentQ.target.urdu, currentQ.target.roman, { rate: 0.85 })}
                  className="inline-flex items-center gap-2.5 px-6 py-3 min-h-[48px] text-base font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors"
                >
                  <Volume2 className="w-5 h-5" />
                  Play Urdu Word
                </button>
                <button
                  type="button"
                  onClick={() => speakUrdu(currentQ.target.urdu, currentQ.target.roman, { rate: 0.55 })}
                  className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[48px] text-sm font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors"
                >
                  Hear Slowly
                </button>
              </div>
              {showRomanHelper && (
                <p className="text-sm text-slate-600">
                  Meaning clue: <span className="font-semibold text-slate-900">{currentQ.target.english}</span>
                </p>
              )}
            </div>
          )}

          {mode === 'word-builder' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <VocabIllustration iconKey={currentQ.target.iconKey} className="w-16 h-16" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Tap letters right-to-left to build</p>
                    <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                      {currentQ.target.english}
                      {showRomanHelper && (
                        <span className="text-base font-medium text-slate-500 ml-2">
                          ({currentQ.target.roman})
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Target length: {currentQ.target.letters.length} Urdu letters
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => speakUrdu(currentQ.target.urdu, currentQ.target.roman)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-emerald-800 bg-white hover:bg-emerald-50 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  Hear Word
                </button>
              </div>

              {/* Joined Nastaliq Assembly Tray */}
              <div className="flex flex-col items-center justify-center min-h-[112px] p-5 bg-white border-2 border-dashed border-slate-300 rounded-xl">
                {builtTiles.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    Tap the Urdu letters below — watch them join together here
                  </p>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <span className="font-urdu text-5xl font-bold text-slate-900">
                      {assembledPreview}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-slate-500" dir="rtl">
                      {builtTiles.map((t, i) => (
                        <span key={t.id} className="font-urdu-tight text-base">
                          {t.char}
                          {i < builtTiles.length - 1 ? ' + ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Letter Tiles */}
              <div className="flex flex-wrap items-center justify-center gap-3" dir="rtl">
                {currentQ.letterPool.map((tile) => {
                  const used = builtTiles.some((t) => t.id === tile.id);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={used || answerState === 'correct'}
                      onClick={() => handleTapTile(tile)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border flex items-center justify-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                          : 'bg-white border-slate-300 text-slate-900 hover:border-emerald-600 hover:bg-emerald-50/40 active:scale-95'
                      }`}
                    >
                      <span className="font-urdu-tight text-3xl sm:text-4xl font-bold">
                        {tile.char}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleRemoveLastTile}
                  disabled={builtTiles.length === 0 || answerState === 'correct'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg disabled:opacity-40 transition-colors"
                >
                  <Delete className="w-4 h-4" />
                  Undo Letter
                </button>
              </div>
            </div>
          )}

          {/* Multiple Choice Grid for Picture Match & Sound Detective */}
          {(mode === 'picture-match' || mode === 'sound-detective') && (
            <div className="grid grid-cols-2 gap-3 sm:gap-4" dir="rtl">
              {currentQ.options.map((opt) => {
                const isSelected = selectedOptionId === opt.id;
                const isTarget = opt.id === currentQ.target.id;
                let styleClass =
                  'bg-white border-slate-200 text-slate-900 hover:border-emerald-600 hover:bg-emerald-50/30';

                if (answerState !== 'idle') {
                  if (isTarget) {
                    styleClass = 'bg-emerald-50 border-emerald-600 text-emerald-950';
                  } else if (isSelected && !isTarget) {
                    styleClass = 'bg-rose-50 border-rose-400 text-rose-900';
                  } else {
                    styleClass = 'bg-slate-50 border-slate-200 text-slate-400';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={answerState !== 'idle'}
                    onClick={() => handleSelectOption(opt)}
                    className={`min-h-[112px] sm:min-h-[128px] p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-1 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${styleClass}`}
                  >
                    <span className="font-urdu text-3xl sm:text-4xl font-bold">
                      {opt.urdu}
                    </span>
                    {showRomanHelper && (
                      <span className="text-xs font-medium text-slate-500" dir="ltr">
                        {opt.roman}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Feedback & Continue Bar */}
          {answerState !== 'idle' && (
            <div
              role="status"
              aria-live="polite"
              className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border ${
                answerState === 'correct'
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-amber-50/70 border-amber-200'
              }`}
            >
              <div className="flex items-center gap-3">
                {answerState === 'correct' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" />
                ) : (
                  <XCircle className="w-6 h-6 text-amber-700 shrink-0" />
                )}
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {answerState === 'correct'
                      ? `Shabash! ${currentQ.target.roman} means ${currentQ.target.english}.`
                      : `Good try! The word for ${currentQ.target.english} is ${currentQ.target.roman}.`}
                  </p>
                  <p className="font-urdu-tight text-xl text-emerald-900 mt-0.5">
                    {currentQ.target.urdu}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {answerState === 'wrong' && mode === 'word-builder' && (
                  <button
                    type="button"
                    onClick={() => {
                      setBuiltTiles([]);
                      setAnswerState('idle');
                    }}
                    className="px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors"
                  >
                    Try Again
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => advanceQuestion(score)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors whitespace-nowrap"
                >
                  {questionIdx + 1 >= ROUND_LENGTH ? 'See Results' : 'Next Question'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
