/**
 * ProgressTracker.js
 *
 * Tracks player performance over time, including:
 * - Per-topic statistics
 * - Achievements
 * - Streaks
 * - localStorage persistence
 */

class ProgressTracker {
  constructor() {
    this.storageKey = 'gorilla_tag_math_progress';

    // Overall statistics
    this.stats = {
      totalProblems: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      overallAccuracy: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalPlayTime: 0, // Seconds
      lastPlayed: null
    };

    // Per-topic statistics
    this.topicStats = {
      addition: { total: 0, correct: 0, accuracy: 0, avgTime: 0 },
      subtraction: { total: 0, correct: 0, accuracy: 0, avgTime: 0 },
      multiplication: { total: 0, correct: 0, accuracy: 0, avgTime: 0 },
      division: { total: 0, correct: 0, accuracy: 0, avgTime: 0 }
    };

    // Recent history (last 20 problems for adaptive difficulty)
    this.recentHistory = [];

    // Achievements
    this.achievements = [];

    // Achievement definitions
    this.achievementDefs = {
      first_correct: { name: 'First Steps', description: 'Answer your first problem correctly' },
      streak_5: { name: 'On Fire', description: 'Get 5 correct answers in a row' },
      streak_10: { name: 'Unstoppable', description: 'Get 10 correct answers in a row' },
      streak_20: { name: 'Math Wizard', description: 'Get 20 correct answers in a row' },
      master_addition: { name: 'Addition Master', description: 'Answer 50 addition problems correctly' },
      master_subtraction: { name: 'Subtraction Master', description: 'Answer 50 subtraction problems correctly' },
      master_multiplication: { name: 'Multiplication Master', description: 'Answer 50 multiplication problems correctly' },
      master_division: { name: 'Division Master', description: 'Answer 50 division problems correctly' },
      perfect_10: { name: 'Perfect 10', description: 'Answer 10 problems in a row without mistakes' },
      speed_demon: { name: 'Speed Demon', description: 'Answer a problem in under 3 seconds' },
      century: { name: 'Century Club', description: 'Answer 100 problems total' },
      accuracy_master: { name: 'Accuracy Master', description: 'Maintain 90% accuracy over 50 problems' }
    };

    // Session tracking
    this.sessionStartTime = null;
  }

  /**
   * Record an answer
   * @param {Object} problem - The problem that was answered
   * @param {boolean} isCorrect - Whether the answer was correct
   * @param {number} timeTaken - Time taken in seconds
   */
  recordAnswer(problem, isCorrect, timeTaken) {
    // Update overall stats
    this.stats.totalProblems++;
    if (isCorrect) {
      this.stats.correctAnswers++;
      this.stats.currentStreak++;
      this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.currentStreak);
    } else {
      this.stats.wrongAnswers++;
      this.stats.currentStreak = 0;
    }
    this.stats.overallAccuracy = this.stats.correctAnswers / this.stats.totalProblems;

    // Update topic stats
    const topic = problem.type;
    if (this.topicStats[topic]) {
      this.topicStats[topic].total++;
      if (isCorrect) {
        this.topicStats[topic].correct++;
      }
      this.topicStats[topic].accuracy = this.topicStats[topic].correct / this.topicStats[topic].total;

      // Update average time (rolling average)
      const currentAvg = this.topicStats[topic].avgTime || 0;
      const count = this.topicStats[topic].total;
      this.topicStats[topic].avgTime = (currentAvg * (count - 1) + timeTaken) / count;
    }

    // Add to recent history
    this.recentHistory.push({
      problemId: problem.id || Date.now(),
      topic: topic,
      correct: isCorrect,
      time: timeTaken,
      timestamp: Date.now()
    });

    // Keep only last 20
    if (this.recentHistory.length > 20) {
      this.recentHistory.shift();
    }

    // Check for achievements
    this.checkAchievements(timeTaken);

    // Update last played
    this.stats.lastPlayed = Date.now();

    // Auto-save
    this.save();
  }

  /**
   * Get accuracy for a topic or overall
   * @param {string} topic - Topic name or null for overall
   * @returns {number} Accuracy (0-1)
   */
  getAccuracy(topic = null) {
    if (topic && this.topicStats[topic]) {
      return this.topicStats[topic].accuracy;
    }
    return this.stats.overallAccuracy;
  }

  /**
   * Get recent accuracy (last N problems)
   * @param {number} count - Number of recent problems to consider
   * @param {string} topic - Optional topic filter
   * @returns {number} Accuracy (0-1)
   */
  getRecentAccuracy(count, topic = null) {
    let recentProblems = [...this.recentHistory];

    // Filter by topic if specified
    if (topic) {
      recentProblems = recentProblems.filter(p => p.topic === topic);
    }

    // Get last N problems
    recentProblems = recentProblems.slice(-count);

    if (recentProblems.length === 0) {
      return 0;
    }

    const correct = recentProblems.filter(p => p.correct).length;
    return correct / recentProblems.length;
  }

  /**
   * Get current streak
   * @returns {number} Current streak count
   */
  getCurrentStreak() {
    return this.stats.currentStreak;
  }

  /**
   * Get best streak
   * @returns {number} Best streak count
   */
  getBestStreak() {
    return this.stats.bestStreak;
  }

  /**
   * Get topic statistics
   * @param {string} topic - Topic name
   * @returns {Object} Topic stats
   */
  getTopicStats(topic) {
    return this.topicStats[topic] || null;
  }

  /**
   * Get all statistics
   * @returns {Object} All stats
   */
  getAllStats() {
    return {
      ...this.stats,
      topicStats: { ...this.topicStats },
      achievements: [...this.achievements]
    };
  }

  /**
   * Check and unlock achievements
   * @param {number} lastAnswerTime - Time taken for last answer
   */
  checkAchievements(lastAnswerTime) {
    const unlocked = [];

    // First correct answer
    if (this.stats.correctAnswers === 1 && !this.hasAchievement('first_correct')) {
      unlocked.push(this.unlockAchievement('first_correct'));
    }

    // Streak achievements
    if (this.stats.currentStreak === 5 && !this.hasAchievement('streak_5')) {
      unlocked.push(this.unlockAchievement('streak_5'));
    }
    if (this.stats.currentStreak === 10 && !this.hasAchievement('streak_10')) {
      unlocked.push(this.unlockAchievement('streak_10'));
    }
    if (this.stats.currentStreak === 20 && !this.hasAchievement('streak_20')) {
      unlocked.push(this.unlockAchievement('streak_20'));
    }

    // Topic mastery
    for (const topic in this.topicStats) {
      const achievementId = `master_${topic}`;
      if (this.topicStats[topic].correct >= 50 && !this.hasAchievement(achievementId)) {
        unlocked.push(this.unlockAchievement(achievementId));
      }
    }

    // Speed demon
    if (lastAnswerTime < 3 && !this.hasAchievement('speed_demon')) {
      unlocked.push(this.unlockAchievement('speed_demon'));
    }

    // Century club
    if (this.stats.totalProblems === 100 && !this.hasAchievement('century')) {
      unlocked.push(this.unlockAchievement('century'));
    }

    // Accuracy master
    if (this.stats.totalProblems >= 50 && this.stats.overallAccuracy >= 0.9 && !this.hasAchievement('accuracy_master')) {
      unlocked.push(this.unlockAchievement('accuracy_master'));
    }

    return unlocked.filter(a => a !== null);
  }

  /**
   * Check if achievement is unlocked
   * @param {string} achievementId - Achievement ID
   * @returns {boolean} True if unlocked
   */
  hasAchievement(achievementId) {
    return this.achievements.some(a => a.id === achievementId);
  }

  /**
   * Unlock an achievement
   * @param {string} achievementId - Achievement ID
   * @returns {Object} Achievement object or null
   */
  unlockAchievement(achievementId) {
    if (this.hasAchievement(achievementId)) {
      return null;
    }

    const def = this.achievementDefs[achievementId];
    if (!def) {
      return null;
    }

    const achievement = {
      id: achievementId,
      name: def.name,
      description: def.description,
      unlockedAt: Date.now()
    };

    this.achievements.push(achievement);
    return achievement;
  }

  /**
   * Get all achievements
   * @returns {Array} Array of unlocked achievements
   */
  getAchievements() {
    return [...this.achievements];
  }

  /**
   * Start a play session
   */
  startSession() {
    this.sessionStartTime = Date.now();
  }

  /**
   * End a play session
   */
  endSession() {
    if (this.sessionStartTime) {
      const sessionTime = (Date.now() - this.sessionStartTime) / 1000;
      this.stats.totalPlayTime += sessionTime;
      this.sessionStartTime = null;
      this.save();
    }
  }

  /**
   * Save progress to localStorage
   */
  save() {
    try {
      const data = {
        version: '1.0.0',
        stats: { ...this.stats },
        topicStats: { ...this.topicStats },
        recentHistory: [...this.recentHistory],
        achievements: [...this.achievements]
      };

      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('Failed to save progress:', error);
      return false;
    }
  }

  /**
   * Load progress from localStorage
   */
  load() {
    try {
      const data = localStorage.getItem(this.storageKey);
      if (!data) {
        return false;
      }

      const parsed = JSON.parse(data);

      // Restore stats
      if (parsed.stats) {
        this.stats = { ...this.stats, ...parsed.stats };
      }

      // Restore topic stats
      if (parsed.topicStats) {
        this.topicStats = { ...this.topicStats, ...parsed.topicStats };
      }

      // Restore recent history
      if (parsed.recentHistory) {
        this.recentHistory = [...parsed.recentHistory];
      }

      // Restore achievements
      if (parsed.achievements) {
        this.achievements = [...parsed.achievements];
      }

      return true;
    } catch (error) {
      console.error('Failed to load progress:', error);
      return false;
    }
  }

  /**
   * Reset all progress
   */
  reset() {
    this.stats = {
      totalProblems: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      overallAccuracy: 0,
      currentStreak: 0,
      bestStreak: 0,
      totalPlayTime: 0,
      lastPlayed: null
    };

    this.topicStats = {
      addition: { total: 0, correct: 0, accuracy: 0, avgTime: 0 },
      subtraction: { total: 0, correct: 0, accuracy: 0, avgTime: 0 },
      multiplication: { total: 0, correct: 0, accuracy: 0, avgTime: 0 },
      division: { total: 0, correct: 0, accuracy: 0, avgTime: 0 }
    };

    this.recentHistory = [];
    this.achievements = [];
    this.sessionStartTime = null;

    // Clear localStorage
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Failed to clear storage:', error);
    }
  }

  /**
   * Export progress as JSON
   * @returns {Object} Exportable data
   */
  export() {
    return {
      version: '1.0.0',
      exportedAt: Date.now(),
      stats: { ...this.stats },
      topicStats: { ...this.topicStats },
      recentHistory: [...this.recentHistory],
      achievements: [...this.achievements]
    };
  }

  /**
   * Import progress from JSON
   * @param {Object} data - Imported data
   */
  import(data) {
    if (!data || data.version !== '1.0.0') {
      console.error('Invalid import data');
      return false;
    }

    if (data.stats) {
      this.stats = { ...this.stats, ...data.stats };
    }

    if (data.topicStats) {
      this.topicStats = { ...this.topicStats, ...data.topicStats };
    }

    if (data.recentHistory) {
      this.recentHistory = [...data.recentHistory];
    }

    if (data.achievements) {
      this.achievements = [...data.achievements];
    }

    this.save();
    return true;
  }
}

export default ProgressTracker;
