/**
 * SettingsUI.js - Settings panel
 *
 * Manages game settings:
 * - Audio volume (master, SFX, music)
 * - Difficulty level
 * - Control sensitivity
 * - Graphics quality
 */

export class SettingsUI {
  constructor(storageManager) {
    this.storageManager = storageManager;
    this.element = null;
    this.callbacks = {};
    this.settings = this.loadSettings();
  }

  /**
   * Load settings from storage
   */
  loadSettings() {
    const defaultSettings = {
      volume: {
        master: 0.8,
        sfx: 1.0,
        music: 0.6
      },
      difficulty: 3,
      controlSensitivity: 0.8,
      graphicsQuality: 'high'
    };

    const saved = this.storageManager.load('gameSettings');
    return saved ? { ...defaultSettings, ...saved } : defaultSettings;
  }

  /**
   * Save settings to storage
   */
  saveSettings() {
    this.storageManager.save('gameSettings', this.settings);
    this.emit('settingsChanged', this.settings);
  }

  /**
   * Initialize settings UI
   */
  init() {
    this.element = document.getElementById('settings-menu');
    if (!this.element) {
      console.warn('Settings menu element not found, creating it');
      this.createSettingsElement();
    }

    this.attachEventListeners();
    this.updateDisplay();
  }

  /**
   * Create settings DOM structure
   */
  createSettingsElement() {
    this.element = document.createElement('div');
    this.element.id = 'settings-menu';
    this.element.className = 'settings-container hidden';

    this.element.innerHTML = `
      <div class="settings-backdrop"></div>
      <div class="settings-panel">
        <div class="settings-header">
          <h2>Settings</h2>
          <button id="close-settings" class="close-button">✕</button>
        </div>

        <div class="settings-content">
          <!-- Audio Settings -->
          <div class="settings-section">
            <h3 class="section-title">Audio</h3>

            <div class="setting-item">
              <label for="volume-master">Master Volume</label>
              <div class="slider-container">
                <input
                  type="range"
                  id="volume-master"
                  class="slider"
                  min="0"
                  max="100"
                  value="80"
                />
                <span class="slider-value" id="volume-master-value">80%</span>
              </div>
            </div>

            <div class="setting-item">
              <label for="volume-sfx">Sound Effects</label>
              <div class="slider-container">
                <input
                  type="range"
                  id="volume-sfx"
                  class="slider"
                  min="0"
                  max="100"
                  value="100"
                />
                <span class="slider-value" id="volume-sfx-value">100%</span>
              </div>
            </div>

            <div class="setting-item">
              <label for="volume-music">Music</label>
              <div class="slider-container">
                <input
                  type="range"
                  id="volume-music"
                  class="slider"
                  min="0"
                  max="100"
                  value="60"
                />
                <span class="slider-value" id="volume-music-value">60%</span>
              </div>
            </div>
          </div>

          <!-- Difficulty Settings -->
          <div class="settings-section">
            <h3 class="section-title">Difficulty</h3>

            <div class="setting-item">
              <label for="difficulty-level">Math Difficulty</label>
              <div class="select-container">
                <select id="difficulty-level" class="settings-select">
                  <option value="1">Grade 1 (Easy)</option>
                  <option value="2">Grade 2</option>
                  <option value="3">Grade 3 (Medium)</option>
                  <option value="4">Grade 4</option>
                  <option value="5">Grade 5 (Hard)</option>
                  <option value="6">Grade 6 (Expert)</option>
                </select>
              </div>
              <p class="setting-description">
                Choose the grade level for math problems. The game will adapt based on your performance.
              </p>
            </div>
          </div>

          <!-- Controls Settings -->
          <div class="settings-section">
            <h3 class="section-title">Controls</h3>

            <div class="setting-item">
              <label for="control-sensitivity">Control Sensitivity</label>
              <div class="slider-container">
                <input
                  type="range"
                  id="control-sensitivity"
                  class="slider"
                  min="30"
                  max="150"
                  value="80"
                />
                <span class="slider-value" id="control-sensitivity-value">80%</span>
              </div>
            </div>
          </div>

          <!-- Graphics Settings -->
          <div class="settings-section">
            <h3 class="section-title">Graphics</h3>

            <div class="setting-item">
              <label for="graphics-quality">Quality</label>
              <div class="select-container">
                <select id="graphics-quality" class="settings-select">
                  <option value="low">Low (Better Performance)</option>
                  <option value="medium">Medium</option>
                  <option value="high">High (Better Graphics)</option>
                  <option value="auto">Auto</option>
                </select>
              </div>
              <p class="setting-description">
                Lower quality for better performance on older devices.
              </p>
            </div>
          </div>

          <!-- Data Settings -->
          <div class="settings-section">
            <h3 class="section-title">Data</h3>

            <div class="setting-item">
              <button id="reset-progress" class="danger-button">Reset Progress</button>
              <p class="setting-description">
                This will delete all saved progress and settings.
              </p>
            </div>
          </div>
        </div>

        <div class="settings-footer">
          <button id="save-settings" class="primary-button">Save Settings</button>
          <button id="cancel-settings" class="secondary-button">Cancel</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.element);
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    // Close buttons
    const closeButton = document.getElementById('close-settings');
    const saveButton = document.getElementById('save-settings');
    const cancelButton = document.getElementById('cancel-settings');
    const resetButton = document.getElementById('reset-progress');

    if (closeButton) {
      closeButton.addEventListener('click', () => this.hide());
    }

    if (saveButton) {
      saveButton.addEventListener('click', () => this.save());
    }

    if (cancelButton) {
      cancelButton.addEventListener('click', () => this.cancel());
    }

    if (resetButton) {
      resetButton.addEventListener('click', () => this.confirmReset());
    }

    // Volume sliders
    this.attachSliderListener('volume-master', (value) => {
      this.settings.volume.master = value / 100;
    });

    this.attachSliderListener('volume-sfx', (value) => {
      this.settings.volume.sfx = value / 100;
    });

    this.attachSliderListener('volume-music', (value) => {
      this.settings.volume.music = value / 100;
    });

    // Control sensitivity
    this.attachSliderListener('control-sensitivity', (value) => {
      this.settings.controlSensitivity = value / 100;
    });

    // Difficulty select
    const difficultySelect = document.getElementById('difficulty-level');
    if (difficultySelect) {
      difficultySelect.addEventListener('change', (e) => {
        this.settings.difficulty = parseInt(e.target.value);
      });
    }

    // Graphics quality select
    const graphicsSelect = document.getElementById('graphics-quality');
    if (graphicsSelect) {
      graphicsSelect.addEventListener('change', (e) => {
        this.settings.graphicsQuality = e.target.value;
      });
    }
  }

  /**
   * Attach slider listener with live value update
   */
  attachSliderListener(id, callback) {
    const slider = document.getElementById(id);
    const valueDisplay = document.getElementById(`${id}-value`);

    if (slider && valueDisplay) {
      slider.addEventListener('input', (e) => {
        const value = parseInt(e.target.value);
        valueDisplay.textContent = `${value}%`;
        callback(value);
      });
    }
  }

  /**
   * Update display with current settings
   */
  updateDisplay() {
    // Volume sliders
    this.updateSlider('volume-master', this.settings.volume.master * 100);
    this.updateSlider('volume-sfx', this.settings.volume.sfx * 100);
    this.updateSlider('volume-music', this.settings.volume.music * 100);

    // Control sensitivity
    this.updateSlider('control-sensitivity', this.settings.controlSensitivity * 100);

    // Difficulty
    const difficultySelect = document.getElementById('difficulty-level');
    if (difficultySelect) {
      difficultySelect.value = this.settings.difficulty.toString();
    }

    // Graphics quality
    const graphicsSelect = document.getElementById('graphics-quality');
    if (graphicsSelect) {
      graphicsSelect.value = this.settings.graphicsQuality;
    }
  }

  /**
   * Update a slider and its value display
   */
  updateSlider(id, value) {
    const slider = document.getElementById(id);
    const valueDisplay = document.getElementById(`${id}-value`);

    if (slider) {
      slider.value = Math.round(value);
    }

    if (valueDisplay) {
      valueDisplay.textContent = `${Math.round(value)}%`;
    }
  }

  /**
   * Save settings and close
   */
  save() {
    this.saveSettings();
    this.hide();
  }

  /**
   * Cancel changes and close
   */
  cancel() {
    this.settings = this.loadSettings();
    this.updateDisplay();
    this.hide();
  }

  /**
   * Confirm reset progress
   */
  confirmReset() {
    const confirmed = confirm(
      'Are you sure you want to reset all progress? This cannot be undone.'
    );

    if (confirmed) {
      this.storageManager.clear();
      this.settings = this.loadSettings();
      this.updateDisplay();
      this.emit('progressReset');
      alert('Progress has been reset.');
    }
  }

  /**
   * Get current settings
   */
  getSettings() {
    return { ...this.settings };
  }

  /**
   * Update settings programmatically
   */
  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    this.updateDisplay();
  }

  /**
   * Show settings panel
   */
  show() {
    if (this.element) {
      this.element.classList.remove('hidden');
      this.element.classList.add('show');
    }
  }

  /**
   * Hide settings panel
   */
  hide() {
    if (this.element) {
      this.element.classList.remove('show');
      this.element.classList.add('hidden');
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
