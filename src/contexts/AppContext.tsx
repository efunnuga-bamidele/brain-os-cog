import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { UserProgress, UserSettings, BrainScore, CognitiveResult } from '../types';
import { storageService } from '../storage/indexedDB';

interface AppContextType {
  userProgress: UserProgress;
  settings: UserSettings;
  brainScore: BrainScore | null;
  isLoading: boolean;
  updateProgress: (updates: Partial<UserProgress>) => Promise<void>;
  updateSettings: (updates: Partial<UserSettings>) => Promise<void>;
  addCognitiveResult: (result: CognitiveResult) => Promise<void>;
  calculateBrainScore: () => Promise<void>;
  resetProgress: () => Promise<void>;
}

const defaultProgress: UserProgress = {
  wordStats: {},
  cog_nback: [],
  cog_logic: [],
  cog_spatial: [],
  cog_fluency: [],
  cog_numerical: [],
  cog_dualtask: [],
  readingResults: [],
  recallResults: [],
  speedReadResults: [],
  streak: 0,
  lastActive: new Date(),
  totalXP: 0,
  coins: 0,
  level: 1,
  achievements: [],
};

const defaultSettings: UserSettings = {
  theme: 'dark',
  soundEnabled: true,
  difficulty: 'medium',
  notifications: true,
  fontSize: 'medium',
  language: 'en',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [userProgress, setUserProgress] = useState<UserProgress>(defaultProgress);
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [brainScore, setBrainScore] = useState<BrainScore | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    console.log('Starting data load...');
    try {
      const [progress, settingsData, scores] = await Promise.all([
        storageService.getProgress(),
        storageService.getSettings(),
        storageService.getBrainScores(),
      ]);

      console.log('Data loaded:', { progress, settingsData, scores });

      if (progress) setUserProgress(progress);
      if (settingsData) setSettings(settingsData);
      if (scores && scores.length > 0) {
        setBrainScore(scores[0]);
      } else {
        // Initialize with default brain score if none exists
        const defaultScore: BrainScore = {
          overall: 0,
          memory: 0,
          reaction: 0,
          attention: 0,
          vocabulary: 0,
          reading: 0,
          logic: 0,
          math: 0,
          timestamp: new Date(),
        };
        setBrainScore(defaultScore);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
      // Set default values on error to ensure app renders
      const defaultScore: BrainScore = {
        overall: 0,
        memory: 0,
        reaction: 0,
        attention: 0,
        vocabulary: 0,
        reading: 0,
        logic: 0,
        math: 0,
        timestamp: new Date(),
      };
      setBrainScore(defaultScore);
    } finally {
      console.log('Setting isLoading to false');
      setIsLoading(false);
    }
  };

  const updateProgress = async (updates: Partial<UserProgress>) => {
    const newProgress = { ...userProgress, ...updates };
    setUserProgress(newProgress);
    await storageService.saveProgress(newProgress);
  };

  const updateSettings = async (updates: Partial<UserSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await storageService.saveSettings(newSettings);
  };

  const addCognitiveResult = async (result: CognitiveResult) => {
    const gameKey = `cog_${result.gameKey}` as keyof UserProgress;
    const currentResults = userProgress[gameKey] as CognitiveResult[] || [];
    
    const newProgress = {
      ...userProgress,
      [gameKey]: [...currentResults, result],
      totalXP: userProgress.totalXP + Math.round(result.accuracy / 10),
      lastActive: new Date(),
    };
    
    await updateProgress(newProgress);
    await calculateBrainScore();
  };

  const calculateBrainScore = async () => {
    const memory = calculateModuleScore(userProgress.cog_nback, userProgress.cog_fluency);
    const reaction = calculateModuleScore(userProgress.cog_dualtask);
    const attention = calculateModuleScore(userProgress.cog_nback, userProgress.cog_dualtask);
    const vocabulary = calculateVocabularyScore();
    const reading = calculateReadingScore();
    const logic = calculateModuleScore(userProgress.cog_logic, userProgress.cog_spatial);
    const math = calculateModuleScore(userProgress.cog_numerical);

    const overall = Math.round((memory + reaction + attention + vocabulary + reading + logic + math) / 7);

    const newScore: BrainScore = {
      overall,
      memory,
      reaction,
      attention,
      vocabulary,
      reading,
      logic,
      math,
      timestamp: new Date(),
    };

    setBrainScore(newScore);
    await storageService.addBrainScore(newScore);
  };

  const calculateModuleScore = (...arrays: CognitiveResult[][]): number => {
    const allResults = arrays.flat();
    if (allResults.length === 0) return 0;
    
    const recentResults = allResults.slice(-20);
    const avgAccuracy = recentResults.reduce((sum, r) => sum + r.accuracy, 0) / recentResults.length;
    return Math.round(avgAccuracy);
  };

  const calculateVocabularyScore = (): number => {
    const words = Object.values(userProgress.wordStats);
    if (words.length === 0) return 0;
    
    const mastered = words.filter(w => w.mastered).length;
    return Math.round((mastered / words.length) * 100);
  };

  const calculateReadingScore = (): number => {
    const results = userProgress.readingResults.slice(-10);
    if (results.length === 0) return 0;
    
    const avgAccuracy = results.reduce((sum, r) => sum + r.accuracy, 0) / results.length;
    return Math.round(avgAccuracy);
  };

  const resetProgress = async () => {
    await storageService.clearAll();
    setUserProgress(defaultProgress);
    setSettings(defaultSettings);
    setBrainScore(null);
  };

  return (
    <AppContext.Provider
      value={{
        userProgress,
        settings,
        brainScore,
        isLoading,
        updateProgress,
        updateSettings,
        addCognitiveResult,
        calculateBrainScore,
        resetProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
