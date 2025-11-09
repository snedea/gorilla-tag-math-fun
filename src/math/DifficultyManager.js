/**
 * DifficultyManager.js
 *
 * Adaptive difficulty algorithm that adjusts based on player performance.
 * Tracks per-topic difficulty to ensure appropriate challenge level.
 */

class DifficultyManager {
  constructor(initialLevel = 1) {
    // Overall difficulty level (1-6 representing grades)
    this.currentLevel = Math.max(1, Math.min(6, initialLevel));

    // Per-topic difficulty levels
    this.topicLevels = {
      addition: initialLevel,
      subtraction: initialLevel,
      multiplication: Math.max(1, initialLevel - 1), // Slightly easier
      division: Math.max(1, initialLevel - 1)
    };

    // Configuration
    this.config = {
      minLevel: 1,
      maxLevel: 6,
      increaseThreshold: 0.85, // 85% accuracy to increase
      decreaseThreshold: 0.50, // Below 50% to decrease
      adjustmentStep: 0.5,     // How much to adjust
      minProblemsBeforeAdjust: 5 // Need this many problems before adjusting
    };

    // Track recent performance
    this.performanceHistory = {
      overall: [],
      addition: [],
      subtraction: [],
      multiplication: [],
      division: []
    };
  }

  /**
   * Get current overall difficulty level
   * @returns {number} Current level (1-6)
   */
  getCurrentLevel() {
    return Math.round(this.currentLevel);
  }

  /**
   * Set overall difficulty level
   * @param {number} level - New difficulty level (1-6)
   */
  setLevel(level) {
    this.currentLevel = Math.max(
      this.config.minLevel,
      Math.min(this.config.maxLevel, level)
    );

    // Also update topic levels
    for (const topic in this.topicLevels) {
      this.topicLevels[topic] = this.currentLevel;
    }
  }

  /**
   * Get difficulty level for a specific topic
   * @param {string} topic - Topic name (addition, subtraction, etc.)
   * @returns {number} Topic difficulty level (1-6)
   */
  getTopicDifficulty(topic) {
    if (!this.topicLevels[topic]) {
      return this.getCurrentLevel();
    }
    return Math.round(this.topicLevels[topic]);
  }

  /**
   * Adjust overall difficulty based on performance
   * @param {Object} performance - Performance metrics
   * @param {number} performance.recentAccuracy - Accuracy of last N problems (0-1)
   * @param {number} performance.problemCount - Number of problems completed
   */
  adjustDifficulty(performance) {
    const { recentAccuracy, problemCount = 0 } = performance;

    // Need minimum problems before adjusting
    if (problemCount < this.config.minProblemsBeforeAdjust) {
      return;
    }

    // Track performance
    this.performanceHistory.overall.push(recentAccuracy);
    if (this.performanceHistory.overall.length > 20) {
      this.performanceHistory.overall.shift();
    }

    // Adjust based on thresholds
    if (recentAccuracy > this.config.increaseThreshold && this.currentLevel < this.config.maxLevel) {
      // Player is excelling, increase difficulty
      this.currentLevel = Math.min(
        this.config.maxLevel,
        this.currentLevel + this.config.adjustmentStep
      );
    } else if (recentAccuracy < this.config.decreaseThreshold && this.currentLevel > this.config.minLevel) {
      // Player is struggling, decrease difficulty
      this.currentLevel = Math.max(
        this.config.minLevel,
        this.currentLevel - this.config.adjustmentStep
      );
    }
  }

  /**
   * Adjust difficulty for a specific topic
   * @param {string} topic - Topic name
   * @param {Object} performance - Performance metrics for this topic
   * @param {number} performance.recentAccuracy - Recent accuracy (0-1)
   * @param {number} performance.problemCount - Problems completed
   */
  adjustTopicDifficulty(topic, performance) {
    if (!this.topicLevels[topic]) {
      this.topicLevels[topic] = this.currentLevel;
    }

    const { recentAccuracy, problemCount = 0 } = performance;

    // Need minimum problems before adjusting
    if (problemCount < this.config.minProblemsBeforeAdjust) {
      return;
    }

    // Track performance
    if (!this.performanceHistory[topic]) {
      this.performanceHistory[topic] = [];
    }
    this.performanceHistory[topic].push(recentAccuracy);
    if (this.performanceHistory[topic].length > 20) {
      this.performanceHistory[topic].shift();
    }

    // Adjust topic difficulty
    let topicLevel = this.topicLevels[topic];

    if (recentAccuracy > this.config.increaseThreshold && topicLevel < this.config.maxLevel) {
      topicLevel = Math.min(
        this.config.maxLevel,
        topicLevel + this.config.adjustmentStep
      );
    } else if (recentAccuracy < this.config.decreaseThreshold && topicLevel > this.config.minLevel) {
      topicLevel = Math.max(
        this.config.minLevel,
        topicLevel - this.config.adjustmentStep
      );
    }

    this.topicLevels[topic] = topicLevel;

    // Update overall level to be average of topic levels
    this.updateOverallLevel();
  }

  /**
   * Update overall level based on topic levels
   */
  updateOverallLevel() {
    const topics = Object.keys(this.topicLevels);
    const sum = topics.reduce((acc, topic) => acc + this.topicLevels[topic], 0);
    const avg = sum / topics.length;

    // Only update if significantly different
    if (Math.abs(avg - this.currentLevel) > 0.3) {
      this.currentLevel = avg;
    }
  }

  /**
   * Get performance summary
   * @returns {Object} Performance statistics
   */
  getPerformanceSummary() {
    const summary = {
      currentLevel: this.getCurrentLevel(),
      topicLevels: {}
    };

    for (const topic in this.topicLevels) {
      const history = this.performanceHistory[topic] || [];
      const recentAccuracy = history.length > 0
        ? history.reduce((a, b) => a + b, 0) / history.length
        : 0;

      summary.topicLevels[topic] = {
        level: this.getTopicDifficulty(topic),
        recentAccuracy: recentAccuracy,
        problemsSolved: history.length
      };
    }

    return summary;
  }

  /**
   * Reset difficulty to initial level
   * @param {number} level - Level to reset to (default: 1)
   */
  reset(level = 1) {
    this.currentLevel = level;
    for (const topic in this.topicLevels) {
      this.topicLevels[topic] = level;
    }
    this.performanceHistory = {
      overall: [],
      addition: [],
      subtraction: [],
      multiplication: [],
      division: []
    };
  }

  /**
   * Export state for saving
   * @returns {Object} Serializable state
   */
  toJSON() {
    return {
      currentLevel: this.currentLevel,
      topicLevels: { ...this.topicLevels },
      performanceHistory: {
        overall: [...this.performanceHistory.overall],
        addition: [...this.performanceHistory.addition],
        subtraction: [...this.performanceHistory.subtraction],
        multiplication: [...this.performanceHistory.multiplication],
        division: [...this.performanceHistory.division]
      }
    };
  }

  /**
   * Import state from saved data
   * @param {Object} data - Saved state
   */
  fromJSON(data) {
    if (!data) return;

    if (typeof data.currentLevel === 'number') {
      this.currentLevel = data.currentLevel;
    }

    if (data.topicLevels) {
      this.topicLevels = { ...this.topicLevels, ...data.topicLevels };
    }

    if (data.performanceHistory) {
      this.performanceHistory = {
        overall: [...(data.performanceHistory.overall || [])],
        addition: [...(data.performanceHistory.addition || [])],
        subtraction: [...(data.performanceHistory.subtraction || [])],
        multiplication: [...(data.performanceHistory.multiplication || [])],
        division: [...(data.performanceHistory.division || [])]
      };
    }
  }
}

export default DifficultyManager;
