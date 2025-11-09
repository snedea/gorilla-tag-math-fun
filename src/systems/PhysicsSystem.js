import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';

/**
 * PhysicsSystem - Rapier.js integration for physics simulation
 *
 * Responsibilities:
 * - Initialize Rapier world with gravity
 * - Create and manage rigid bodies
 * - Step physics simulation each frame
 * - Handle collision detection and events
 * - Provide raycasting for ground detection
 */
export class PhysicsSystem {
  constructor(gravity = -9.81) {
    this.world = null;
    this.gravity = new THREE.Vector3(0, gravity, 0);
    this.rigidBodies = new Map(); // entity.id -> { rigidBody, collider }
    this.collisionCallbacks = {
      enter: [],
      exit: []
    };
    this.initialized = false;
    this.timestep = 1 / 60; // Fixed timestep
    this.eventQueue = null;
  }

  /**
   * Initialize Rapier physics world
   */
  async init() {
    try {
      await RAPIER.init();

      // Create world with gravity
      this.world = new RAPIER.World(this.gravity);

      // Create event queue for collision detection
      this.eventQueue = new RAPIER.EventQueue(true);

      this.initialized = true;
      console.log('[PhysicsSystem] Initialized with gravity:', this.gravity);

      return true;
    } catch (error) {
      console.error('[PhysicsSystem] Failed to initialize:', error);
      throw error;
    }
  }

  /**
   * Create a rigid body for an entity
   * @param {Entity} entity - Entity to attach physics to
   * @param {Object} descriptor - Physics configuration
   * @returns {Object} { rigidBody, collider }
   */
  createRigidBody(entity, descriptor = {}) {
    if (!this.initialized) {
      console.error('[PhysicsSystem] Not initialized');
      return null;
    }

    const {
      type = 'dynamic', // 'dynamic', 'static', 'kinematic'
      position = { x: 0, y: 0, z: 0 },
      rotation = { x: 0, y: 0, z: 0, w: 1 },
      mass = 1.0,
      friction = 0.5,
      restitution = 0.1,
      linearDamping = 0.2,
      angularDamping = 0.8,
      colliderType = 'cuboid', // 'cuboid', 'sphere', 'capsule'
      colliderSize = { x: 1, y: 1, z: 1 }, // Dimensions
      sensor = false, // Trigger collision without physical response
      lockRotations = false
    } = descriptor;

    // Create rigid body description
    let rigidBodyDesc;
    switch (type) {
      case 'static':
        rigidBodyDesc = RAPIER.RigidBodyDesc.fixed();
        break;
      case 'kinematic':
        rigidBodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased();
        break;
      case 'dynamic':
      default:
        rigidBodyDesc = RAPIER.RigidBodyDesc.dynamic();
        break;
    }

    // Set position and rotation
    rigidBodyDesc.setTranslation(position.x, position.y, position.z);
    if (rotation.w !== undefined) {
      rigidBodyDesc.setRotation({ x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w });
    }

    // Set physics properties
    if (type === 'dynamic') {
      rigidBodyDesc.setLinearDamping(linearDamping);
      rigidBodyDesc.setAngularDamping(angularDamping);

      if (lockRotations) {
        rigidBodyDesc.lockRotations(true, true);
      }
    }

    // Create rigid body
    const rigidBody = this.world.createRigidBody(rigidBodyDesc);

    // Create collider description
    let colliderDesc;
    switch (colliderType) {
      case 'sphere':
        colliderDesc = RAPIER.ColliderDesc.ball(colliderSize.radius || 1.0);
        break;
      case 'capsule':
        colliderDesc = RAPIER.ColliderDesc.capsule(
          colliderSize.halfHeight || 1.0,
          colliderSize.radius || 0.5
        );
        break;
      case 'cuboid':
      default:
        colliderDesc = RAPIER.ColliderDesc.cuboid(
          colliderSize.x / 2,
          colliderSize.y / 2,
          colliderSize.z / 2
        );
        break;
    }

    // Set collider properties
    colliderDesc.setFriction(friction);
    colliderDesc.setRestitution(restitution);
    colliderDesc.setMass(mass);
    colliderDesc.setSensor(sensor);

    // Create collider
    const collider = this.world.createCollider(colliderDesc, rigidBody);

    // Store reference
    const physicsData = { rigidBody, collider, entity };
    this.rigidBodies.set(entity.id, physicsData);

    // Store entity reference on rigid body for collision callbacks
    rigidBody.userData = { entityId: entity.id };

    return physicsData;
  }

  /**
   * Destroy rigid body for an entity
   * @param {Entity} entity
   */
  destroyRigidBody(entity) {
    const physicsData = this.rigidBodies.get(entity.id);
    if (!physicsData) return;

    // Remove from world
    this.world.removeRigidBody(physicsData.rigidBody);
    this.rigidBodies.delete(entity.id);
  }

  /**
   * Get rigid body for an entity
   * @param {Entity|string} entityOrId
   * @returns {Object|null}
   */
  getRigidBody(entityOrId) {
    const id = typeof entityOrId === 'string' ? entityOrId : entityOrId.id;
    return this.rigidBodies.get(id);
  }

  /**
   * Step physics simulation
   * @param {number} deltaTime - Time since last frame (seconds)
   */
  update(deltaTime) {
    if (!this.initialized || !this.world) return;

    // Step physics with fixed timestep
    this.world.timestep = this.timestep;
    this.world.step(this.eventQueue);

    // Process collision events
    this.processCollisionEvents();

    // Sync entity transforms with rigid bodies
    this.syncTransforms();
  }

  /**
   * Process collision events from event queue
   */
  processCollisionEvents() {
    if (!this.eventQueue) return;

    this.eventQueue.drainCollisionEvents((handle1, handle2, started) => {
      const collider1 = this.world.getCollider(handle1);
      const collider2 = this.world.getCollider(handle2);

      if (!collider1 || !collider2) return;

      const body1 = collider1.parent();
      const body2 = collider2.parent();

      if (!body1 || !body2) return;

      const entity1Id = body1.userData?.entityId;
      const entity2Id = body2.userData?.entityId;

      if (!entity1Id || !entity2Id) return;

      const physicsData1 = this.rigidBodies.get(entity1Id);
      const physicsData2 = this.rigidBodies.get(entity2Id);

      if (!physicsData1 || !physicsData2) return;

      const callbacks = started ? this.collisionCallbacks.enter : this.collisionCallbacks.exit;

      callbacks.forEach(callback => {
        callback(physicsData1.entity, physicsData2.entity);
      });
    });
  }

  /**
   * Sync entity transforms with physics rigid bodies
   */
  syncTransforms() {
    this.rigidBodies.forEach(({ rigidBody, entity }) => {
      const transformComponent = entity.getComponent('TransformComponent');
      if (!transformComponent) return;

      // Get position from rigid body
      const position = rigidBody.translation();
      transformComponent.position.set(position.x, position.y, position.z);

      // Get rotation from rigid body
      const rotation = rigidBody.rotation();
      transformComponent.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    });
  }

  /**
   * Register collision enter callback
   * @param {Function} callback - (entityA, entityB) => void
   */
  onCollisionEnter(callback) {
    this.collisionCallbacks.enter.push(callback);
  }

  /**
   * Register collision exit callback
   * @param {Function} callback - (entityA, entityB) => void
   */
  onCollisionExit(callback) {
    this.collisionCallbacks.exit.push(callback);
  }

  /**
   * Perform raycast for ground detection or other purposes
   * @param {THREE.Vector3} origin - Ray origin
   * @param {THREE.Vector3} direction - Ray direction (normalized)
   * @param {number} maxDistance - Maximum ray distance
   * @returns {Object|null} - { point, normal, entity } or null if no hit
   */
  raycast(origin, direction, maxDistance = 100) {
    if (!this.initialized) return null;

    const ray = new RAPIER.Ray(origin, direction);
    const hit = this.world.castRay(ray, maxDistance, true);

    if (hit) {
      const collider = hit.collider;
      const body = collider.parent();
      const entityId = body?.userData?.entityId;
      const physicsData = entityId ? this.rigidBodies.get(entityId) : null;

      return {
        point: ray.pointAt(hit.toi),
        normal: hit.normal,
        distance: hit.toi,
        entity: physicsData?.entity || null
      };
    }

    return null;
  }

  /**
   * Apply force to rigid body
   * @param {Entity|string} entityOrId
   * @param {THREE.Vector3} force
   * @param {boolean} wake - Wake up body if sleeping
   */
  applyForce(entityOrId, force, wake = true) {
    const physicsData = this.getRigidBody(entityOrId);
    if (!physicsData) return;

    physicsData.rigidBody.addForce(force, wake);
  }

  /**
   * Apply impulse to rigid body (instant velocity change)
   * @param {Entity|string} entityOrId
   * @param {THREE.Vector3} impulse
   * @param {boolean} wake - Wake up body if sleeping
   */
  applyImpulse(entityOrId, impulse, wake = true) {
    const physicsData = this.getRigidBody(entityOrId);
    if (!physicsData) return;

    physicsData.rigidBody.applyImpulse(impulse, wake);
  }

  /**
   * Set velocity of rigid body
   * @param {Entity|string} entityOrId
   * @param {THREE.Vector3} velocity
   */
  setVelocity(entityOrId, velocity) {
    const physicsData = this.getRigidBody(entityOrId);
    if (!physicsData) return;

    physicsData.rigidBody.setLinvel(velocity, true);
  }

  /**
   * Get velocity of rigid body
   * @param {Entity|string} entityOrId
   * @returns {THREE.Vector3|null}
   */
  getVelocity(entityOrId) {
    const physicsData = this.getRigidBody(entityOrId);
    if (!physicsData) return null;

    const vel = physicsData.rigidBody.linvel();
    return new THREE.Vector3(vel.x, vel.y, vel.z);
  }

  /**
   * Cleanup all physics resources
   */
  destroy() {
    if (this.world) {
      this.rigidBodies.clear();
      this.world.free();
      this.world = null;
    }
    this.initialized = false;
  }
}

// Physics constants for easy reference
export const PHYSICS_CONFIG = {
  gravity: { x: 0, y: -9.81, z: 0 },
  timestep: 1 / 60,
  player: {
    mass: 1.0,
    friction: 0.5,
    restitution: 0.1,
    linearDamping: 0.2,
    angularDamping: 0.8,
    lockRotations: true
  },
  platform: {
    type: 'static',
    friction: 0.8,
    restitution: 0.3
  }
};
