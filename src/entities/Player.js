import * as THREE from 'three';
import { Entity } from '../engine/Entity.js';
import { TransformComponent } from '../components/TransformComponent.js';
import { PhysicsComponent } from '../components/PhysicsComponent.js';
import { ControllerComponent } from '../components/ControllerComponent.js';
import { RenderComponent } from '../components/RenderComponent.js';
import { MathTrackerComponent } from '../components/MathTrackerComponent.js';

/**
 * Player entity representing the player character.
 *
 * The player entity uses arm-swing locomotion similar to Gorilla Tag.
 * It combines multiple components to create a fully functional player character:
 * - TransformComponent: Position, rotation, scale
 * - PhysicsComponent: Physics simulation and collision
 * - ControllerComponent: Input handling and movement
 * - RenderComponent: Visual representation
 * - MathTrackerComponent: Progress tracking
 */
export class Player extends Entity {
  /**
   * Creates a new Player entity.
   *
   * @param {Object} options - Configuration options
   * @param {THREE.Vector3} [options.position] - Initial position
   * @param {THREE.Object3D} [options.mesh] - Player mesh (if available)
   * @param {number} [options.moveSpeed=5.0] - Movement speed
   * @param {number} [options.jumpForce=8.0] - Jump force
   * @param {number} [options.swingForce=15.0] - Arm swing force
   */
  constructor(options = {}) {
    super('player');

    // Add player tag for easy identification
    this.addTag('player');

    // Initialize transform component
    const transform = new TransformComponent({
      position: options.position || new THREE.Vector3(0, 5, 0),
      rotation: new THREE.Euler(0, 0, 0),
      scale: new THREE.Vector3(1, 1, 1),
    });
    this.addComponent(transform);

    // Initialize physics component
    // Player is a dynamic rigid body with capsule-like collider
    const physics = new PhysicsComponent({
      mass: 1.0,
      friction: 0.5,
      restitution: 0.1,
      type: 'dynamic',
      linearDamping: 0.2,
      angularDamping: 0.8,
      lockRotation: true, // Prevent player from tipping over
      colliders: [
        {
          type: 'capsule',
          height: 1.5,
          radius: 0.3,
        },
      ],
    });
    this.addComponent(physics);

    // Initialize controller component
    const controller = new ControllerComponent({
      moveSpeed: options.moveSpeed || 5.0,
      jumpForce: options.jumpForce || 8.0,
      swingForce: options.swingForce || 15.0,
      swingCooldown: 0.3,
      airControl: 0.5,
    });
    this.addComponent(controller);

    // Initialize render component
    const render = new RenderComponent({
      mesh: options.mesh || this._createPlaceholderMesh(),
      visible: true,
      castShadow: true,
      receiveShadow: false,
    });
    this.addComponent(render);

    // Initialize math tracker component
    const mathTracker = new MathTrackerComponent({
      initialScore: 0,
      initialDifficulty: 1,
      pointsPerCorrect: 10,
      streakBonus: 5,
    });
    this.addComponent(mathTracker);

    /**
     * Current speed boost multiplier
     * @type {number}
     * @private
     */
    this._speedBoostMultiplier = 1.0;

    /**
     * Active speed boost timeout
     * @type {number|null}
     * @private
     */
    this._speedBoostTimeout = null;
  }

  /**
   * Creates a placeholder mesh for the player (simple capsule).
   * This is used when no mesh is provided.
   *
   * @returns {THREE.Group} Placeholder player mesh
   * @private
   */
  _createPlaceholderMesh() {
    const group = new THREE.Group();

    // Create capsule-like shape with cylinder and spheres
    const geometry = new THREE.CapsuleGeometry(0.3, 1.2, 8, 16);
    const material = new THREE.MeshStandardMaterial({
      color: 0x4a90e2,
      roughness: 0.7,
      metalness: 0.3,
    });

    const capsule = new THREE.Mesh(geometry, material);
    capsule.castShadow = true;
    group.add(capsule);

    // Add simple "face" indicator
    const faceGeometry = new THREE.SphereGeometry(0.1, 8, 8);
    const faceMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.5,
    });

    const leftEye = new THREE.Mesh(faceGeometry, faceMaterial);
    leftEye.position.set(-0.1, 0.4, 0.25);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(faceGeometry, faceMaterial);
    rightEye.position.set(0.1, 0.4, 0.25);
    group.add(rightEye);

    return group;
  }

  /**
   * Sets the input manager for the controller component.
   *
   * @param {any} inputManager - Reference to the InputSystem
   */
  setInputManager(inputManager) {
    const controller = this.getComponent('ControllerComponent');
    if (controller) {
      controller.setInputManager(inputManager);
    }
  }

  /**
   * Applies an arm swing force in a specific direction.
   *
   * @param {THREE.Vector3} direction - Swing direction (normalized)
   */
  applyArmSwing(direction) {
    const physics = this.getComponent('PhysicsComponent');
    if (physics) {
      const controller = this.getComponent('ControllerComponent');
      const swingForce = controller ? controller.swingForce : 15.0;
      const force = direction.clone().multiplyScalar(swingForce);
      physics.applyImpulse(force);
    }
  }

  /**
   * Applies a speed boost to the player.
   *
   * @param {number} multiplier - Speed multiplier (e.g., 1.5 for 50% faster)
   * @param {number} duration - Duration in seconds
   */
  applySpeedBoost(multiplier, duration) {
    const controller = this.getComponent('ControllerComponent');
    if (!controller) return;

    // Clear existing boost timeout
    if (this._speedBoostTimeout !== null) {
      clearTimeout(this._speedBoostTimeout);
      // Restore original speed
      controller.moveSpeed /= this._speedBoostMultiplier;
    }

    // Apply new boost
    this._speedBoostMultiplier = multiplier;
    controller.moveSpeed *= multiplier;

    // Set timeout to remove boost
    this._speedBoostTimeout = setTimeout(() => {
      controller.moveSpeed /= multiplier;
      this._speedBoostMultiplier = 1.0;
      this._speedBoostTimeout = null;
    }, duration * 1000);
  }

  /**
   * Gets the player's current position.
   *
   * @returns {THREE.Vector3} Current position
   */
  getPosition() {
    const transform = this.getComponent('TransformComponent');
    return transform ? transform.position.clone() : new THREE.Vector3();
  }

  /**
   * Sets the player's position.
   *
   * @param {THREE.Vector3} position - New position
   */
  setPosition(position) {
    const transform = this.getComponent('TransformComponent');
    if (transform) {
      transform.position.copy(position);
    }
  }

  /**
   * Gets the player's current velocity.
   *
   * @returns {THREE.Vector3} Current velocity
   */
  getVelocity() {
    const physics = this.getComponent('PhysicsComponent');
    return physics ? physics.getVelocity() : new THREE.Vector3();
  }

  /**
   * Checks if the player is currently on the ground.
   *
   * @returns {boolean} True if grounded
   */
  isGrounded() {
    const physics = this.getComponent('PhysicsComponent');
    return physics ? physics.isGrounded : false;
  }

  /**
   * Gets the math tracker component.
   *
   * @returns {MathTrackerComponent} Math tracker component
   */
  getMathTracker() {
    return this.getComponent('MathTrackerComponent');
  }

  /**
   * Records a math problem answer.
   *
   * @param {Object} problem - The problem that was answered
   * @param {boolean} isCorrect - Whether the answer was correct
   * @param {number} timeTaken - Time taken in seconds
   */
  recordMathAnswer(problem, isCorrect, timeTaken) {
    const mathTracker = this.getMathTracker();
    if (mathTracker) {
      mathTracker.recordAnswer(problem, isCorrect, timeTaken);

      // Apply speed boost on correct answer
      if (isCorrect) {
        this.applySpeedBoost(1.3, 10); // 30% faster for 10 seconds
      }
    }
  }

  /**
   * Respawn the player at a specific position.
   *
   * @param {THREE.Vector3} position - Respawn position
   */
  respawn(position) {
    this.setPosition(position);

    const physics = this.getComponent('PhysicsComponent');
    if (physics) {
      physics.setVelocity(new THREE.Vector3(0, 0, 0));
      physics.wakeUp();
    }
  }

  /**
   * Update method called each frame.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    super.update(deltaTime);

    // Additional player-specific updates can go here
    // For example, checking for fall death, etc.
  }

  /**
   * Cleanup when player is destroyed.
   */
  destroy() {
    // Clear any active timeouts
    if (this._speedBoostTimeout !== null) {
      clearTimeout(this._speedBoostTimeout);
      this._speedBoostTimeout = null;
    }

    super.destroy();
  }
}
