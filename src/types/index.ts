// Core TypeScript types for BRAINOS

export interface Word {
  w: string;
  pos: string;
  def: string;
  ex: string;
  syn: string[];
  cat: string;
  roots?: string[];
  prefixes?: string[];
  suffixes?: string[];
  etymology?: string;
  frequency?: number;
  difficulty?: number;
  memoryStrength?: number;
  pronunciation?: string;
}

export interface WordProgress {
  seen: number;
  correct: number;
  mastered: boolean;
  lastReviewed: Date;
  nextReview: Date;
  interval: number;
  easeFactor: number;
  repetitions: number;
}

export interface CognitiveResult {
  gameKey: string;
  level: number;
  accuracy: number;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface UserProgress {
  wordStats: Record<string, WordProgress>;
  cog_nback: CognitiveResult[];
  cog_logic: CognitiveResult[];
  cog_spatial: CognitiveResult[];
  cog_fluency: CognitiveResult[];
  cog_numerical: CognitiveResult[];
  cog_dualtask: CognitiveResult[];
  readingResults: ReadingResult[];
  recallResults: RecallResult[];
  speedReadResults: SpeedReadResult[];
  streak: number;
  lastActive: Date;
  totalXP: number;
  coins: number;
  level: number;
  achievements: string[];
}

export interface ReadingResult {
  wpm: number;
  accuracy: number;
  timestamp: Date;
  passageId: string;
}

export interface RecallResult {
  accuracy: number;
  timestamp: Date;
  sentenceId: string;
}

export interface SpeedReadResult {
  wpm: number;
  mode: 'rsvp' | 'metronome';
  timestamp: Date;
  duration: number;
}

export interface BrainScore {
  overall: number;
  memory: number;
  reaction: number;
  attention: number;
  vocabulary: number;
  reading: number;
  logic: number;
  math: number;
  timestamp: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
}

export interface DailyWorkout {
  id: string;
  date: Date;
  modules: WorkoutModule[];
  completed: boolean;
  duration: number;
  xpEarned: number;
}

export interface WorkoutModule {
  type: string;
  duration: number;
  completed: boolean;
  score: number;
}

export interface UserSettings {
  theme: 'dark' | 'light' | 'auto';
  soundEnabled: boolean;
  difficulty: 'easy' | 'medium' | 'hard';
  notifications: boolean;
  fontSize: 'small' | 'medium' | 'large';
  language: string;
}

export interface AppState {
  userProgress: UserProgress;
  settings: UserSettings;
  brainScore: BrainScore;
  currentModule: string;
  isLoading: boolean;
}
