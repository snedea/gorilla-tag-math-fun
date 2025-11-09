import * as THREE from 'three';
import { Component } from '../engine/Component.js';

/**
 * PhysicsComponent integrates with the Rapier physics engine.
 *
 * This component manages a rigid body in the physics simulation and
 * synchronizes its state with the entity's TransformComponent.
 */
export class PhysicsComponent extends Component {
  /**
   * Creates a new PhysicsComponent.
   *
   * @param {Object} options - Configuration options
   * @param {number} [options.mass=1.0] - Mass of the rigid body
   * @param {number} [options.friction=0.5] - Friction coefficient
   * @param {number} [options.restitution=0.1] - Bounciness (0 = no bounce, 1 = perfect bounce)
   * @param {string} [options.type='dynamic'] - Body type: 'dynamic', 'static', or 'kinematic'
   * @param {number} [options.linearDamping=0.0] - Linear velocity damping
   * @param {number} [options.angularDamping=0.0] - Angular velocity damping
   * @param {boolean} [options.sensor=false] - If true, body is a sensor (triggers collisions but doesn't physically collide)
   * @param {boolean} [options.lockRotation=false] - If true, prevent rotation
   */
  constructor(options = {}) {
    super('PhysicsComponent');

    /**
     * Mass of the rigid body
     * @type {number}
     */
    this.mass = options.mass !== undefined ? options.mass : 1.0;

    /**
     * Friction coefficient
     * @type {number}
     */
    this.friction = options.friction !== undefined ? options.friction : 0.5;

    /**
     * Restitution (bounciness)
     * @type {number}
     */
    this.restitution = options.restitution !== undefined ? options.restitution : 0.1;

    /**
     * Body type: 'dynamic', 'static', or 'kinematic'
     * @type {string}
     */
    this.type = options.type || 'dynamic';

    /**
     * Linear velocity damping
     * @type {number}
     */
    this.linearDamping = options.linearDamping !== undefined ? options.linearDamping : 0.0;

    /**
     * Angular velocity damping
     * @type {number}
     */
    this.angularDamping = options.angularDamping !== undefined ? options.angularDamping : 0.0;

    /**
     * Whether this is a sensor (triggers collisions without physical response)
     * @type {boolean}
     */
    this.sensor = options.sensor || false;

    /**
     * Whether rotation is locked
     * @type {boolean}
     */
    this.lockRotation = options.lockRotation || false;

    /**
     * Reference to the Rapier RigidBody
     * Set by PhysicsSystem when body is created
     * @type {any}
     */
    this.rigidBody = null;

    /**
     * Current velocity (cached from rigid body)
     * @type {THREE.Vector3}
     */
    this.velocity = new THREE.Vector3(0, 0, 0);

    /**
     * Current angular velocity (cached from rigid body)
     * @type {THREE.Vector3}
     */
    this.angularVelocity = new THREE.Vector3(0, 0, 0);

    /**
     * Whether the physics body is on the ground
     * @type {boolean}
     */
    this.isGrounded = false;

    /**
     * Cached collider descriptors for this body
     * @type {Array<Object>}
     */
    this.colliderDescriptors = options.colliders || [];
  }

  /**
   * Applies a force to the rigid body at its center of mass.
   *
   * @param {THREE.Vector3} force - Force vector to apply
   */
  applyForce(force) {
    if (this.rigidBody && this.type === 'dynamic') {
      this.rigidBody.addForce({ x: force.x, y: force.y, z: force.z }, true);
    }
  }

  /**
   * Applies an impulse to the rigid body at its center of mass.
   * An impulse is an instantaneous change in velocity.
   *
   * @param {THREE.Vector3} impulse - Impulse vector to apply
   */
  applyImpulse(impulse) {
    if (this.rigidBody && this.type === 'dynamic') {
      this.rigidBody.applyImpulse({ x: impulse.x, y: impulse.y, z: impulse.z }, true);
    }
  }

  /**
   * Applies torque to the rigid body.
   *
   * @param {THREE.Vector3} torque - Torque vector to apply
   */
  applyTorque(torque) {
    if (this.rigidBody && this.type === 'dynamic' && !this.lockRotation) {
      this.rigidBody.addTorque({ x: torque.x, y: torque.y, z: torque.z }, true);
    }
  }

  /**
   * Applies a torque impulse to the rigid body.
   *
   * @param {THREE.Vector3} torqueImpulse - Torque impulse vector to apply
   */
  applyTorqueImpulse(torqueImpulse) {
    if (this.rigidBody && this.type === 'dynamic' && !this.lockRotation) {
      this.rigidBody.applyTorqueImpulse({ x: torqueImpulse.x, y: torqueImpulse.y, z: torqueImpulse.z }, true);
    }
  }

  /**
   * Sets the linear velocity of the rigid body.
   *
   * @param {THREE.Vector3} velocity - New velocity vector
   */
  setVelocity(velocity) {
    if (this.rigidBody && this.type === 'dynamic') {
      this.rigidBody.setLinvel({ x: velocity.x, y: velocity.y, z: velocity.z }, true);
      this.velocity.copy(velocity);
    }
  }

  /**
   * Gets the current linear velocity.
   *
   * @returns {THREE.Vector3} Current velocity
   */
  getVelocity() {
    if (this.rigidBody) {
      const linvel = this.rigidBody.linvel();
      this.velocity.set(linvel.x, linvel.y, linvel.z);
    }
    return this.velocity;
  }

  /**
   * Sets the angular velocity of the rigid body.
   *
   * @param {THREE.Vector3} angularVelocity - New angular velocity vector
   */
  setAngularVelocity(angularVelocity) {
    if (this.rigidBody && this.type === 'dynamic' && !this.lockRotation) {
      this.rigidBody.setAngvel({ x: angularVelocity.x, y: angularVelocity.y, z: angularVelocity.z }, true);
      this.angularVelocity.copy(angularVelocity);
    }
  }

  /**
   * Gets the current angular velocity.
   *
   * @returns {THREE.Vector3} Current angular velocity
   */
  getAngularVelocity() {
    if (this.rigidBody) {
      const angvel = this.rigidBody.angvel();
      this.angularVelocity.set(angvel.x, angvel.y, angvel.z);
    }
    return this.angularVelocity;
  }

  /**
   * Resets all forces and torques on the rigid body.
   */
  resetForces() {
    if (this.rigidBody) {
      this.rigidBody.resetForces(true);
      this.rigidBody.resetTorques(true);
    }
  }

  /**
   * Wakes up the rigid body if it's sleeping.
   */
  wakeUp() {
    if (this.rigidBody) {
      this.rigidBody.wakeUp();
    }
  }

  /**
   * Puts the rigid body to sleep.
   */
  sleep() {
    if (this.rigidBody) {
      this.rigidBody.sleep();
    }
  }

  /**
   * Checks if the rigid body is sleeping.
   *
   * @returns {boolean} True if sleeping
   */
  isSleeping() {
    return this.rigidBody ? this.rigidBody.isSleeping() : false;
  }

  /**
   * Sets the gravity scale for this rigid body.
   * 1.0 = normal gravity, 0.0 = no gravity, 2.0 = double gravity
   *
   * @param {number} scale - Gravity scale
   */
  setGravityScale(scale) {
    if (this.rigidBody) {
      this.rigidBody.setGravityScale(scale, true);
    }
  }

  /**
   * Synchronizes velocity cache with the actual rigid body.
   * Called by PhysicsSystem during update.
   */
  syncVelocity() {
    if (this.rigidBody) {
      const linvel = this.rigidBody.linvel();
      this.velocity.set(linvel.x, linvel.y, linvel.z);

      const angvel = this.rigidBody.angvel();
      this.angularVelocity.set(angvel.x, angvel.y, angvel.z);
    }
  }

  /**
   * Update method called each frame.
   * Syncs velocity data from the rigid body.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    if (!this.enabled || !this.rigidBody) return;

    // Sync velocity from rigid body
    this.syncVelocity();
  }

  /**
   * Cleanup when component is destroyed.
   */
  destroy() {
    super.destroy();
    // Note: The actual rigid body cleanup should be handled by PhysicsSystem
    this.rigidBody = null;
    this.velocity = null;
    this.angularVelocity = null;
  }
}
