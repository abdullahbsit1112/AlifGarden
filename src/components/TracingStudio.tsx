import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  Play,
  RotateCcw,
  Undo2,
  CheckCircle2,
  Eye,
  EyeOff,
  Mic,
  Square,
  Star,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  BookmarkCheck,
  Sparkles,
} from 'lucide-react';
import { ChildProfile, UrduLetter } from '../types';
import { URDU_ALPHABET, URDU_FAMILIES } from '../data/urduAlphabet';
import { DrawnPoint, evaluateTracing, StrokeCheckResult } from '../utils/strokeEvaluator';
import {
  playGentleTryAgain,
  playSoftTap,
  playStarFanfare,
  playSuccessChime,
  speakUrdu,
  useVoiceRecorder,
} from '../utils/audio';
import { VocabIllustration } from './VocabIllustration';

interface TracingStudioProps {
  selectedLetterId: string;
  onSelectLetter: (letterId: string) => void;
  activeChild: ChildProfile;
  showRomanHelper: boolean;
  soundEffectsEnabled: boolean;
  onLogTrace: (letterId: string, accuracy: number, stars: number) => void;
  onSaveRecording: (recording: {
    label: string;
    urduText: string;
    context: 'letter' | 'story';
    durationSec: number;
    audioDataUrl: string;
  }) => void;
}

const INK_COLORS = [
  { id: 'emerald', label: 'Emerald Ink', hex: '#047857' },
  { id: 'slate', label: 'Midnight Ink', hex: '#0F172A' },
  { id: 'cobalt', label: 'Sapphire Ink', hex: '#1D4ED8' },
  { id: 'amber', label: 'Marigold Ink', hex: '#B45309' },
];

export const TracingStudio: React.FC<TracingStudioProps> = ({
  selectedLetterId,
  onSelectLetter,
  activeChild,
  showRomanHelper,
  soundEffectsEnabled,
  onLogTrace,
  onSaveRecording,
}) => {
  const [selectedFamily, setSelectedFamily] = useState<string>('All');
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [strokes, setStrokes] = useState<DrawnPoint[][]>([]);
  const [result, setResult] = useState<StrokeCheckResult | null>(null);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(false);
  const [demoCursor, setDemoCursor] = useState<{ x: number; y: number } | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [savedClipNotice, setSavedClipNotice] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);
  const currentStrokeRef = useRef<DrawnPoint[]>([]);
  const demoRafRef = useRef<number | null>(null);

  const recorder = useVoiceRecorder();

  const letter: UrduLetter = useMemo(
    () => URDU_ALPHABET.find((l) => l.id === selectedLetterId) || URDU_ALPHABET[0],
    [selectedLetterId]
  );

  const filteredLetters = useMemo(() => {
    if (selectedFamily === 'All') return URDU_ALPHABET;
    return URDU_ALPHABET.filter((l) => l.family === selectedFamily);
  }, [selectedFamily]);

  const currentIndex = URDU_ALPHABET.findIndex((l) => l.id === letter.id);
  const prevLetter = URDU_ALPHABET[(currentIndex - 1 + URDU_ALPHABET.length) % URDU_ALPHABET.length];
  const nextLetter = URDU_ALPHABET[(currentIndex + 1) % URDU_ALPHABET.length];

  const letterStats = activeChild.letterProgress[letter.id];

  // Clear canvas & reset state when letter changes
  useEffect(() => {
    setStrokes([]);
    setResult(null);
    setSavedClipNotice(false);
    recorder.clearRecording();
    if (demoRafRef.current) {
      cancelAnimationFrame(demoRafRef.current);
      demoRafRef.current = null;
    }
    setIsDemoPlaying(false);
    setDemoCursor(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letter.id]);

  // Redraw canvas whenever strokes or inkColor or canvas size changes
  const redrawCanvas = useCallback(
    (strokesToDraw: DrawnPoint[][], activeStroke?: DrawnPoint[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const all = activeStroke && activeStroke.length > 0 ? [...strokesToDraw, activeStroke] : strokesToDraw;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = inkColor;
      ctx.fillStyle = inkColor;

      const baseWidth = Math.max(10, Math.min(18, rect.width * 0.036));

      for (const stroke of all) {
        if (stroke.length === 0) continue;
        if (stroke.length === 1) {
          const px = (stroke[0].x / 100) * rect.width;
          const py = (stroke[0].y / 100) * rect.height;
          ctx.beginPath();
          ctx.arc(px, py, baseWidth * 0.58, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        ctx.beginPath();
        ctx.lineWidth = baseWidth;
        const startX = (stroke[0].x / 100) * rect.width;
        const startY = (stroke[0].y / 100) * rect.height;
        ctx.moveTo(startX, startY);

        for (let i = 1; i < stroke.length - 1; i++) {
          const currX = (stroke[i].x / 100) * rect.width;
          const currY = (stroke[i].y / 100) * rect.height;
          const nextX = (stroke[i + 1].x / 100) * rect.width;
          const nextY = (stroke[i + 1].y / 100) * rect.height;
          const midX = (currX + nextX) / 2;
          const midY = (currY + nextY) / 2;
          ctx.quadraticCurveTo(currX, currY, midX, midY);
        }

        const last = stroke[stroke.length - 1];
        ctx.lineTo((last.x / 100) * rect.width, (last.y / 100) * rect.height);
        ctx.stroke();
      }

      ctx.restore();
    },
    [inkColor]
  );

  useEffect(() => {
    redrawCanvas(strokes);
  }, [strokes, redrawCanvas]);

  useEffect(() => {
    const onResize = () => redrawCanvas(strokes);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [strokes, redrawCanvas]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): DrawnPoint => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getNormalizedPoint(e);
    currentStrokeRef.current = [pt];
    setResult(null);
    redrawCanvas(strokes, currentStrokeRef.current);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = getNormalizedPoint(e);
    const prev = currentStrokeRef.current[currentStrokeRef.current.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.6) {
      currentStrokeRef.current.push(pt);
      redrawCanvas(strokes, currentStrokeRef.current);
    }
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (currentStrokeRef.current.length > 0) {
      const committed = [...strokes, [...currentStrokeRef.current]];
      currentStrokeRef.current = [];
      setStrokes(committed);
    }
  };

  const handleClear = () => {
    playSoftTap(soundEffectsEnabled);
    setStrokes([]);
    setResult(null);
  };

  const handleUndo = () => {
    if (strokes.length === 0) return;
    playSoftTap(soundEffectsEnabled);
    setStrokes((prev) => prev.slice(0, -1));
    setResult(null);
  };

  const handleCheckStroke = () => {
    const evaluation = evaluateTracing(letter.strokes, strokes);
    setResult(evaluation);
    if (evaluation.stars >= 3) {
      playStarFanfare(soundEffectsEnabled);
    } else if (evaluation.stars >= 1) {
      playSuccessChime(soundEffectsEnabled);
    } else {
      playGentleTryAgain(soundEffectsEnabled);
    }
    if (strokes.length > 0) {
      onLogTrace(letter.id, evaluation.accuracy, evaluation.stars);
    }
  };

  const handlePlayDemo = () => {
    if (demoRafRef.current) {
      cancelAnimationFrame(demoRafRef.current);
    }
    setIsDemoPlaying(true);

    // Flatten animation segments across guide strokes & dots
    const segments: { from: [number, number]; to: [number, number]; duration: number }[] = [];
    for (const guide of letter.strokes) {
      if (guide.type === 'dot') {
        segments.push({ from: guide.points[0], to: guide.points[0], duration: 420 });
      } else {
        for (let i = 0; i < guide.points.length - 1; i++) {
          const from = guide.points[i];
          const to = guide.points[i + 1];
          const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
          segments.push({ from, to, duration: Math.max(180, len * 14) });
        }
      }
    }

    const totalDuration = segments.reduce((acc, s) => acc + s.duration, 0);
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed >= totalDuration) {
        setIsDemoPlaying(false);
        setDemoCursor(null);
        demoRafRef.current = null;
        return;
      }

      let cursorTime = elapsed;
      for (const seg of segments) {
        if (cursorTime <= seg.duration) {
          const t = seg.duration > 0 ? cursorTime / seg.duration : 1;
          setDemoCursor({
            x: seg.from[0] + (seg.to[0] - seg.from[0]) * t,
            y: seg.from[1] + (seg.to[1] - seg.from[1]) * t,
          });
          break;
        }
        cursorTime -= seg.duration;
      }

      demoRafRef.current = requestAnimationFrame(animate);
    };

    demoRafRef.current = requestAnimationFrame(animate);
  };

  const handleSpeakLetter = (rate = 0.85) => {
    setIsSpeaking(true);
    speakUrdu(`${letter.urduName}`, `${letter.name}`, {
      rate,
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSpeakExample = () => {
    setIsSpeaking(true);
    speakUrdu(`${letter.urduName}، ${letter.exampleWord.urdu}`, `${letter.name}, ${letter.exampleWord.roman}`, {
      rate: 0.82,
      onEnd: () => setIsSpeaking(false),
    });
  };

  const handleSaveClip = () => {
    if (!recorder.audioDataUrl) return;
    onSaveRecording({
      label: `${letter.name} (${letter.exampleWord.roman})`,
      urduText: `${letter.char} — ${letter.exampleWord.urdu}`,
      context: 'letter',
      durationSec: recorder.durationSec,
      audioDataUrl: recorder.audioDataUrl,
    });
    playSuccessChime(soundEffectsEnabled);
    setSavedClipNotice(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Header + Family Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-emerald-800">
            Letter {letter.index} of {URDU_ALPHABET.length} · {letter.family}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Trace &amp; Speak: {letter.name}
          </h1>
        </div>

        {/* Interactive Family Filter Tabs */}
        <div
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto ribbon-scroll"
          role="tablist"
          aria-label="Filter letters by Urdu family"
        >
          {(['All', ...URDU_FAMILIES] as const).map((fam) => {
            const active = selectedFamily === fam;
            return (
              <button
                key={fam}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedFamily(fam)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fam}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal RTL-ordered Urdu Alphabet Selector Ribbon */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3">
        <div
          dir="rtl"
          className="flex items-center gap-2 overflow-x-auto pb-1.5 ribbon-scroll"
          aria-label="Urdu alphabet letters"
        >
          {filteredLetters.map((item) => {
            const isSelected = item.id === letter.id;
            const prog = activeChild.letterProgress[item.id];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playSoftTap(soundEffectsEnabled);
                  onSelectLetter(item.id);
                }}
                className={`group flex flex-col items-center justify-between min-w-[64px] h-[76px] px-2 py-2 rounded-xl border transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                  isSelected
                    ? 'bg-emerald-700 border-emerald-700 text-white'
                    : prog?.mastered
                    ? 'bg-emerald-50/60 border-emerald-200 text-slate-900 hover:border-emerald-400'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white hover:border-slate-300'
                }`}
              >
                <span className="font-urdu-tight text-2xl font-bold leading-none pt-0.5">
                  {item.char}
                </span>
                <div className="flex items-center gap-1" dir="ltr">
                  <span
                    className={`text-[11px] font-medium truncate max-w-[46px] ${
                      isSelected ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {item.name}
                  </span>
                  {prog?.mastered && (
                    <CheckCircle2
                      className={`w-3 h-3 shrink-0 ${
                        isSelected ? 'text-amber-300' : 'text-emerald-700'
                      }`}
                      aria-label="Mastered"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Educational Sandbox: 62% Tracing Stage + 38% Audio Lesson & Recorder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT STAGE: Interactive Touch Tracing Canvas */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
          {/* Canvas Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlayDemo}
                disabled={isDemoPlaying}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {isDemoPlaying ? 'Showing Stroke...' : 'Watch Demo'}
              </button>

              <button
                type="button"
                onClick={() => setShowGuide((g) => !g)}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {showGuide ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {showGuide ? 'Guide On' : 'Freehand'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Ink Color Dots */}
              <div className="flex items-center gap-1.5 mr-1" role="group" aria-label="Choose ink color">
                {INK_COLORS.map((color) => {
                  const selected = inkColor === color.hex;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      aria-label={color.label}
                      onClick={() => setInkColor(color.hex)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                        selected ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : 'hover:scale-105'
                      }`}
                      style={{ backgroundColor: color.hex }}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleUndo}
                disabled={strokes.length === 0}
                aria-label="Undo last stroke"
                className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-colors"
              >
                <Undo2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleClear}
                disabled={strokes.length === 0}
                aria-label="Clear canvas"
                className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Drawing Surface Container */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
            {/* Subtle Calligraphy Ruled Lines */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <line x1="0" y1="22" x2="100" y2="22" stroke="#E2E8F0" strokeWidth="0.35" strokeDasharray="2 2" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="#CBD5E1" strokeWidth="0.4" strokeDasharray="2 2" />
              <line x1="0" y1="74" x2="100" y2="74" stroke="#94A3B8" strokeWidth="0.5" />
            </svg>

            {/* Ghost Nastaliq Letter + SVG Stroke Paths Overlay */}
            {showGuide && (
              <>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
                >
                  <span className="font-urdu text-[9.5rem] sm:text-[12.5rem] text-slate-200/80 leading-none -mt-6">
                    {letter.char}
                  </span>
                </div>

                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {letter.strokes.map((guide, idx) => {
                    if (guide.type === 'dot') {
                      const [x, y] = guide.points[0];
                      return (
                        <g key={guide.id}>
                          <circle
                            cx={x}
                            cy={y}
                            r="3.2"
                            fill="rgba(4, 120, 87, 0.14)"
                            stroke="#047857"
                            strokeWidth="0.6"
                            strokeDasharray="1.2 1.2"
                          />
                          <text
                            x={x}
                            y={y + 1.1}
                            textAnchor="middle"
                            fontSize="2.8"
                            fontWeight="700"
                            fill="#047857"
                          >
                            {idx + 1}
                          </text>
                        </g>
                      );
                    }

                    const d = guide.points
                      .map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px} ${py}`)
                      .join(' ');
                    const [sx, sy] = guide.points[0];
                    const [ex, ey] = guide.points[guide.points.length - 1];

                    return (
                      <g key={guide.id}>
                        <path
                          d={d}
                          fill="none"
                          stroke="#047857"
                          strokeWidth="1.15"
                          strokeDasharray="2.2 2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          opacity="0.55"
                        />
                        {/* Start marker circle */}
                        <circle cx={sx} cy={sy} r="3.1" fill="#047857" />
                        <text
                          x={sx}
                          y={sy + 1.1}
                          textAnchor="middle"
                          fontSize="2.8"
                          fontWeight="700"
                          fill="#FFFFFF"
                        >
                          {idx + 1}
                        </text>
                        {/* End target ring */}
                        <circle
                          cx={ex}
                          cy={ey}
                          r="1.9"
                          fill="#FFFFFF"
                          stroke="#047857"
                          strokeWidth="0.7"
                        />
                      </g>
                    );
                  })}
                </svg>
              </>
            )}

            {/* Animated Demo Bead */}
            {demoCursor && (
              <div
                aria-hidden="true"
                className="absolute w-7 h-7 -ml-3.5 -mt-3.5 rounded-full bg-amber-500/90 ring-4 ring-amber-300/60 pointer-events-none transition-none"
                style={{ left: `${demoCursor.x}%`, top: `${demoCursor.y}%` }}
              />
            )}

            {/* Interactive Drawing Canvas */}
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label={`Tracing canvas for Urdu letter ${letter.name}`}
              className="absolute inset-0 w-full h-full canvas-touch-surface cursor-crosshair"
            />

            {/* Quiet Canvas Hint */}
            {strokes.length === 0 && !isDemoPlaying && (
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-slate-500 pointer-events-none">
                <span>Start at circle 1 and trace smoothly</span>
                <span>Right to left</span>
              </div>
            )}
          </div>

          {/* Primary Canvas Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectLetter(prevLetter.id)}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                {prevLetter.name}
              </button>
              <button
                type="button"
                onClick={() => onSelectLetter(nextLetter.id)}
                className="inline-flex items-center gap-1 px-3 py-2 min-h-[44px] text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
              >
                {nextLetter.name}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCheckStroke}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] rounded-xl transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-700"
            >
              <CheckCircle2 className="w-4 h-4" />
              Check My Stroke
            </button>
          </div>

          {/* Live Stroke Evaluation Result Banner */}
          {result && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-4 space-y-3 ${
                result.stars >= 2
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-amber-50/70 border-amber-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-urdu-tight text-2xl font-bold text-emerald-900">
                    {result.praiseUrdu}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{result.headline}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{result.tip}</p>
                  </div>
                </div>

                {/* Star Rating + Accuracy */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-0.5" aria-label={`${result.stars} out of 3 stars`}>
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-5 h-5 ${
                          s <= result.stars
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-lg font-bold text-slate-900 tabular-nums">
                    {result.accuracy}%
                  </span>
                </div>
              </div>

              {/* Dual-coded metric breakdown */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 text-xs text-slate-600">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="tabular-nums">Coverage: {result.coverage}%</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    {result.dotsCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                    )}
                    {result.dotsCorrect ? 'Dots placed' : 'Check dots (nuqta)'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    {result.directionCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
                    )}
                    {result.directionCorrect ? 'Direction right-to-left' : 'Start from circle 1'}
                  </span>
                </div>

                {result.stars >= 2 && (
                  <button
                    type="button"
                    onClick={() => onSelectLetter(nextLetter.id)}
                    className="inline-flex items-center gap-1 font-semibold text-emerald-800 hover:text-emerald-950 whitespace-nowrap"
                  >
                    Next: {nextLetter.name}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT DECK: Audio Lesson, Voice Recorder & Contextual Joining Shapes */}
        <div className="lg:col-span-5 space-y-5">
          {/* Audio Lesson Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>Audio Lesson</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Best: {letterStats ? `${letterStats.bestAccuracy}%` : 'New'}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900 mt-1">
                  {letter.name}{' '}
                  <span className="font-urdu-tight text-2xl font-normal text-emerald-800 mr-1">
                    ({letter.urduName})
                  </span>
                </h2>
                <p className="text-sm text-slate-600 mt-1">{letter.phonetic}</p>
              </div>

              <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                <span className="font-urdu-tight text-4xl font-bold text-slate-900">
                  {letter.char}
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {letter.pronunciationTip}
            </p>

            {/* Audio Playback Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleSpeakLetter(0.85)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
                  isSpeaking
                    ? 'bg-emerald-800 text-white'
                    : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                }`}
              >
                <Volume2 className="w-4 h-4" />
                Hear Letter
              </button>

              <button
                type="button"
                onClick={() => handleSpeakLetter(0.55)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap"
              >
                Slow
              </button>

              <button
                type="button"
                onClick={handleSpeakExample}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-sm font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Hear Word
              </button>
            </div>

            {/* Example Word Row */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                  <VocabIllustration iconKey={letter.exampleWord.iconKey} className="w-10 h-10" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Example word</p>
                  <p className="text-sm font-semibold text-slate-900">
                    {showRomanHelper
                      ? `${letter.exampleWord.roman} — ${letter.exampleWord.english}`
                      : letter.exampleWord.english}
                  </p>
                </div>
              </div>
              <span className="font-urdu text-2xl font-bold text-slate-900 shrink-0">
                {letter.exampleWord.urdu}
              </span>
            </div>
          </div>

          {/* Voice Recorder Card (Speak & Listen Back) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Practice Your Voice</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Say “{letter.name}” or “{letter.exampleWord.roman}” and play it back.
                </p>
              </div>
              {recorder.durationSec > 0 && !recorder.isRecording && (
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {recorder.durationSec}s clip
                </span>
              )}
            </div>

            {/* Live Audio Level Bars while Recording */}
            {recorder.isRecording && (
              <div className="flex items-center gap-3 p-3 bg-rose-50 border border-rose-200 rounded-xl">
                <span className="text-xs font-semibold text-rose-800 whitespace-nowrap">
                  Recording...
                </span>
                <div className="flex-1 flex items-center gap-1 h-6" aria-hidden="true">
                  {[0.3, 0.6, 0.9, 1, 0.85, 0.7, 0.95, 0.6, 0.4, 0.75, 0.5, 0.35].map((mult, idx) => {
                    const heightPct = Math.max(18, Math.min(100, Math.round(recorder.level * mult * 120)));
                    return (
                      <div
                        key={idx}
                        className="flex-1 bg-rose-600 rounded-full transition-all duration-75"
                        style={{ height: `${heightPct}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {recorder.error && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {recorder.error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {!recorder.isRecording ? (
                <button
                  type="button"
                  onClick={recorder.startRecording}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Mic className="w-4 h-4" />
                  {recorder.audioUrl ? 'Record Again' : 'Record Voice'}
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
                    {recorder.isPlayingBack ? 'Playing...' : 'Play My Voice'}
                  </button>

                  {!savedClipNotice ? (
                    <button
                      type="button"
                      onClick={handleSaveClip}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors whitespace-nowrap"
                    >
                      <BookmarkCheck className="w-4 h-4" />
                      Save for Parents
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                      <Sparkles className="w-3.5 h-3.5" />
                      Saved to Parent Dashboard
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Contextual Joining Forms Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">How {letter.name} Joins</h3>
              <span className="text-xs text-slate-500">
                {letter.forms.connectsLeft ? 'Connects on both sides' : 'Right-joiner only'}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center" dir="rtl">
              {[
                { label: 'Isolated', glyph: letter.forms.isolated },
                { label: 'Start', glyph: letter.forms.initial },
                { label: 'Middle', glyph: letter.forms.medial },
                { label: 'End', glyph: letter.forms.final },
              ].map((shape) => (
                <div
                  key={shape.label}
                  className="bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-2 flex flex-col items-center justify-center"
                >
                  <span className="font-urdu-tight text-2xl font-bold text-slate-900">
                    {shape.glyph}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 mt-1" dir="ltr">
                    {shape.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
