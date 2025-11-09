/**
 * MenuUI.js - Main menu interface
 *
 * Handles the main menu display and interactions including:
 * - Play game button
 * - Settings access
 * - Level selection (if unlocked)
 * - Progress display
 */

export class MenuUI {
  constructor(stateManager, storageManager) {
    this.stateManager = stateManager;
    this.storageManager = storageManager;
    this.element = null;
    this.callbacks = {};
  }

  /**
   * Initialize the menu UI
   */
  init() {
    this.element = document.getElementById('main-menu');
    if (!this.element) {
      console.warn('Main menu element not found, creating it');
      this.createMenuElement();
    }

    this.attachEventListeners();
    this.loadProgress();
  }

  /**
   * Create the menu DOM structure
   */
  createMenuElement() {
    this.element = document.createElement('div');
    this.element.id = 'main-menu';
    this.element.className = 'menu-container';

    this.element.innerHTML = `
      <div class="menu-content">
        <h1 class="menu-title">Gorilla Tag Fun</h1>
        <p class="menu-subtitle">Math Adventure</p>

        <div class="menu-buttons">
          <button id="play-button" class="menu-button primary">
            <span class="button-icon">▶</span>
            <span class="button-text">Play</span>
          </button>

          <button id="continue-button" class="menu-button secondary" style="display: none;">
            <span class="button-icon">↻</span>
            <span class="button-text">Continue</span>
          </button>

          <button id="levels-button" class="menu-button secondary">
            <span class="button-icon">◉</span>
            <span class="button-text">Levels</span>
          </button>

          <button id="settings-button" class="menu-button secondary">
            <span class="button-icon">⚙</span>
            <span class="button-text">Settings</span>
          </button>
        </div>

        <div class="progress-summary" id="progress-summary">
          <div class="stat">
            <span class="stat-label">Problems Solved</span>
            <span class="stat-value" id="total-problems">0</span>
          </div>
          <div class="stat">
            <span class="stat-label">Accuracy</span>
            <span class="stat-value" id="accuracy">0%</span>
          </div>
          <div class="stat">
            <span class="stat-label">Best Streak</span>
            <span class="stat-value" id="best-streak">0</span>
          </div>
        </div>

        <div class="level-list" id="level-list" style="display: none;">
          <h2>Select Level</h2>
          <div id="level-buttons"></div>
          <button id="back-to-menu" class="menu-button secondary">Back</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.element);
  }

  /**
   * Attach event listeners to menu buttons
   */
  attachEventListeners() {
    const playButton = document.getElementById('play-button');
    const continueButton = document.getElementById('continue-button');
    const levelsButton = document.getElementById('levels-button');
    const settingsButton = document.getElementById('settings-button');
    const backToMenu = document.getElementById('back-to-menu');

    if (playButton) {
      playButton.addEventListener('click', () => this.onPlayClick());
    }

    if (continueButton) {
      continueButton.addEventListener('click', () => this.onContinueClick());
    }

    if (levelsButton) {
      levelsButton.addEventListener('click', () => this.showLevelSelection());
    }

    if (settingsButton) {
      settingsButton.addEventListener('click', () => this.onSettingsClick());
    }

    if (backToMenu) {
      backToMenu.addEventListener('click', () => this.hideLevelSelection());
    }
  }

  /**
   * Load and display player progress
   */
  loadProgress() {
    const progress = this.storageManager.load('gameProgress');

    if (progress) {
      // Show continue button if there's saved progress
      const continueButton = document.getElementById('continue-button');
      if (continueButton && progress.currentLevel && progress.currentLevel !== 'tutorial') {
        continueButton.style.display = 'block';
      }

      // Update progress display
      const totalProblems = document.getElementById('total-problems');
      const accuracy = document.getElementById('accuracy');
      const bestStreak = document.getElementById('best-streak');

      if (totalProblems && progress.overallProgress) {
        totalProblems.textContent = progress.overallProgress.correctAnswers || 0;
      }

      if (accuracy && progress.overallProgress) {
        const total = progress.overallProgress.totalProblems || 1;
        const correct = progress.overallProgress.correctAnswers || 0;
        const acc = Math.round((correct / total) * 100);
        accuracy.textContent = `${acc}%`;
      }

      if (bestStreak && progress.overallProgress) {
        bestStreak.textContent = progress.overallProgress.highestStreak || 0;
      }

      // Update level list
      this.updateLevelList(progress.levelsUnlocked || ['tutorial']);
    }
  }

  /**
   * Update the level selection list
   */
  updateLevelList(unlockedLevels) {
    const levelButtons = document.getElementById('level-buttons');
    if (!levelButtons) return;

    const levels = [
      { id: 'tutorial', name: 'Tutorial', description: 'Learn the basics' },
      { id: 'level-1', name: 'Level 1', description: 'First challenge' },
      { id: 'level-2', name: 'Level 2', description: 'Getting harder' },
    ];

    levelButtons.innerHTML = '';

    levels.forEach(level => {
      const isUnlocked = unlockedLevels.includes(level.id);
      const button = document.createElement('button');
      button.className = `level-button ${isUnlocked ? 'unlocked' : 'locked'}`;
      button.disabled = !isUnlocked;

      button.innerHTML = `
        <div class="level-name">${level.name}</div>
        <div class="level-description">${level.description}</div>
        ${!isUnlocked ? '<div class="lock-icon">🔒</div>' : ''}
      `;

      if (isUnlocked) {
        button.addEventListener('click', () => this.onLevelSelect(level.id));
      }

      levelButtons.appendChild(button);
    });
  }

  /**
   * Show level selection screen
   */
  showLevelSelection() {
    const mainButtons = this.element.querySelector('.menu-buttons');
    const progressSummary = document.getElementById('progress-summary');
    const levelList = document.getElementById('level-list');

    if (mainButtons) mainButtons.style.display = 'none';
    if (progressSummary) progressSummary.style.display = 'none';
    if (levelList) levelList.style.display = 'block';
  }

  /**
   * Hide level selection screen
   */
  hideLevelSelection() {
    const mainButtons = this.element.querySelector('.menu-buttons');
    const progressSummary = document.getElementById('progress-summary');
    const levelList = document.getElementById('level-list');

    if (mainButtons) mainButtons.style.display = 'flex';
    if (progressSummary) progressSummary.style.display = 'flex';
    if (levelList) levelList.style.display = 'none';
  }

  /**
   * Handle play button click
   */
  onPlayClick() {
    const progress = this.storageManager.load('gameProgress');
    const hasPlayedBefore = progress && progress.levelsCompleted && progress.levelsCompleted.length > 0;

    if (hasPlayedBefore) {
      this.emit('startLevel', 'level-1');
    } else {
      this.emit('startLevel', 'tutorial');
    }
  }

  /**
   * Handle continue button click
   */
  onContinueClick() {
    const progress = this.storageManager.load('gameProgress');
    const currentLevel = progress?.currentLevel || 'tutorial';
    this.emit('startLevel', currentLevel);
  }

  /**
   * Handle level selection
   */
  onLevelSelect(levelId) {
    this.emit('startLevel', levelId);
  }

  /**
   * Handle settings button click
   */
  onSettingsClick() {
    this.emit('showSettings');
  }

  /**
   * Show the menu
   */
  show() {
    if (this.element) {
      this.element.style.display = 'flex';
      this.loadProgress(); // Refresh progress when showing
    }
  }

  /**
   * Hide the menu
   */
  hide() {
    if (this.element) {
      this.element.style.display = 'none';
    }
  }

  /**
   * Event emitter - register callback
   */
  on(event, callback) {
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    this.callbacks[event].push(callback);
  }

  /**
   * Event emitter - emit event
   */
  emit(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.callbacks = {};
  }
}
