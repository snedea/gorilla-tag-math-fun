/**
 * GameUI.js - In-game HUD (Heads-Up Display)
 *
 * Displays real-time game information:
 * - Score
 * - Timer
 * - Lives/Health
 * - Current objective
 * - Streak counter
 */

export class GameUI {
  constructor() {
    this.element = null;
    this.score = 0;
    this.time = 0;
    this.lives = 3;
    this.streak = 0;
    this.objective = '';
    this.timerInterval = null;
  }

  /**
   * Initialize the HUD
   */
  init() {
    this.element = document.getElementById('hud');
    if (!this.element) {
      console.warn('HUD element not found, creating it');
      this.createHUDElement();
    }

    this.updateDisplay();
  }

  /**
   * Create the HUD DOM structure
   */
  createHUDElement() {
    this.element = document.createElement('div');
    this.element.id = 'hud';
    this.element.className = 'hud-container';

    this.element.innerHTML = `
      <div class="hud-top">
        <div class="hud-section hud-left">
          <div class="hud-item">
            <span class="hud-label">Score</span>
            <span class="hud-value" id="hud-score">0</span>
          </div>
          <div class="hud-item">
            <span class="hud-label">Streak</span>
            <span class="hud-value streak" id="hud-streak">0</span>
          </div>
        </div>

        <div class="hud-section hud-center">
          <div class="hud-timer">
            <span id="hud-timer">00:00</span>
          </div>
          <div class="hud-objective" id="hud-objective">
            Reach the exit gate
          </div>
        </div>

        <div class="hud-section hud-right">
          <div class="hud-item">
            <span class="hud-label">Lives</span>
            <span class="hud-value" id="hud-lives">
              <span class="heart">❤</span>
              <span class="heart">❤</span>
              <span class="heart">❤</span>
            </span>
          </div>
          <button id="pause-button" class="hud-button">
            <span class="pause-icon">⏸</span>
          </button>
        </div>
      </div>

      <div class="hud-bottom">
        <div class="progress-bar-container">
          <div class="progress-label">Level Progress</div>
          <div class="progress-bar">
            <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
          </div>
          <div class="progress-text" id="progress-text">0 / 0</div>
        </div>
      </div>

      <div class="notification-container" id="notification-container"></div>
    `;

    document.body.appendChild(this.element);

    // Attach pause button listener
    const pauseButton = document.getElementById('pause-button');
    if (pauseButton) {
      pauseButton.addEventListener('click', () => {
        this.emit('pause');
      });
    }
  }

  /**
   * Update all HUD displays
   */
  updateDisplay() {
    this.updateScore();
    this.updateStreak();
    this.updateLives();
    this.updateTimer();
    this.updateObjective();
  }

  /**
   * Update score display
   */
  updateScore() {
    const scoreElement = document.getElementById('hud-score');
    if (scoreElement) {
      scoreElement.textContent = this.score.toLocaleString();
    }
  }

  /**
   * Set score
   */
  setScore(score) {
    this.score = score;
    this.updateScore();
  }

  /**
   * Add to score
   */
  addScore(points) {
    this.score += points;
    this.updateScore();

    // Show score popup
    this.showNotification(`+${points}`, 'score-popup');
  }

  /**
   * Update streak display
   */
  updateStreak() {
    const streakElement = document.getElementById('hud-streak');
    if (streakElement) {
      streakElement.textContent = this.streak;

      // Add visual feedback for high streaks
      if (this.streak >= 5) {
        streakElement.classList.add('high-streak');
      } else {
        streakElement.classList.remove('high-streak');
      }
    }
  }

  /**
   * Set streak
   */
  setStreak(streak) {
    this.streak = streak;
    this.updateStreak();

    if (streak > 0 && streak % 5 === 0) {
      this.showNotification(`${streak} Streak!`, 'streak-notification');
    }
  }

  /**
   * Update lives display
   */
  updateLives() {
    const livesElement = document.getElementById('hud-lives');
    if (livesElement) {
      const hearts = [];
      for (let i = 0; i < 3; i++) {
        if (i < this.lives) {
          hearts.push('<span class="heart full">❤</span>');
        } else {
          hearts.push('<span class="heart empty">🤍</span>');
        }
      }
      livesElement.innerHTML = hearts.join('');
    }
  }

  /**
   * Set lives
   */
  setLives(lives) {
    this.lives = Math.max(0, Math.min(3, lives));
    this.updateLives();
  }

  /**
   * Update timer display
   */
  updateTimer() {
    const timerElement = document.getElementById('hud-timer');
    if (timerElement) {
      const minutes = Math.floor(this.time / 60);
      const seconds = Math.floor(this.time % 60);
      timerElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
  }

  /**
   * Start timer
   */
  startTimer() {
    this.stopTimer();
    this.time = 0;
    this.timerInterval = setInterval(() => {
      this.time++;
      this.updateTimer();
    }, 1000);
  }

  /**
   * Stop timer
   */
  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  /**
   * Set time
   */
  setTime(seconds) {
    this.time = seconds;
    this.updateTimer();
  }

  /**
   * Update objective display
   */
  updateObjective() {
    const objectiveElement = document.getElementById('hud-objective');
    if (objectiveElement) {
      objectiveElement.textContent = this.objective;
    }
  }

  /**
   * Set objective text
   */
  setObjective(text) {
    this.objective = text;
    this.updateObjective();
  }

  /**
   * Update level progress bar
   */
  updateProgress(current, total) {
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');

    if (progressFill && progressText) {
      const percentage = total > 0 ? (current / total) * 100 : 0;
      progressFill.style.width = `${percentage}%`;
      progressText.textContent = `${current} / ${total}`;
    }
  }

  /**
   * Show a notification
   */
  showNotification(message, className = 'notification', duration = 2000) {
    const container = document.getElementById('notification-container');
    if (!container) return;

    const notification = document.createElement('div');
    notification.className = `notification ${className}`;
    notification.textContent = message;

    container.appendChild(notification);

    // Trigger animation
    setTimeout(() => {
      notification.classList.add('show');
    }, 10);

    // Remove after duration
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, duration);
  }

  /**
   * Show success message
   */
  showSuccess(message) {
    this.showNotification(message, 'notification success');
  }

  /**
   * Show error message
   */
  showError(message) {
    this.showNotification(message, 'notification error');
  }

  /**
   * Show the HUD
   */
  show() {
    if (this.element) {
      this.element.style.display = 'block';
    }
  }

  /**
   * Hide the HUD
   */
  hide() {
    if (this.element) {
      this.element.style.display = 'none';
    }
  }

  /**
   * Reset HUD to initial state
   */
  reset() {
    this.score = 0;
    this.time = 0;
    this.lives = 3;
    this.streak = 0;
    this.objective = '';
    this.stopTimer();
    this.updateDisplay();
  }

  /**
   * Event emitter setup
   */
  on(event, callback) {
    if (!this.callbacks) {
      this.callbacks = {};
    }
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    this.callbacks[event].push(callback);
  }

  /**
   * Emit event
   */
  emit(event, data) {
    if (this.callbacks && this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    this.stopTimer();
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.callbacks = {};
  }
}
