/**
 * Game.js
 * Main game orchestrator class that manages the game loop and all systems
 *
 * Responsibilities:
 * - Initialize all systems (Physics, Render, Audio, Input)
 * - Run game loop at 60fps using requestAnimationFrame
 * - Coordinate system updates in correct order
 * - Handle window resize and visibility changes
 * - Manage performance monitoring
 */

import { StateManager } from './StateManager.js';
import { GameLoop } from './GameLoop.js';

export class Game {
  /**
   * Create a new Game instance
   * @param {HTMLCanvasElement} canvasElement - The canvas element for rendering
   */
  constructor(canvasElement) {
    this.canvas = canvasElement;

    // Core systems (to be initialized)
    this.stateManager = null;
    this.gameLoop = null;
    this.renderSystem = null;
    this.physicsSystem = null;
    this.inputSystem = null;
    this.audioSystem = null;
    this.entitySystem = null;

    // Game state
    this.isInitialized = false;
    this.isPaused = false;

    // Bind methods
    this.onWindowResize = this.onWindowResize.bind(this);
    this.onVisibilityChange = this.onVisibilityChange.bind(this);
  }

  /**
   * Initialize all game systems
   * Loads initial assets and sets up the game state machine
   * @returns {Promise<void>}
   */
  async init() {
    console.log('[Game] Initializing game systems...');

    try {
      // Initialize state manager
      this.stateManager = new StateManager();
      this.stateManager.setState('LOADING');

      // Initialize game loop
      this.gameLoop = new GameLoop(this.update.bind(this), this.render.bind(this));

      // TODO: Initialize render system
      // this.renderSystem = new RenderSystem(this.canvas);
      // await this.renderSystem.init();

      // TODO: Initialize physics system
      // this.physicsSystem = new PhysicsSystem();
      // await this.physicsSystem.init();

      // TODO: Initialize input system
      // this.inputSystem = new InputSystem();
      // this.inputSystem.init();

      // TODO: Initialize audio system
      // this.audioSystem = new AudioSystem();
      // await this.audioSystem.init();

      // TODO: Initialize entity system
      // this.entitySystem = new EntitySystem();

      // TODO: Load critical assets
      // await this.assetLoader.loadCriticalAssets();

      // Setup window event listeners
      window.addEventListener('resize', this.onWindowResize);
      document.addEventListener('visibilitychange', this.onVisibilityChange);

      this.isInitialized = true;
      console.log('[Game] Initialization complete');

      // Transition to menu state
      this.stateManager.setState('MENU');

    } catch (error) {
      console.error('[Game] Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Start the game loop
   */
  start() {
    if (!this.isInitialized) {
      console.warn('[Game] Cannot start - game not initialized');
      return;
    }

    console.log('[Game] Starting game loop');
    this.isPaused = false;
    this.gameLoop.start();
  }

  /**
   * Pause the game loop
   */
  pause() {
    console.log('[Game] Pausing game');
    this.isPaused = true;
    this.gameLoop.stop();
    this.stateManager.setState('PAUSED');
  }

  /**
   * Resume the game loop from pause
   */
  resume() {
    console.log('[Game] Resuming game');
    this.isPaused = false;
    this.stateManager.setState('PLAYING');
    this.gameLoop.start();
  }

  /**
   * Main update loop - called every frame
   * Updates all systems in the correct order
   * @param {number} deltaTime - Time elapsed since last frame in seconds
   */
  update(deltaTime) {
    if (this.isPaused) return;

    // Update systems in correct order:

    // 1. Process Input
    if (this.inputSystem) {
      this.inputSystem.update();
    }

    // 2. Update Physics
    if (this.physicsSystem) {
      this.physicsSystem.update(deltaTime);
    }

    // 3. Update Entities (all game objects)
    if (this.entitySystem) {
      this.entitySystem.update(deltaTime);
    }

    // 4. Update Math Problems (handled by MathService)
    // TODO: this.mathService.update(deltaTime);

    // 5. Update Animations (Tween.js)
    // TODO: TWEEN.update();

    // 6. Update Audio (3D positioning)
    if (this.audioSystem) {
      // TODO: Update audio listener position based on camera
      // this.audioSystem.setListenerPosition(this.camera.position);
    }

    // 7. Check State Transitions
    // TODO: Check for level completion, game over, etc.
  }

  /**
   * Render the current frame
   */
  render() {
    if (this.isPaused) return;

    // Render the scene
    if (this.renderSystem) {
      this.renderSystem.render();
    }
  }

  /**
   * Cleanup resources and destroy the game instance
   */
  destroy() {
    console.log('[Game] Destroying game instance');

    // Stop game loop
    if (this.gameLoop) {
      this.gameLoop.stop();
    }

    // Remove event listeners
    window.removeEventListener('resize', this.onWindowResize);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);

    // Cleanup systems
    if (this.renderSystem) {
      // TODO: this.renderSystem.destroy();
    }

    if (this.physicsSystem) {
      // TODO: this.physicsSystem.destroy();
    }

    if (this.audioSystem) {
      // TODO: this.audioSystem.destroy();
    }

    if (this.entitySystem) {
      // TODO: this.entitySystem.clear();
    }

    this.isInitialized = false;
  }

  /**
   * Handle window resize events
   */
  onWindowResize() {
    if (this.renderSystem) {
      this.renderSystem.onResize();
    }
  }

  /**
   * Handle page visibility changes (pause when tab is hidden)
   */
  onVisibilityChange() {
    if (document.hidden) {
      if (!this.isPaused && this.stateManager.getCurrentState() === 'PLAYING') {
        this.pause();
      }
    } else {
      // Note: Don't auto-resume, let user manually resume
      console.log('[Game] Tab visible again');
    }
  }

  /**
   * Get the current game state
   * @returns {string} Current state
   */
  getState() {
    return this.stateManager ? this.stateManager.getCurrentState() : null;
  }
}
