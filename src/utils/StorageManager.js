/**
 * StorageManager.js - localStorage wrapper for game persistence
 *
 * Handles:
 * - Game progress saving/loading
 * - Settings persistence
 * - Error handling for storage failures
 * - Data validation
 * - Storage quota management
 */

export class StorageManager {
  constructor(namespace = 'gorillaTagFun') {
    this.namespace = namespace;
    this.isAvailable = this.checkStorageAvailable();
    this.memoryCache = new Map(); // Fallback for when localStorage unavailable
  }

  /**
   * Check if localStorage is available
   */
  checkStorageAvailable() {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.warn('localStorage is not available, using memory cache fallback');
      return false;
    }
  }

  /**
   * Get namespaced key
   */
  getKey(key) {
    return `${this.namespace}_${key}`;
  }

  /**
   * Save data to storage
   */
  save(key, data) {
    const namespacedKey = this.getKey(key);

    try {
      const serialized = JSON.stringify({
        version: '1.0.0',
        timestamp: Date.now(),
        data: data
      });

      if (this.isAvailable) {
        localStorage.setItem(namespacedKey, serialized);
      } else {
        this.memoryCache.set(namespacedKey, serialized);
      }

      return true;
    } catch (error) {
      console.error(`Failed to save ${key}:`, error);

      // Handle quota exceeded error
      if (error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded, attempting cleanup...');
        this.cleanup();

        // Try again after cleanup
        try {
          if (this.isAvailable) {
            localStorage.setItem(namespacedKey, JSON.stringify({ data }));
          }
          return true;
        } catch (retryError) {
          console.error('Failed to save after cleanup:', retryError);
        }
      }

      return false;
    }
  }

  /**
   * Load data from storage
   */
  load(key) {
    const namespacedKey = this.getKey(key);

    try {
      let serialized;

      if (this.isAvailable) {
        serialized = localStorage.getItem(namespacedKey);
      } else {
        serialized = this.memoryCache.get(namespacedKey);
      }

      if (!serialized) {
        return null;
      }

      const parsed = JSON.parse(serialized);

      // Handle legacy data without wrapper
      if (parsed.data !== undefined) {
        return parsed.data;
      }

      return parsed;
    } catch (error) {
      console.error(`Failed to load ${key}:`, error);
      return null;
    }
  }

  /**
   * Remove data from storage
   */
  remove(key) {
    const namespacedKey = this.getKey(key);

    try {
      if (this.isAvailable) {
        localStorage.removeItem(namespacedKey);
      } else {
        this.memoryCache.delete(namespacedKey);
      }
      return true;
    } catch (error) {
      console.error(`Failed to remove ${key}:`, error);
      return false;
    }
  }

  /**
   * Check if key exists
   */
  has(key) {
    const namespacedKey = this.getKey(key);

    if (this.isAvailable) {
      return localStorage.getItem(namespacedKey) !== null;
    } else {
      return this.memoryCache.has(namespacedKey);
    }
  }

  /**
   * Clear all game data
   */
  clear() {
    try {
      if (this.isAvailable) {
        // Only remove keys with our namespace
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key.startsWith(this.namespace)) {
            localStorage.removeItem(key);
          }
        });
      } else {
        this.memoryCache.clear();
      }
      return true;
    } catch (error) {
      console.error('Failed to clear storage:', error);
      return false;
    }
  }

  /**
   * Get storage size in bytes
   */
  getStorageSize() {
    if (!this.isAvailable) {
      return 0;
    }

    let size = 0;
    const keys = Object.keys(localStorage);

    keys.forEach(key => {
      if (key.startsWith(this.namespace)) {
        const value = localStorage.getItem(key);
        size += key.length + (value?.length || 0);
      }
    });

    return size;
  }

  /**
   * Cleanup old or unnecessary data
   */
  cleanup() {
    if (!this.isAvailable) {
      return;
    }

    console.log('Running storage cleanup...');

    const now = Date.now();
    const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days

    const keys = Object.keys(localStorage);

    keys.forEach(key => {
      if (!key.startsWith(this.namespace)) {
        return;
      }

      try {
        const value = localStorage.getItem(key);
        const parsed = JSON.parse(value);

        // Remove old data
        if (parsed.timestamp && (now - parsed.timestamp) > maxAge) {
          console.log(`Removing old data: ${key}`);
          localStorage.removeItem(key);
        }
      } catch (error) {
        // Invalid JSON, remove it
        console.log(`Removing invalid data: ${key}`);
        localStorage.removeItem(key);
      }
    });
  }

  /**
   * Export all game data as JSON
   */
  exportData() {
    const data = {};
    const keys = this.isAvailable ? Object.keys(localStorage) : Array.from(this.memoryCache.keys());

    keys.forEach(key => {
      if (key.startsWith(this.namespace)) {
        const shortKey = key.replace(`${this.namespace}_`, '');
        data[shortKey] = this.load(shortKey);
      }
    });

    return data;
  }

  /**
   * Import game data from JSON
   */
  importData(data) {
    try {
      Object.entries(data).forEach(([key, value]) => {
        this.save(key, value);
      });
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * Save game progress
   */
  saveGameProgress(progress) {
    return this.save('gameProgress', {
      version: '1.0.0',
      lastPlayed: Date.now(),
      currentLevel: progress.currentLevel || 'tutorial',
      levelsUnlocked: progress.levelsUnlocked || ['tutorial'],
      levelsCompleted: progress.levelsCompleted || [],
      overallProgress: progress.overallProgress || {
        totalProblems: 0,
        correctAnswers: 0,
        totalPlayTime: 0,
        highestStreak: 0
      },
      mathProgress: progress.mathProgress || {
        addition: { total: 0, correct: 0 },
        subtraction: { total: 0, correct: 0 },
        multiplication: { total: 0, correct: 0 },
        division: { total: 0, correct: 0 }
      },
      achievements: progress.achievements || [],
      settings: progress.settings || {}
    });
  }

  /**
   * Load game progress
   */
  loadGameProgress() {
    return this.load('gameProgress');
  }

  /**
   * Save game settings
   */
  saveGameSettings(settings) {
    return this.save('gameSettings', settings);
  }

  /**
   * Load game settings
   */
  loadGameSettings() {
    return this.load('gameSettings');
  }

  /**
   * Update level progress
   */
  updateLevelProgress(levelId, completed = false) {
    const progress = this.loadGameProgress() || {
      levelsUnlocked: ['tutorial'],
      levelsCompleted: []
    };

    if (completed && !progress.levelsCompleted.includes(levelId)) {
      progress.levelsCompleted.push(levelId);

      // Unlock next level
      const levelOrder = ['tutorial', 'level-1', 'level-2'];
      const currentIndex = levelOrder.indexOf(levelId);
      if (currentIndex >= 0 && currentIndex < levelOrder.length - 1) {
        const nextLevel = levelOrder[currentIndex + 1];
        if (!progress.levelsUnlocked.includes(nextLevel)) {
          progress.levelsUnlocked.push(nextLevel);
        }
      }
    }

    progress.currentLevel = levelId;
    this.saveGameProgress(progress);

    return progress;
  }

  /**
   * Update math progress
   */
  updateMathProgress(topic, isCorrect) {
    const progress = this.loadGameProgress() || {
      mathProgress: {},
      overallProgress: {
        totalProblems: 0,
        correctAnswers: 0
      }
    };

    // Initialize topic if needed
    if (!progress.mathProgress[topic]) {
      progress.mathProgress[topic] = { total: 0, correct: 0 };
    }

    // Update topic stats
    progress.mathProgress[topic].total++;
    if (isCorrect) {
      progress.mathProgress[topic].correct++;
    }

    // Update overall stats
    progress.overallProgress.totalProblems++;
    if (isCorrect) {
      progress.overallProgress.correctAnswers++;
    }

    this.saveGameProgress(progress);

    return progress;
  }

  /**
   * Update streak
   */
  updateStreak(currentStreak) {
    const progress = this.loadGameProgress() || {
      overallProgress: {
        highestStreak: 0
      }
    };

    if (currentStreak > (progress.overallProgress.highestStreak || 0)) {
      progress.overallProgress.highestStreak = currentStreak;
      this.saveGameProgress(progress);
    }

    return progress;
  }

  /**
   * Add play time
   */
  addPlayTime(seconds) {
    const progress = this.loadGameProgress() || {
      overallProgress: {
        totalPlayTime: 0
      }
    };

    progress.overallProgress.totalPlayTime = (progress.overallProgress.totalPlayTime || 0) + seconds;
    this.saveGameProgress(progress);

    return progress;
  }

  /**
   * Unlock achievement
   */
  unlockAchievement(achievementId) {
    const progress = this.loadGameProgress() || {
      achievements: []
    };

    if (!progress.achievements) {
      progress.achievements = [];
    }

    const existing = progress.achievements.find(a => a.id === achievementId);
    if (!existing) {
      progress.achievements.push({
        id: achievementId,
        unlockedAt: Date.now()
      });
      this.saveGameProgress(progress);
    }

    return progress;
  }
}

export default StorageManager;
