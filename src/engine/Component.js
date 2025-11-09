/**
 * Component.js
 * Base component class for the Entity-Component System
 *
 * Components are data containers that can be attached to entities.
 * They define behavior and properties but are managed by systems.
 *
 * All component classes should extend this base class.
 */

export class Component {
  /**
   * Create a new Component instance
   * @param {string} type - The type/name of the component (usually class name)
   */
  constructor(type) {
    this.type = type || this.constructor.name;
    this.entity = null; // Reference to the entity this component is attached to
    this.enabled = true; // Whether this component is active
  }

  /**
   * Called when the component is added to an entity
   * @param {Entity} entity - The entity this component is being added to
   */
  onAdd(entity) {
    this.entity = entity;
  }

  /**
   * Called when the component is removed from an entity
   */
  onRemove() {
    this.entity = null;
  }

  /**
   * Update the component
   * Override this method in derived classes
   * @param {number} deltaTime - Time elapsed since last update in seconds
   */
  update(deltaTime) {
    // Override in derived classes
  }

  /**
   * Enable the component
   */
  enable() {
    this.enabled = true;
  }

  /**
   * Disable the component
   */
  disable() {
    this.enabled = false;
  }

  /**
   * Check if the component is enabled
   * @returns {boolean}
   */
  isEnabled() {
    return this.enabled;
  }

  /**
   * Get the component type
   * @returns {string}
   */
  getType() {
    return this.type;
  }

  /**
   * Cleanup resources when component is destroyed
   * Override this method in derived classes if needed
   */
  destroy() {
    this.entity = null;
    this.enabled = false;
  }
}
