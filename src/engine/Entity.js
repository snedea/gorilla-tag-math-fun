/**
 * Entity.js
 * Base entity class for the Entity-Component System
 *
 * Entities are containers for components that represent game objects.
 * They have an ID and can have multiple components attached to them.
 *
 * Usage:
 * const player = new Entity('player');
 * player.addComponent(new TransformComponent());
 * player.addComponent(new PhysicsComponent());
 */

export class Entity {
  /**
   * Create a new Entity instance
   * @param {string} id - Unique identifier for this entity
   */
  constructor(id) {
    this.id = id;
    this.components = new Map(); // Map<componentType, component>
    this.enabled = true;
    this.tags = new Set(); // Tags for categorization (e.g., 'player', 'enemy', 'platform')
  }

  /**
   * Add a component to this entity
   * @param {Component} component - The component to add
   * @returns {Entity} This entity for chaining
   */
  addComponent(component) {
    const type = component.getType();

    // Check if component already exists
    if (this.components.has(type)) {
      console.warn(`[Entity:${this.id}] Component ${type} already exists, replacing`);
      this.removeComponent(type);
    }

    // Add component
    this.components.set(type, component);
    component.onAdd(this);

    return this; // For chaining
  }

  /**
   * Remove a component from this entity
   * @param {string} componentType - The type of component to remove
   * @returns {boolean} True if component was removed
   */
  removeComponent(componentType) {
    const component = this.components.get(componentType);

    if (component) {
      component.onRemove();
      component.destroy();
      this.components.delete(componentType);
      return true;
    }

    return false;
  }

  /**
   * Get a component by type
   * @param {string} componentType - The type of component to get
   * @returns {Component|null} The component or null if not found
   */
  getComponent(componentType) {
    return this.components.get(componentType) || null;
  }

  /**
   * Check if this entity has a specific component
   * @param {string} componentType - The type of component to check for
   * @returns {boolean} True if the component exists
   */
  hasComponent(componentType) {
    return this.components.has(componentType);
  }

  /**
   * Check if this entity has all of the specified components
   * @param {...string} componentTypes - Component types to check for
   * @returns {boolean} True if all components exist
   */
  hasAllComponents(...componentTypes) {
    return componentTypes.every(type => this.hasComponent(type));
  }

  /**
   * Check if this entity has any of the specified components
   * @param {...string} componentTypes - Component types to check for
   * @returns {boolean} True if any component exists
   */
  hasAnyComponent(...componentTypes) {
    return componentTypes.some(type => this.hasComponent(type));
  }

  /**
   * Get all components on this entity
   * @returns {Array<Component>} Array of all components
   */
  getAllComponents() {
    return Array.from(this.components.values());
  }

  /**
   * Update all components on this entity
   * @param {number} deltaTime - Time elapsed since last update in seconds
   */
  update(deltaTime) {
    if (!this.enabled) return;

    // Update all enabled components
    for (const component of this.components.values()) {
      if (component.isEnabled()) {
        component.update(deltaTime);
      }
    }
  }

  /**
   * Add a tag to this entity
   * @param {string} tag - Tag to add
   * @returns {Entity} This entity for chaining
   */
  addTag(tag) {
    this.tags.add(tag);
    return this;
  }

  /**
   * Remove a tag from this entity
   * @param {string} tag - Tag to remove
   * @returns {boolean} True if tag was removed
   */
  removeTag(tag) {
    return this.tags.delete(tag);
  }

  /**
   * Check if this entity has a specific tag
   * @param {string} tag - Tag to check for
   * @returns {boolean} True if the tag exists
   */
  hasTag(tag) {
    return this.tags.has(tag);
  }

  /**
   * Check if this entity has any of the specified tags
   * @param {...string} tags - Tags to check for
   * @returns {boolean} True if any tag exists
   */
  hasAnyTag(...tags) {
    return tags.some(tag => this.hasTag(tag));
  }

  /**
   * Enable this entity
   */
  enable() {
    this.enabled = true;
  }

  /**
   * Disable this entity
   */
  disable() {
    this.enabled = false;
  }

  /**
   * Check if this entity is enabled
   * @returns {boolean}
   */
  isEnabled() {
    return this.enabled;
  }

  /**
   * Cleanup and destroy this entity
   * Removes and destroys all components
   */
  destroy() {
    // Destroy all components
    for (const component of this.components.values()) {
      component.onRemove();
      component.destroy();
    }

    this.components.clear();
    this.tags.clear();
    this.enabled = false;
  }

  /**
   * Get the entity ID
   * @returns {string}
   */
  getId() {
    return this.id;
  }

  /**
   * Get a string representation of this entity
   * @returns {string}
   */
  toString() {
    const componentTypes = Array.from(this.components.keys()).join(', ');
    return `Entity(${this.id}) [${componentTypes}]`;
  }
}
