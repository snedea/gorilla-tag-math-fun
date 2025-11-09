import * as THREE from 'three';

/**
 * InputManager - Unified input abstraction for keyboard, mouse, and touch
 *
 * Responsibilities:
 * - Listen to all input events (keyboard, mouse, touch)
 * - Normalize inputs to canonical game actions
 * - Provide simple API for querying input state
 * - Handle touch gestures (swipe for arm swing, tap for jump)
 * - Support control remapping
 */
export class InputManager {
  constructor() {
    // Input state
    this.keys = new Map(); // code -> pressed
    this.keysDown = new Set(); // Keys pressed this frame
    this.keysUp = new Set(); // Keys released this frame

    // Mouse state
    this.mouseButtons = new Map();
    this.mousePosition = new THREE.Vector2();
    this.mouseDelta = new THREE.Vector2();

    // Touch state
    this.touches = new Map();
    this.touchStart = null;
    this.touchEnd = null;
    this.swipeDirection = null;
    this.lastTapTime = 0;
    this.doubleTapDetected = false;

    // Bindings
    this.bindings = this.getDefaultBindings();
    this.sensitivity = 1.0;

    // Arm swing state
    this.armSwingCooldown = 0;
    this.armSwingCooldownTime = 0.5; // Seconds between swings

    this.initialized = false;
  }

  /**
   * Get default input bindings
   */
  getDefaultBindings() {
    return {
      // Movement
      moveForward: ['KeyW', 'ArrowUp'],
      moveBackward: ['KeyS', 'ArrowDown'],
      moveLeft: ['KeyA', 'ArrowLeft'],
      moveRight: ['KeyD', 'ArrowRight'],

      // Actions
      jump: ['Space'],
      leftSwing: ['KeyQ', 'KeyZ'],
      rightSwing: ['KeyE', 'KeyC'],

      // UI
      pause: ['Escape'],
      submit: ['Enter'],

      // Touch mappings
      touch: {
        swipe: 'armSwing',
        tap: 'jump',
        doubleTap: 'boost'
      }
    };
  }

  /**
   * Initialize input listeners
   */
  init() {
    // Keyboard listeners
    window.addEventListener('keydown', this.handleKeyDown.bind(this));
    window.addEventListener('keyup', this.handleKeyUp.bind(this));

    // Mouse listeners
    window.addEventListener('mousedown', this.handleMouseDown.bind(this));
    window.addEventListener('mouseup', this.handleMouseUp.bind(this));
    window.addEventListener('mousemove', this.handleMouseMove.bind(this));

    // Touch listeners (with passive flag for performance)
    const canvas = document.querySelector('canvas');
    if (canvas) {
      // Prevent default on touchstart to avoid scrolling
      canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
      canvas.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
      canvas.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: true });
      canvas.addEventListener('touchcancel', this.handleTouchCancel.bind(this), { passive: true });
    }

    this.initialized = true;
    console.log('[InputManager] Initialized');
  }

  /**
   * Update input state (call once per frame)
   * @param {number} deltaTime - Time since last frame
   */
  update(deltaTime) {
    // Clear frame-specific states
    this.keysDown.clear();
    this.keysUp.clear();
    this.mouseDelta.set(0, 0);
    this.doubleTapDetected = false;
    this.swipeDirection = null;

    // Update cooldowns
    if (this.armSwingCooldown > 0) {
      this.armSwingCooldown -= deltaTime;
    }
  }

  // ===== Keyboard Handlers =====

  handleKeyDown(event) {
    const code = event.code;

    if (!this.keys.get(code)) {
      this.keysDown.add(code);
    }

    this.keys.set(code, true);

    // Prevent default for game keys
    if (this.isGameKey(code)) {
      event.preventDefault();
    }
  }

  handleKeyUp(event) {
    const code = event.code;
    this.keys.set(code, false);
    this.keysUp.add(code);
  }

  isGameKey(code) {
    // Check if key is bound to any action
    for (const [action, keys] of Object.entries(this.bindings)) {
      if (Array.isArray(keys) && keys.includes(code)) {
        return true;
      }
    }
    return false;
  }

  // ===== Mouse Handlers =====

  handleMouseDown(event) {
    this.mouseButtons.set(event.button, true);
  }

  handleMouseUp(event) {
    this.mouseButtons.set(event.button, false);
  }

  handleMouseMove(event) {
    this.mouseDelta.x = event.movementX * this.sensitivity;
    this.mouseDelta.y = event.movementY * this.sensitivity;
    this.mousePosition.x = event.clientX;
    this.mousePosition.y = event.clientY;
  }

  // ===== Touch Handlers =====

  handleTouchStart(event) {
    event.preventDefault(); // Prevent scrolling

    const touch = event.touches[0];
    this.touchStart = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };

    // Detect double tap
    const timeSinceLastTap = Date.now() - this.lastTapTime;
    if (timeSinceLastTap < 300) {
      this.doubleTapDetected = true;
    }
    this.lastTapTime = Date.now();

    // Store all touches
    for (let i = 0; i < event.touches.length; i++) {
      const t = event.touches[i];
      this.touches.set(t.identifier, { x: t.clientX, y: t.clientY });
    }
  }

  handleTouchEnd(event) {
    event.preventDefault();

    if (!this.touchStart) return;

    const touch = event.changedTouches[0];
    this.touchEnd = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };

    // Calculate swipe
    const swipe = {
      x: this.touchEnd.x - this.touchStart.x,
      y: this.touchEnd.y - this.touchStart.y
    };

    const swipeDistance = Math.sqrt(swipe.x ** 2 + swipe.y ** 2);
    const swipeTime = this.touchEnd.time - this.touchStart.time;

    // Detect swipe (minimum distance and speed)
    if (swipeDistance > 50 && swipeTime < 500) {
      // Determine primary direction
      if (Math.abs(swipe.x) > Math.abs(swipe.y)) {
        this.swipeDirection = swipe.x > 0 ? 'right' : 'left';
      } else {
        this.swipeDirection = swipe.y > 0 ? 'down' : 'up';
      }
    }

    // Remove touch
    for (let i = 0; i < event.changedTouches.length; i++) {
      const t = event.changedTouches[i];
      this.touches.delete(t.identifier);
    }

    this.touchStart = null;
  }

  handleTouchMove(event) {
    // Update stored touch positions
    for (let i = 0; i < event.touches.length; i++) {
      const t = event.touches[i];
      this.touches.set(t.identifier, { x: t.clientX, y: t.clientY });
    }
  }

  handleTouchCancel(event) {
    this.touches.clear();
    this.touchStart = null;
    this.touchEnd = null;
  }

  // ===== Input Queries =====

  /**
   * Get axis value (-1 to 1)
   * @param {string} axisName - 'moveHorizontal' or 'moveVertical'
   * @returns {number}
   */
  getAxis(axisName) {
    let value = 0;

    switch (axisName) {
      case 'moveHorizontal':
        if (this.getButton('moveLeft')) value -= 1;
        if (this.getButton('moveRight')) value += 1;
        break;

      case 'moveVertical':
        if (this.getButton('moveBackward')) value -= 1;
        if (this.getButton('moveForward')) value += 1;
        break;
    }

    return value;
  }

  /**
   * Check if button is currently pressed
   * @param {string} actionName
   * @returns {boolean}
   */
  getButton(actionName) {
    const keys = this.bindings[actionName];
    if (!Array.isArray(keys)) return false;

    return keys.some(code => this.keys.get(code));
  }

  /**
   * Check if button was pressed this frame
   * @param {string} actionName
   * @returns {boolean}
   */
  getButtonDown(actionName) {
    const keys = this.bindings[actionName];
    if (!Array.isArray(keys)) return false;

    return keys.some(code => this.keysDown.has(code));
  }

  /**
   * Check if button was released this frame
   * @param {string} actionName
   * @returns {boolean}
   */
  getButtonUp(actionName) {
    const keys = this.bindings[actionName];
    if (!Array.isArray(keys)) return false;

    return keys.some(code => this.keysUp.has(code));
  }

  /**
   * Get arm swing vector based on keyboard or touch input
   * @param {string} side - 'left' or 'right'
   * @returns {THREE.Vector3|null}
   */
  getArmSwing(side) {
    if (this.armSwingCooldown > 0) return null;

    // Keyboard input
    const actionName = side === 'left' ? 'leftSwing' : 'rightSwing';
    if (this.getButtonDown(actionName)) {
      this.armSwingCooldown = this.armSwingCooldownTime;

      return new THREE.Vector3(
        side === 'left' ? -1 : 1,
        0.5, // Slight upward component
        1 // Forward component
      ).normalize();
    }

    // Touch input (swipe)
    if (this.swipeDirection) {
      const direction = this.swipeDirection;
      this.armSwingCooldown = this.armSwingCooldownTime;

      switch (direction) {
        case 'left':
          return new THREE.Vector3(-1, 0.5, 1).normalize();
        case 'right':
          return new THREE.Vector3(1, 0.5, 1).normalize();
        case 'up':
          return new THREE.Vector3(0, 1, 1).normalize();
        case 'down':
          return new THREE.Vector3(0, -0.5, 1).normalize();
      }
    }

    return null;
  }

  /**
   * Get touch swipe vector
   * @returns {THREE.Vector2|null}
   */
  getTouchSwipe() {
    if (!this.swipeDirection) return null;

    switch (this.swipeDirection) {
      case 'left': return new THREE.Vector2(-1, 0);
      case 'right': return new THREE.Vector2(1, 0);
      case 'up': return new THREE.Vector2(0, 1);
      case 'down': return new THREE.Vector2(0, -1);
      default: return null;
    }
  }

  /**
   * Check if jump input was triggered (keyboard or tap)
   * @returns {boolean}
   */
  isJumpTriggered() {
    // Keyboard
    if (this.getButtonDown('jump')) return true;

    // Touch tap (short tap without swipe)
    if (this.touchEnd && !this.swipeDirection) {
      const tapDuration = this.touchEnd.time - this.touchStart?.time;
      if (tapDuration < 200) return true;
    }

    return false;
  }

  /**
   * Check if boost was triggered (double tap)
   * @returns {boolean}
   */
  isBoostTriggered() {
    return this.doubleTapDetected;
  }

  /**
   * Set custom bindings
   * @param {Object} bindings
   */
  setBindings(bindings) {
    this.bindings = { ...this.bindings, ...bindings };
  }

  /**
   * Set input sensitivity (for mouse/touch)
   * @param {number} value
   */
  setSensitivity(value) {
    this.sensitivity = Math.max(0.1, Math.min(2.0, value));
  }

  /**
   * Cleanup input listeners
   */
  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('mousemove', this.handleMouseMove);

    const canvas = document.querySelector('canvas');
    if (canvas) {
      canvas.removeEventListener('touchstart', this.handleTouchStart);
      canvas.removeEventListener('touchend', this.handleTouchEnd);
      canvas.removeEventListener('touchmove', this.handleTouchMove);
      canvas.removeEventListener('touchcancel', this.handleTouchCancel);
    }

    this.initialized = false;
  }
}
