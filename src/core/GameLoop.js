/**
 * GameLoop.js
 * Fixed timestep game loop running at 60fps with delta time
 *
 * Responsibilities:
 * - Maintain consistent 60fps update rate
 * - Calculate delta time between frames
 * - Handle requestAnimationFrame lifecycle
 * - Provide frame timing information
 *
 * Uses a fixed timestep approach to ensure physics consistency
 * and smooth gameplay across different devices
 */

export class GameLoop {
  /**
   * Create a new GameLoop instance
   * @param {Function} updateCallback - Function to call each update (receives deltaTime)
   * @param {Function} renderCallback - Function to call each render
   */
  constructor(updateCallback, renderCallback) {
    this.updateCallback = updateCallback;
    this.renderCallback = renderCallback;

    // Timing
    this.targetFPS = 60;
    this.targetFrameTime = 1000 / this.targetFPS; // ms per frame
    this.fixedDeltaTime = 1.0 / this.targetFPS; // seconds per frame

    // State
    this.isRunning = false;
    this.animationFrameId = null;

    // Frame timing
    this.lastFrameTime = 0;
    this.accumulator = 0;
    this.currentTime = 0;

    // Performance tracking
    this.frameCount = 0;
    this.fps = 60;
    this.lastFPSUpdate = 0;

    // Bind methods
    this.loop = this.loop.bind(this);
  }

  /**
   * Start the game loop
   */
  start() {
    if (this.isRunning) {
      console.warn('[GameLoop] Already running');
      return;
    }

    console.log('[GameLoop] Starting loop');
    this.isRunning = true;
    this.lastFrameTime = performance.now();
    this.currentTime = this.lastFrameTime;
    this.lastFPSUpdate = this.lastFrameTime;
    this.frameCount = 0;
    this.accumulator = 0;

    // Start the loop
    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  /**
   * Stop the game loop
   */
  stop() {
    if (!this.isRunning) {
      return;
    }

    console.log('[GameLoop] Stopping loop');
    this.isRunning = false;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Main loop function - called every frame by requestAnimationFrame
   * Uses fixed timestep with accumulator for consistent physics
   * @param {DOMHighResTimeStamp} timestamp - Current timestamp from requestAnimationFrame
   */
  loop(timestamp) {
    if (!this.isRunning) {
      return;
    }

    // Schedule next frame
    this.animationFrameId = requestAnimationFrame(this.loop);

    // Calculate frame delta time
    const frameTime = timestamp - this.lastFrameTime;
    this.lastFrameTime = timestamp;

    // Cap frame time to prevent spiral of death
    // If a frame takes more than 250ms (4 fps), clamp it
    const cappedFrameTime = Math.min(frameTime, 250);

    // Add to accumulator
    this.accumulator += cappedFrameTime;

    // Fixed timestep updates
    // Update as many times as needed to catch up with real time
    while (this.accumulator >= this.targetFrameTime) {
      // Call update with fixed delta time
      this.updateCallback(this.fixedDeltaTime);

      this.accumulator -= this.targetFrameTime;
      this.currentTime += this.targetFrameTime;
    }

    // Render the current state
    // Note: Rendering happens at display refresh rate, not fixed timestep
    this.renderCallback();

    // Update FPS counter
    this.updateFPS(timestamp);
  }

  /**
   * Update FPS calculation
   * @param {number} timestamp - Current timestamp
   */
  updateFPS(timestamp) {
    this.frameCount++;

    // Update FPS every second
    const elapsed = timestamp - this.lastFPSUpdate;
    if (elapsed >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / elapsed);
      this.frameCount = 0;
      this.lastFPSUpdate = timestamp;

      // Log FPS in development
      if (process.env.NODE_ENV === 'development') {
        // console.log(`[GameLoop] FPS: ${this.fps}`);
      }
    }
  }

  /**
   * Get the current FPS
   * @returns {number} Current frames per second
   */
  getFPS() {
    return this.fps;
  }

  /**
   * Get the fixed delta time used for updates
   * @returns {number} Fixed delta time in seconds
   */
  getDeltaTime() {
    return this.fixedDeltaTime;
  }

  /**
   * Check if the loop is currently running
   * @returns {boolean}
   */
  getIsRunning() {
    return this.isRunning;
  }

  /**
   * Get the current simulation time
   * @returns {number} Current time in milliseconds
   */
  getCurrentTime() {
    return this.currentTime;
  }
}
