import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Volume2,
  Play,
  Square,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Mic,
  BookmarkCheck,
  Languages,
  AlertCircle,
} from 'lucide-react';
import { ChildProfile, StoryWord, UrduStory } from '../types';
import { URDU_STORIES } from '../data/urduStories';
import {
  playSoftTap,
  playStarFanfare,
  playSuccessChime,
  speakUrdu,
  useVoiceRecorder,
} from '../utils/audio';

interface StoryReaderProps {
  activeChild: ChildProfile;
  showRomanHelper: boolean;
  soundEffectsEnabled: boolean;
  onCompleteStory: (storyId: string) => void;
  onSaveRecording: (recording: {
    label: string;
    urduText: string;
    context: 'letter' | 'story';
    durationSec: number;
    audioDataUrl: string;
  }) => void;
}

export const StoryReader: React.FC<StoryReaderProps> = ({
  activeChild,
  showRomanHelper: defaultShowHelper,
  soundEffectsEnabled,
  onCompleteStory,
  onSaveRecording,
}) => {
  const [activeStory, setActiveStory] = useState<UrduStory | null>(null);
  const [pageIdx, setPageIdx] = useState<number>(0);
  const [showHelper, setShowHelper] = useState<boolean>(defaultShowHelper);
  const [selectedWord, setSelectedWord] = useState<StoryWord | null>(null);
  const [highlightedWordIdx, setHighlightedWordIdx] = useState<number | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState<boolean>(false);
  const [storyCompletedBanner, setStoryCompletedBanner] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const timerRef = useRef<number | null>(null);
  const recorder = useVoiceRecorder();

  const stopReadAloud = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsReadingAloud(false);
    setHighlightedWordIdx(null);
  };

  useEffect(() => {
    return () => stopReadAloud();
  }, []);

  useEffect(() => {
    stopReadAloud();
    setSelectedWord(null);
    setSavedNotice(false);
    recorder.clearRecording();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStory?.id, pageIdx]);

  const openStory = (story: UrduStory) => {
    playSoftTap(soundEffectsEnabled);
    setActiveStory(story);
    setPageIdx(0);
    setStoryCompletedBanner(false);
  };

  if (!activeStory) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              Bilingual Read-Along Library · Tap any Urdu word to hear it
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Short Urdu Stories
            </h1>
          </div>
          <p className="text-sm text-slate-500 tabular-nums">
            {activeChild.completedStoryIds.length} of {URDU_STORIES.length} stories completed
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {URDU_STORIES.map((story) => {
            const isDone = activeChild.completedStoryIds.includes(story.id);
            const hasBrokenImg = brokenImages[story.id];
            return (
              <article
                key={story.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col hover:border-emerald-400 transition-colors"
              >
                <div className="relative aspect-[16/9] bg-slate-100 overflow-hidden">
                  {!hasBrokenImg ? (
                    <img
                      src={story.coverImage}
                      alt={story.titleEnglish}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [story.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${story.accentTone} flex flex-col items-center justify-center p-6 text-center`}
                    >
                      <BookOpen className="w-10 h-10 text-emerald-800 mb-2" />
                      <span className="font-urdu text-3xl font-bold text-slate-900">
                        {story.titleUrdu}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <span>{story.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{story.pages.length} pages</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{story.durationMinutes} min</span>
                      </div>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Read
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between gap-4 pt-1">
                      <h2 className="text-lg font-bold text-slate-900">
                        {story.titleEnglish}
                      </h2>
                      <span className="font-urdu-tight text-2xl font-bold text-emerald-900 shrink-0">
                        {story.titleUrdu}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {story.summary}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                    <span className="text-xs text-slate-500">{story.titleRoman}</span>
                    <button
                      type="button"
                      onClick={() => openStory(story)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4" />
                      {isDone ? 'Read Again' : 'Start Story'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  const page = activeStory.pages[pageIdx];
  const isLastPage = pageIdx === activeStory.pages.length - 1;

  const handleReadPageAloud = () => {
    if (isReadingAloud) {
      stopReadAloud();
      return;
    }

    setIsReadingAloud(true);
    setHighlightedWordIdx(0);

    let idx = 0;
    const stepMs = Math.max(460, Math.round(3600 / Math.max(1, page.words.length)));
    timerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx >= page.words.length) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setHighlightedWordIdx(null);
      } else {
        setHighlightedWordIdx(idx);
      }
    }, stepMs);

    speakUrdu(page.urduSentence, page.romanSentence, {
      rate: 0.78,
      onEnd: () => {
        stopReadAloud();
      },
    });
  };

  const handleTapWord = (word: StoryWord, idx: number) => {
    stopReadAloud();
    setSelectedWord(word);
    setHighlightedWordIdx(idx);
    speakUrdu(word.urdu, word.roman, { rate: 0.78 });
  };

  const handleFinishStory = () => {
    stopReadAloud();
    onCompleteStory(activeStory.id);
    playStarFanfare(soundEffectsEnabled);
    setStoryCompletedBanner(true);
  };

  const handleSaveStoryClip = () => {
    if (!recorder.audioDataUrl) return;
    onSaveRecording({
      label: `${activeStory.titleEnglish} · Page ${page.pageNumber}`,
      urduText: page.urduSentence,
      context: 'story',
      durationSec: recorder.durationSec,
      audioDataUrl: recorder.audioDataUrl,
    });
    playSuccessChime(soundEffectsEnabled);
    setSavedNotice(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Top Story Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopReadAloud();
            setActiveStory(null);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-sm font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-200 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          All Stories
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-900">{activeStory.titleEnglish}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Page {page.pageNumber} of {activeStory.pages.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowHelper((h) => !h)}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap"
        >
          <Languages className="w-4 h-4 text-emerald-700" />
          {showHelper ? 'Hide English' : 'Show English'}
        </button>
      </div>

      {/* Main Illustrated Story Page */}
      <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="relative aspect-[16/9] max-h-[340px] w-full bg-slate-100 overflow-hidden">
          {!brokenImages[activeStory.id] ? (
            <img
              src={activeStory.coverImage}
              alt={activeStory.titleEnglish}
              referrerPolicy="no-referrer"
              onError={() =>
                setBrokenImages((prev) => ({ ...prev, [activeStory.id]: true }))
              }
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-emerald-50 flex items-center justify-center">
              <span className="font-urdu text-4xl font-bold text-emerald-900">
                {activeStory.titleUrdu}
              </span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent flex items-end justify-between p-4 sm:p-5 text-white">
            <span className="text-sm font-semibold">{activeStory.titleRoman}</span>
            <span className="font-urdu-tight text-2xl sm:text-3xl font-bold">
              {activeStory.titleUrdu}
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-8 space-y-6">
          {/* Interactive Word-by-Word Urdu Nastaliq Sentence */}
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Tap any Urdu word to hear it and see its meaning
            </p>

            <div
              dir="rtl"
              className="flex flex-wrap items-center gap-x-3 gap-y-3 py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl"
            >
              {page.words.map((word, idx) => {
                const isHighlighted = highlightedWordIdx === idx;
                return (
                  <button
                    key={`${word.urdu}-${idx}`}
                    type="button"
                    onClick={() => handleTapWord(word, idx)}
                    className={`font-urdu text-3xl sm:text-4xl px-2.5 py-0.5 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                      isHighlighted
                        ? 'bg-amber-200/80 text-slate-950'
                        : 'text-slate-900 hover:bg-emerald-100/70'
                    }`}
                  >
                    {word.urdu}
                  </button>
                );
              })}
            </div>

            {/* Tapped Word Mini Glossary */}
            {selectedWord && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-3 text-sm">
                  <span className="font-urdu-tight text-2xl font-bold text-emerald-950">
                    {selectedWord.urdu}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="font-semibold text-slate-900">{selectedWord.roman}</span>
                  {selectedWord.english && (
                    <>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span className="text-slate-700">{selectedWord.english}</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speakUrdu(selectedWord.urdu, selectedWord.roman, { rate: 0.72 })}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-950"
                >
                  <Volume2 className="w-4 h-4" />
                  Repeat Word
                </button>
              </div>
            )}

            {/* Optional Roman Urdu & English Support */}
            {showHelper && (
              <div className="space-y-1 pt-1">
                <p className="text-base font-medium text-slate-700">{page.romanSentence}</p>
                <p className="text-sm text-slate-500">{page.englishSentence}</p>
              </div>
            )}
          </div>

          {/* Read-Aloud & Voice Recording Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleReadPageAloud}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
                  isReadingAloud
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                }`}
              >
                {isReadingAloud ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    Stop Reading
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    Read Page Aloud
                  </>
                )}
              </button>

              {!recorder.isRecording ? (
                <button
                  type="button"
                  onClick={recorder.startRecording}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Mic className="w-4 h-4 text-slate-700" />
                  Read &amp; Record
                </button>
              ) : (
                <button
                  type="button"
                  onClick={recorder.stopRecording}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Square className="w-4 h-4 fill-current" />
                  Stop Recording
                </button>
              )}

              {recorder.audioUrl && !recorder.isRecording && (
                <>
                  <button
                    type="button"
                    onClick={recorder.playRecording}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-sm font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {recorder.isPlayingBack ? 'Playing...' : 'Listen Back'}
                  </button>
                  {!savedNotice ? (
                    <button
                      type="button"
                      onClick={handleSaveStoryClip}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                      Save Clip
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-800">Saved</span>
                  )}
                </>
              )}
            </div>

            {/* Page Navigation */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Back
              </button>

              {!isLastPage ? (
                <button
                  type="button"
                  onClick={() => setPageIdx((p) => p + 1)}
                  className="inline-flex items-center gap-1 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors"
                >
                  Next Page
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishStory}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Finish Story
                </button>
              )}
            </div>
          </div>

          {recorder.error && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {recorder.error}
            </p>
          )}

          {storyCompletedBanner && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-urdu-tight text-2xl font-bold text-emerald-900">بہت خوب!</p>
                <p className="text-sm font-semibold text-slate-900">
                  You finished “{activeStory.titleEnglish}” and earned 4 stars!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl"
              >
                Choose Another Story
              </button>
            </div>
          )}
        </div>
      </article>
    </div>
  );
};
