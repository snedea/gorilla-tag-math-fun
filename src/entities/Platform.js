import * as THREE from 'three';
import { Entity } from '../engine/Entity.js';
import { TransformComponent } from '../components/TransformComponent.js';
import { PhysicsComponent } from '../components/PhysicsComponent.js';
import { RenderComponent } from '../components/RenderComponent.js';

/**
 * Platform entity representing a static platform in the game world.
 *
 * Platforms are static objects that the player can stand on, jump from,
 * and swing to. They use the Entity-Component System with:
 * - TransformComponent: Position, rotation, scale
 * - PhysicsComponent: Static collision box
 * - RenderComponent: Visual representation
 */
export class Platform extends Entity {
  /**
   * Creates a new Platform entity.
   *
   * @param {string} id - Unique identifier for this platform
   * @param {Object} options - Configuration options
   * @param {THREE.Vector3} [options.position] - Platform position
   * @param {THREE.Vector3} [options.size] - Platform size (width, height, depth)
   * @param {THREE.Euler} [options.rotation] - Platform rotation
   * @param {number|string} [options.color=0x4CAF50] - Platform color
   * @param {THREE.Object3D} [options.mesh] - Custom mesh (if provided)
   * @param {number} [options.friction=0.8] - Surface friction
   * @param {number} [options.restitution=0.3] - Bounciness
   */
  constructor(id, options = {}) {
    super(id);

    // Add platform tag for easy identification
    this.addTag('platform');

    /**
     * Platform size
     * @type {THREE.Vector3}
     */
    this.size = options.size || new THREE.Vector3(10, 1, 10);

    /**
     * Platform color
     * @type {number|string}
     */
    this.color = options.color || 0x4CAF50;

    // Initialize transform component
    const transform = new TransformComponent({
      position: options.position || new THREE.Vector3(0, 0, 0),
      rotation: options.rotation || new THREE.Euler(0, 0, 0),
      scale: new THREE.Vector3(1, 1, 1),
    });
    this.addComponent(transform);

    // Initialize physics component
    // Platforms are static (don't move) rigid bodies
    const physics = new PhysicsComponent({
      type: 'static',
      friction: options.friction !== undefined ? options.friction : 0.8,
      restitution: options.restitution !== undefined ? options.restitution : 0.3,
      colliders: [
        {
          type: 'box',
          size: this.size,
        },
      ],
    });
    this.addComponent(physics);

    // Initialize render component
    const render = new RenderComponent({
      mesh: options.mesh || this._createPlatformMesh(),
      visible: true,
      castShadow: false,
      receiveShadow: true,
    });
    this.addComponent(render);
  }

  /**
   * Creates the default platform mesh.
   *
   * @returns {THREE.Mesh} Platform mesh
   * @private
   */
  _createPlatformMesh() {
    const geometry = new THREE.BoxGeometry(
      this.size.x,
      this.size.y,
      this.size.z
    );

    const material = new THREE.MeshStandardMaterial({
      color: this.color,
      roughness: 0.8,
      metalness: 0.2,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;

    return mesh;
  }

  /**
   * Sets the platform color.
   *
   * @param {number|string} color - New color
   */
  setColor(color) {
    this.color = color;

    const render = this.getComponent('RenderComponent');
    if (render && render.mesh && render.mesh.material) {
      render.mesh.material.color.set(color);
    }
  }

  /**
   * Gets the platform's world position.
   *
   * @returns {THREE.Vector3} World position
   */
  getPosition() {
    const transform = this.getComponent('TransformComponent');
    return transform ? transform.position.clone() : new THREE.Vector3();
  }

  /**
   * Gets the platform's size.
   *
   * @returns {THREE.Vector3} Platform size
   */
  getSize() {
    return this.size.clone();
  }

  /**
   * Gets the platform's bounding box in world space.
   *
   * @returns {THREE.Box3} Bounding box
   */
  getBoundingBox() {
    const transform = this.getComponent('TransformComponent');
    if (!transform) {
      return new THREE.Box3();
    }

    const halfSize = this.size.clone().multiplyScalar(0.5);
    const min = transform.position.clone().sub(halfSize);
    const max = transform.position.clone().add(halfSize);

    return new THREE.Box3(min, max);
  }

  /**
   * Checks if a point is on or near the platform surface.
   *
   * @param {THREE.Vector3} point - Point to check
   * @param {number} [tolerance=0.1] - Distance tolerance
   * @returns {boolean} True if point is on surface
   */
  isPointOnSurface(point, tolerance = 0.1) {
    const bbox = this.getBoundingBox();

    // Check if point is within horizontal bounds
    const withinX = point.x >= bbox.min.x && point.x <= bbox.max.x;
    const withinZ = point.z >= bbox.min.z && point.z <= bbox.max.z;

    // Check if point is just above the top surface
    const onTopSurface = Math.abs(point.y - bbox.max.y) <= tolerance;

    return withinX && withinZ && onTopSurface;
  }

  /**
   * Update method called each frame.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    super.update(deltaTime);
    // Platforms are static, so no additional updates needed
  }
}

/**
 * Creates a simple rectangular platform.
 *
 * @param {string} id - Platform ID
 * @param {THREE.Vector3} position - Platform position
 * @param {THREE.Vector3} size - Platform size
 * @param {Object} [options] - Additional options
 * @returns {Platform} New platform instance
 */
export function createPlatform(id, position, size, options = {}) {
  return new Platform(id, {
    position,
    size,
    ...options,
  });
}

/**
 * Creates a platform from a configuration object.
 *
 * @param {Object} config - Platform configuration
 * @param {string} config.id - Platform ID
 * @param {Object} config.position - Position {x, y, z}
 * @param {Object} config.size - Size {x, y, z}
 * @param {string} [config.color] - Platform color
 * @returns {Platform} New platform instance
 */
export function createPlatformFromConfig(config) {
  return new Platform(config.id, {
    position: new THREE.Vector3(
      config.position.x,
      config.position.y,
      config.position.z
    ),
    size: new THREE.Vector3(
      config.size.x,
      config.size.y,
      config.size.z
    ),
    color: config.color,
    rotation: config.rotation ? new THREE.Euler(
      config.rotation.x || 0,
      config.rotation.y || 0,
      config.rotation.z || 0
    ) : undefined,
  });
}
