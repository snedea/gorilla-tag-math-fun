import * as THREE from 'three';
import { Component } from '../engine/Component.js';

/**
 * ControllerComponent handles player input and movement controls.
 *
 * This component reads input from the InputSystem and applies
 * appropriate forces/velocities to the PhysicsComponent.
 * It implements the unique arm-swing locomotion mechanic.
 */
export class ControllerComponent extends Component {
  /**
   * Creates a new ControllerComponent.
   *
   * @param {Object} options - Configuration options
   * @param {number} [options.moveSpeed=5.0] - Base movement speed
   * @param {number} [options.jumpForce=8.0] - Jump impulse force
   * @param {number} [options.swingForce=15.0] - Arm swing force multiplier
   * @param {number} [options.swingCooldown=0.3] - Time between arm swings (seconds)
   * @param {number} [options.airControl=0.5] - Movement control while airborne (0-1)
   */
  constructor(options = {}) {
    super('ControllerComponent');

    /**
     * Reference to the InputSystem
     * Set by the game during initialization
     * @type {any}
     */
    this.inputManager = null;

    /**
     * Base movement speed
     * @type {number}
     */
    this.moveSpeed = options.moveSpeed !== undefined ? options.moveSpeed : 5.0;

    /**
     * Jump impulse force
     * @type {number}
     */
    this.jumpForce = options.jumpForce !== undefined ? options.jumpForce : 8.0;

    /**
     * Arm swing force multiplier
     * @type {number}
     */
    this.swingForce = options.swingForce !== undefined ? options.swingForce : 15.0;

    /**
     * Cooldown time between arm swings
     * @type {number}
     */
    this.swingCooldown = options.swingCooldown !== undefined ? options.swingCooldown : 0.3;

    /**
     * Movement control while airborne (0 = no control, 1 = full control)
     * @type {number}
     */
    this.airControl = options.airControl !== undefined ? options.airControl : 0.5;

    /**
     * Current arm swing state for left arm
     * @type {Object}
     */
    this.leftArmState = {
      cooldownTimer: 0,
      isSwinging: false,
    };

    /**
     * Current arm swing state for right arm
     * @type {Object}
     */
    this.rightArmState = {
      cooldownTimer: 0,
      isSwinging: false,
    };

    /**
     * Whether the controller is currently grounded
     * Synced from PhysicsComponent
     * @type {boolean}
     */
    this.isGrounded = false;

    /**
     * Current movement direction (normalized)
     * @type {THREE.Vector3}
     * @private
     */
    this._moveDirection = new THREE.Vector3();

    /**
     * Temp vector for calculations (avoid allocations)
     * @type {THREE.Vector3}
     * @private
     */
    this._tempVector = new THREE.Vector3();

    /**
     * Whether controller is enabled
     * @type {boolean}
     */
    this.controlsEnabled = true;
  }

  /**
   * Sets the input manager reference.
   *
   * @param {any} inputManager - Reference to the InputSystem
   */
  setInputManager(inputManager) {
    this.inputManager = inputManager;
  }

  /**
   * Handles jump input.
   * Only allows jumping when grounded.
   *
   * @private
   */
  _handleJump() {
    if (!this.inputManager) return;

    if (this.inputManager.getButtonDown('jump') && this.isGrounded) {
      const physics = this.entity.getComponent('PhysicsComponent');
      if (physics) {
        const jumpImpulse = new THREE.Vector3(0, this.jumpForce, 0);
        physics.applyImpulse(jumpImpulse);
      }
    }
  }

  /**
   * Handles arm swing input and applies forces.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   * @private
   */
  _handleArmSwing(deltaTime) {
    if (!this.inputManager) return;

    const physics = this.entity.getComponent('PhysicsComponent');
    if (!physics) return;

    // Update cooldown timers
    if (this.leftArmState.cooldownTimer > 0) {
      this.leftArmState.cooldownTimer -= deltaTime;
    }
    if (this.rightArmState.cooldownTimer > 0) {
      this.rightArmState.cooldownTimer -= deltaTime;
    }

    // Check left arm swing
    if (this.inputManager.getButtonDown('leftSwing') && this.leftArmState.cooldownTimer <= 0) {
      this._performArmSwing('left', physics);
      this.leftArmState.cooldownTimer = this.swingCooldown;
      this.leftArmState.isSwinging = true;
    } else if (this.inputManager.getButtonUp('leftSwing')) {
      this.leftArmState.isSwinging = false;
    }

    // Check right arm swing
    if (this.inputManager.getButtonDown('rightSwing') && this.rightArmState.cooldownTimer <= 0) {
      this._performArmSwing('right', physics);
      this.rightArmState.cooldownTimer = this.swingCooldown;
      this.rightArmState.isSwinging = true;
    } else if (this.inputManager.getButtonUp('rightSwing')) {
      this.rightArmState.isSwinging = false;
    }
  }

  /**
   * Performs an arm swing and applies force.
   *
   * @param {string} side - 'left' or 'right'
   * @param {PhysicsComponent} physics - The physics component
   * @private
   */
  _performArmSwing(side, physics) {
    const transform = this.entity.getComponent('TransformComponent');
    if (!transform) return;

    // Get forward and right directions
    const forward = transform.getForward();
    const right = transform.getRight();

    // Calculate swing direction based on arm
    // Left arm swings to the left-forward, right arm swings to the right-forward
    const swingDirection = this._tempVector.copy(forward);
    if (side === 'left') {
      swingDirection.addScaledVector(right, -0.3); // Slight left component
    } else {
      swingDirection.addScaledVector(right, 0.3); // Slight right component
    }
    swingDirection.y += 0.2; // Slight upward component
    swingDirection.normalize();

    // Apply impulse
    const swingImpulse = swingDirection.multiplyScalar(this.swingForce);
    physics.applyImpulse(swingImpulse);
  }

  /**
   * Handles basic movement input (WASD or arrow keys).
   * This provides alternative control method or fine-tuning.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   * @private
   */
  _handleMovement(deltaTime) {
    if (!this.inputManager) return;

    const physics = this.entity.getComponent('PhysicsComponent');
    if (!physics) return;

    // Get input axes
    const horizontal = this.inputManager.getAxis('moveHorizontal');
    const vertical = this.inputManager.getAxis('moveVertical');

    // No input, no movement
    if (Math.abs(horizontal) < 0.01 && Math.abs(vertical) < 0.01) {
      return;
    }

    const transform = this.entity.getComponent('TransformComponent');
    if (!transform) return;

    // Calculate movement direction based on camera/transform orientation
    const forward = transform.getForward();
    const right = transform.getRight();

    this._moveDirection.set(0, 0, 0);
    this._moveDirection.addScaledVector(forward, vertical);
    this._moveDirection.addScaledVector(right, horizontal);
    this._moveDirection.y = 0; // Keep movement horizontal
    this._moveDirection.normalize();

    // Apply movement force based on grounded state
    const controlFactor = this.isGrounded ? 1.0 : this.airControl;
    const moveForce = this._moveDirection.multiplyScalar(
      this.moveSpeed * controlFactor * deltaTime * 50 // Scale for physics
    );

    physics.applyForce(moveForce);
  }

  /**
   * Handles touch swipe gestures for arm swinging.
   * Called when InputSystem detects a swipe.
   *
   * @param {THREE.Vector2} swipeVector - Normalized swipe direction
   */
  handleTouchSwipe(swipeVector) {
    if (!this.controlsEnabled) return;

    const physics = this.entity.getComponent('PhysicsComponent');
    if (!physics) return;

    // Determine which arm based on swipe direction
    // Left swipe = left arm, right swipe = right arm
    const isLeftSwipe = swipeVector.x < 0;
    const armState = isLeftSwipe ? this.leftArmState : this.rightArmState;

    // Check cooldown
    if (armState.cooldownTimer <= 0) {
      this._performArmSwing(isLeftSwipe ? 'left' : 'right', physics);
      armState.cooldownTimer = this.swingCooldown;
      armState.isSwinging = true;
    }
  }

  /**
   * Enables or disables controls.
   *
   * @param {boolean} enabled - Whether controls should be enabled
   */
  setControlsEnabled(enabled) {
    this.controlsEnabled = enabled;
  }

  /**
   * Update method called each frame.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    if (!this.enabled || !this.controlsEnabled) return;

    // Sync grounded state from physics
    const physics = this.entity.getComponent('PhysicsComponent');
    if (physics) {
      this.isGrounded = physics.isGrounded;
    }

    // Process input
    this._handleJump();
    this._handleArmSwing(deltaTime);
    this._handleMovement(deltaTime);
  }

  /**
   * Cleanup when component is destroyed.
   */
  destroy() {
    super.destroy();
    this.inputManager = null;
    this._moveDirection = null;
    this._tempVector = null;
  }
}
