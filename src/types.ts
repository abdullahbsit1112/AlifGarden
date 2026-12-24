export type AppSection = 'trace' | 'games' | 'stories' | 'parents';

export interface StrokeGuide {
  id: string;
  type: 'stroke' | 'dot';
  label: string;
  /** Normalized 0..100 coordinate points in drawing box */
  points: [number, number][];
}

export interface UrduLetter {
  id: string;
  index: number;
  char: string;
  name: string;
  urduName: string;
  family: string;
  phonetic: string;
  pronunciationTip: string;
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
    connectsLeft: boolean;
  };
  exampleWord: {
    urdu: string;
    roman: string;
    english: string;
    iconKey: string;
  };
  strokes: StrokeGuide[];
}

export interface WordVocab {
  id: string;
  urdu: string;
  roman: string;
  english: string;
  category: 'Fruits & Food' | 'Animals' | 'Nature' | 'Family & Home';
  iconKey: string;
  letters: string[];
  hint: string;
}

export interface StoryWord {
  urdu: string;
  roman: string;
  english: string;
}

export interface StoryPage {
  pageNumber: number;
  urduSentence: string;
  romanSentence: string;
  englishSentence: string;
  words: StoryWord[];
  focusWord: string;
}

export interface UrduStory {
  id: string;
  titleUrdu: string;
  titleRoman: string;
  titleEnglish: string;
  level: 'Beginner' | 'Early Reader';
  durationMinutes: number;
  coverImage: string;
  accentTone: string;
  summary: string;
  pages: StoryPage[];
}

export interface LetterProgress {
  letterId: string;
  attempts: number;
  bestAccuracy: number;
  stars: number; // 0..3
  mastered: boolean;
  lastPracticedAt: string;
}

export interface VoiceRecording {
  id: string;
  label: string;
  urduText: string;
  context: 'letter' | 'story';
  createdAt: string;
  durationSec: number;
  audioDataUrl: string;
}

export interface DailyActivity {
  dateKey: string; // YYYY-MM-DD
  dayLabel: string; // Mon, Tue...
  minutes: number;
  starsEarned: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  avatarInitial: string;
  dailyGoalMinutes: number;
  streakDays: number;
  totalStars: number;
  gamesPlayed: number;
  gamesCorrect: number;
  gamesTotalQuestions: number;
  completedStoryIds: string[];
  letterProgress: Record<string, LetterProgress>;
  weeklyLog: DailyActivity[];
  recordings: VoiceRecording[];
}

export interface ParentSettings {
  showRomanHelper: boolean;
  soundEffectsEnabled: boolean;
  requireParentGate: boolean;
}
