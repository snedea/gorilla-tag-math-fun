/**
 * AssetLoader.js - Progressive asset loading
 *
 * Handles:
 * - Model loading (GLTF/GLB)
 * - Texture loading
 * - Sound loading
 * - Progressive/lazy loading
 * - Asset caching
 * - Loading progress tracking
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class AssetLoader {
  constructor() {
    this.cache = new Map();
    this.loadingQueue = [];
    this.isLoading = false;
    this.callbacks = {};

    // Initialize loaders
    this.gltfLoader = new GLTFLoader();
    this.textureLoader = new THREE.TextureLoader();
    this.audioContext = null;

    // Progress tracking
    this.totalAssets = 0;
    this.loadedAssets = 0;
  }

  /**
   * Load critical assets (minimum to start game)
   */
  async loadCriticalAssets() {
    console.log('Loading critical assets...');

    const criticalAssets = [
      // Models
      { id: 'player', type: 'model', url: '/assets/models/player.glb', critical: true },
      { id: 'platform', type: 'model', url: '/assets/models/platform.glb', critical: true },

      // Textures
      { id: 'environment', type: 'texture', url: '/assets/textures/environment.jpg', critical: true },

      // Essential sounds
      { id: 'swing', type: 'audio', url: '/assets/sounds/swing.mp3', critical: true },
      { id: 'landing', type: 'audio', url: '/assets/sounds/landing.mp3', critical: true }
    ];

    this.totalAssets = criticalAssets.length;
    this.loadedAssets = 0;

    const promises = criticalAssets.map(asset => this.loadAsset(asset));

    try {
      await Promise.all(promises);
      console.log('Critical assets loaded successfully');
      this.emit('criticalLoaded');
    } catch (error) {
      console.error('Failed to load critical assets:', error);
      throw error;
    }
  }

  /**
   * Load level-specific assets
   */
  async loadLevel(levelId) {
    console.log(`Loading assets for level: ${levelId}`);

    const levelAssets = this.getLevelAssets(levelId);
    this.totalAssets = levelAssets.length;
    this.loadedAssets = 0;

    const promises = levelAssets.map(asset => this.loadAsset(asset));

    try {
      await Promise.all(promises);
      console.log(`Level ${levelId} assets loaded`);
      this.emit('levelLoaded', levelId);
    } catch (error) {
      console.error(`Failed to load level ${levelId} assets:`, error);
      // Continue with fallbacks
    }
  }

  /**
   * Get assets needed for a specific level
   */
  getLevelAssets(levelId) {
    const commonAssets = [
      { id: 'question-block', type: 'model', url: '/assets/models/question-block.glb' },
      { id: 'correct', type: 'audio', url: '/assets/sounds/correct.mp3' },
      { id: 'wrong', type: 'audio', url: '/assets/sounds/wrong.mp3' }
    ];

    const levelSpecificAssets = {
      tutorial: [
        { id: 'bgm-tutorial', type: 'audio', url: '/assets/sounds/bgm.mp3' }
      ],
      'level-1': [
        { id: 'bgm-level1', type: 'audio', url: '/assets/sounds/bgm.mp3' }
      ]
    };

    return [...commonAssets, ...(levelSpecificAssets[levelId] || [])];
  }

  /**
   * Load a single asset
   */
  async loadAsset(assetConfig) {
    const { id, type, url } = assetConfig;

    // Check cache
    if (this.cache.has(id)) {
      console.log(`Asset ${id} already loaded (cached)`);
      return this.cache.get(id);
    }

    console.log(`Loading asset: ${id} (${type})`);

    try {
      let asset;

      switch (type) {
        case 'model':
          asset = await this.loadModel(url);
          break;
        case 'texture':
          asset = await this.loadTexture(url);
          break;
        case 'audio':
          asset = await this.loadAudio(url);
          break;
        default:
          throw new Error(`Unknown asset type: ${type}`);
      }

      // Cache the asset
      this.cache.set(id, asset);

      // Update progress
      this.loadedAssets++;
      this.emitProgress();

      return asset;
    } catch (error) {
      console.error(`Failed to load asset ${id}:`, error);

      // Create fallback
      const fallback = this.createFallback(type);
      this.cache.set(id, fallback);

      this.loadedAssets++;
      this.emitProgress();

      return fallback;
    }
  }

  /**
   * Load a 3D model (GLTF/GLB)
   */
  loadModel(url) {
    return new Promise((resolve, reject) => {
      this.gltfLoader.load(
        url,
        (gltf) => {
          resolve(gltf.scene);
        },
        (progress) => {
          // Progress callback
          const percentComplete = (progress.loaded / progress.total) * 100;
          this.emit('assetProgress', { url, percent: percentComplete });
        },
        (error) => {
          reject(error);
        }
      );
    });
  }

  /**
   * Load a texture
   */
  loadTexture(url) {
    return new Promise((resolve, reject) => {
      this.textureLoader.load(
        url,
        (texture) => {
          resolve(texture);
        },
        undefined,
        (error) => {
          reject(error);
        }
      );
    });
  }

  /**
   * Load an audio file
   */
  async loadAudio(url) {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();

      // Return the buffer for Howler to use later
      return {
        type: 'audio',
        url,
        buffer: arrayBuffer
      };
    } catch (error) {
      console.error(`Failed to load audio: ${url}`, error);
      return {
        type: 'audio',
        url,
        buffer: null
      };
    }
  }

  /**
   * Create fallback assets when loading fails
   */
  createFallback(type) {
    switch (type) {
      case 'model': {
        // Create a simple cube as fallback
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshStandardMaterial({ color: 0xff00ff });
        const mesh = new THREE.Mesh(geometry, material);
        return mesh;
      }

      case 'texture': {
        // Create a simple colored texture
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ff00ff';
        ctx.fillRect(0, 0, 64, 64);
        const texture = new THREE.CanvasTexture(canvas);
        return texture;
      }

      case 'audio': {
        return {
          type: 'audio',
          url: 'fallback',
          buffer: null
        };
      }

      default:
        return null;
    }
  }

  /**
   * Get a loaded asset from cache
   */
  getAsset(assetId) {
    return this.cache.get(assetId);
  }

  /**
   * Check if an asset is loaded
   */
  hasAsset(assetId) {
    return this.cache.has(assetId);
  }

  /**
   * Preload next level in background
   */
  async preloadNextLevel(levelId) {
    console.log(`Preloading level: ${levelId}`);

    const levelAssets = this.getLevelAssets(levelId);

    // Load in background without blocking
    levelAssets.forEach(asset => {
      this.loadAsset(asset).catch(err => {
        console.warn(`Background preload failed for ${asset.id}:`, err);
      });
    });
  }

  /**
   * Clear cache (except critical assets)
   */
  clearCache(exceptCritical = true) {
    const criticalAssets = ['player', 'platform', 'environment', 'swing', 'landing'];

    for (const [id, asset] of this.cache.entries()) {
      if (exceptCritical && criticalAssets.includes(id)) {
        continue;
      }

      // Dispose Three.js resources
      if (asset.geometry) asset.geometry.dispose();
      if (asset.material) {
        if (Array.isArray(asset.material)) {
          asset.material.forEach(m => m.dispose());
        } else {
          asset.material.dispose();
        }
      }
      if (asset.dispose) asset.dispose();

      this.cache.delete(id);
    }

    console.log('Asset cache cleared');
  }

  /**
   * Emit loading progress
   */
  emitProgress() {
    const progress = this.totalAssets > 0 ? (this.loadedAssets / this.totalAssets) * 100 : 0;
    this.emit('progress', {
      loaded: this.loadedAssets,
      total: this.totalAssets,
      percent: progress
    });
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

  /**
   * Cleanup
   */
  destroy() {
    this.clearCache(false);
    this.callbacks = {};
  }
}

export default AssetLoader;
