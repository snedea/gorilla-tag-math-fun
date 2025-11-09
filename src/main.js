/**
 * Main Entry Point for Gorilla Tag Fun
 * Initializes and starts the game application
 */

import { Game } from './core/Game.js';

// DOM Elements
const loadingScreen = document.getElementById('loading-screen');
const loadingProgressBar = document.getElementById('loading-progress-bar');
const canvas = document.getElementById('game-canvas');

// Global game instance (for debugging and browser console access)
let game = null;

/**
 * Initialize the application
 */
async function init() {
  try {
    console.log('Initializing Gorilla Tag Fun...');

    // Check browser support
    if (!checkBrowserSupport()) {
      showError('Your browser does not support the required features. Please use a modern browser like Chrome, Firefox, or Safari.');
      return;
    }

    // Update loading progress
    updateLoadingProgress(10, 'Checking browser support...');

    // Create game instance
    game = new Game(canvas);

    // Expose game to window for debugging (development only)
    if (import.meta.env.DEV) {
      window.game = game;
      console.log('Game instance available as window.game');
    }

    // Set up loading progress listener
    game.on('loadProgress', (progress, message) => {
      updateLoadingProgress(10 + progress * 0.9, message);
    });

    // Set up error listener
    game.on('error', (error) => {
      console.error('Game error:', error);
      showError(`An error occurred: ${error.message}`);
    });

    // Initialize game
    updateLoadingProgress(10, 'Initializing game systems...');
    await game.init();

    // Hide loading screen
    updateLoadingProgress(100, 'Ready!');
    setTimeout(() => {
      loadingScreen.classList.add('hidden');
    }, 500);

    // Start game
    game.start();

    console.log('Game initialized successfully');

  } catch (error) {
    console.error('Failed to initialize game:', error);
    showError(`Failed to start the game: ${error.message}`);
  }
}

/**
 * Check if browser supports required features
 */
function checkBrowserSupport() {
  const required = {
    webgl: () => {
      try {
        const canvas = document.createElement('canvas');
        return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
      } catch (e) {
        return false;
      }
    },
    wasm: () => typeof WebAssembly !== 'undefined',
    localStorage: () => {
      try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        return true;
      } catch (e) {
        return false;
      }
    },
    webaudio: () => !!(window.AudioContext || window.webkitAudioContext)
  };

  const missing = Object.entries(required)
    .filter(([name, check]) => !check())
    .map(([name]) => name);

  if (missing.length > 0) {
    console.error('Missing browser features:', missing);
    return false;
  }

  return true;
}

/**
 * Update loading progress bar
 */
function updateLoadingProgress(percent, message = '') {
  loadingProgressBar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
  if (message) {
    const loadingText = document.querySelector('.loading-text');
    if (loadingText) {
      loadingText.textContent = message;
    }
  }
}

/**
 * Show error message to user
 */
function showError(message) {
  loadingScreen.innerHTML = `
    <div style="max-width: 400px; padding: 30px; text-align: center;">
      <h2 style="color: #ff6b6b; margin-bottom: 20px;">Error</h2>
      <p style="margin-bottom: 20px; line-height: 1.6;">${message}</p>
      <button class="button" onclick="location.reload()">Reload Page</button>
    </div>
  `;
  loadingScreen.classList.remove('hidden');
}

/**
 * Handle window visibility changes (pause when tab hidden)
 */
document.addEventListener('visibilitychange', () => {
  if (game) {
    if (document.hidden) {
      console.log('Tab hidden, pausing game');
      game.pause();
    } else {
      console.log('Tab visible, resuming game');
      game.resume();
    }
  }
});

/**
 * Handle window resize
 */
window.addEventListener('resize', () => {
  if (game) {
    game.handleResize();
  }
});

/**
 * Handle before unload (cleanup)
 */
window.addEventListener('beforeunload', () => {
  if (game) {
    console.log('Cleaning up game resources...');
    game.destroy();
  }
});

/**
 * Handle unhandled errors
 */
window.addEventListener('error', (event) => {
  console.error('Unhandled error:', event.error);
  if (game) {
    game.handleError(event.error);
  }
});

/**
 * Handle unhandled promise rejections
 */
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  if (game) {
    game.handleError(event.reason);
  }
});

/**
 * Start the application when DOM is ready
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  // DOM already loaded
  init();
}
