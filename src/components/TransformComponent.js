import * as THREE from 'three';
import { Component } from '../engine/Component.js';

/**
 * TransformComponent handles position, rotation, and scale of an entity.
 *
 * This is one of the most fundamental components in the ECS system.
 * Nearly every visible or physical entity will have a TransformComponent.
 */
export class TransformComponent extends Component {
  /**
   * Creates a new TransformComponent.
   *
   * @param {Object} options - Configuration options
   * @param {THREE.Vector3} [options.position] - Initial position
   * @param {THREE.Euler} [options.rotation] - Initial rotation
   * @param {THREE.Vector3} [options.scale] - Initial scale
   */
  constructor(options = {}) {
    super('TransformComponent');

    /**
     * Position in 3D space
     * @type {THREE.Vector3}
     */
    this.position = options.position
      ? options.position.clone()
      : new THREE.Vector3(0, 0, 0);

    /**
     * Rotation in 3D space (Euler angles)
     * @type {THREE.Euler}
     */
    this.rotation = options.rotation
      ? options.rotation.clone()
      : new THREE.Euler(0, 0, 0);

    /**
     * Scale in 3D space
     * @type {THREE.Vector3}
     */
    this.scale = options.scale
      ? options.scale.clone()
      : new THREE.Vector3(1, 1, 1);

    /**
     * Cached quaternion for rotation (updated automatically)
     * @type {THREE.Quaternion}
     * @private
     */
    this._quaternion = new THREE.Quaternion();
    this._quaternion.setFromEuler(this.rotation);

    /**
     * Cached transformation matrix (updated when needed)
     * @type {THREE.Matrix4}
     * @private
     */
    this._matrix = new THREE.Matrix4();
    this._matrixNeedsUpdate = true;
  }

  /**
   * Sets the position of the transform.
   *
   * @param {number} x - X coordinate
   * @param {number} y - Y coordinate
   * @param {number} z - Z coordinate
   */
  setPosition(x, y, z) {
    this.position.set(x, y, z);
    this._matrixNeedsUpdate = true;
  }

  /**
   * Sets the rotation of the transform.
   *
   * @param {number} x - X rotation (radians)
   * @param {number} y - Y rotation (radians)
   * @param {number} z - Z rotation (radians)
   */
  setRotation(x, y, z) {
    this.rotation.set(x, y, z);
    this._quaternion.setFromEuler(this.rotation);
    this._matrixNeedsUpdate = true;
  }

  /**
   * Sets the scale of the transform.
   *
   * @param {number} x - X scale
   * @param {number} y - Y scale
   * @param {number} z - Z scale
   */
  setScale(x, y, z) {
    this.scale.set(x, y, z);
    this._matrixNeedsUpdate = true;
  }

  /**
   * Translates the position by a vector.
   *
   * @param {THREE.Vector3} delta - Translation vector
   */
  translate(delta) {
    this.position.add(delta);
    this._matrixNeedsUpdate = true;
  }

  /**
   * Rotates the transform by euler angles.
   *
   * @param {number} x - X rotation (radians)
   * @param {number} y - Y rotation (radians)
   * @param {number} z - Z rotation (radians)
   */
  rotate(x, y, z) {
    this.rotation.x += x;
    this.rotation.y += y;
    this.rotation.z += z;
    this._quaternion.setFromEuler(this.rotation);
    this._matrixNeedsUpdate = true;
  }

  /**
   * Gets the quaternion representation of the rotation.
   *
   * @returns {THREE.Quaternion} The rotation quaternion
   */
  getQuaternion() {
    return this._quaternion;
  }

  /**
   * Gets the transformation matrix.
   *
   * @returns {THREE.Matrix4} The transformation matrix
   */
  getMatrix() {
    if (this._matrixNeedsUpdate) {
      this._matrix.compose(this.position, this._quaternion, this.scale);
      this._matrixNeedsUpdate = false;
    }
    return this._matrix;
  }

  /**
   * Copies transform data from another TransformComponent.
   *
   * @param {TransformComponent} other - The transform to copy from
   */
  copy(other) {
    this.position.copy(other.position);
    this.rotation.copy(other.rotation);
    this.scale.copy(other.scale);
    this._quaternion.copy(other._quaternion);
    this._matrixNeedsUpdate = true;
  }

  /**
   * Looks at a target position.
   *
   * @param {THREE.Vector3} target - The position to look at
   * @param {THREE.Vector3} [up] - The up vector (default: Y-axis)
   */
  lookAt(target, up = new THREE.Vector3(0, 1, 0)) {
    const tempMatrix = new THREE.Matrix4();
    tempMatrix.lookAt(this.position, target, up);
    this._quaternion.setFromRotationMatrix(tempMatrix);
    this.rotation.setFromQuaternion(this._quaternion);
    this._matrixNeedsUpdate = true;
  }

  /**
   * Gets the forward direction vector.
   *
   * @returns {THREE.Vector3} The forward direction
   */
  getForward() {
    return new THREE.Vector3(0, 0, -1).applyQuaternion(this._quaternion);
  }

  /**
   * Gets the right direction vector.
   *
   * @returns {THREE.Vector3} The right direction
   */
  getRight() {
    return new THREE.Vector3(1, 0, 0).applyQuaternion(this._quaternion);
  }

  /**
   * Gets the up direction vector.
   *
   * @returns {THREE.Vector3} The up direction
   */
  getUp() {
    return new THREE.Vector3(0, 1, 0).applyQuaternion(this._quaternion);
  }

  /**
   * Update method called each frame.
   *
   * @param {number} deltaTime - Time elapsed since last frame
   */
  update(deltaTime) {
    // TransformComponent is mostly passive, updated by other systems
    // but we keep quaternion in sync with euler angles
    if (this.rotation._onChangeCallback) {
      // If rotation was modified externally
      this._quaternion.setFromEuler(this.rotation);
      this._matrixNeedsUpdate = true;
    }
  }

  /**
   * Cleanup when component is destroyed.
   */
  destroy() {
    super.destroy();
    // No Three.js objects to dispose, just clear references
    this.position = null;
    this.rotation = null;
    this.scale = null;
    this._quaternion = null;
    this._matrix = null;
  }
}
