import * as THREE from 'three';
import { Entity } from '../engine/Entity.js';
import { TransformComponent } from '../components/TransformComponent.js';
import { PhysicsComponent } from '../components/PhysicsComponent.js';
import { RenderComponent } from '../components/RenderComponent.js';

/**
 * Collectible entity types
 */
export const CollectibleType = {
  SPEED_BOOST: 'speedBoost',
  JUMP_BOOST: 'jumpBoost',
  SCORE_MULTIPLIER: 'scoreMultiplier',
  INVINCIBILITY: 'invincibility',
  COIN: 'coin',
};

/**
 * Collectible entity representing items that can be collected by the player.
 *
 * Collectibles provide various effects when collected:
 * - Speed boosts: Temporary increase in movement speed
 * - Jump boosts: Temporary increase in jump height
 * - Score multipliers: Increase points earned from correct answers
 * - Coins: Increase score
 *
 * They use the Entity-Component System with:
 * - TransformComponent: Position, rotation, scale
 * - PhysicsComponent: Sensor collider (triggers collection on contact)
 * - RenderComponent: Visual representation with animations
 */
export class Collectible extends Entity {
  /**
   * Creates a new Collectible entity.
   *
   * @param {string} id - Unique identifier for this collectible
   * @param {Object} options - Configuration options
   * @param {string} [options.type='coin'] - Collectible type
   * @param {THREE.Vector3} [options.position] - Collectible position
   * @param {number} [options.value=1] - Value or effect magnitude
   * @param {number} [options.duration=10] - Effect duration in seconds (for temporary effects)
   * @param {THREE.Object3D} [options.mesh] - Custom mesh (if provided)
   * @param {number} [options.size=0.5] - Collectible size
   * @param {boolean} [options.respawn=false] - Whether collectible respawns after collection
   * @param {number} [options.respawnTime=30] - Respawn time in seconds
   */
  constructor(id, options = {}) {
    super(id);

    // Add collectible tag for easy identification
    this.addTag('collectible');
    this.addTag('interactive');

    /**
     * Collectible type
     * @type {string}
     */
    this.type = options.type || CollectibleType.COIN;

    /**
     * Collectible value or effect magnitude
     * @type {number}
     */
    this.value = options.value !== undefined ? options.value : 1;

    /**
     * Effect duration in seconds (for temporary effects)
     * @type {number}
     */
    this.duration = options.duration !== undefined ? options.duration : 10;

    /**
     * Collectible size
     * @type {number}
     */
    this.size = options.size || 0.5;

    /**
     * Whether the collectible is currently active (can be collected)
     * @type {boolean}
     */
    this.isActive = true;

    /**
     * Whether the collectible has been collected
     * @type {boolean}
     */
    this.isCollected = false;

    /**
     * Whether the collectible respawns after collection
     * @type {boolean}
     */
    this.respawn = options.respawn || false;

    /**
     * Respawn time in seconds
     * @type {number}
     */
    this.respawnTime = options.respawnTime || 30;

    /**
     * Callback function when collectible is collected
     * @type {Function|null}
     */
    this.onCollect = null;

    /**
     * Animation state
     * @type {Object}
     * @private
     */
    this._animationState = {
      rotationSpeed: 2.0,
      bobSpeed: 2.0,
      bobAmount: 0.2,
      bobOffset: Math.random() * Math.PI * 2, // Random start offset
      pulseSpeed: 3.0,
      pulseAmount: 0.1,
    };

    /**
     * Respawn timer
     * @type {number}
     * @private
     */
    this._respawnTimer = 0;

    // Initialize transform component
    const transform = new TransformComponent({
      position: options.position || new THREE.Vector3(0, 2, 0),
      rotation: new THREE.Euler(0, 0, 0),
      scale: new THREE.Vector3(this.size, this.size, this.size),
    });
    this.addComponent(transform);

    // Initialize physics component as a sensor (trigger only)
    const physics = new PhysicsComponent({
      type: 'static',
      sensor: true, // Sensor = triggers collision events but has no physical response
      colliders: [
        {
          type: 'sphere',
          radius: this.size * 0.6,
        },
      ],
    });
    this.addComponent(physics);

    // Initialize render component
    const render = new RenderComponent({
      mesh: options.mesh || this._createCollectibleMesh(),
      visible: true,
      castShadow: false,
      receiveShadow: false,
    });
    this.addComponent(render);
  }

  /**
   * Creates the default collectible mesh based on type.
   *
   * @returns {THREE.Group} Collectible mesh
   * @private
   */
  _createCollectibleMesh() {
    const group = new THREE.Group();

    switch (this.type) {
      case CollectibleType.SPEED_BOOST:
        this._createSpeedBoostMesh(group);
        break;
      case CollectibleType.JUMP_BOOST:
        this._createJumpBoostMesh(group);
        break;
      case CollectibleType.SCORE_MULTIPLIER:
        this._createScoreMultiplierMesh(group);
        break;
      case CollectibleType.INVINCIBILITY:
        this._createInvincibilityMesh(group);
        break;
      case CollectibleType.COIN:
      default:
        this._createCoinMesh(group);
        break;
    }

    return group;
  }

  /**
   * Creates a coin mesh.
   * @private
   */
  _createCoinMesh(group) {
    const geometry = new THREE.CylinderGeometry(this.size * 0.8, this.size * 0.8, this.size * 0.2, 16);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      roughness: 0.3,
      metalness: 0.8,
      emissive: 0xffd700,
      emissiveIntensity: 0.3,
    });

    const coin = new THREE.Mesh(geometry, material);
    coin.rotation.x = Math.PI / 2;
    group.add(coin);
  }

  /**
   * Creates a speed boost mesh.
   * @private
   */
  _createSpeedBoostMesh(group) {
    // Arrow pointing forward
    const geometry = new THREE.ConeGeometry(this.size * 0.6, this.size * 1.2, 8);
    const material = new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      roughness: 0.5,
      metalness: 0.5,
      emissive: 0x00ff00,
      emissiveIntensity: 0.4,
    });

    const cone = new THREE.Mesh(geometry, material);
    cone.rotation.x = -Math.PI / 2;
    group.add(cone);

    // Add trail effect
    const trailGeometry = new THREE.ConeGeometry(this.size * 0.4, this.size * 0.8, 8);
    const trailMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ff00,
      roughness: 0.5,
      metalness: 0.5,
      transparent: true,
      opacity: 0.5,
    });

    const trail = new THREE.Mesh(trailGeometry, trailMaterial);
    trail.rotation.x = -Math.PI / 2;
    trail.position.z = -0.3;
    group.add(trail);
  }

  /**
   * Creates a jump boost mesh.
   * @private
   */
  _createJumpBoostMesh(group) {
    // Arrow pointing up
    const geometry = new THREE.ConeGeometry(this.size * 0.6, this.size * 1.2, 8);
    const material = new THREE.MeshStandardMaterial({
      color: 0x0080ff,
      roughness: 0.5,
      metalness: 0.5,
      emissive: 0x0080ff,
      emissiveIntensity: 0.4,
    });

    const cone = new THREE.Mesh(geometry, material);
    group.add(cone);
  }

  /**
   * Creates a score multiplier mesh.
   * @private
   */
  _createScoreMultiplierMesh(group) {
    // Star shape
    const geometry = new THREE.SphereGeometry(this.size * 0.8, 8, 8);
    const material = new THREE.MeshStandardMaterial({
      color: 0xff00ff,
      roughness: 0.4,
      metalness: 0.6,
      emissive: 0xff00ff,
      emissiveIntensity: 0.5,
    });

    const star = new THREE.Mesh(geometry, material);
    group.add(star);

    // Add rotating ring
    const ringGeometry = new THREE.TorusGeometry(this.size * 1.2, this.size * 0.1, 8, 16);
    const ringMaterial = new THREE.MeshStandardMaterial({
      color: 0xff00ff,
      transparent: true,
      opacity: 0.7,
    });

    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  }

  /**
   * Creates an invincibility mesh.
   * @private
   */
  _createInvincibilityMesh(group) {
    // Shield-like sphere
    const geometry = new THREE.SphereGeometry(this.size * 0.8, 16, 16);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffaa00,
      roughness: 0.3,
      metalness: 0.7,
      emissive: 0xffaa00,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.8,
    });

    const shield = new THREE.Mesh(geometry, material);
    group.add(shield);
  }

  /**
   * Collects the collectible and applies its effect.
   *
   * @param {Entity} collector - The entity collecting this item (usually player)
   * @returns {Object|null} Collection data or null if not active
   */
  collect(collector) {
    if (!this.isActive || this.isCollected) {
      return null;
    }

    // Mark as collected
    this.isCollected = true;
    this.isActive = false;

    // Hide the collectible
    const render = this.getComponent('RenderComponent');
    if (render) {
      render.setVisible(false);
    }

    // Prepare collection data
    const collectionData = {
      type: this.type,
      value: this.value,
      duration: this.duration,
      collectible: this,
    };

    // Call collection callback
    if (this.onCollect) {
      this.onCollect(collectionData, collector);
    }

    // Start respawn timer if respawn is enabled
    if (this.respawn) {
      this._respawnTimer = this.respawnTime;
    }

    return collectionData;
  }

  /**
   * Respawns the collectible.
   */
  respawnCollectible() {
    this.isCollected = false;
    this.isActive = true;
    this._respawnTimer = 0;

    // Show the collectible
    const render = this.getComponent('RenderComponent');
    if (render) {
      render.setVisible(true);
    }
  }

  /**
   * Gets the collectible's world position.
   *
   * @returns {THREE.Vector3} World position
   */
  getPosition() {
    const transform = this.getComponent('TransformComponent');
    return transform ? transform.position.clone() : new THREE.Vector3();
  }

  /**
   * Gets the effect description for UI display.
   *
   * @returns {string} Effect description
   */
  getEffectDescription() {
    switch (this.type) {
      case CollectibleType.SPEED_BOOST:
        return `Speed Boost x${this.value} for ${this.duration}s`;
      case CollectibleType.JUMP_BOOST:
        return `Jump Boost x${this.value} for ${this.duration}s`;
      case CollectibleType.SCORE_MULTIPLIER:
        return `Score x${this.value} for ${this.duration}s`;
      case CollectibleType.INVINCIBILITY:
        return `Invincibility for ${this.duration}s`;
      case CollectibleType.COIN:
        return `+${this.value} points`;
      default:
        return 'Unknown effect';
    }
  }

  /**
   * Update method called each frame.
   * Animates the collectible with rotation, bobbing, and pulsing.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    super.update(deltaTime);

    // Handle respawn timer
    if (!this.isActive && this.respawn && this._respawnTimer > 0) {
      this._respawnTimer -= deltaTime;
      if (this._respawnTimer <= 0) {
        this.respawnCollectible();
      }
    }

    // Animate only if active and visible
    if (this.isActive && !this.isCollected) {
      const transform = this.getComponent('TransformComponent');
      const render = this.getComponent('RenderComponent');

      if (transform && render && render.mesh) {
        // Rotate
        this._animationState.bobOffset += deltaTime * this._animationState.bobSpeed;
        transform.rotation.y += deltaTime * this._animationState.rotationSpeed;

        // Bob up and down
        const basePosY = transform.position.y;
        const bobOffset = Math.sin(this._animationState.bobOffset) * this._animationState.bobAmount;

        // Apply bobbing (we need to store the base position)
        if (!this._basePositionY) {
          this._basePositionY = basePosY;
        }
        transform.position.y = this._basePositionY + bobOffset;

        // Pulse scale
        const pulseOffset = Math.sin(this._animationState.bobOffset * this._animationState.pulseSpeed);
        const scale = 1.0 + pulseOffset * this._animationState.pulseAmount;
        render.mesh.scale.setScalar(scale);
      }
    }
  }

  /**
   * Cleanup when collectible is destroyed.
   */
  destroy() {
    super.destroy();
  }
}

/**
 * Creates a collectible from a configuration object.
 *
 * @param {Object} config - Collectible configuration
 * @param {string} config.id - Collectible ID
 * @param {string} config.type - Collectible type
 * @param {Object} config.position - Position {x, y, z}
 * @param {number} [config.value] - Effect value/magnitude
 * @param {number} [config.duration] - Effect duration
 * @returns {Collectible} New collectible instance
 */
export function createCollectibleFromConfig(config) {
  return new Collectible(config.id, {
    type: config.type,
    position: new THREE.Vector3(
      config.position.x,
      config.position.y,
      config.position.z
    ),
    value: config.value,
    duration: config.duration,
    size: config.size,
    respawn: config.respawn,
    respawnTime: config.respawnTime,
  });
}
