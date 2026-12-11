import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { UserProgress, UserSettings, BrainScore } from '../types';

interface BrainOSDB extends DBSchema {
  progress: {
    key: string;
    value: UserProgress;
  };
  settings: {
    key: string;
    value: UserSettings;
  };
  brainScores: {
    key: string;
    value: BrainScore;
  };
}

const DB_NAME = 'BrainOS';
const DB_VERSION = 1;

class StorageService {
  private db: IDBPDatabase<BrainOSDB> | null = null;

  async init(): Promise<void> {
    if (this.db) return;

    this.db = await openDB<BrainOSDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('progress')) {
          db.createObjectStore('progress');
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings');
        }
        if (!db.objectStoreNames.contains('brainScores')) {
          db.createObjectStore('brainScores');
        }
      },
    });
  }

  async getProgress(): Promise<UserProgress | null> {
    await this.init();
    return this.db!.get('progress', 'user') || null;
  }

  async saveProgress(progress: UserProgress): Promise<void> {
    await this.init();
    await this.db!.put('progress', progress, 'user');
  }

  async getSettings(): Promise<UserSettings | null> {
    await this.init();
    return this.db!.get('settings', 'user') || null;
  }

  async saveSettings(settings: UserSettings): Promise<void> {
    await this.init();
    await this.db!.put('settings', settings, 'user');
  }

  async getBrainScores(): Promise<BrainScore[]> {
    await this.init();
    const scores = await this.db!.getAll('brainScores');
    return scores.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async addBrainScore(score: BrainScore): Promise<void> {
    await this.init();
    await this.db!.add('brainScores', score, score.timestamp.toISOString());
  }

  async clearAll(): Promise<void> {
    await this.init();
    await this.db!.clear('progress');
    await this.db!.clear('settings');
    await this.db!.clear('brainScores');
  }

  async exportData(): Promise<string> {
    await this.init();
    const progress = await this.getProgress();
    const settings = await this.getSettings();
    const brainScores = await this.getBrainScores();
    
    return JSON.stringify({
      progress,
      settings,
      brainScores,
      exportedAt: new Date().toISOString(),
    }, null, 2);
  }

  async importData(jsonData: string): Promise<void> {
    const data = JSON.parse(jsonData);
    
    if (data.progress) {
      await this.saveProgress(data.progress);
    }
    if (data.settings) {
      await this.saveSettings(data.settings);
    }
    if (data.brainScores && Array.isArray(data.brainScores)) {
      for (const score of data.brainScores) {
        await this.addBrainScore(score);
      }
    }
  }
}

export const storageService = new StorageService();
