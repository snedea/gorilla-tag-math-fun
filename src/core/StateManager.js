/**
 * StateManager.js
 * Finite state machine for managing game flow
 *
 * Game States:
 * - LOADING: Initial asset loading
 * - MENU: Main menu screen
 * - TUTORIAL: Tutorial level (first-time only)
 * - PLAYING: Active gameplay
 * - PAUSED: Game paused
 * - LEVEL_COMPLETE: Level completion screen
 * - GAME_OVER: Game over state (if implemented)
 *
 * Responsibilities:
 * - Manage state transitions with validation
 * - Load/unload assets per state
 * - Trigger UI updates on state change
 * - Save/restore game state
 */

export class StateManager {
  /**
   * Valid game states
   */
  static STATES = {
    LOADING: 'LOADING',
    MENU: 'MENU',
    TUTORIAL: 'TUTORIAL',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER'
  };

  /**
   * Valid state transitions
   * Maps from current state -> array of allowed next states
   */
  static TRANSITIONS = {
    LOADING: ['MENU'],
    MENU: ['TUTORIAL', 'PLAYING'],
    TUTORIAL: ['PLAYING'],
    PLAYING: ['PAUSED', 'LEVEL_COMPLETE', 'GAME_OVER'],
    PAUSED: ['PLAYING', 'MENU'],
    LEVEL_COMPLETE: ['PLAYING', 'MENU'],
    GAME_OVER: ['MENU']
  };

  /**
   * Create a new StateManager instance
   */
  constructor() {
    this.currentState = null;
    this.previousState = null;

    // Event listeners for state changes
    this.onEnterCallbacks = new Map();
    this.onExitCallbacks = new Map();

    // Initialize callbacks for each state
    Object.values(StateManager.STATES).forEach(state => {
      this.onEnterCallbacks.set(state, []);
      this.onExitCallbacks.set(state, []);
    });

    console.log('[StateManager] Initialized');
  }

  /**
   * Get the current game state
   * @returns {string|null} Current state
   */
  getCurrentState() {
    return this.currentState;
  }

  /**
   * Get the previous game state
   * @returns {string|null} Previous state
   */
  getPreviousState() {
    return this.previousState;
  }

  /**
   * Set a new game state
   * Validates the transition before applying
   * @param {string} newState - The state to transition to
   * @returns {boolean} True if transition was successful
   */
  setState(newState) {
    // Validate state exists
    if (!StateManager.STATES[newState]) {
      console.error(`[StateManager] Invalid state: ${newState}`);
      return false;
    }

    // Allow setting initial state
    if (this.currentState === null) {
      this.currentState = newState;
      console.log(`[StateManager] Initial state set to: ${newState}`);
      this.triggerEnterCallbacks(newState);
      return true;
    }

    // Validate transition
    if (!this.canTransition(this.currentState, newState)) {
      console.warn(
        `[StateManager] Invalid transition: ${this.currentState} -> ${newState}`
      );
      return false;
    }

    // Execute state transition
    const oldState = this.currentState;

    console.log(`[StateManager] State transition: ${oldState} -> ${newState}`);

    // Trigger exit callbacks for old state
    this.triggerExitCallbacks(oldState);

    // Update state
    this.previousState = oldState;
    this.currentState = newState;

    // Trigger enter callbacks for new state
    this.triggerEnterCallbacks(newState);

    return true;
  }

  /**
   * Check if a state transition is valid
   * @param {string} fromState - Current state
   * @param {string} toState - Desired state
   * @returns {boolean} True if transition is allowed
   */
  canTransition(fromState, toState) {
    const allowedTransitions = StateManager.TRANSITIONS[fromState];
    if (!allowedTransitions) {
      return false;
    }
    return allowedTransitions.includes(toState);
  }

  /**
   * Register a callback for when entering a specific state
   * @param {string} state - The state to listen for
   * @param {Function} callback - Function to call when entering state
   */
  onStateEnter(state, callback) {
    if (!StateManager.STATES[state]) {
      console.error(`[StateManager] Invalid state: ${state}`);
      return;
    }

    const callbacks = this.onEnterCallbacks.get(state);
    if (callbacks) {
      callbacks.push(callback);
    }
  }

  /**
   * Register a callback for when exiting a specific state
   * @param {string} state - The state to listen for
   * @param {Function} callback - Function to call when exiting state
   */
  onStateExit(state, callback) {
    if (!StateManager.STATES[state]) {
      console.error(`[StateManager] Invalid state: ${state}`);
      return;
    }

    const callbacks = this.onExitCallbacks.get(state);
    if (callbacks) {
      callbacks.push(callback);
    }
  }

  /**
   * Trigger all enter callbacks for a state
   * @param {string} state - The state being entered
   */
  triggerEnterCallbacks(state) {
    const callbacks = this.onEnterCallbacks.get(state);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(state);
        } catch (error) {
          console.error(`[StateManager] Error in enter callback for ${state}:`, error);
        }
      });
    }
  }

  /**
   * Trigger all exit callbacks for a state
   * @param {string} state - The state being exited
   */
  triggerExitCallbacks(state) {
    const callbacks = this.onExitCallbacks.get(state);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(state);
        } catch (error) {
          console.error(`[StateManager] Error in exit callback for ${state}:`, error);
        }
      });
    }
  }

  /**
   * Remove a specific callback from a state
   * @param {string} state - The state
   * @param {Function} callback - The callback to remove
   * @param {string} type - 'enter' or 'exit'
   */
  removeCallback(state, callback, type = 'enter') {
    const callbackMap = type === 'enter' ? this.onEnterCallbacks : this.onExitCallbacks;
    const callbacks = callbackMap.get(state);

    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index !== -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  /**
   * Check if currently in a specific state
   * @param {string} state - State to check
   * @returns {boolean}
   */
  isInState(state) {
    return this.currentState === state;
  }

  /**
   * Check if currently in any of the provided states
   * @param {...string} states - States to check
   * @returns {boolean}
   */
  isInAnyState(...states) {
    return states.includes(this.currentState);
  }

  /**
   * Reset the state manager to initial state
   */
  reset() {
    console.log('[StateManager] Resetting to initial state');

    if (this.currentState) {
      this.triggerExitCallbacks(this.currentState);
    }

    this.currentState = null;
    this.previousState = null;
  }
}
