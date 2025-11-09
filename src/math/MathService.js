/**
 * MathService.js
 *
 * Central hub for math problem generation, validation, and coordination.
 * Integrates ProblemGenerator, DifficultyManager, and ProgressTracker
 * to provide adaptive math challenges.
 */

import ProblemGenerator from './ProblemGenerator.js';
import DifficultyManager from './DifficultyManager.js';
import ProgressTracker from './ProgressTracker.js';

class MathService {
  constructor(initialDifficulty = 1) {
    this.generator = new ProblemGenerator();
    this.difficultyManager = new DifficultyManager(initialDifficulty);
    this.progressTracker = new ProgressTracker();

    // Active problems (prevent duplicates)
    this.activeProblems = new Map();
    this.problemHistory = [];
    this.maxHistorySize = 50;

    // Event listeners
    this.eventListeners = {
      problemSolved: [],
      difficultyAdjusted: [],
      achievementUnlocked: []
    };

    // Configuration
    this.config = {
      timeLimit: 30, // Default time limit in seconds
      timeLimitsByGrade: {
        1: 30,
        2: 25,
        3: 20,
        4: 20,
        5: 15,
        6: 15
      },
      preventDuplicates: true,
      duplicateCheckCount: 10 // Check last 10 problems
    };

    // Load saved progress
    this.progressTracker.load();

    // Restore difficulty from progress
    const savedDifficulty = this.getSuggestedDifficulty();
    if (savedDifficulty) {
      this.difficultyManager.setLevel(savedDifficulty);
    }
  }

  /**
   * Generate a new math problem
   * @param {number} gradeLevel - Optional specific grade level (1-6)
   * @param {string} type - Optional specific problem type
   * @returns {Object} Problem object
   */
  generateProblem(gradeLevel = null, type = null) {
    // Use current difficulty if not specified
    const difficulty = gradeLevel || this.difficultyManager.getCurrentLevel();

    // Generate problem
    let problem;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      if (type) {
        problem = this.generator.generateByType(type, difficulty);
      } else {
        problem = this.generator.generateMixed(difficulty);
      }
      attempts++;
    } while (
      this.config.preventDuplicates &&
      this.isDuplicate(problem) &&
      attempts < maxAttempts
    );

    // Validate problem
    if (!this.generator.validateProblem(problem)) {
      console.error('Generated invalid problem:', problem);
      // Fallback to simple addition
      problem = this.generator.generateAddition(1);
    }

    // Add metadata
    problem.id = this.generateProblemId();
    problem.difficulty = difficulty;
    problem.timeLimit = this.config.timeLimitsByGrade[difficulty] || this.config.timeLimit;
    problem.displayText = this.formatProblemText(problem);
    problem.createdAt = Date.now();

    // Store as active problem
    this.activeProblems.set(problem.id, problem);

    // Add to history
    this.addToHistory(problem);

    return problem;
  }

  /**
   * Check if a problem is a duplicate of recent problems
   * @param {Object} problem - Problem to check
   * @returns {boolean} True if duplicate
   */
  isDuplicate(problem) {
    const recentProblems = this.problemHistory.slice(-this.config.duplicateCheckCount);

    return recentProblems.some(p =>
      p.type === problem.type &&
      p.operands[0] === problem.operands[0] &&
      p.operands[1] === problem.operands[1]
    );
  }

  /**
   * Add problem to history
   * @param {Object} problem - Problem to add
   */
  addToHistory(problem) {
    this.problemHistory.push({
      type: problem.type,
      operands: [...problem.operands],
      timestamp: Date.now()
    });

    if (this.problemHistory.length > this.maxHistorySize) {
      this.problemHistory.shift();
    }
  }

  /**
   * Format problem as display text
   * @param {Object} problem - Problem object
   * @returns {string} Formatted text
   */
  formatProblemText(problem) {
    const [a, b] = problem.operands;
    return `${a} ${problem.operator} ${b} = ?`;
  }

  /**
   * Check an answer
   * @param {string} problemId - Problem ID
   * @param {number} answer - Player's answer
   * @returns {Object} Result object
   */
  checkAnswer(problemId, answer) {
    const problem = this.activeProblems.get(problemId);

    if (!problem) {
      return {
        valid: false,
        error: 'Problem not found'
      };
    }

    // Calculate time taken
    const timeTaken = (Date.now() - problem.createdAt) / 1000;

    // Check if answer is correct
    const isCorrect = Math.round(answer) === Math.round(problem.answer);

    // Record in progress tracker
    this.progressTracker.recordAnswer(problem, isCorrect, timeTaken);

    // Update difficulty based on performance
    this.updateDifficulty(problem.type);

    // Remove from active problems
    this.activeProblems.delete(problemId);

    // Emit event
    this.emit('problemSolved', {
      problem,
      isCorrect,
      timeTaken,
      correctAnswer: problem.answer,
      playerAnswer: answer
    });

    // Check for achievements
    const newAchievements = this.progressTracker.checkAchievements(timeTaken);
    if (newAchievements.length > 0) {
      newAchievements.forEach(achievement => {
        this.emit('achievementUnlocked', achievement);
      });
    }

    return {
      valid: true,
      correct: isCorrect,
      correctAnswer: problem.answer,
      timeTaken: timeTaken,
      streak: this.progressTracker.getCurrentStreak(),
      achievements: newAchievements
    };
  }

  /**
   * Update difficulty based on recent performance
   * @param {string} topic - Topic to update (or overall if null)
   */
  updateDifficulty(topic = null) {
    if (topic) {
      // Update topic-specific difficulty
      const topicStats = this.progressTracker.getTopicStats(topic);
      if (topicStats && topicStats.total >= 5) {
        const recentAccuracy = this.progressTracker.getRecentAccuracy(10, topic);
        this.difficultyManager.adjustTopicDifficulty(topic, {
          recentAccuracy,
          problemCount: topicStats.total
        });
      }
    }

    // Update overall difficulty
    const recentAccuracy = this.progressTracker.getRecentAccuracy(10);
    const totalProblems = this.progressTracker.getAllStats().totalProblems;

    const oldLevel = this.difficultyManager.getCurrentLevel();
    this.difficultyManager.adjustDifficulty({
      recentAccuracy,
      problemCount: totalProblems
    });
    const newLevel = this.difficultyManager.getCurrentLevel();

    // Emit event if difficulty changed
    if (oldLevel !== newLevel) {
      this.emit('difficultyAdjusted', {
        oldLevel,
        newLevel,
        accuracy: recentAccuracy
      });
    }
  }

  /**
   * Get a problem by ID
   * @param {string} problemId - Problem ID
   * @returns {Object} Problem object or null
   */
  getProblemById(problemId) {
    return this.activeProblems.get(problemId) || null;
  }

  /**
   * Get current difficulty level
   * @returns {number} Current difficulty (1-6)
   */
  getCurrentDifficulty() {
    return this.difficultyManager.getCurrentLevel();
  }

  /**
   * Get difficulty for a specific topic
   * @param {string} topic - Topic name
   * @returns {number} Topic difficulty (1-6)
   */
  getTopicDifficulty(topic) {
    return this.difficultyManager.getTopicDifficulty(topic);
  }

  /**
   * Get suggested difficulty based on overall performance
   * @returns {number} Suggested difficulty level
   */
  getSuggestedDifficulty() {
    const stats = this.progressTracker.getAllStats();

    if (stats.totalProblems === 0) {
      return 1; // Start at grade 1
    }

    const accuracy = stats.overallAccuracy;

    // Suggest based on accuracy
    if (accuracy > 0.9 && stats.totalProblems > 20) {
      return Math.min(6, this.difficultyManager.getCurrentLevel() + 1);
    } else if (accuracy < 0.6 && stats.totalProblems > 10) {
      return Math.max(1, this.difficultyManager.getCurrentLevel() - 1);
    }

    return this.difficultyManager.getCurrentLevel();
  }

  /**
   * Get progress statistics
   * @returns {Object} Progress stats
   */
  getProgress() {
    return this.progressTracker.getAllStats();
  }

  /**
   * Get performance summary
   * @returns {Object} Performance summary
   */
  getPerformanceSummary() {
    return this.difficultyManager.getPerformanceSummary();
  }

  /**
   * Generate unique problem ID
   * @returns {string} Unique ID
   */
  generateProblemId() {
    return `problem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Start a play session
   */
  startSession() {
    this.progressTracker.startSession();
  }

  /**
   * End a play session
   */
  endSession() {
    this.progressTracker.endSession();
  }

  /**
   * Save progress
   */
  saveProgress() {
    return this.progressTracker.save();
  }

  /**
   * Reset all progress
   */
  resetProgress() {
    this.progressTracker.reset();
    this.difficultyManager.reset();
    this.activeProblems.clear();
    this.problemHistory = [];
  }

  /**
   * Event listener management
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  on(event, callback) {
    if (this.eventListeners[event]) {
      this.eventListeners[event].push(callback);
    }
  }

  /**
   * Remove event listener
   * @param {string} event - Event name
   * @param {Function} callback - Callback function
   */
  off(event, callback) {
    if (this.eventListeners[event]) {
      this.eventListeners[event] = this.eventListeners[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Emit event
   * @param {string} event - Event name
   * @param {any} data - Event data
   */
  emit(event, data) {
    if (this.eventListeners[event]) {
      this.eventListeners[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${event} listener:`, error);
        }
      });
    }
  }

  /**
   * Get available operations for current difficulty
   * @returns {Array} Array of operation types
   */
  getAvailableOperations() {
    const difficulty = this.getCurrentDifficulty();
    return this.generator.getAvailableOperations(difficulty);
  }

  /**
   * Export service state
   * @returns {Object} Serializable state
   */
  export() {
    return {
      version: '1.0.0',
      difficulty: this.difficultyManager.toJSON(),
      progress: this.progressTracker.export(),
      config: { ...this.config }
    };
  }

  /**
   * Import service state
   * @param {Object} data - Saved state
   */
  import(data) {
    if (!data || data.version !== '1.0.0') {
      console.error('Invalid import data');
      return false;
    }

    if (data.difficulty) {
      this.difficultyManager.fromJSON(data.difficulty);
    }

    if (data.progress) {
      this.progressTracker.import(data.progress);
    }

    if (data.config) {
      this.config = { ...this.config, ...data.config };
    }

    return true;
  }
}

export default MathService;
