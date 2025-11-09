/**
 * EntitySystem.js
 * Entity-Component System (ECS) that manages all game entities
 *
 * Responsibilities:
 * - Create and destroy entities
 * - Manage entity lifecycle
 * - Query entities by components or tags
 * - Update all entities each frame
 *
 * The EntitySystem is the central registry for all entities in the game.
 * It provides efficient querying and management of game objects.
 */

import { Entity } from './Entity.js';

export class EntitySystem {
  /**
   * Create a new EntitySystem instance
   */
  constructor() {
    this.entities = new Map(); // Map<entityId, Entity>
    this.entitiesByTag = new Map(); // Map<tag, Set<Entity>>
    this.entityIdCounter = 0;
  }

  /**
   * Create a new entity
   * @param {string} [id] - Optional ID for the entity (auto-generated if not provided)
   * @returns {Entity} The created entity
   */
  createEntity(id) {
    // Generate ID if not provided
    if (!id) {
      id = `entity_${this.entityIdCounter++}`;
    }

    // Check if entity already exists
    if (this.entities.has(id)) {
      console.warn(`[EntitySystem] Entity with ID ${id} already exists`);
      return this.entities.get(id);
    }

    // Create entity
    const entity = new Entity(id);
    this.entities.set(id, entity);

    console.log(`[EntitySystem] Created entity: ${id}`);
    return entity;
  }

  /**
   * Destroy an entity and remove it from the system
   * @param {string|Entity} entityOrId - The entity or entity ID to destroy
   * @returns {boolean} True if entity was destroyed
   */
  destroyEntity(entityOrId) {
    const id = typeof entityOrId === 'string' ? entityOrId : entityOrId.getId();
    const entity = this.entities.get(id);

    if (!entity) {
      console.warn(`[EntitySystem] Cannot destroy entity ${id} - not found`);
      return false;
    }

    // Remove from tag indices
    for (const tag of entity.tags) {
      const taggedEntities = this.entitiesByTag.get(tag);
      if (taggedEntities) {
        taggedEntities.delete(entity);
        if (taggedEntities.size === 0) {
          this.entitiesByTag.delete(tag);
        }
      }
    }

    // Destroy entity
    entity.destroy();

    // Remove from main map
    this.entities.delete(id);

    console.log(`[EntitySystem] Destroyed entity: ${id}`);
    return true;
  }

  /**
   * Get an entity by ID
   * @param {string} id - The entity ID
   * @returns {Entity|null} The entity or null if not found
   */
  getEntity(id) {
    return this.entities.get(id) || null;
  }

  /**
   * Get all entities
   * @returns {Array<Entity>} Array of all entities
   */
  getAllEntities() {
    return Array.from(this.entities.values());
  }

  /**
   * Get entities with specific components
   * @param {...string} componentTypes - Component types to filter by
   * @returns {Array<Entity>} Array of matching entities
   */
  getEntitiesWith(...componentTypes) {
    return this.getAllEntities().filter(entity =>
      entity.hasAllComponents(...componentTypes)
    );
  }

  /**
   * Get entities with any of the specified components
   * @param {...string} componentTypes - Component types to filter by
   * @returns {Array<Entity>} Array of matching entities
   */
  getEntitiesWithAny(...componentTypes) {
    return this.getAllEntities().filter(entity =>
      entity.hasAnyComponent(...componentTypes)
    );
  }

  /**
   * Get entities with a specific tag
   * @param {string} tag - Tag to filter by
   * @returns {Array<Entity>} Array of matching entities
   */
  getEntitiesByTag(tag) {
    // Update tag index if needed
    if (!this.entitiesByTag.has(tag)) {
      this.updateTagIndex(tag);
    }

    const taggedEntities = this.entitiesByTag.get(tag);
    return taggedEntities ? Array.from(taggedEntities) : [];
  }

  /**
   * Update the tag index for efficient querying
   * @param {string} tag - Tag to index
   */
  updateTagIndex(tag) {
    const taggedEntities = new Set();

    for (const entity of this.entities.values()) {
      if (entity.hasTag(tag)) {
        taggedEntities.add(entity);
      }
    }

    if (taggedEntities.size > 0) {
      this.entitiesByTag.set(tag, taggedEntities);
    }
  }

  /**
   * Add a tag to the index when an entity is tagged
   * @param {Entity} entity - The entity
   * @param {string} tag - The tag
   */
  addEntityToTagIndex(entity, tag) {
    if (!this.entitiesByTag.has(tag)) {
      this.entitiesByTag.set(tag, new Set());
    }
    this.entitiesByTag.get(tag).add(entity);
  }

  /**
   * Remove a tag from the index when an entity is untagged
   * @param {Entity} entity - The entity
   * @param {string} tag - The tag
   */
  removeEntityFromTagIndex(entity, tag) {
    const taggedEntities = this.entitiesByTag.get(tag);
    if (taggedEntities) {
      taggedEntities.delete(entity);
      if (taggedEntities.size === 0) {
        this.entitiesByTag.delete(tag);
      }
    }
  }

  /**
   * Update all entities
   * @param {number} deltaTime - Time elapsed since last update in seconds
   */
  update(deltaTime) {
    // Update all entities
    for (const entity of this.entities.values()) {
      if (entity.isEnabled()) {
        entity.update(deltaTime);
      }
    }
  }

  /**
   * Clear all entities from the system
   */
  clear() {
    console.log('[EntitySystem] Clearing all entities');

    // Destroy all entities
    for (const entity of this.entities.values()) {
      entity.destroy();
    }

    this.entities.clear();
    this.entitiesByTag.clear();
    this.entityIdCounter = 0;
  }

  /**
   * Get the number of entities
   * @returns {number} Entity count
   */
  getEntityCount() {
    return this.entities.size;
  }

  /**
   * Check if an entity exists
   * @param {string} id - Entity ID to check
   * @returns {boolean} True if entity exists
   */
  hasEntity(id) {
    return this.entities.has(id);
  }

  /**
   * Get statistics about the entity system
   * @returns {Object} Statistics object
   */
  getStats() {
    const componentCounts = new Map();

    // Count components
    for (const entity of this.entities.values()) {
      for (const component of entity.getAllComponents()) {
        const type = component.getType();
        componentCounts.set(type, (componentCounts.get(type) || 0) + 1);
      }
    }

    return {
      entityCount: this.entities.size,
      tagCount: this.entitiesByTag.size,
      componentCounts: Object.fromEntries(componentCounts),
    };
  }

  /**
   * Get a string representation of the system state
   * @returns {string}
   */
  toString() {
    const stats = this.getStats();
    return `EntitySystem: ${stats.entityCount} entities, ${stats.tagCount} tags`;
  }
}
