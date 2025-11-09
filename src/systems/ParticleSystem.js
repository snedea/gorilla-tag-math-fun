import * as THREE from 'three';

/**
 * ParticleSystem - Visual effects for movement and interactions
 *
 * Responsibilities:
 * - Create particle emitters
 * - Update particle positions/lifetimes
 * - Render particles efficiently (GPU instancing)
 * - Particle pooling for performance
 */
export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.emitters = new Map(); // emitterId -> Emitter
    this.particlePool = [];
    this.maxPoolSize = 500;

    // Shared geometry and material for all particles
    this.particleGeometry = null;
    this.particleMaterial = null;

    this.initialized = false;
  }

  /**
   * Initialize particle system
   */
  init() {
    // Create shared particle geometry
    this.particleGeometry = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      -0.5, -0.5, 0,
      0.5, -0.5, 0,
      0.5, 0.5, 0,
      -0.5, 0.5, 0
    ]);
    const indices = new Uint16Array([0, 1, 2, 0, 2, 3]);

    this.particleGeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    this.particleGeometry.setIndex(new THREE.BufferAttribute(indices, 1));

    // Create shared material
    this.particleMaterial = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.initialized = true;
    console.log('[ParticleSystem] Initialized');
  }

  /**
   * Create a particle emitter
   * @param {Object} config - Emitter configuration
   * @returns {string} Emitter ID
   */
  createEmitter(config) {
    const {
      id,
      maxParticles = 100,
      particleLife = 1.0,
      emitRate = 20, // Particles per second
      velocity = { min: -1, max: 1 },
      size = { start: 0.3, end: 0.1 },
      color = { start: 0x00ff00, end: 0x0000ff },
      alpha = { start: 1.0, end: 0.0 },
      gravity = { x: 0, y: -1, z: 0 },
      continuous = true,
      position = { x: 0, y: 0, z: 0 }
    } = config;

    const emitter = new Emitter({
      id,
      maxParticles,
      particleLife,
      emitRate,
      velocity,
      size,
      color,
      alpha,
      gravity,
      continuous,
      position,
      geometry: this.particleGeometry,
      material: this.particleMaterial.clone()
    });

    this.emitters.set(id, emitter);
    this.scene.add(emitter.particleMesh);

    return id;
  }

  /**
   * Emit particles from an emitter
   * @param {string} emitterId
   * @param {Object} position - { x, y, z }
   * @param {number} count - Number of particles to emit
   */
  emit(emitterId, position, count = 1) {
    const emitter = this.emitters.get(emitterId);
    if (!emitter) {
      console.warn(`[ParticleSystem] Emitter not found: ${emitterId}`);
      return;
    }

    emitter.emit(position, count);
  }

  /**
   * Update all particle emitters
   * @param {number} deltaTime - Time since last frame (seconds)
   */
  update(deltaTime) {
    this.emitters.forEach(emitter => {
      emitter.update(deltaTime);
    });
  }

  /**
   * Remove an emitter
   * @param {string} emitterId
   */
  removeEmitter(emitterId) {
    const emitter = this.emitters.get(emitterId);
    if (!emitter) return;

    this.scene.remove(emitter.particleMesh);
    emitter.destroy();
    this.emitters.delete(emitterId);
  }

  /**
   * Clear all particles from all emitters
   */
  clear() {
    this.emitters.forEach(emitter => {
      emitter.clear();
    });
  }

  /**
   * Cleanup resources
   */
  destroy() {
    this.emitters.forEach(emitter => {
      this.scene.remove(emitter.particleMesh);
      emitter.destroy();
    });

    this.emitters.clear();

    if (this.particleGeometry) {
      this.particleGeometry.dispose();
    }

    if (this.particleMaterial) {
      this.particleMaterial.dispose();
    }

    this.initialized = false;
  }
}

/**
 * Particle Emitter class
 */
class Emitter {
  constructor(config) {
    this.id = config.id;
    this.maxParticles = config.maxParticles;
    this.particleLife = config.particleLife;
    this.emitRate = config.emitRate;
    this.velocity = config.velocity;
    this.size = config.size;
    this.color = config.color;
    this.alpha = config.alpha;
    this.gravity = config.gravity;
    this.continuous = config.continuous;
    this.position = config.position;

    // Particle pool
    this.particles = [];
    this.activeParticles = 0;

    // Emission timing
    this.emitTimer = 0;
    this.emitInterval = 1 / this.emitRate;

    // Create instanced mesh for efficient rendering
    this.particleMesh = new THREE.InstancedMesh(
      config.geometry,
      config.material,
      this.maxParticles
    );
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particleMesh.count = 0;

    // Initialize particle pool
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push(new Particle());
    }

    // Temp objects for updates
    this.tempMatrix = new THREE.Matrix4();
    this.tempPosition = new THREE.Vector3();
    this.tempQuaternion = new THREE.Quaternion();
    this.tempScale = new THREE.Vector3();
    this.tempColor = new THREE.Color();
  }

  /**
   * Emit particles
   * @param {Object} position
   * @param {number} count
   */
  emit(position, count) {
    for (let i = 0; i < count; i++) {
      if (this.activeParticles >= this.maxParticles) break;

      // Find inactive particle
      const particle = this.particles.find(p => !p.active);
      if (!particle) break;

      // Initialize particle
      particle.position.set(position.x, position.y, position.z);
      particle.velocity.set(
        THREE.MathUtils.randFloat(this.velocity.min, this.velocity.max),
        THREE.MathUtils.randFloat(this.velocity.min, this.velocity.max),
        THREE.MathUtils.randFloat(this.velocity.min, this.velocity.max)
      );
      particle.life = this.particleLife;
      particle.age = 0;
      particle.active = true;
      particle.size = this.size.start;

      this.activeParticles++;
    }
  }

  /**
   * Update all particles
   * @param {number} deltaTime
   */
  update(deltaTime) {
    // Update emission timer for continuous emission
    if (this.continuous) {
      this.emitTimer += deltaTime;
      while (this.emitTimer >= this.emitInterval) {
        this.emit(this.position, 1);
        this.emitTimer -= this.emitInterval;
      }
    }

    let instanceIndex = 0;

    // Update each particle
    for (let i = 0; i < this.particles.length; i++) {
      const particle = this.particles[i];
      if (!particle.active) continue;

      // Update age
      particle.age += deltaTime;

      // Deactivate if lifetime exceeded
      if (particle.age >= particle.life) {
        particle.active = false;
        this.activeParticles--;
        continue;
      }

      // Calculate lifetime progress (0 to 1)
      const t = particle.age / particle.life;

      // Update velocity with gravity
      particle.velocity.x += this.gravity.x * deltaTime;
      particle.velocity.y += this.gravity.y * deltaTime;
      particle.velocity.z += this.gravity.z * deltaTime;

      // Update position
      particle.position.x += particle.velocity.x * deltaTime;
      particle.position.y += particle.velocity.y * deltaTime;
      particle.position.z += particle.velocity.z * deltaTime;

      // Interpolate size
      particle.size = THREE.MathUtils.lerp(this.size.start, this.size.end, t);

      // Interpolate color
      this.tempColor.setHex(this.color.start).lerp(
        new THREE.Color(this.color.end),
        t
      );

      // Interpolate alpha
      const alpha = THREE.MathUtils.lerp(this.alpha.start, this.alpha.end, t);

      // Update instance matrix
      this.tempPosition.copy(particle.position);
      this.tempScale.set(particle.size, particle.size, particle.size);
      this.tempMatrix.compose(this.tempPosition, this.tempQuaternion, this.tempScale);
      this.particleMesh.setMatrixAt(instanceIndex, this.tempMatrix);

      // Update instance color (if material supports it)
      if (this.particleMesh.instanceColor) {
        this.particleMesh.setColorAt(instanceIndex, this.tempColor);
      }

      instanceIndex++;
    }

    // Update instance count
    this.particleMesh.count = instanceIndex;

    // Mark matrices as needing update
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) {
      this.particleMesh.instanceColor.needsUpdate = true;
    }
  }

  /**
   * Clear all particles
   */
  clear() {
    this.particles.forEach(particle => {
      particle.active = false;
    });
    this.activeParticles = 0;
    this.particleMesh.count = 0;
  }

  /**
   * Cleanup
   */
  destroy() {
    this.particles = [];
    this.activeParticles = 0;
  }
}

/**
 * Individual particle
 */
class Particle {
  constructor() {
    this.position = new THREE.Vector3();
    this.velocity = new THREE.Vector3();
    this.life = 1.0;
    this.age = 0;
    this.size = 1.0;
    this.active = false;
  }
}

// Preset emitter configurations
export const EMITTER_PRESETS = {
  TRAIL: {
    maxParticles: 100,
    particleLife: 0.5,
    emitRate: 30,
    velocity: { min: -0.5, max: 0.5 },
    size: { start: 0.3, end: 0.1 },
    color: { start: 0x00ff00, end: 0x0000ff },
    alpha: { start: 1.0, end: 0.0 },
    gravity: { x: 0, y: -1, z: 0 }
  },

  IMPACT: {
    maxParticles: 50,
    particleLife: 0.3,
    emitRate: 0,
    velocity: { min: -3, max: 3 },
    size: { start: 0.5, end: 0.1 },
    color: { start: 0xffffff, end: 0x888888 },
    alpha: { start: 1.0, end: 0.0 },
    gravity: { x: 0, y: -5, z: 0 },
    continuous: false
  },

  SUCCESS: {
    maxParticles: 100,
    particleLife: 1.0,
    emitRate: 0,
    velocity: { min: -2, max: 2 },
    size: { start: 0.4, end: 0.1 },
    color: { start: 0x00ff00, end: 0xffff00 },
    alpha: { start: 1.0, end: 0.0 },
    gravity: { x: 0, y: 2, z: 0 },
    continuous: false
  },

  ERROR: {
    maxParticles: 50,
    particleLife: 0.5,
    emitRate: 0,
    velocity: { min: -1, max: 1 },
    size: { start: 0.3, end: 0.05 },
    color: { start: 0xff0000, end: 0x880000 },
    alpha: { start: 1.0, end: 0.0 },
    gravity: { x: 0, y: -2, z: 0 },
    continuous: false
  }
};
