import * as THREE from 'three';
import { Entity } from '../engine/Entity.js';
import { TransformComponent } from '../components/TransformComponent.js';
import { PhysicsComponent } from '../components/PhysicsComponent.js';
import { RenderComponent } from '../components/RenderComponent.js';

/**
 * QuestionBlock entity representing an interactive math problem block.
 *
 * Question blocks are special entities that trigger math problems when
 * the player collides with them. They use the Entity-Component System with:
 * - TransformComponent: Position, rotation, scale
 * - PhysicsComponent: Sensor collider (triggers collision without physics)
 * - RenderComponent: Visual representation (animated question mark block)
 *
 * When activated, the block presents a math problem to the player.
 * Correct answers grant rewards (speed boost, unlock gates, etc.).
 */
export class QuestionBlock extends Entity {
  /**
   * Creates a new QuestionBlock entity.
   *
   * @param {string} id - Unique identifier for this question block
   * @param {Object} options - Configuration options
   * @param {THREE.Vector3} [options.position] - Block position
   * @param {Object} [options.problemConfig] - Math problem configuration
   * @param {string} [options.problemConfig.type] - Problem type (addition, subtraction, etc.)
   * @param {number} [options.problemConfig.difficulty] - Difficulty level (1-6)
   * @param {string} [options.problemConfig.reward] - Reward type (speedBoost, unlock, etc.)
   * @param {THREE.Object3D} [options.mesh] - Custom mesh (if provided)
   * @param {number} [options.size=1.0] - Block size
   */
  constructor(id, options = {}) {
    super(id);

    // Add question block tag for easy identification
    this.addTag('questionBlock');
    this.addTag('interactive');

    /**
     * Block size
     * @type {number}
     */
    this.size = options.size || 1.0;

    /**
     * Problem configuration
     * @type {Object}
     */
    this.problemConfig = options.problemConfig || {
      type: 'addition',
      difficulty: 1,
      reward: 'speedBoost',
    };

    /**
     * Whether the block is currently active
     * @type {boolean}
     */
    this.isActive = true;

    /**
     * Whether the block has been used
     * @type {boolean}
     */
    this.isUsed = false;

    /**
     * Callback function when block is activated
     * @type {Function|null}
     */
    this.onActivate = null;

    /**
     * Callback function when problem is answered correctly
     * @type {Function|null}
     */
    this.onCorrectAnswer = null;

    /**
     * Callback function when problem is answered incorrectly
     * @type {Function|null}
     */
    this.onWrongAnswer = null;

    /**
     * Animation state
     * @type {Object}
     * @private
     */
    this._animationState = {
      bobOffset: 0,
      rotationOffset: 0,
      scale: 1.0,
    };

    // Initialize transform component
    const transform = new TransformComponent({
      position: options.position || new THREE.Vector3(0, 3, 0),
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
          type: 'box',
          size: new THREE.Vector3(this.size, this.size, this.size),
        },
      ],
    });
    this.addComponent(physics);

    // Initialize render component
    const render = new RenderComponent({
      mesh: options.mesh || this._createQuestionBlockMesh(),
      visible: true,
      castShadow: true,
      receiveShadow: true,
    });
    this.addComponent(render);
  }

  /**
   * Creates the default question block mesh.
   *
   * @returns {THREE.Group} Question block mesh
   * @private
   */
  _createQuestionBlockMesh() {
    const group = new THREE.Group();

    // Main cube
    const geometry = new THREE.BoxGeometry(this.size, this.size, this.size);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffcc00,
      roughness: 0.6,
      metalness: 0.3,
      emissive: 0xffcc00,
      emissiveIntensity: 0.2,
    });

    const cube = new THREE.Mesh(geometry, material);
    cube.castShadow = true;
    cube.receiveShadow = true;
    group.add(cube);

    // Question mark symbol (using simple geometry)
    const symbolGroup = this._createQuestionMarkSymbol();
    symbolGroup.position.set(0, 0, this.size * 0.51); // Slightly in front
    group.add(symbolGroup);

    return group;
  }

  /**
   * Creates a question mark symbol.
   *
   * @returns {THREE.Group} Question mark mesh
   * @private
   */
  _createQuestionMarkSymbol() {
    const group = new THREE.Group();
    const symbolMaterial = new THREE.MeshStandardMaterial({
      color: 0x000000,
      roughness: 0.8,
    });

    // Top curve of question mark
    const curveGeometry = new THREE.TorusGeometry(0.15, 0.05, 8, 16, Math.PI);
    const curve = new THREE.Mesh(curveGeometry, symbolMaterial);
    curve.rotation.z = Math.PI / 2;
    curve.position.set(0, 0.15, 0);
    group.add(curve);

    // Bottom stem
    const stemGeometry = new THREE.BoxGeometry(0.05, 0.15, 0.05);
    const stem = new THREE.Mesh(stemGeometry, symbolMaterial);
    stem.position.set(0, -0.05, 0);
    group.add(stem);

    // Dot
    const dotGeometry = new THREE.SphereGeometry(0.04, 8, 8);
    const dot = new THREE.Mesh(dotGeometry, symbolMaterial);
    dot.position.set(0, -0.2, 0);
    group.add(dot);

    return group;
  }

  /**
   * Activates the question block, triggering the math problem.
   *
   * @param {Entity} activator - The entity that activated this block (usually player)
   * @returns {Object|null} Problem configuration or null if already used
   */
  activate(activator) {
    if (!this.isActive || this.isUsed) {
      return null;
    }

    // Mark as inactive until problem is answered
    this.isActive = false;

    // Call activation callback
    if (this.onActivate) {
      this.onActivate(this.problemConfig, activator);
    }

    return this.problemConfig;
  }

  /**
   * Called when the problem is answered correctly.
   *
   * @param {Object} problem - The problem that was solved
   * @param {Entity} solver - The entity that solved it
   */
  handleCorrectAnswer(problem, solver) {
    this.isUsed = true;

    // Change appearance to indicate used state
    this._setUsedAppearance();

    // Call correct answer callback
    if (this.onCorrectAnswer) {
      this.onCorrectAnswer(problem, solver);
    }
  }

  /**
   * Called when the problem is answered incorrectly.
   *
   * @param {Object} problem - The problem that was attempted
   * @param {Entity} solver - The entity that attempted it
   */
  handleWrongAnswer(problem, solver) {
    // Re-activate the block for another attempt
    this.isActive = true;

    // Call wrong answer callback
    if (this.onWrongAnswer) {
      this.onWrongAnswer(problem, solver);
    }
  }

  /**
   * Sets the appearance to indicate the block has been used.
   * @private
   */
  _setUsedAppearance() {
    const render = this.getComponent('RenderComponent');
    if (render && render.mesh) {
      // Change to gray color
      render.mesh.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.color.set(0x808080);
          child.material.emissive.set(0x000000);
          child.material.emissiveIntensity = 0;
        }
      });
    }
  }

  /**
   * Resets the block to unused state.
   */
  reset() {
    this.isActive = true;
    this.isUsed = false;

    const render = this.getComponent('RenderComponent');
    if (render && render.mesh) {
      // Restore original color
      render.mesh.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.color.set(0xffcc00);
          child.material.emissive.set(0xffcc00);
          child.material.emissiveIntensity = 0.2;
        }
      });
    }
  }

  /**
   * Sets the problem configuration.
   *
   * @param {Object} config - New problem configuration
   */
  setProblemConfig(config) {
    this.problemConfig = { ...this.problemConfig, ...config };
  }

  /**
   * Gets the block's world position.
   *
   * @returns {THREE.Vector3} World position
   */
  getPosition() {
    const transform = this.getComponent('TransformComponent');
    return transform ? transform.position.clone() : new THREE.Vector3();
  }

  /**
   * Update method called each frame.
   * Animates the block with bobbing and rotation.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    super.update(deltaTime);

    if (!this.isUsed && this.enabled) {
      // Animate bobbing motion
      this._animationState.bobOffset += deltaTime * 2;
      const bobAmount = Math.sin(this._animationState.bobOffset) * 0.1;

      // Animate rotation
      this._animationState.rotationOffset += deltaTime * 0.5;

      // Apply animation to transform
      const transform = this.getComponent('TransformComponent');
      if (transform) {
        const baseY = this.getComponent('TransformComponent').position.y;
        transform.position.y = baseY + bobAmount;
        transform.rotation.y = this._animationState.rotationOffset;
      }

      // Pulse scale when active
      if (this.isActive) {
        const pulseSpeed = 3;
        const pulseAmount = 0.05;
        this._animationState.scale = 1.0 + Math.sin(this._animationState.bobOffset * pulseSpeed) * pulseAmount;

        const render = this.getComponent('RenderComponent');
        if (render && render.mesh) {
          render.mesh.scale.setScalar(this._animationState.scale);
        }
      }
    }
  }
}

/**
 * Creates a question block from a configuration object.
 *
 * @param {Object} config - Question block configuration
 * @param {string} config.id - Block ID
 * @param {Object} config.position - Position {x, y, z}
 * @param {Object} [config.problem] - Problem configuration
 * @returns {QuestionBlock} New question block instance
 */
export function createQuestionBlockFromConfig(config) {
  return new QuestionBlock(config.id, {
    position: new THREE.Vector3(
      config.position.x,
      config.position.y,
      config.position.z
    ),
    problemConfig: config.problem,
    size: config.size,
  });
}
