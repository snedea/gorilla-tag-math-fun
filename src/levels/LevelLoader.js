/**
 * LevelLoader.js - Level loading and management
 *
 * Responsibilities:
 * - Load level configurations
 * - Instantiate level entities (platforms, question blocks, gates)
 * - Manage level transitions
 * - Handle level completion
 */

import TutorialLevel from './TutorialLevel.js';
import Level1 from './Level1.js';

export class LevelLoader {
  constructor(entityManager, assetLoader, physicsSystem, renderSystem) {
    this.entityManager = entityManager;
    this.assetLoader = assetLoader;
    this.physicsSystem = physicsSystem;
    this.renderSystem = renderSystem;

    this.currentLevel = null;
    this.levelData = null;
    this.levelEntities = [];
    this.callbacks = {};

    // Register available levels
    this.levels = new Map();
    this.registerLevel(TutorialLevel);
    this.registerLevel(Level1);
  }

  /**
   * Register a level configuration
   */
  registerLevel(levelConfig) {
    this.levels.set(levelConfig.id, levelConfig);
  }

  /**
   * Load a level by ID
   */
  async loadLevel(levelId) {
    // Unload current level if any
    if (this.currentLevel) {
      this.unloadLevel();
    }

    // Get level configuration
    const levelConfig = this.levels.get(levelId);
    if (!levelConfig) {
      throw new Error(`Level not found: ${levelId}`);
    }

    this.levelData = levelConfig;
    this.currentLevel = levelId;

    console.log(`Loading level: ${levelConfig.name}`);

    // Setup environment
    this.setupEnvironment(levelConfig.environment);

    // Create platforms
    await this.createPlatforms(levelConfig.platforms);

    // Create question blocks
    if (levelConfig.questionBlocks) {
      await this.createQuestionBlocks(levelConfig.questionBlocks);
    }

    // Create gates
    if (levelConfig.gates) {
      await this.createGates(levelConfig.gates);
    }

    // Create collectibles
    if (levelConfig.collectibles) {
      await this.createCollectibles(levelConfig.collectibles);
    }

    // Emit level loaded event
    this.emit('levelLoaded', {
      levelId,
      levelData: levelConfig
    });

    console.log(`Level loaded: ${levelConfig.name}`);

    return levelConfig;
  }

  /**
   * Setup environment (lighting, skybox, fog)
   */
  setupEnvironment(envConfig) {
    const scene = this.renderSystem.getScene();

    // Set background color
    if (envConfig.backgroundColor !== undefined) {
      scene.background = new THREE.Color(envConfig.backgroundColor);
    }

    // Setup fog
    if (envConfig.fogDistance) {
      scene.fog = new THREE.Fog(
        envConfig.backgroundColor || 0x87ceeb,
        envConfig.fogDistance * 0.5,
        envConfig.fogDistance
      );
    }

    // Additional environment setup can be added here
    // (skybox, advanced lighting, etc.)
  }

  /**
   * Create platforms from configuration
   */
  async createPlatforms(platformsConfig) {
    for (const platformConfig of platformsConfig) {
      const platform = this.createPlatform(platformConfig);
      this.levelEntities.push(platform);
    }
  }

  /**
   * Create a single platform
   */
  createPlatform(config) {
    // Create geometry
    const geometry = new THREE.BoxGeometry(
      config.size.x,
      config.size.y,
      config.size.z
    );

    // Create material
    const material = new THREE.MeshStandardMaterial({
      color: config.color || 0x808080,
      roughness: 0.8,
      metalness: 0.2
    });

    // Create mesh
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(
      config.position.x,
      config.position.y,
      config.position.z
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Add to scene
    this.renderSystem.getScene().add(mesh);

    // Create physics body
    const rigidBodyDesc = RAPIER.RigidBodyDesc.fixed();
    const rigidBody = this.physicsSystem.world.createRigidBody(rigidBodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cuboid(
      config.size.x / 2,
      config.size.y / 2,
      config.size.z / 2
    );
    this.physicsSystem.world.createCollider(colliderDesc, rigidBody);

    rigidBody.setTranslation(config.position, true);

    return {
      id: config.id,
      type: 'platform',
      mesh,
      rigidBody,
      config
    };
  }

  /**
   * Create question blocks from configuration
   */
  async createQuestionBlocks(blocksConfig) {
    for (const blockConfig of blocksConfig) {
      const block = this.createQuestionBlock(blockConfig);
      this.levelEntities.push(block);
    }
  }

  /**
   * Create a single question block
   */
  createQuestionBlock(config) {
    // Create geometry (distinctive cube)
    const geometry = new THREE.BoxGeometry(2, 2, 2);

    // Create material (pulsing effect can be added later)
    const material = new THREE.MeshStandardMaterial({
      color: 0x3498db,
      emissive: 0x2980b9,
      emissiveIntensity: 0.3,
      roughness: 0.5,
      metalness: 0.5
    });

    // Create mesh
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(
      config.position.x,
      config.position.y,
      config.position.z
    );
    mesh.castShadow = true;
    mesh.userData.questionBlock = true;
    mesh.userData.config = config;

    // Add to scene
    this.renderSystem.getScene().add(mesh);

    // Create physics sensor (trigger)
    const rigidBodyDesc = RAPIER.RigidBodyDesc.fixed();
    const rigidBody = this.physicsSystem.world.createRigidBody(rigidBodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cuboid(1.5, 1.5, 1.5);
    colliderDesc.setSensor(true); // Make it a trigger
    const collider = this.physicsSystem.world.createCollider(colliderDesc, rigidBody);

    rigidBody.setTranslation(config.position, true);

    // Store reference to config for collision detection
    collider.userData = {
      type: 'questionBlock',
      id: config.id,
      config: config
    };

    return {
      id: config.id,
      type: 'questionBlock',
      mesh,
      rigidBody,
      collider,
      config,
      activated: false
    };
  }

  /**
   * Create gates from configuration
   */
  async createGates(gatesConfig) {
    for (const gateConfig of gatesConfig) {
      const gate = this.createGate(gateConfig);
      this.levelEntities.push(gate);
    }
  }

  /**
   * Create a single gate
   */
  createGate(config) {
    // Create geometry
    const geometry = new THREE.BoxGeometry(
      config.size.x,
      config.size.y,
      config.size.z
    );

    // Create material (starts locked)
    const material = new THREE.MeshStandardMaterial({
      color: config.color || 0xff6b6b,
      transparent: true,
      opacity: 0.7,
      emissive: config.color || 0xff6b6b,
      emissiveIntensity: 0.2
    });

    // Create mesh
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(
      config.position.x,
      config.position.y,
      config.position.z
    );
    mesh.userData.gate = true;
    mesh.userData.locked = true;

    // Add to scene
    this.renderSystem.getScene().add(mesh);

    // Create physics body (solid when locked)
    const rigidBodyDesc = RAPIER.RigidBodyDesc.fixed();
    const rigidBody = this.physicsSystem.world.createRigidBody(rigidBodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.cuboid(
      config.size.x / 2,
      config.size.y / 2,
      config.size.z / 2
    );
    const collider = this.physicsSystem.world.createCollider(colliderDesc, rigidBody);

    rigidBody.setTranslation(config.position, true);

    return {
      id: config.id,
      type: 'gate',
      mesh,
      rigidBody,
      collider,
      config,
      locked: true
    };
  }

  /**
   * Create collectibles from configuration
   */
  async createCollectibles(collectiblesConfig) {
    for (const collectibleConfig of collectiblesConfig) {
      const collectible = this.createCollectible(collectibleConfig);
      this.levelEntities.push(collectible);
    }
  }

  /**
   * Create a single collectible
   */
  createCollectible(config) {
    // Create geometry (star shape approximation)
    const geometry = new THREE.SphereGeometry(0.5, 16, 16);

    // Create material (glowing star)
    const material = new THREE.MeshStandardMaterial({
      color: 0xffeb3b,
      emissive: 0xffd700,
      emissiveIntensity: 0.5,
      roughness: 0.3,
      metalness: 0.7
    });

    // Create mesh
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(
      config.position.x,
      config.position.y,
      config.position.z
    );
    mesh.userData.collectible = true;
    mesh.userData.collected = false;

    // Add to scene
    this.renderSystem.getScene().add(mesh);

    // Create physics sensor
    const rigidBodyDesc = RAPIER.RigidBodyDesc.fixed();
    const rigidBody = this.physicsSystem.world.createRigidBody(rigidBodyDesc);

    const colliderDesc = RAPIER.ColliderDesc.ball(0.8);
    colliderDesc.setSensor(true);
    const collider = this.physicsSystem.world.createCollider(colliderDesc, rigidBody);

    rigidBody.setTranslation(config.position, true);

    collider.userData = {
      type: 'collectible',
      id: config.id,
      config: config
    };

    return {
      id: config.id,
      type: 'collectible',
      mesh,
      rigidBody,
      collider,
      config,
      collected: false
    };
  }

  /**
   * Unlock a gate
   */
  unlockGate(gateId) {
    const gate = this.levelEntities.find(e => e.id === gateId && e.type === 'gate');
    if (!gate) return;

    if (gate.locked) {
      gate.locked = false;
      gate.mesh.userData.locked = false;

      // Change appearance
      gate.mesh.material.color.setHex(gate.config.unlockedColor || 0x51cf66);
      gate.mesh.material.emissive.setHex(gate.config.unlockedColor || 0x51cf66);

      // Make it passable by removing collision
      this.physicsSystem.world.removeCollider(gate.collider, false);

      // Animate fade out
      const material = gate.mesh.material;
      const fadeOut = setInterval(() => {
        material.opacity -= 0.05;
        if (material.opacity <= 0) {
          clearInterval(fadeOut);
          gate.mesh.visible = false;
        }
      }, 50);

      this.emit('gateUnlocked', gateId);
    }
  }

  /**
   * Collect a collectible
   */
  collectItem(itemId) {
    const item = this.levelEntities.find(e => e.id === itemId && e.type === 'collectible');
    if (!item || item.collected) return;

    item.collected = true;
    item.mesh.userData.collected = true;

    // Animate collection
    const mesh = item.mesh;
    const startY = mesh.position.y;
    const duration = 500;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      mesh.position.y = startY + progress * 3;
      mesh.scale.setScalar(1 - progress);
      mesh.rotation.y += 0.1;

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        mesh.visible = false;
        this.physicsSystem.world.removeCollider(item.collider, false);
      }
    };

    animate();

    this.emit('itemCollected', {
      itemId,
      type: item.config.type,
      points: item.config.points
    });
  }

  /**
   * Get current level data
   */
  getCurrentLevel() {
    return this.levelData;
  }

  /**
   * Get level entity by ID
   */
  getLevelEntity(entityId) {
    return this.levelEntities.find(e => e.id === entityId);
  }

  /**
   * Check level completion
   */
  checkCompletion(playerPosition) {
    if (!this.levelData || !this.levelData.completionTrigger) return false;

    const trigger = this.levelData.completionTrigger;

    if (trigger.type === 'zone') {
      const dx = playerPosition.x - trigger.position.x;
      const dy = playerPosition.y - trigger.position.y;
      const dz = playerPosition.z - trigger.position.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

      return distance <= trigger.radius;
    }

    return false;
  }

  /**
   * Unload current level
   */
  unloadLevel() {
    console.log('Unloading level:', this.currentLevel);

    // Remove all level entities
    const scene = this.renderSystem.getScene();

    for (const entity of this.levelEntities) {
      // Remove from scene
      if (entity.mesh) {
        scene.remove(entity.mesh);
        if (entity.mesh.geometry) entity.mesh.geometry.dispose();
        if (entity.mesh.material) {
          if (Array.isArray(entity.mesh.material)) {
            entity.mesh.material.forEach(m => m.dispose());
          } else {
            entity.mesh.material.dispose();
          }
        }
      }

      // Remove from physics
      if (entity.rigidBody) {
        this.physicsSystem.world.removeRigidBody(entity.rigidBody);
      }
    }

    this.levelEntities = [];
    this.currentLevel = null;
    this.levelData = null;

    // Clear fog
    scene.fog = null;

    this.emit('levelUnloaded');
  }

  /**
   * Event emitter - register callback
   */
  on(event, callback) {
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    this.callbacks[event].push(callback);
  }

  /**
   * Event emitter - emit event
   */
  emit(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }
}

export default LevelLoader;
