import * as THREE from 'three';

/**
 * RenderSystem - Three.js rendering pipeline
 *
 * Responsibilities:
 * - Initialize Three.js scene, camera, renderer
 * - Manage lighting
 * - Render loop
 * - Camera following player
 * - Handle window resize
 * - Shadow mapping
 */
export class RenderSystem {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.scene = null;
    this.camera = null;
    this.renderer = null;

    // Camera settings
    this.cameraOffset = new THREE.Vector3(0, 5, 10);
    this.cameraTarget = new THREE.Vector3(0, 0, 0);
    this.cameraLerpSpeed = 0.1;

    // Lighting
    this.ambientLight = null;
    this.directionalLight = null;

    // Resize handler
    this.resizeHandler = this.onResize.bind(this);

    this.initialized = false;
  }

  /**
   * Initialize Three.js scene, camera, and renderer
   */
  init() {
    // Create scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb); // Sky blue
    this.scene.fog = new THREE.Fog(0x87ceeb, 50, 200);

    // Create camera
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    this.camera.position.copy(this.cameraOffset);
    this.camera.lookAt(this.cameraTarget);

    // Create renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });

    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Setup lighting
    this.setupLighting();

    // Listen for window resize
    window.addEventListener('resize', this.resizeHandler);

    this.initialized = true;
    console.log('[RenderSystem] Initialized');
  }

  /**
   * Setup scene lighting
   */
  setupLighting() {
    // Ambient light (soft overall illumination)
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(this.ambientLight);

    // Directional light (sun)
    this.directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    this.directionalLight.position.set(50, 100, 50);
    this.directionalLight.castShadow = true;

    // Configure shadow properties
    this.directionalLight.shadow.mapSize.width = 2048;
    this.directionalLight.shadow.mapSize.height = 2048;
    this.directionalLight.shadow.camera.near = 0.5;
    this.directionalLight.shadow.camera.far = 500;
    this.directionalLight.shadow.camera.left = -50;
    this.directionalLight.shadow.camera.right = 50;
    this.directionalLight.shadow.camera.top = 50;
    this.directionalLight.shadow.camera.bottom = -50;
    this.directionalLight.shadow.bias = -0.0001;

    this.scene.add(this.directionalLight);

    // Optional: Add hemisphere light for better sky/ground color
    const hemisphereLight = new THREE.HemisphereLight(0x87ceeb, 0x8b7355, 0.5);
    this.scene.add(hemisphereLight);
  }

  /**
   * Add object to scene
   * @param {THREE.Object3D} object3D
   */
  add(object3D) {
    if (!this.scene) {
      console.error('[RenderSystem] Scene not initialized');
      return;
    }
    this.scene.add(object3D);
  }

  /**
   * Remove object from scene
   * @param {THREE.Object3D} object3D
   */
  remove(object3D) {
    if (!this.scene) return;
    this.scene.remove(object3D);
  }

  /**
   * Update camera to follow target (usually player)
   * @param {THREE.Vector3} targetPosition - Position to follow
   * @param {number} deltaTime - Time since last frame
   */
  updateCamera(targetPosition, deltaTime) {
    if (!this.camera) return;

    // Calculate desired camera position
    const desiredPosition = new THREE.Vector3()
      .copy(targetPosition)
      .add(this.cameraOffset);

    // Smoothly interpolate camera position
    this.camera.position.lerp(desiredPosition, this.cameraLerpSpeed);

    // Update camera target with smoothing
    this.cameraTarget.lerp(targetPosition, this.cameraLerpSpeed);
    this.camera.lookAt(this.cameraTarget);
  }

  /**
   * Set camera position and target manually
   * @param {THREE.Vector3} position
   * @param {THREE.Vector3} target
   */
  setCamera(position, target) {
    if (!this.camera) return;

    this.camera.position.copy(position);
    this.cameraTarget.copy(target);
    this.camera.lookAt(target);
  }

  /**
   * Set camera offset for third-person following
   * @param {THREE.Vector3} offset
   */
  setCameraOffset(offset) {
    this.cameraOffset.copy(offset);
  }

  /**
   * Set camera follow speed
   * @param {number} speed - 0 to 1, higher is faster
   */
  setCameraLerpSpeed(speed) {
    this.cameraLerpSpeed = Math.max(0.01, Math.min(1.0, speed));
  }

  /**
   * Render the scene
   */
  render() {
    if (!this.renderer || !this.scene || !this.camera) {
      console.error('[RenderSystem] Not properly initialized');
      return;
    }

    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Handle window resize
   */
  onResize() {
    if (!this.camera || !this.renderer) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    // Update camera aspect ratio
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    // Update renderer size
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  /**
   * Enable/disable shadows
   * @param {boolean} enabled
   */
  setShadowsEnabled(enabled) {
    if (!this.renderer) return;
    this.renderer.shadowMap.enabled = enabled;
  }

  /**
   * Set renderer pixel ratio (for performance scaling)
   * @param {number} ratio
   */
  setPixelRatio(ratio) {
    if (!this.renderer) return;
    this.renderer.setPixelRatio(ratio);
  }

  /**
   * Set ambient light intensity
   * @param {number} intensity
   */
  setAmbientLightIntensity(intensity) {
    if (this.ambientLight) {
      this.ambientLight.intensity = intensity;
    }
  }

  /**
   * Set directional light intensity
   * @param {number} intensity
   */
  setDirectionalLightIntensity(intensity) {
    if (this.directionalLight) {
      this.directionalLight.intensity = intensity;
    }
  }

  /**
   * Get scene
   * @returns {THREE.Scene}
   */
  getScene() {
    return this.scene;
  }

  /**
   * Get camera
   * @returns {THREE.Camera}
   */
  getCamera() {
    return this.camera;
  }

  /**
   * Get renderer
   * @returns {THREE.WebGLRenderer}
   */
  getRenderer() {
    return this.renderer;
  }

  /**
   * Add grid helper for debugging
   * @param {number} size
   * @param {number} divisions
   */
  addGridHelper(size = 100, divisions = 100) {
    const gridHelper = new THREE.GridHelper(size, divisions, 0x888888, 0x444444);
    this.scene.add(gridHelper);
  }

  /**
   * Add axes helper for debugging
   * @param {number} size
   */
  addAxesHelper(size = 5) {
    const axesHelper = new THREE.AxesHelper(size);
    this.scene.add(axesHelper);
  }

  /**
   * Take screenshot
   * @returns {string} Data URL of screenshot
   */
  takeScreenshot() {
    if (!this.renderer) return null;
    return this.renderer.domElement.toDataURL('image/png');
  }

  /**
   * Set background color
   * @param {number} color - Hex color
   */
  setBackgroundColor(color) {
    if (this.scene) {
      this.scene.background = new THREE.Color(color);
    }
  }

  /**
   * Set fog
   * @param {number} color - Hex color
   * @param {number} near - Fog start distance
   * @param {number} far - Fog end distance
   */
  setFog(color, near, far) {
    if (this.scene) {
      this.scene.fog = new THREE.Fog(color, near, far);
    }
  }

  /**
   * Cleanup resources
   */
  destroy() {
    window.removeEventListener('resize', this.resizeHandler);

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }

    if (this.scene) {
      // Dispose of all scene objects
      this.scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      this.scene.clear();
      this.scene = null;
    }

    this.camera = null;
    this.initialized = false;
  }
}
