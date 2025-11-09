import { Component } from '../engine/Component.js';

/**
 * MathTrackerComponent tracks math problem-solving progress for an entity.
 *
 * This component is typically attached to the player entity to track:
 * - Problems solved (correct and incorrect)
 * - Current score
 * - Difficulty level
 * - Performance metrics
 * - Streaks and achievements
 */
export class MathTrackerComponent extends Component {
  /**
   * Creates a new MathTrackerComponent.
   *
   * @param {Object} options - Configuration options
   * @param {number} [options.initialScore=0] - Starting score
   * @param {number} [options.initialDifficulty=1] - Starting difficulty level (1-6)
   * @param {number} [options.pointsPerCorrect=10] - Points awarded for correct answer
   * @param {number} [options.streakBonus=5] - Bonus points per streak multiplier
   */
  constructor(options = {}) {
    super('MathTrackerComponent');

    /**
     * Total number of problems attempted
     * @type {number}
     */
    this.totalProblems = 0;

    /**
     * Number of correct answers
     * @type {number}
     */
    this.correctAnswers = 0;

    /**
     * Number of wrong answers
     * @type {number}
     */
    this.wrongAnswers = 0;

    /**
     * Current score
     * @type {number}
     */
    this.score = options.initialScore !== undefined ? options.initialScore : 0;

    /**
     * Current difficulty level (1-6, corresponding to grade levels)
     * @type {number}
     */
    this.difficulty = options.initialDifficulty !== undefined ? options.initialDifficulty : 1;

    /**
     * Points awarded per correct answer
     * @type {number}
     */
    this.pointsPerCorrect = options.pointsPerCorrect !== undefined ? options.pointsPerCorrect : 10;

    /**
     * Bonus points per streak level
     * @type {number}
     */
    this.streakBonus = options.streakBonus !== undefined ? options.streakBonus : 5;

    /**
     * Current streak of correct answers
     * @type {number}
     */
    this.currentStreak = 0;

    /**
     * Best streak achieved
     * @type {number}
     */
    this.bestStreak = 0;

    /**
     * Performance by topic (addition, subtraction, multiplication, division)
     * @type {Map<string, Object>}
     */
    this.topicPerformance = new Map([
      ['addition', { total: 0, correct: 0 }],
      ['subtraction', { total: 0, correct: 0 }],
      ['multiplication', { total: 0, correct: 0 }],
      ['division', { total: 0, correct: 0 }],
    ]);

    /**
     * Recent problem history (last 20 problems)
     * @type {Array<Object>}
     */
    this.recentHistory = [];

    /**
     * Maximum history size
     * @type {number}
     * @private
     */
    this._maxHistorySize = 20;

    /**
     * Total time spent solving problems (seconds)
     * @type {number}
     */
    this.totalTime = 0;

    /**
     * Average time per problem (seconds)
     * @type {number}
     */
    this.averageTime = 0;

    /**
     * Achievements unlocked
     * @type {Set<string>}
     */
    this.achievements = new Set();

    /**
     * Event callbacks
     * @type {Map<string, Array<Function>>}
     * @private
     */
    this._eventCallbacks = new Map();
  }

  /**
   * Records a problem attempt.
   *
   * @param {Object} problem - The problem that was attempted
   * @param {string} problem.type - Problem type (addition, subtraction, etc.)
   * @param {number} problem.difficulty - Difficulty level
   * @param {boolean} isCorrect - Whether the answer was correct
   * @param {number} timeTaken - Time taken to solve (seconds)
   */
  recordAnswer(problem, isCorrect, timeTaken = 0) {
    this.totalProblems++;
    this.totalTime += timeTaken;
    this.averageTime = this.totalTime / this.totalProblems;

    // Update correct/wrong counts
    if (isCorrect) {
      this.correctAnswers++;
      this.currentStreak++;

      // Update best streak
      if (this.currentStreak > this.bestStreak) {
        this.bestStreak = this.currentStreak;
        this._checkStreakAchievements();
      }

      // Award points with streak bonus
      const streakMultiplier = Math.floor(this.currentStreak / 5);
      const points = this.pointsPerCorrect + (this.streakBonus * streakMultiplier);
      this.score += points;

      this._emit('correctAnswer', { problem, points, streak: this.currentStreak });
    } else {
      this.wrongAnswers++;
      this.currentStreak = 0;
      this._emit('wrongAnswer', { problem });
    }

    // Update topic performance
    if (problem.type) {
      const topicStats = this.topicPerformance.get(problem.type);
      if (topicStats) {
        topicStats.total++;
        if (isCorrect) {
          topicStats.correct++;
        }
      }
    }

    // Add to recent history
    this.recentHistory.push({
      problem: problem,
      correct: isCorrect,
      time: timeTaken,
      timestamp: Date.now(),
    });

    // Limit history size
    if (this.recentHistory.length > this._maxHistorySize) {
      this.recentHistory.shift();
    }

    // Check for achievements
    this._checkAchievements();

    // Emit general answer event
    this._emit('answerRecorded', {
      isCorrect,
      problem,
      timeTaken,
      totalProblems: this.totalProblems,
    });
  }

  /**
   * Gets the overall accuracy rate.
   *
   * @returns {number} Accuracy as a decimal (0-1)
   */
  getAccuracy() {
    if (this.totalProblems === 0) return 0;
    return this.correctAnswers / this.totalProblems;
  }

  /**
   * Gets the accuracy for a specific topic.
   *
   * @param {string} topic - The topic name
   * @returns {number} Accuracy as a decimal (0-1)
   */
  getTopicAccuracy(topic) {
    const stats = this.topicPerformance.get(topic);
    if (!stats || stats.total === 0) return 0;
    return stats.correct / stats.total;
  }

  /**
   * Gets the recent accuracy (last N problems).
   *
   * @param {number} count - Number of recent problems to consider
   * @returns {number} Recent accuracy as a decimal (0-1)
   */
  getRecentAccuracy(count = 10) {
    const recentCount = Math.min(count, this.recentHistory.length);
    if (recentCount === 0) return 0;

    const recent = this.recentHistory.slice(-recentCount);
    const correct = recent.filter(h => h.correct).length;
    return correct / recentCount;
  }

  /**
   * Sets the difficulty level.
   *
   * @param {number} difficulty - New difficulty level (1-6)
   */
  setDifficulty(difficulty) {
    const oldDifficulty = this.difficulty;
    this.difficulty = Math.max(1, Math.min(6, difficulty));

    if (this.difficulty !== oldDifficulty) {
      this._emit('difficultyChanged', {
        oldDifficulty,
        newDifficulty: this.difficulty,
      });
    }
  }

  /**
   * Adjusts difficulty based on recent performance.
   * Called by DifficultyManager.
   *
   * @param {number} recentAccuracy - Recent accuracy (0-1)
   */
  adjustDifficulty(recentAccuracy) {
    if (recentAccuracy > 0.85 && this.difficulty < 6) {
      this.setDifficulty(this.difficulty + 1);
    } else if (recentAccuracy < 0.5 && this.difficulty > 1) {
      this.setDifficulty(this.difficulty - 1);
    }
  }

  /**
   * Adds an achievement.
   *
   * @param {string} achievementId - ID of the achievement
   */
  addAchievement(achievementId) {
    if (!this.achievements.has(achievementId)) {
      this.achievements.add(achievementId);
      this._emit('achievementUnlocked', { achievementId });
    }
  }

  /**
   * Checks if an achievement has been unlocked.
   *
   * @param {string} achievementId - ID of the achievement
   * @returns {boolean} True if unlocked
   */
  hasAchievement(achievementId) {
    return this.achievements.has(achievementId);
  }

  /**
   * Checks for general achievements based on current stats.
   * @private
   */
  _checkAchievements() {
    // First correct answer
    if (this.correctAnswers === 1 && !this.hasAchievement('first_correct')) {
      this.addAchievement('first_correct');
    }

    // Milestones
    const milestones = [10, 25, 50, 100, 250, 500];
    for (const milestone of milestones) {
      if (this.correctAnswers === milestone && !this.hasAchievement(`correct_${milestone}`)) {
        this.addAchievement(`correct_${milestone}`);
      }
    }

    // Perfect accuracy achievements
    if (this.totalProblems >= 10 && this.getAccuracy() === 1.0) {
      if (!this.hasAchievement('perfect_10')) {
        this.addAchievement('perfect_10');
      }
    }

    // Topic mastery (90%+ accuracy with 20+ problems)
    for (const [topic, stats] of this.topicPerformance) {
      if (stats.total >= 20) {
        const accuracy = stats.correct / stats.total;
        if (accuracy >= 0.9 && !this.hasAchievement(`master_${topic}`)) {
          this.addAchievement(`master_${topic}`);
        }
      }
    }
  }

  /**
   * Checks for streak-based achievements.
   * @private
   */
  _checkStreakAchievements() {
    const streakMilestones = [5, 10, 15, 20, 25, 50];
    for (const milestone of streakMilestones) {
      if (this.currentStreak === milestone && !this.hasAchievement(`streak_${milestone}`)) {
        this.addAchievement(`streak_${milestone}`);
      }
    }
  }

  /**
   * Registers an event callback.
   *
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  on(event, callback) {
    if (!this._eventCallbacks.has(event)) {
      this._eventCallbacks.set(event, []);
    }
    this._eventCallbacks.get(event).push(callback);
  }

  /**
   * Emits an event.
   *
   * @param {string} event - Event name
   * @param {Object} data - Event data
   * @private
   */
  _emit(event, data) {
    const callbacks = this._eventCallbacks.get(event);
    if (callbacks) {
      callbacks.forEach(cb => cb(data));
    }
  }

  /**
   * Exports tracker data for saving.
   *
   * @returns {Object} Serializable tracker data
   */
  export() {
    return {
      totalProblems: this.totalProblems,
      correctAnswers: this.correctAnswers,
      wrongAnswers: this.wrongAnswers,
      score: this.score,
      difficulty: this.difficulty,
      currentStreak: this.currentStreak,
      bestStreak: this.bestStreak,
      topicPerformance: Object.fromEntries(this.topicPerformance),
      recentHistory: this.recentHistory,
      totalTime: this.totalTime,
      averageTime: this.averageTime,
      achievements: Array.from(this.achievements),
    };
  }

  /**
   * Imports tracker data from a save.
   *
   * @param {Object} data - Saved tracker data
   */
  import(data) {
    this.totalProblems = data.totalProblems || 0;
    this.correctAnswers = data.correctAnswers || 0;
    this.wrongAnswers = data.wrongAnswers || 0;
    this.score = data.score || 0;
    this.difficulty = data.difficulty || 1;
    this.currentStreak = data.currentStreak || 0;
    this.bestStreak = data.bestStreak || 0;
    this.totalTime = data.totalTime || 0;
    this.averageTime = data.averageTime || 0;
    this.recentHistory = data.recentHistory || [];

    if (data.topicPerformance) {
      this.topicPerformance = new Map(Object.entries(data.topicPerformance));
    }

    if (data.achievements) {
      this.achievements = new Set(data.achievements);
    }
  }

  /**
   * Resets all tracker data.
   */
  reset() {
    this.totalProblems = 0;
    this.correctAnswers = 0;
    this.wrongAnswers = 0;
    this.score = 0;
    this.difficulty = 1;
    this.currentStreak = 0;
    this.bestStreak = 0;
    this.totalTime = 0;
    this.averageTime = 0;
    this.recentHistory = [];
    this.achievements.clear();

    // Reset topic performance
    for (const [topic, stats] of this.topicPerformance) {
      stats.total = 0;
      stats.correct = 0;
    }

    this._emit('reset', {});
  }

  /**
   * Update method called each frame.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    // MathTrackerComponent is mostly passive, updated by events
    // No per-frame updates needed
  }

  /**
   * Cleanup when component is destroyed.
   */
  destroy() {
    super.destroy();
    this._eventCallbacks.clear();
    this.recentHistory = [];
    this.topicPerformance.clear();
    this.achievements.clear();
  }
}
