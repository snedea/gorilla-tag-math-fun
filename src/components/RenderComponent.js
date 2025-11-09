import { Component } from '../engine/Component.js';

/**
 * RenderComponent manages the visual representation of an entity.
 *
 * This component holds a reference to a Three.js Object3D (mesh, group, etc.)
 * and synchronizes its transform with the entity's TransformComponent.
 */
export class RenderComponent extends Component {
  /**
   * Creates a new RenderComponent.
   *
   * @param {Object} options - Configuration options
   * @param {THREE.Object3D} [options.mesh] - The Three.js object to render
   * @param {boolean} [options.visible=true] - Initial visibility
   * @param {boolean} [options.castShadow=true] - Whether this object casts shadows
   * @param {boolean} [options.receiveShadow=true] - Whether this object receives shadows
   * @param {THREE.AnimationMixer} [options.animationMixer] - Animation mixer if using animations
   */
  constructor(options = {}) {
    super('RenderComponent');

    /**
     * The Three.js object (Mesh, Group, Object3D, etc.)
     * @type {THREE.Object3D}
     */
    this.mesh = options.mesh || null;

    /**
     * Whether the mesh is visible
     * @type {boolean}
     */
    this.visible = options.visible !== undefined ? options.visible : true;

    /**
     * Whether the mesh casts shadows
     * @type {boolean}
     */
    this.castShadow = options.castShadow !== undefined ? options.castShadow : true;

    /**
     * Whether the mesh receives shadows
     * @type {boolean}
     */
    this.receiveShadow = options.receiveShadow !== undefined ? options.receiveShadow : true;

    /**
     * Animation mixer for skeletal animations
     * @type {THREE.AnimationMixer}
     */
    this.animationMixer = options.animationMixer || null;

    /**
     * Active animation actions
     * @type {Map<string, THREE.AnimationAction>}
     */
    this.animations = new Map();

    /**
     * Current active animation name
     * @type {string}
     */
    this.currentAnimation = null;

    /**
     * Rendering layer (for selective rendering)
     * @type {number}
     */
    this.layer = 0;

    /**
     * Material variants for state changes
     * @type {Map<string, THREE.Material>}
     */
    this.materials = new Map();

    // Apply initial settings to mesh if provided
    if (this.mesh) {
      this._applyMeshSettings();
    }
  }

  /**
   * Applies shadow and visibility settings to the mesh.
   * @private
   */
  _applyMeshSettings() {
    if (!this.mesh) return;

    this.mesh.visible = this.visible;
    this.mesh.castShadow = this.castShadow;
    this.mesh.receiveShadow = this.receiveShadow;

    // Apply to children as well
    this.mesh.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = this.castShadow;
        child.receiveShadow = this.receiveShadow;
      }
    });
  }

  /**
   * Sets the mesh for this component.
   *
   * @param {THREE.Object3D} mesh - The new mesh
   */
  setMesh(mesh) {
    this.mesh = mesh;
    this._applyMeshSettings();
  }

  /**
   * Sets the visibility of the mesh.
   *
   * @param {boolean} visible - Whether mesh should be visible
   */
  setVisible(visible) {
    this.visible = visible;
    if (this.mesh) {
      this.mesh.visible = visible;
    }
  }

  /**
   * Shows the mesh.
   */
  show() {
    this.setVisible(true);
  }

  /**
   * Hides the mesh.
   */
  hide() {
    this.setVisible(false);
  }

  /**
   * Toggles mesh visibility.
   */
  toggleVisibility() {
    this.setVisible(!this.visible);
  }

  /**
   * Sets whether the mesh casts shadows.
   *
   * @param {boolean} castShadow - Whether to cast shadows
   */
  setCastShadow(castShadow) {
    this.castShadow = castShadow;
    if (this.mesh) {
      this.mesh.castShadow = castShadow;
      this.mesh.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = castShadow;
        }
      });
    }
  }

  /**
   * Sets whether the mesh receives shadows.
   *
   * @param {boolean} receiveShadow - Whether to receive shadows
   */
  setReceiveShadow(receiveShadow) {
    this.receiveShadow = receiveShadow;
    if (this.mesh) {
      this.mesh.receiveShadow = receiveShadow;
      this.mesh.traverse((child) => {
        if (child.isMesh) {
          child.receiveShadow = receiveShadow;
        }
      });
    }
  }

  /**
   * Adds an animation clip to this component.
   *
   * @param {string} name - Name of the animation
   * @param {THREE.AnimationClip} clip - The animation clip
   */
  addAnimation(name, clip) {
    if (!this.animationMixer && this.mesh) {
      // Create mixer if it doesn't exist
      const THREE = await import('three');
      this.animationMixer = new THREE.AnimationMixer(this.mesh);
    }

    if (this.animationMixer) {
      const action = this.animationMixer.clipAction(clip);
      this.animations.set(name, action);
    }
  }

  /**
   * Plays an animation by name.
   *
   * @param {string} name - Name of the animation to play
   * @param {Object} options - Playback options
   * @param {boolean} [options.loop=true] - Whether to loop the animation
   * @param {number} [options.fadeIn=0.2] - Fade in duration
   * @param {number} [options.timeScale=1.0] - Playback speed
   */
  playAnimation(name, options = {}) {
    const action = this.animations.get(name);
    if (!action) {
      console.warn(`Animation "${name}" not found`);
      return;
    }

    const fadeIn = options.fadeIn !== undefined ? options.fadeIn : 0.2;
    const timeScale = options.timeScale !== undefined ? options.timeScale : 1.0;
    const loop = options.loop !== undefined ? options.loop : true;

    // Stop current animation with fade out
    if (this.currentAnimation && this.currentAnimation !== name) {
      const currentAction = this.animations.get(this.currentAnimation);
      if (currentAction) {
        currentAction.fadeOut(fadeIn);
      }
    }

    // Configure and play new animation
    action.reset();
    action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    action.timeScale = timeScale;
    action.fadeIn(fadeIn);
    action.play();

    this.currentAnimation = name;
  }

  /**
   * Stops the currently playing animation.
   *
   * @param {number} [fadeOut=0.2] - Fade out duration
   */
  stopAnimation(fadeOut = 0.2) {
    if (this.currentAnimation) {
      const action = this.animations.get(this.currentAnimation);
      if (action) {
        action.fadeOut(fadeOut);
      }
      this.currentAnimation = null;
    }
  }

  /**
   * Sets a material variant.
   *
   * @param {string} name - Name of the material variant
   * @param {THREE.Material} material - The material
   */
  setMaterialVariant(name, material) {
    this.materials.set(name, material);
  }

  /**
   * Applies a material variant to the mesh.
   *
   * @param {string} name - Name of the material variant to apply
   */
  applyMaterialVariant(name) {
    const material = this.materials.get(name);
    if (!material) {
      console.warn(`Material variant "${name}" not found`);
      return;
    }

    if (this.mesh && this.mesh.material) {
      this.mesh.material = material;
    }
  }

  /**
   * Synchronizes the mesh transform with the entity's TransformComponent.
   * Called by RenderSystem.
   */
  syncTransform() {
    if (!this.mesh || !this.entity) return;

    const transform = this.entity.getComponent('TransformComponent');
    if (!transform) return;

    // Sync position
    this.mesh.position.copy(transform.position);

    // Sync rotation (using quaternion for accuracy)
    this.mesh.quaternion.copy(transform.getQuaternion());

    // Sync scale
    this.mesh.scale.copy(transform.scale);
  }

  /**
   * Sets the rendering layer.
   *
   * @param {number} layer - Layer number (0-31)
   */
  setLayer(layer) {
    this.layer = layer;
    if (this.mesh) {
      this.mesh.layers.set(layer);
    }
  }

  /**
   * Update method called each frame.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    if (!this.enabled || !this.visible) return;

    // Sync transform from TransformComponent
    this.syncTransform();

    // Update animation mixer
    if (this.animationMixer) {
      this.animationMixer.update(deltaTime);
    }
  }

  /**
   * Cleanup when component is destroyed.
   */
  destroy() {
    super.destroy();

    // Stop all animations
    if (this.animationMixer) {
      this.animationMixer.stopAllAction();
      this.animationMixer = null;
    }

    // Clear animation references
    this.animations.clear();

    // Clear material references
    this.materials.clear();

    // Note: We don't dispose the mesh here because it might be shared
    // The RenderSystem or AssetLoader should handle mesh disposal
    this.mesh = null;
  }
}
