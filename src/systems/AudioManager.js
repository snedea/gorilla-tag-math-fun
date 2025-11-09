import { Howl, Howler } from 'howler';

/**
 * AudioManager - Howler.js wrapper for game audio
 *
 * Responsibilities:
 * - Load and play sound effects
 * - Background music management
 * - 3D positional audio
 * - Volume control (master, sfx, music)
 * - Audio sprite support
 */
export class AudioManager {
  constructor() {
    this.sounds = new Map(); // soundId -> { howl, config }
    this.currentMusic = null;
    this.musicId = null;

    // Volume levels (0 to 1)
    this.volumes = {
      master: 0.8,
      sfx: 1.0,
      music: 0.6
    };

    // Listener position for 3D audio
    this.listenerPosition = { x: 0, y: 0, z: 0 };

    this.initialized = false;
  }

  /**
   * Initialize audio system
   */
  init() {
    // Set global volume
    Howler.volume(this.volumes.master);

    // Setup 3D audio listener
    Howler.pos(
      this.listenerPosition.x,
      this.listenerPosition.y,
      this.listenerPosition.z
    );

    this.initialized = true;
    console.log('[AudioManager] Initialized');
  }

  /**
   * Load a sound file
   * @param {string} soundId - Unique identifier for the sound
   * @param {string} url - Path to audio file
   * @param {Object} options - Howler options
   * @returns {Promise}
   */
  async loadSound(soundId, url, options = {}) {
    return new Promise((resolve, reject) => {
      const {
        volume = 1.0,
        loop = false,
        spatial = false,
        sprite = null,
        pool = 5 // Number of concurrent instances
      } = options;

      const howl = new Howl({
        src: [url],
        volume: volume,
        loop: loop,
        html5: loop, // Use HTML5 audio for looping (better for music)
        pool: pool,
        onload: () => {
          this.sounds.set(soundId, {
            howl,
            config: { volume, spatial, sprite }
          });
          console.log(`[AudioManager] Loaded sound: ${soundId}`);
          resolve();
        },
        onloaderror: (id, error) => {
          console.error(`[AudioManager] Failed to load sound: ${soundId}`, error);
          reject(error);
        }
      });
    });
  }

  /**
   * Play a sound effect
   * @param {string} soundId
   * @param {Object} options
   * @returns {number|null} Sound instance ID
   */
  playSound(soundId, options = {}) {
    const soundData = this.sounds.get(soundId);
    if (!soundData) {
      console.warn(`[AudioManager] Sound not found: ${soundId}`);
      return null;
    }

    const { howl, config } = soundData;
    const {
      volume = 1.0,
      position = null,
      sprite = null
    } = options;

    // Play sound (with sprite if specified)
    const instanceId = sprite ? howl.play(sprite) : howl.play();

    // Set volume (combine with master and sfx volumes)
    const finalVolume = volume * config.volume * this.volumes.sfx * this.volumes.master;
    howl.volume(finalVolume, instanceId);

    // Set 3D position if spatial
    if (config.spatial && position) {
      howl.pos(position.x, position.y, position.z, instanceId);
    }

    return instanceId;
  }

  /**
   * Stop a sound
   * @param {string} soundId
   * @param {number} instanceId - Optional specific instance
   */
  stopSound(soundId, instanceId = null) {
    const soundData = this.sounds.get(soundId);
    if (!soundData) return;

    if (instanceId !== null) {
      soundData.howl.stop(instanceId);
    } else {
      soundData.howl.stop();
    }
  }

  /**
   * Pause a sound
   * @param {string} soundId
   * @param {number} instanceId - Optional specific instance
   */
  pauseSound(soundId, instanceId = null) {
    const soundData = this.sounds.get(soundId);
    if (!soundData) return;

    if (instanceId !== null) {
      soundData.howl.pause(instanceId);
    } else {
      soundData.howl.pause();
    }
  }

  /**
   * Play background music
   * @param {string} musicId
   * @param {Object} options
   */
  playMusic(musicId, options = {}) {
    const { loop = true, fadeIn = 1000 } = options;

    // Stop current music if playing
    if (this.currentMusic) {
      this.stopMusic();
    }

    const soundData = this.sounds.get(musicId);
    if (!soundData) {
      console.warn(`[AudioManager] Music not found: ${musicId}`);
      return;
    }

    const { howl } = soundData;

    // Set as looping
    howl.loop(loop);

    // Play with fade in
    const instanceId = howl.play();
    howl.fade(0, this.volumes.music * this.volumes.master, fadeIn, instanceId);

    this.currentMusic = howl;
    this.musicId = musicId;

    console.log(`[AudioManager] Playing music: ${musicId}`);
  }

  /**
   * Stop background music
   * @param {number} fadeOut - Fade out duration in ms
   */
  stopMusic(fadeOut = 1000) {
    if (!this.currentMusic) return;

    if (fadeOut > 0) {
      this.currentMusic.fade(this.currentMusic.volume(), 0, fadeOut);
      setTimeout(() => {
        if (this.currentMusic) {
          this.currentMusic.stop();
          this.currentMusic = null;
          this.musicId = null;
        }
      }, fadeOut);
    } else {
      this.currentMusic.stop();
      this.currentMusic = null;
      this.musicId = null;
    }
  }

  /**
   * Set volume for a category
   * @param {string} category - 'master', 'sfx', or 'music'
   * @param {number} volume - 0 to 1
   */
  setVolume(category, volume) {
    const clampedVolume = Math.max(0, Math.min(1, volume));

    if (category === 'master') {
      this.volumes.master = clampedVolume;
      Howler.volume(clampedVolume);
    } else if (category === 'sfx') {
      this.volumes.sfx = clampedVolume;
    } else if (category === 'music') {
      this.volumes.music = clampedVolume;
      // Update current music volume
      if (this.currentMusic) {
        this.currentMusic.volume(clampedVolume * this.volumes.master);
      }
    }
  }

  /**
   * Get volume for a category
   * @param {string} category
   * @returns {number}
   */
  getVolume(category) {
    return this.volumes[category] || 0;
  }

  /**
   * Set listener position for 3D audio
   * @param {Object} position - { x, y, z }
   */
  setListenerPosition(position) {
    this.listenerPosition = position;
    Howler.pos(position.x, position.y, position.z);
  }

  /**
   * Update 3D sound position
   * @param {string} soundId
   * @param {Object} position - { x, y, z }
   * @param {number} instanceId - Optional specific instance
   */
  updateSoundPosition(soundId, position, instanceId = null) {
    const soundData = this.sounds.get(soundId);
    if (!soundData || !soundData.config.spatial) return;

    soundData.howl.pos(position.x, position.y, position.z, instanceId);
  }

  /**
   * Mute all audio
   */
  muteAll() {
    Howler.mute(true);
  }

  /**
   * Unmute all audio
   */
  unmuteAll() {
    Howler.mute(false);
  }

  /**
   * Check if sound is playing
   * @param {string} soundId
   * @param {number} instanceId - Optional specific instance
   * @returns {boolean}
   */
  isPlaying(soundId, instanceId = null) {
    const soundData = this.sounds.get(soundId);
    if (!soundData) return false;

    return soundData.howl.playing(instanceId);
  }

  /**
   * Unload a sound
   * @param {string} soundId
   */
  unloadSound(soundId) {
    const soundData = this.sounds.get(soundId);
    if (!soundData) return;

    soundData.howl.unload();
    this.sounds.delete(soundId);
  }

  /**
   * Preload common game sounds
   * @returns {Promise}
   */
  async preloadGameSounds() {
    const soundConfigs = {
      swing: {
        url: '/assets/sounds/swing.mp3',
        volume: 0.5,
        spatial: false
      },
      landing: {
        url: '/assets/sounds/landing.mp3',
        volume: 0.6,
        spatial: true
      },
      correct: {
        url: '/assets/sounds/correct.mp3',
        volume: 0.7,
        spatial: false
      },
      wrong: {
        url: '/assets/sounds/wrong.mp3',
        volume: 0.5,
        spatial: false
      },
      bgm: {
        url: '/assets/sounds/bgm.mp3',
        volume: 0.3,
        loop: true,
        spatial: false
      }
    };

    const loadPromises = Object.entries(soundConfigs).map(([id, config]) => {
      return this.loadSound(id, config.url, config).catch(error => {
        console.warn(`[AudioManager] Failed to load ${id}, continuing...`);
      });
    });

    await Promise.all(loadPromises);
    console.log('[AudioManager] Game sounds preloaded');
  }

  /**
   * Cleanup all audio resources
   */
  destroy() {
    // Stop all sounds
    this.sounds.forEach((soundData, soundId) => {
      soundData.howl.unload();
    });

    this.sounds.clear();
    this.currentMusic = null;
    this.musicId = null;

    Howler.unload();
    this.initialized = false;
  }
}

// Sound effect helper constants
export const SOUND_IDS = {
  SWING: 'swing',
  LANDING: 'landing',
  CORRECT: 'correct',
  WRONG: 'wrong',
  BGM: 'bgm'
};
