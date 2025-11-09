# Technical Architecture: Gorilla Tag Fun Math Game

## Table of Contents
1. [System Overview](#system-overview)
2. [Technology Stack](#technology-stack)
3. [File Structure](#file-structure)
4. [Module Specifications](#module-specifications)
5. [Data Models](#data-models)
6. [Implementation Plan](#implementation-plan)
7. [Testing Strategy](#testing-strategy)
8. [Performance Optimization](#performance-optimization)
9. [Preventive Measures](#preventive-measures)
10. [Success Criteria](#success-criteria)

---

## System Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser Layer                         │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │   WebGL    │  │   Audio    │  │   Input    │            │
│  │  Context   │  │  Context   │  │  Events    │            │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘            │
└────────┼───────────────┼───────────────┼────────────────────┘
         │               │               │
┌────────┼───────────────┼───────────────┼────────────────────┐
│        │    Application Layer (Game Core)                    │
│  ┌─────▼──────┐  ┌─────▼──────┐  ┌─────▼──────┐            │
│  │  Renderer  │  │   Audio    │  │   Input    │            │
│  │  Manager   │  │  Manager   │  │  Manager   │            │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘            │
│        │               │               │                     │
│  ┌─────▼───────────────▼───────────────▼──────┐            │
│  │         Game State Machine                  │            │
│  │  LOADING → MENU → TUTORIAL → PLAYING        │            │
│  └─────┬───────────────────────────────────────┘            │
│        │                                                     │
│  ┌─────▼──────────────────────────────────────┐            │
│  │         Game Engine (Update Loop)          │            │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐ │            │
│  │  │  Entity  │  │ Physics  │  │   Math   │ │            │
│  │  │  System  │  │  System  │  │  Service │ │            │
│  │  └──────────┘  └──────────┘  └──────────┘ │            │
│  └────────────────────────────────────────────┘            │
└─────────────────────────────────────────────────────────────┘
         │               │               │
┌────────▼───────────────▼───────────────▼────────────────────┐
│                   Core Libraries                             │
│   Three.js    Rapier.js    Howler.js    Tween.js           │
└─────────────────────────────────────────────────────────────┘
```

### Core Game Loop

```
Initialize → Load Assets → Enter State Machine

Game Loop (60fps):
  1. Process Input (InputManager)
  2. Update Physics (PhysicsSystem via Rapier)
  3. Update Entities (EntitySystem - all game objects)
  4. Update Math Problems (MathService)
  5. Update Animations (Tween.js)
  6. Render Scene (Three.js)
  7. Update Audio (Howler.js - 3D positioning)
  8. Check State Transitions

  → Repeat
```

### Data Flow

```
User Input → InputManager → ControllerComponent → PhysicsComponent
                                                  → Player Velocity
                                                  → RigidBody Update

Math Problem Collision → MathService → Generate Problem
                                     → Display UI
                                     → Await Answer
                                     → Apply Effect (speed boost/unlock)

Game State Change → StateManager → Load/Unload Assets
                                 → Update UI
                                 → Save Progress (localStorage)
```

---

## Technology Stack

### Core Technologies
- **Three.js** (r158+): 3D rendering engine
- **Rapier.js** (0.12+): WASM-based physics engine
- **Vite** (5.0+): Build tool and dev server
- **Howler.js** (2.2+): Audio engine
- **Tween.js** (^21.0.0): Animation library

### Development Tools
- **Vitest**: Unit testing framework
- **Playwright**: E2E browser testing
- **TypeScript** (optional but recommended): Type safety
- **ESLint**: Code quality
- **Prettier**: Code formatting

### Deployment
- **GitHub Pages**: Static hosting
- **GitHub Actions**: CI/CD pipeline

---

## File Structure

```
gorilla-tag-fun/
├── .context-foundry/
│   ├── scout-report.md
│   └── architecture.md (this file)
│
├── public/
│   ├── index.html                  # Entry HTML file
│   ├── favicon.ico
│   ├── assets/
│   │   ├── models/
│   │   │   ├── player.glb         # Low-poly gorilla character
│   │   │   ├── platform.glb       # Reusable platform model
│   │   │   └── question-block.glb # Math problem block
│   │   ├── textures/
│   │   │   ├── environment.jpg    # Skybox texture (512px)
│   │   │   └── ui-atlas.png       # UI sprite atlas
│   │   ├── sounds/
│   │   │   ├── swing.mp3          # Arm swing sound
│   │   │   ├── correct.mp3        # Correct answer
│   │   │   ├── wrong.mp3          # Wrong answer
│   │   │   ├── landing.mp3        # Land on platform
│   │   │   └── bgm.mp3            # Background music
│   │   └── fonts/
│   │       └── game-font.woff2    # Web font for UI
│   └── manifest.json              # PWA manifest (future)
│
├── src/
│   ├── main.js                    # Application entry point
│   │
│   ├── core/
│   │   ├── Game.js                # Main game class, update loop
│   │   ├── StateManager.js        # Game state machine
│   │   ├── AssetLoader.js         # Progressive asset loading
│   │   └── Config.js              # Game configuration constants
│   │
│   ├── engine/
│   │   ├── Entity.js              # Base entity class
│   │   ├── EntityManager.js       # Entity lifecycle management
│   │   ├── Component.js           # Base component class
│   │   └── components/
│   │       ├── TransformComponent.js    # Position, rotation, scale
│   │       ├── PhysicsComponent.js      # Links to Rapier RigidBody
│   │       ├── ControllerComponent.js   # Player input handling
│   │       ├── RenderComponent.js       # Three.js Mesh/Object3D
│   │       ├── MathProblemComponent.js  # Math question logic
│   │       └── AnswerTrackerComponent.js # Player progress tracking
│   │
│   ├── systems/
│   │   ├── PhysicsSystem.js       # Rapier integration, collision handling
│   │   ├── RenderSystem.js        # Three.js rendering pipeline
│   │   ├── InputSystem.js         # Input manager (keyboard/touch/mouse)
│   │   ├── AudioSystem.js         # Howler.js wrapper, 3D audio
│   │   └── ParticleSystem.js      # Visual effects (trails, explosions)
│   │
│   ├── entities/
│   │   ├── Player.js              # Player entity with all components
│   │   ├── Platform.js            # Static platform entity
│   │   ├── QuestionBlock.js       # Interactive math problem block
│   │   ├── SpeedBoost.js          # Collectible power-up
│   │   └── LevelGate.js           # Unlockable passage
│   │
│   ├── math/
│   │   ├── MathService.js         # Problem generation and validation
│   │   ├── DifficultyManager.js   # Adaptive difficulty algorithm
│   │   ├── ProblemGenerator.js    # Creates equations by grade level
│   │   └── ProgressTracker.js     # Tracks per-topic performance
│   │
│   ├── levels/
│   │   ├── LevelLoader.js         # Level instantiation from config
│   │   ├── Level.js               # Base level class
│   │   └── configs/
│   │       ├── tutorial.json      # Tutorial level layout
│   │       ├── level-1.json       # First main level
│   │       ├── level-2.json       # Second level
│   │       └── level-template.json # Template with documentation
│   │
│   ├── ui/
│   │   ├── UIManager.js           # Manages all UI overlays
│   │   ├── MainMenu.js            # Main menu screen
│   │   ├── HUD.js                 # In-game heads-up display
│   │   ├── MathProblemUI.js       # Math question overlay
│   │   ├── PauseMenu.js           # Pause screen
│   │   ├── SettingsMenu.js        # Settings panel
│   │   └── styles.css             # UI styling
│   │
│   ├── utils/
│   │   ├── MathUtils.js           # Vector math helpers
│   │   ├── Logger.js              # Debug logging utility
│   │   ├── Storage.js             # localStorage wrapper
│   │   └── PerformanceMonitor.js  # FPS tracking, quality scaling
│   │
│   └── constants/
│       ├── GameStates.js          # State machine constants
│       ├── PhysicsConstants.js    # Gravity, friction, etc.
│       ├── InputBindings.js       # Key/touch mappings
│       └── MathDifficulty.js      # Grade level definitions
│
├── tests/
│   ├── unit/
│   │   ├── math/
│   │   │   ├── MathService.test.js
│   │   │   ├── DifficultyManager.test.js
│   │   │   └── ProblemGenerator.test.js
│   │   ├── engine/
│   │   │   ├── Entity.test.js
│   │   │   └── EntityManager.test.js
│   │   ├── systems/
│   │   │   └── InputSystem.test.js
│   │   └── utils/
│   │       ├── MathUtils.test.js
│   │       └── Storage.test.js
│   │
│   ├── integration/
│   │   ├── game-state-transitions.test.js
│   │   ├── asset-loading.test.js
│   │   └── physics-integration.test.js
│   │
│   └── e2e/
│       ├── complete-game-flow.spec.js
│       ├── touch-controls.spec.js
│       ├── math-problem-solving.spec.js
│       └── performance.spec.js
│
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Test and build on PR
│       └── deploy.yml             # Deploy to GitHub Pages
│
├── docs/
│   ├── ARCHITECTURE.md            # This document (copy)
│   ├── CONTROLS.md                # Control scheme documentation
│   └── LEVEL_FORMAT.md            # Level JSON format guide
│
├── .gitignore
├── .eslintrc.json
├── .prettierrc.json
├── package.json
├── vite.config.js
├── vitest.config.js
├── playwright.config.js
├── README.md
└── LICENSE
```

---

## Module Specifications

### Core Modules

#### 1. Game.js
**Purpose:** Main game orchestrator, owns the update loop

**Responsibilities:**
- Initialize all systems (Physics, Render, Audio, Input)
- Run game loop at 60fps using requestAnimationFrame
- Coordinate system updates in correct order
- Handle window resize and visibility changes
- Manage performance monitoring

**Public Interface:**
```javascript
class Game {
  constructor(canvasElement)
  async init()              // Load initial assets, setup systems
  start()                   // Begin game loop
  pause()                   // Pause game loop
  resume()                  // Resume from pause
  destroy()                 // Cleanup resources

  // Internal
  update(deltaTime)         // Main update loop
  render()                  // Render frame
}
```

**Data Flow:**
- Receives: User input events, window events
- Outputs: Rendered frames, audio output, state changes

---

#### 2. StateManager.js
**Purpose:** Finite state machine for game flow

**States:**
- `LOADING`: Initial asset loading
- `MENU`: Main menu screen
- `TUTORIAL`: Tutorial level (first-time only)
- `PLAYING`: Active gameplay
- `PAUSED`: Game paused
- `LEVEL_COMPLETE`: Level completion screen
- `GAME_OVER`: Game over (if implemented)

**Responsibilities:**
- Manage state transitions with validation
- Load/unload assets per state
- Trigger UI updates on state change
- Save/restore game state

**Public Interface:**
```javascript
class StateManager {
  constructor()
  getCurrentState()
  setState(newState)        // Validates transition
  onStateEnter(callback)    // Event listener
  onStateExit(callback)     // Event listener
  canTransition(from, to)   // Validation
}
```

**State Transition Rules:**
```
LOADING → MENU
MENU → TUTORIAL (first time) | PLAYING (returning)
TUTORIAL → PLAYING
PLAYING ↔ PAUSED
PLAYING → LEVEL_COMPLETE
LEVEL_COMPLETE → PLAYING (next level) | MENU
```

---

#### 3. AssetLoader.js
**Purpose:** Progressive, level-based asset loading

**Responsibilities:**
- Load models, textures, sounds progressively
- Show loading progress
- Cache loaded assets
- Handle loading errors gracefully
- Prioritize critical assets (tutorial level first)

**Public Interface:**
```javascript
class AssetLoader {
  constructor()
  async loadCriticalAssets()      // Models, sounds for tutorial
  async loadLevel(levelId)        // Level-specific assets
  async preloadNextLevel(levelId) // Background preload
  getAsset(assetId)                // Retrieve cached asset
  clearCache(exceptCritical)       // Memory management

  // Events
  on('progress', callback)  // Loading progress
  on('error', callback)     // Loading error
  on('complete', callback)  // All loaded
}
```

**Asset Loading Strategy:**
```
Phase 1 (Critical - 500KB max):
  - Player model
  - Basic platform model
  - Tutorial level config
  - Essential sounds (swing, landing)
  - UI textures

Phase 2 (Tutorial level assets):
  - Tutorial environment textures
  - Background music
  - Particle textures

Phase 3+ (Per-level lazy loading):
  - Level-specific models
  - Level-specific textures
  - Additional sound effects
```

---

### Entity-Component System

#### 4. Entity.js & EntityManager.js
**Purpose:** Base entity class and lifecycle management

**Entity Class:**
```javascript
class Entity {
  constructor(id)
  addComponent(component)
  removeComponent(componentType)
  getComponent(componentType)
  hasComponent(componentType)
  update(deltaTime)         // Updates all components
  destroy()                 // Cleanup
}
```

**EntityManager:**
```javascript
class EntityManager {
  constructor()
  createEntity(id)
  destroyEntity(id)
  getEntity(id)
  getAllEntities()
  getEntitiesWith(...componentTypes)  // Query by components
  update(deltaTime)         // Update all entities
  clear()                   // Remove all entities
}
```

**Usage Pattern:**
```javascript
// Create player
const player = entityManager.createEntity('player');
player.addComponent(new TransformComponent());
player.addComponent(new PhysicsComponent());
player.addComponent(new ControllerComponent());
player.addComponent(new RenderComponent(playerMesh));
```

---

#### 5. Components

**TransformComponent.js**
```javascript
class TransformComponent extends Component {
  position = new THREE.Vector3(0, 0, 0)
  rotation = new THREE.Euler(0, 0, 0)
  scale = new THREE.Vector3(1, 1, 1)

  update(deltaTime) { }
}
```

**PhysicsComponent.js**
```javascript
class PhysicsComponent extends Component {
  rigidBody        // Rapier RigidBody reference
  velocity         // Current velocity
  mass
  friction
  restitution      // Bounciness

  applyForce(force)
  applyImpulse(impulse)
  setVelocity(velocity)
  update(deltaTime) { /* Sync with Rapier */ }
}
```

**ControllerComponent.js**
```javascript
class ControllerComponent extends Component {
  inputManager     // Reference to InputSystem
  moveSpeed
  jumpForce
  armSwingCooldown

  update(deltaTime) {
    // Read input from InputSystem
    // Apply forces to PhysicsComponent
    // Handle arm swing mechanics
  }
}
```

**RenderComponent.js**
```javascript
class RenderComponent extends Component {
  mesh             // THREE.Mesh reference
  animations       // Animation mixer
  visible

  update(deltaTime) {
    // Sync mesh transform with TransformComponent
    // Update animations
  }
}
```

**MathProblemComponent.js**
```javascript
class MathProblemComponent extends Component {
  problem          // Current math problem
  isActive
  timeRemaining
  onCorrect        // Callback
  onWrong          // Callback

  activate()       // Show problem to player
  checkAnswer(answer)
  deactivate()
  update(deltaTime) { /* Timer countdown */ }
}
```

**AnswerTrackerComponent.js**
```javascript
class AnswerTrackerComponent extends Component {
  correctAnswers
  wrongAnswers
  currentStreak
  topicPerformance  // { addition: 0.85, multiplication: 0.65 }

  recordAnswer(topic, isCorrect)
  getAccuracy(topic)
  update(deltaTime) { }
}
```

---

### Systems

#### 6. PhysicsSystem.js
**Purpose:** Rapier.js integration and collision handling

**Responsibilities:**
- Initialize Rapier world
- Create/destroy rigid bodies
- Step physics simulation
- Handle collisions (via event hooks)
- Apply gravity and forces
- Sync physics state to entities

**Public Interface:**
```javascript
class PhysicsSystem {
  constructor(gravity = -9.81)
  init()
  createRigidBody(entity, descriptor)
  destroyRigidBody(entity)
  update(deltaTime)

  // Collision events
  onCollisionEnter(callback)
  onCollisionExit(callback)

  // Raycasting for ground detection
  raycast(origin, direction, maxDistance)
}
```

**Physics Configuration:**
```javascript
const PHYSICS_CONFIG = {
  gravity: { x: 0, y: -9.81, z: 0 },
  timestep: 1/60,  // Fixed timestep
  player: {
    mass: 1.0,
    friction: 0.5,
    restitution: 0.1,
    linearDamping: 0.2,
    angularDamping: 0.8
  },
  platform: {
    type: 'static',
    friction: 0.8,
    restitution: 0.3
  }
};
```

**Collision Handling:**
```javascript
physicsSystem.onCollisionEnter((entityA, entityB) => {
  if (entityA.id === 'player' && entityB.hasComponent('MathProblemComponent')) {
    // Trigger math problem
    const mathComponent = entityB.getComponent('MathProblemComponent');
    mathComponent.activate();
  }
});
```

---

#### 7. RenderSystem.js
**Purpose:** Three.js rendering pipeline

**Responsibilities:**
- Initialize Three.js scene, camera, renderer
- Manage lighting
- Render loop
- Camera following player
- Post-processing (optional)
- Handle window resize

**Public Interface:**
```javascript
class RenderSystem {
  constructor(canvasElement)
  init()
  add(object3D)              // Add to scene
  remove(object3D)           // Remove from scene
  render()                   // Render frame
  setCamera(position, target)
  onResize()

  // Getters
  getScene()
  getCamera()
  getRenderer()
}
```

**Scene Setup:**
```javascript
// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(50, 100, 50);
directionalLight.castShadow = true;

// Camera (third-person follow)
const camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
camera.position.set(0, 5, 10);

// Renderer
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
```

**Camera Follow Logic:**
```javascript
update(deltaTime) {
  const player = entityManager.getEntity('player');
  const playerPos = player.getComponent('TransformComponent').position;

  // Smooth follow with Tween.js
  camera.position.lerp(
    new THREE.Vector3(
      playerPos.x,
      playerPos.y + 5,
      playerPos.z + 10
    ),
    0.1
  );
  camera.lookAt(playerPos);
}
```

---

#### 8. InputSystem.js
**Purpose:** Unified input abstraction for keyboard, mouse, touch

**Responsibilities:**
- Listen to input events
- Normalize inputs to canonical actions
- Handle multiple control schemes
- Provide input state querying
- Support control remapping

**Public Interface:**
```javascript
class InputSystem {
  constructor()
  init()
  update()                   // Call once per frame

  // Action queries (returns normalized -1 to 1)
  getAxis(actionName)        // e.g., 'moveHorizontal', 'moveVertical'
  getButton(actionName)      // e.g., 'jump', 'leftSwing', 'rightSwing'
  getButtonDown(actionName)  // Pressed this frame
  getButtonUp(actionName)    // Released this frame

  // Touch-specific
  getTouchSwipe()            // Returns swipe vector

  // Configuration
  setBindings(bindings)
  setSensitivity(value)
}
```

**Input Bindings:**
```javascript
const DEFAULT_BINDINGS = {
  moveHorizontal: ['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'],
  moveVertical: ['KeyW', 'KeyS', 'ArrowUp', 'ArrowDown'],
  jump: ['Space'],
  leftSwing: ['KeyQ', 'KeyZ'],
  rightSwing: ['KeyE', 'KeyC'],
  pause: ['Escape'],

  // Touch mappings
  touch: {
    swipe: 'armSwing',     // Swipe direction = arm swing
    tap: 'jump',           // Single tap = jump
    doubleTap: 'boost'     // Double tap = boost
  }
};
```

**Arm Swing Simulation:**
```javascript
// Keyboard: Q/E keys simulate left/right arm swings
// Touch: Swipe gestures simulate arm swings
getArmSwing(side) {  // 'left' or 'right'
  if (this.getButtonDown(side + 'Swing')) {
    return new THREE.Vector3(
      side === 'left' ? -1 : 1,
      0.5,  // Slight upward component
      1     // Forward component
    ).normalize();
  }
  return new THREE.Vector3(0, 0, 0);
}
```

**Touch Handling:**
```javascript
// Detect swipe gestures
let touchStart = null;
canvas.addEventListener('touchstart', (e) => {
  touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
});

canvas.addEventListener('touchend', (e) => {
  const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
  const swipe = {
    x: touchEnd.x - touchStart.x,
    y: touchEnd.y - touchStart.y
  };

  // Determine swipe direction and apply to player
  if (Math.abs(swipe.x) > 50) {
    this.swipeDirection = swipe.x > 0 ? 'right' : 'left';
  }
});
```

---

#### 9. AudioSystem.js
**Purpose:** Howler.js wrapper for game audio

**Responsibilities:**
- Load and play sound effects
- Background music management
- 3D positional audio
- Volume control
- Audio sprite support (future optimization)

**Public Interface:**
```javascript
class AudioSystem {
  constructor()
  init()
  playSound(soundId, options = {})
  playMusic(musicId, loop = true)
  stopMusic()
  setVolume(category, volume)  // 'sfx', 'music', 'master'
  setListenerPosition(position)  // For 3D audio

  // Preloading
  async loadSound(soundId, url)
  unloadSound(soundId)
}
```

**Sound Configuration:**
```javascript
const SOUNDS = {
  swing: { url: '/assets/sounds/swing.mp3', volume: 0.5, spatial: false },
  landing: { url: '/assets/sounds/landing.mp3', volume: 0.6, spatial: true },
  correct: { url: '/assets/sounds/correct.mp3', volume: 0.7, spatial: false },
  wrong: { url: '/assets/sounds/wrong.mp3', volume: 0.5, spatial: false },
  bgm: { url: '/assets/sounds/bgm.mp3', volume: 0.3, loop: true, spatial: false }
};
```

**3D Positional Audio:**
```javascript
playSound(soundId, { position, volume = 1.0 }) {
  const sound = this.sounds[soundId];
  if (sound.spatial && position) {
    sound.howl.pos(position.x, position.y, position.z);
  }
  sound.howl.volume(volume * this.volumes.sfx * this.volumes.master);
  sound.howl.play();
}
```

---

#### 10. ParticleSystem.js
**Purpose:** Visual effects for movement and interactions

**Responsibilities:**
- Create particle emitters
- Update particle positions/lifetimes
- Render particles efficiently (instanced rendering)
- Particle pools for performance

**Particle Types:**
- **Trail particles**: Follow player during movement
- **Impact particles**: On landing or collision
- **Success particles**: Correct answer celebration
- **Error particles**: Wrong answer feedback

**Public Interface:**
```javascript
class ParticleSystem {
  constructor(scene)
  createEmitter(config)
  emit(emitterId, position, count)
  update(deltaTime)
  clear()
}
```

**Example Emitter:**
```javascript
const trailEmitter = particleSystem.createEmitter({
  id: 'playerTrail',
  maxParticles: 100,
  particleLife: 0.5,
  emitRate: 20,  // Particles per second
  velocity: { min: -1, max: 1 },
  size: { start: 0.3, end: 0.1 },
  color: { start: 0x00ff00, end: 0x0000ff },
  alpha: { start: 1.0, end: 0.0 }
});
```

---

### Math Service

#### 11. MathService.js
**Purpose:** Central hub for math problem generation and validation

**Responsibilities:**
- Generate problems based on difficulty level
- Validate answers
- Coordinate with DifficultyManager
- Track problem history (avoid repeats)

**Public Interface:**
```javascript
class MathService {
  constructor(difficultyManager, progressTracker)
  generateProblem(gradeLevel)
  checkAnswer(problemId, answer)
  getProblemById(problemId)

  // Events
  on('problemSolved', callback)
  on('difficultyAdjusted', callback)
}
```

**Problem Structure:**
```javascript
{
  id: 'uuid',
  type: 'addition' | 'subtraction' | 'multiplication' | 'division',
  operands: [5, 3],
  operator: '+',
  correctAnswer: 8,
  displayText: '5 + 3 = ?',
  difficulty: 2,  // Grade level
  timeLimit: 10,  // Seconds
  createdAt: timestamp
}
```

---

#### 12. DifficultyManager.js
**Purpose:** Adaptive difficulty algorithm

**Algorithm:**
```javascript
// Adjust difficulty based on performance
calculateDifficulty(progressTracker) {
  const recentAccuracy = progressTracker.getRecentAccuracy(10); // Last 10 problems

  if (recentAccuracy > 0.85 && currentLevel < 6) {
    // Increase difficulty
    currentLevel += 0.5;
  } else if (recentAccuracy < 0.5 && currentLevel > 1) {
    // Decrease difficulty
    currentLevel -= 0.5;
  }

  return Math.round(currentLevel);
}
```

**Public Interface:**
```javascript
class DifficultyManager {
  constructor(initialLevel = 1)
  adjustDifficulty(performance)
  getCurrentLevel()
  setLevel(level)

  // Per-topic difficulty
  getTopicDifficulty(topic)
  adjustTopicDifficulty(topic, performance)
}
```

---

#### 13. ProblemGenerator.js
**Purpose:** Creates specific math problems by type and difficulty

**Generation Rules:**
```javascript
// Addition (Grade 1-2)
generateAddition(difficulty) {
  const maxNum = difficulty === 1 ? 10 : 20;
  const a = randomInt(1, maxNum);
  const b = randomInt(1, maxNum);
  return { operands: [a, b], operator: '+', answer: a + b };
}

// Multiplication (Grade 3-4)
generateMultiplication(difficulty) {
  const maxNum = difficulty === 3 ? 10 : 12;
  const a = randomInt(1, maxNum);
  const b = randomInt(1, maxNum);
  return { operands: [a, b], operator: '×', answer: a * b };
}

// Division (Grade 4-5)
generateDivision(difficulty) {
  const divisor = randomInt(2, 12);
  const quotient = randomInt(1, 10);
  const dividend = divisor * quotient;  // Ensure whole number result
  return { operands: [dividend, divisor], operator: '÷', answer: quotient };
}
```

**Public Interface:**
```javascript
class ProblemGenerator {
  generateByType(type, difficulty)
  generateMixed(difficulty, types)

  // Validation
  validateProblem(problem)  // Ensure solvable
}
```

---

#### 14. ProgressTracker.js
**Purpose:** Track player performance over time

**Data Structure:**
```javascript
{
  totalProblems: 150,
  correctAnswers: 125,
  overallAccuracy: 0.833,

  byTopic: {
    addition: { total: 50, correct: 45, accuracy: 0.9 },
    subtraction: { total: 40, correct: 35, accuracy: 0.875 },
    multiplication: { total: 40, correct: 30, accuracy: 0.75 },
    division: { total: 20, correct: 15, accuracy: 0.75 }
  },

  recentHistory: [
    { problemId: 'uuid', topic: 'addition', correct: true, time: 5.2 },
    // Last 20 problems
  ],

  achievements: [
    { id: 'first_correct', unlockedAt: timestamp },
    { id: 'streak_5', unlockedAt: timestamp }
  ],

  currentStreak: 8,
  bestStreak: 15
}
```

**Public Interface:**
```javascript
class ProgressTracker {
  recordAnswer(problem, isCorrect, timeTaken)
  getAccuracy(topic = null)
  getRecentAccuracy(count)
  getCurrentStreak()
  checkAchievements()

  // Persistence
  save()
  load()
}
```

---

### Entities

#### 15. Player.js
**Purpose:** Player character entity

**Components:**
- TransformComponent
- PhysicsComponent
- ControllerComponent
- RenderComponent
- AnswerTrackerComponent

**Initialization:**
```javascript
class Player extends Entity {
  constructor() {
    super('player');

    this.addComponent(new TransformComponent());
    this.addComponent(new PhysicsComponent({
      mass: 1.0,
      friction: 0.5,
      restitution: 0.1
    }));
    this.addComponent(new ControllerComponent());
    this.addComponent(new RenderComponent(playerMesh));
    this.addComponent(new AnswerTrackerComponent());
  }

  // Player-specific methods
  applyArmSwing(direction) {
    const physics = this.getComponent('PhysicsComponent');
    const force = direction.multiplyScalar(10);  // Swing force
    physics.applyImpulse(force);
  }

  applySpeedBoost(multiplier, duration) {
    // Temporary speed increase from correct answer
    const controller = this.getComponent('ControllerComponent');
    controller.moveSpeed *= multiplier;

    setTimeout(() => {
      controller.moveSpeed /= multiplier;
    }, duration * 1000);
  }
}
```

---

#### 16. Platform.js
**Purpose:** Static platform entity

```javascript
class Platform extends Entity {
  constructor(id, position, size) {
    super(id);

    const transform = new TransformComponent();
    transform.position.copy(position);
    transform.scale.copy(size);
    this.addComponent(transform);

    this.addComponent(new PhysicsComponent({
      type: 'static',
      friction: 0.8
    }));

    const mesh = createPlatformMesh(size);
    this.addComponent(new RenderComponent(mesh));
  }
}
```

---

#### 17. QuestionBlock.js
**Purpose:** Interactive math problem block

```javascript
class QuestionBlock extends Entity {
  constructor(id, position, problemConfig) {
    super(id);

    const transform = new TransformComponent();
    transform.position.copy(position);
    this.addComponent(transform);

    this.addComponent(new PhysicsComponent({
      type: 'static',
      sensor: true  // Trigger collision, not physical
    }));

    const mesh = createQuestionBlockMesh();
    this.addComponent(new RenderComponent(mesh));

    this.addComponent(new MathProblemComponent(problemConfig));
  }
}
```

---

### Levels

#### 18. LevelLoader.js
**Purpose:** Instantiate levels from JSON configuration

**Level JSON Format:**
```json
{
  "id": "tutorial",
  "name": "Tutorial: Learn to Swing",
  "description": "Learn basic movement controls",
  "environment": {
    "skybox": "sky-blue",
    "lighting": "day",
    "fogDistance": 100
  },
  "spawnPoint": { "x": 0, "y": 5, "z": 0 },
  "platforms": [
    {
      "id": "platform-1",
      "position": { "x": 0, "y": 0, "z": 0 },
      "size": { "x": 10, "y": 1, "z": 10 },
      "color": "#4CAF50"
    }
  ],
  "questionBlocks": [
    {
      "id": "question-1",
      "position": { "x": 15, "y": 3, "z": 0 },
      "problem": {
        "type": "addition",
        "difficulty": 1,
        "reward": "speedBoost"
      }
    }
  ],
  "gates": [
    {
      "id": "gate-1",
      "position": { "x": 30, "y": 5, "z": 0 },
      "unlockRequirement": { "correctAnswers": 3 }
    }
  ],
  "goals": {
    "primary": "Reach the exit gate",
    "secondary": ["Answer all 5 math problems", "Complete in under 2 minutes"]
  }
}
```

**Public Interface:**
```javascript
class LevelLoader {
  constructor(entityManager, assetLoader)
  async loadLevel(levelId)
  unloadLevel()
  getCurrentLevel()

  // Internal
  createPlatforms(platformsConfig)
  createQuestionBlocks(blocksConfig)
  createGates(gatesConfig)
  setupEnvironment(envConfig)
}
```

---

### UI

#### 19. UIManager.js
**Purpose:** Manage all UI overlays and screens

**Responsibilities:**
- Show/hide UI panels
- Coordinate UI state with game state
- Handle UI interactions

**Public Interface:**
```javascript
class UIManager {
  constructor(stateManager)
  init()
  showMenu(menuType)  // 'main', 'pause', 'settings'
  hideMenu()
  updateHUD(data)
  showMathProblem(problem)
  hideMathProblem()

  // Events
  on('menuAction', callback)
  on('mathAnswer', callback)
}
```

---

#### 20. MathProblemUI.js
**Purpose:** Math problem overlay

**HTML Structure:**
```html
<div id="math-overlay" class="hidden">
  <div class="math-problem-card">
    <div class="problem-text">5 + 3 = ?</div>
    <div class="answer-input">
      <input type="number" id="math-answer" />
      <button id="submit-answer">Submit</button>
    </div>
    <div class="timer">10s</div>
    <div class="hint-text"></div>
  </div>
</div>
```

**Features:**
- Number pad for mobile (large touch targets)
- Timer countdown
- Visual feedback on submit (correct/wrong)
- Accessibility (keyboard navigation)

---

## Data Models

### Game State
```javascript
{
  currentState: 'PLAYING',
  currentLevel: 'level-1',
  score: 1500,
  lives: 3,
  time: 125.5,  // Seconds elapsed
  isPaused: false,

  player: {
    position: { x: 10, y: 5, z: 0 },
    velocity: { x: 0, y: 0, z: 0 },
    health: 100,
    powerups: ['speedBoost'],
    answersCorrect: 12,
    answersWrong: 3
  },

  level: {
    id: 'level-1',
    completionPercent: 45,
    objectivesComplete: [true, false, false],
    questionsAnswered: 8,
    questionsTotal: 15
  },

  settings: {
    volume: { master: 0.8, sfx: 1.0, music: 0.6 },
    difficulty: 3,
    controlSensitivity: 0.8,
    graphicsQuality: 'high'
  }
}
```

### Saved Progress
```javascript
{
  version: '1.0.0',
  lastPlayed: timestamp,

  levelsUnlocked: ['tutorial', 'level-1', 'level-2'],
  levelsCompleted: ['tutorial', 'level-1'],

  overallProgress: {
    totalProblems: 150,
    correctAnswers: 125,
    totalPlayTime: 3600,  // Seconds
    highestStreak: 15
  },

  mathProgress: {
    addition: { total: 50, correct: 45 },
    subtraction: { total: 40, correct: 35 },
    multiplication: { total: 40, correct: 30 },
    division: { total: 20, correct: 15 }
  },

  achievements: [
    { id: 'first_correct', unlockedAt: timestamp },
    { id: 'streak_5', unlockedAt: timestamp },
    { id: 'level_1_complete', unlockedAt: timestamp }
  ],

  settings: { /* User preferences */ }
}
```

---

## Implementation Plan

### Phase 1: Foundation (Days 1-3)

**Day 1: Project Setup**
1. Initialize repository
   - Create directory structure
   - Initialize npm project
   - Install dependencies (Three.js, Rapier, Vite, etc.)
   - Setup Vite configuration
   - Create .gitignore

2. Core infrastructure
   - Implement Config.js with all constants
   - Create Game.js with basic update loop
   - Implement StateManager.js
   - Setup basic HTML/CSS structure

3. Development server
   - Configure Vite dev server
   - Setup hot module replacement
   - Test basic page load

**Day 2: Rendering Foundation**
1. Implement RenderSystem.js
   - Initialize Three.js scene
   - Setup camera
   - Setup lighting
   - Create basic cube for testing

2. Implement Entity/Component system
   - Entity.js base class
   - EntityManager.js
   - Component.js base class
   - TransformComponent.js
   - RenderComponent.js

3. Test entity rendering
   - Create test entities
   - Verify rendering in scene

**Day 3: Physics Integration**
1. Implement PhysicsSystem.js
   - Initialize Rapier world
   - Create rigid body management
   - Implement collision detection

2. Implement PhysicsComponent.js
   - Link to Rapier rigid bodies
   - Sync with TransformComponent

3. Test physics
   - Create falling box test
   - Verify gravity and collision

---

### Phase 2: Core Gameplay (Days 4-7)

**Day 4: Input System**
1. Implement InputSystem.js
   - Keyboard input handling
   - Touch input handling
   - Mouse input handling
   - Input normalization

2. Test input across devices
   - Desktop keyboard
   - Touch simulation
   - Mobile browser

**Day 5: Player Entity**
1. Implement ControllerComponent.js
   - Arm swing mechanics
   - Movement control
   - Jump mechanics

2. Implement Player.js entity
   - Assemble all components
   - Test movement in scene

3. Camera following
   - Implement smooth camera follow
   - Test third-person view

**Day 6: Basic Level**
1. Implement Platform.js entity
2. Create tutorial level JSON
3. Implement LevelLoader.js (basic version)
4. Load and display tutorial level

**Day 7: Polish Core Movement**
1. Implement ParticleSystem.js
   - Trail particles for player
   - Landing particles

2. Implement AudioSystem.js
   - Load sound effects
   - Play movement sounds

3. Tune physics feel
   - Adjust gravity, friction
   - Test "feel" of movement
   - Iterate based on playtesting

---

### Phase 3: Math Integration (Days 8-10)

**Day 8: Math Service Foundation**
1. Implement ProblemGenerator.js
   - Addition problems
   - Subtraction problems
   - Multiplication problems
   - Division problems

2. Write unit tests for ProblemGenerator
   - Verify correct answers
   - Verify difficulty ranges

**Day 9: Math Problem Components**
1. Implement MathProblemComponent.js
2. Implement QuestionBlock.js entity
3. Implement MathProblemUI.js
   - Problem display
   - Answer input
   - Timer

**Day 10: Math Integration**
1. Implement MathService.js
   - Problem generation flow
   - Answer validation
   - Reward application

2. Implement ProgressTracker.js
   - Track answers
   - Calculate accuracy
   - Save to localStorage

3. Implement DifficultyManager.js
   - Adaptive difficulty algorithm

4. Test complete math flow
   - Trigger problem on collision
   - Submit answer
   - Receive reward (speed boost)

---

### Phase 4: UI and Menus (Days 11-12)

**Day 11: Menu System**
1. Implement UIManager.js
2. Implement MainMenu.js
   - Play button
   - Settings button
   - Level selection (if unlocked)

3. Implement PauseMenu.js
4. Implement SettingsMenu.js
   - Volume controls
   - Difficulty selection
   - Control sensitivity

**Day 12: HUD and Feedback**
1. Implement HUD.js
   - Score display
   - Timer
   - Objectives tracker

2. Visual feedback
   - Correct answer effects
   - Wrong answer effects
   - Level completion overlay

3. CSS styling
   - Responsive design
   - Mobile-first approach

---

### Phase 5: Content and Levels (Days 13-14)

**Day 13: Additional Levels**
1. Create level-1.json
2. Create level-2.json
3. Implement LevelGate.js entity
4. Test level progression

**Day 14: Asset Creation**
1. Create or source 3D models
   - Player model (low-poly gorilla)
   - Platform variations
   - Question block model

2. Create or source textures
   - Skybox
   - UI elements

3. Create or source sound effects
   - Swing, landing, correct, wrong

4. Integrate all assets

---

### Phase 6: Testing and Optimization (Days 15-17)

**Day 15: Unit Tests**
1. Write tests for MathService
2. Write tests for DifficultyManager
3. Write tests for InputSystem
4. Write tests for utility functions
5. Aim for 80%+ coverage

**Day 16: E2E Tests**
1. Setup Playwright
2. Write complete game flow test
3. Write math problem solving test
4. Write touch controls test
5. Write performance test

**Day 17: Performance Optimization**
1. Implement PerformanceMonitor.js
   - FPS tracking
   - Dynamic quality scaling

2. Asset optimization
   - Compress textures
   - Optimize models
   - Minify sounds

3. Code optimization
   - Profile with DevTools
   - Optimize update loops
   - Reduce allocations

4. Test on target devices
   - iPhone 12
   - Mid-range Android
   - Desktop browsers

---

### Phase 7: Deployment (Days 18-19)

**Day 18: CI/CD Setup**
1. Create GitHub Actions workflow
   - Run tests on PR
   - Build on merge to main
   - Deploy to GitHub Pages

2. Configure GitHub Pages
3. Test deployment

**Day 19: Documentation**
1. Write comprehensive README
2. Document control scheme
3. Document level format
4. Create troubleshooting guide

---

### Phase 8: Polish and Launch (Days 20-21)

**Day 20: Final Polish**
1. Playtest with target audience
2. Fix critical bugs
3. Balance difficulty
4. Add juice (screen shake, more particles)

**Day 21: Launch Preparation**
1. Final testing across all devices
2. Performance validation
3. Create demo video/screenshots
4. Launch!

---

## Testing Strategy

### Unit Tests (Vitest)

**Test Coverage Requirements:**
- Math Service: 90%+ (critical business logic)
- Core Engine: 80%+
- Utilities: 80%+
- Components: 70%+

**Priority Test Suites:**

#### 1. MathService Tests
```javascript
// tests/unit/math/MathService.test.js
describe('MathService', () => {
  test('generates valid addition problems for grade 1', () => {
    const problem = mathService.generateProblem(1, 'addition');
    expect(problem.operands[0]).toBeGreaterThanOrEqual(1);
    expect(problem.operands[0]).toBeLessThanOrEqual(10);
    expect(problem.correctAnswer).toBe(problem.operands[0] + problem.operands[1]);
  });

  test('validates correct answers', () => {
    const problem = { id: '1', correctAnswer: 8 };
    expect(mathService.checkAnswer('1', 8)).toBe(true);
    expect(mathService.checkAnswer('1', 7)).toBe(false);
  });

  test('does not repeat problems in short timeframe', () => {
    const problems = [];
    for (let i = 0; i < 10; i++) {
      problems.push(mathService.generateProblem(2, 'addition'));
    }
    const unique = new Set(problems.map(p => JSON.stringify(p.operands)));
    expect(unique.size).toBe(10);
  });
});
```

#### 2. DifficultyManager Tests
```javascript
// tests/unit/math/DifficultyManager.test.js
describe('DifficultyManager', () => {
  test('increases difficulty on high performance', () => {
    difficultyManager.setLevel(2);
    difficultyManager.adjustDifficulty({ recentAccuracy: 0.9 });
    expect(difficultyManager.getCurrentLevel()).toBeGreaterThan(2);
  });

  test('decreases difficulty on low performance', () => {
    difficultyManager.setLevel(3);
    difficultyManager.adjustDifficulty({ recentAccuracy: 0.4 });
    expect(difficultyManager.getCurrentLevel()).toBeLessThan(3);
  });

  test('does not exceed max level', () => {
    difficultyManager.setLevel(6);
    difficultyManager.adjustDifficulty({ recentAccuracy: 1.0 });
    expect(difficultyManager.getCurrentLevel()).toBeLessThanOrEqual(6);
  });
});
```

#### 3. InputSystem Tests
```javascript
// tests/unit/systems/InputSystem.test.js
describe('InputSystem', () => {
  test('normalizes keyboard input to axis', () => {
    inputSystem.handleKeyDown({ code: 'KeyW' });
    expect(inputSystem.getAxis('moveVertical')).toBe(1);
  });

  test('detects button press events', () => {
    inputSystem.update();
    inputSystem.handleKeyDown({ code: 'Space' });
    inputSystem.update();
    expect(inputSystem.getButtonDown('jump')).toBe(true);
  });

  test('converts touch swipe to arm swing vector', () => {
    const swipe = inputSystem.processTouchSwipe(
      { x: 100, y: 100 },
      { x: 200, y: 80 }
    );
    expect(swipe.x).toBeGreaterThan(0);  // Right swipe
  });
});
```

#### 4. Entity System Tests
```javascript
// tests/unit/engine/Entity.test.js
describe('Entity', () => {
  test('adds and retrieves components', () => {
    const entity = new Entity('test');
    const transform = new TransformComponent();
    entity.addComponent(transform);
    expect(entity.getComponent('TransformComponent')).toBe(transform);
  });

  test('queries components correctly', () => {
    const entity = new Entity('test');
    entity.addComponent(new TransformComponent());
    expect(entity.hasComponent('TransformComponent')).toBe(true);
    expect(entity.hasComponent('PhysicsComponent')).toBe(false);
  });
});
```

#### 5. Storage Tests
```javascript
// tests/unit/utils/Storage.test.js
describe('Storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('saves and loads progress', () => {
    const progress = { score: 100, level: 2 };
    storage.save('progress', progress);
    expect(storage.load('progress')).toEqual(progress);
  });

  test('handles corrupted data gracefully', () => {
    localStorage.setItem('progress', 'invalid-json');
    expect(storage.load('progress')).toBeNull();
  });
});
```

---

### Integration Tests (Vitest)

#### 1. Game State Transitions
```javascript
// tests/integration/game-state-transitions.test.js
describe('Game State Transitions', () => {
  test('progresses from LOADING to MENU after assets load', async () => {
    const game = new Game(canvas);
    await game.init();
    expect(game.stateManager.getCurrentState()).toBe('MENU');
  });

  test('transitions from MENU to PLAYING on start', () => {
    game.stateManager.setState('MENU');
    game.start();
    expect(game.stateManager.getCurrentState()).toBe('PLAYING');
  });

  test('can pause and resume game', () => {
    game.stateManager.setState('PLAYING');
    game.pause();
    expect(game.stateManager.getCurrentState()).toBe('PAUSED');
    game.resume();
    expect(game.stateManager.getCurrentState()).toBe('PLAYING');
  });
});
```

#### 2. Physics Integration
```javascript
// tests/integration/physics-integration.test.js
describe('Physics Integration', () => {
  test('entity falls under gravity', () => {
    const entity = createTestEntity({ y: 10 });
    physicsSystem.update(1/60);  // One frame
    const transform = entity.getComponent('TransformComponent');
    expect(transform.position.y).toBeLessThan(10);
  });

  test('collision detection triggers events', (done) => {
    const entityA = createTestEntity({ y: 5 });
    const entityB = createTestEntity({ y: 0, static: true });

    physicsSystem.onCollisionEnter((a, b) => {
      expect([a.id, b.id]).toContain(entityA.id);
      expect([a.id, b.id]).toContain(entityB.id);
      done();
    });

    // Simulate falling
    for (let i = 0; i < 60; i++) {
      physicsSystem.update(1/60);
    }
  });
});
```

---

### E2E Tests (Playwright)

**CRITICAL:** These tests must start a real development server and test in actual browsers.

#### Setup (playwright.config.js)
```javascript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  fullyParallel: true,
  retries: 2,

  webServer: {
    command: 'npm run dev',  // Start Vite dev server
    port: 5173,
    reuseExistingServer: !process.env.CI,
    timeout: 120000
  },

  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        viewport: { width: 1280, height: 720 }
      },
    },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        viewport: { width: 1280, height: 720 }
      },
    },
    {
      name: 'mobile-chrome',
      use: {
        browserName: 'chromium',
        viewport: { width: 375, height: 667 },
        isMobile: true,
        hasTouch: true
      }
    }
  ]
});
```

#### 1. Complete Game Flow
```javascript
// tests/e2e/complete-game-flow.spec.js
import { test, expect } from '@playwright/test';

test.describe('Complete Game Flow', () => {
  test('should load game and reach playable state', async ({ page }) => {
    await page.goto('http://localhost:5173');

    // Wait for canvas to be ready
    const canvas = await page.locator('canvas');
    await expect(canvas).toBeVisible();

    // Wait for loading to complete (check for main menu)
    await expect(page.locator('#main-menu')).toBeVisible({ timeout: 10000 });
  });

  test('should start game from main menu', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForSelector('#main-menu');

    // Click play button
    await page.click('#play-button');

    // Verify game started (HUD visible, menu hidden)
    await expect(page.locator('#main-menu')).toBeHidden();
    await expect(page.locator('#hud')).toBeVisible();
  });

  test('should pause and resume game', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    // Pause with Escape key
    await page.keyboard.press('Escape');
    await expect(page.locator('#pause-menu')).toBeVisible();

    // Resume
    await page.click('#resume-button');
    await expect(page.locator('#pause-menu')).toBeHidden();
  });
});
```

#### 2. Math Problem Solving
```javascript
// tests/e2e/math-problem-solving.spec.js
import { test, expect } from '@playwright/test';

test.describe('Math Problem Solving', () => {
  test('should show math problem on collision', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    // Move player to question block (simulate key presses)
    for (let i = 0; i < 30; i++) {
      await page.keyboard.down('KeyW');
      await page.waitForTimeout(50);
      await page.keyboard.up('KeyW');
    }

    // Check if math overlay appears
    await expect(page.locator('#math-overlay')).toBeVisible({ timeout: 5000 });
  });

  test('should accept correct answer and apply reward', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    // Trigger math problem
    // (Implementation depends on level layout)

    // Get problem text and solve it
    const problemText = await page.textContent('.problem-text');
    const answer = solveProblem(problemText);  // Helper function

    // Submit answer
    await page.fill('#math-answer', answer.toString());
    await page.click('#submit-answer');

    // Verify correct feedback
    await expect(page.locator('.correct-feedback')).toBeVisible();

    // Verify problem disappears
    await expect(page.locator('#math-overlay')).toBeHidden({ timeout: 2000 });
  });

  test('should handle wrong answer with gentle feedback', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    // Trigger math problem and submit wrong answer
    await page.fill('#math-answer', '999');
    await page.click('#submit-answer');

    // Verify wrong feedback
    await expect(page.locator('.wrong-feedback')).toBeVisible();

    // Verify can retry
    await expect(page.locator('#math-answer')).toBeEnabled();
  });
});

function solveProblem(problemText) {
  // Parse "5 + 3 = ?" and return 8
  const match = problemText.match(/(\d+)\s*([+\-×÷])\s*(\d+)/);
  if (!match) return 0;

  const a = parseInt(match[1]);
  const b = parseInt(match[3]);
  const op = match[2];

  switch(op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return a / b;
  }
}
```

#### 3. Touch Controls
```javascript
// tests/e2e/touch-controls.spec.js
import { test, expect } from '@playwright/test';

test.describe('Touch Controls', () => {
  test.use({
    viewport: { width: 375, height: 667 },
    isMobile: true,
    hasTouch: true
  });

  test('should respond to touch swipe for movement', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    const canvas = await page.locator('canvas');
    const box = await canvas.boundingBox();

    // Simulate swipe right
    await page.touchscreen.tap(box.x + 100, box.y + 300);
    await page.touchscreen.swipe(
      { x: box.x + 100, y: box.y + 300 },
      { x: box.x + 300, y: box.y + 300 }
    );

    // Wait for physics to update
    await page.waitForTimeout(500);

    // Verify player moved (check game state via window object)
    const playerX = await page.evaluate(() => window.game.player.position.x);
    expect(playerX).toBeGreaterThan(0);
  });

  test('should handle tap for jump', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    const canvas = await page.locator('canvas');
    const box = await canvas.boundingBox();

    // Tap canvas
    await page.touchscreen.tap(box.x + 200, box.y + 300);

    await page.waitForTimeout(100);

    // Verify player jumped (y velocity > 0)
    const playerVY = await page.evaluate(() => window.game.player.velocity.y);
    expect(playerVY).toBeGreaterThan(0);
  });
});
```

#### 4. Performance Tests
```javascript
// tests/e2e/performance.spec.js
import { test, expect } from '@playwright/test';

test.describe('Performance', () => {
  test('should maintain 60fps during gameplay', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    // Measure FPS over 5 seconds
    const fps = await page.evaluate(async () => {
      return new Promise((resolve) => {
        let frames = 0;
        const startTime = performance.now();

        function countFrame() {
          frames++;
          if (performance.now() - startTime < 5000) {
            requestAnimationFrame(countFrame);
          } else {
            const avgFps = frames / 5;
            resolve(avgFps);
          }
        }
        requestAnimationFrame(countFrame);
      });
    });

    expect(fps).toBeGreaterThan(55);  // Allow slight variance
  });

  test('should load within 3 seconds', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('http://localhost:5173');
    await expect(page.locator('#main-menu')).toBeVisible({ timeout: 10000 });
    const loadTime = Date.now() - startTime;

    expect(loadTime).toBeLessThan(3000);
  });

  test('should use less than 200MB memory during gameplay', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.click('#play-button');

    // Play for 30 seconds
    await page.waitForTimeout(30000);

    const memoryUsage = await page.evaluate(() => {
      if (performance.memory) {
        return performance.memory.usedJSHeapSize / 1024 / 1024;  // MB
      }
      return 0;
    });

    if (memoryUsage > 0) {
      expect(memoryUsage).toBeLessThan(200);
    }
  });
});
```

---

### Manual Testing Checklist

**Pre-Release Testing:**
- [ ] Playtest on iPhone 12+ (iOS Safari)
- [ ] Playtest on mid-range Android (Chrome)
- [ ] Playtest on desktop Chrome
- [ ] Playtest on desktop Firefox
- [ ] Playtest on desktop Safari
- [ ] Test with slow 3G connection
- [ ] Test tab backgrounding and resuming
- [ ] Test device rotation (mobile)
- [ ] Test with audio on/off
- [ ] Test all difficulty levels
- [ ] Verify localStorage persistence
- [ ] Test accessibility (keyboard-only navigation)

**Kid Testing (Target Audience):**
- [ ] 5+ children ages 7-12 playtest
- [ ] Observe control understanding
- [ ] Measure engagement (time played)
- [ ] Collect feedback on fun factor
- [ ] Note difficulty pain points
- [ ] Record completion rates

---

## Performance Optimization

### Asset Optimization

**3D Models:**
- Max poly count: 5,000 per model
- Use .glb format (compressed)
- Single material per model
- No complex shaders

**Textures:**
- Max resolution: 512x512px
- Use JPEG for photos (80% quality)
- Use PNG for UI (optimized with pngquant)
- Use sprite atlases for UI elements
- Consider WebP with fallbacks

**Audio:**
- Format: MP3 (128kbps)
- Max length: 10 seconds per SFX
- Normalize volume levels
- Consider audio sprites for many short sounds

### Code Optimization

**Update Loop:**
```javascript
// Use object pooling for particles
class ParticlePool {
  constructor(size) {
    this.pool = Array(size).fill(null).map(() => new Particle());
    this.available = [...this.pool];
  }

  acquire() {
    return this.available.pop() || new Particle();
  }

  release(particle) {
    particle.reset();
    this.available.push(particle);
  }
}

// Avoid allocations in update loop
update(deltaTime) {
  // BAD: Creates new Vector3 every frame
  // const force = new THREE.Vector3(0, -9.81, 0);

  // GOOD: Reuse vector
  tempVector.set(0, -9.81, 0);
  physics.applyForce(tempVector);
}

// Use instanced rendering for repeated objects
const platformGeometry = new THREE.BoxGeometry(10, 1, 10);
const platformMaterial = new THREE.MeshStandardMaterial({ color: 0x4CAF50 });
const instancedMesh = new THREE.InstancedMesh(
  platformGeometry,
  platformMaterial,
  100  // Max platforms
);
```

**Dynamic Quality Scaling:**
```javascript
class PerformanceMonitor {
  constructor() {
    this.fpsHistory = [];
    this.currentQuality = 'high';
  }

  update() {
    this.fpsHistory.push(this.getCurrentFPS());
    if (this.fpsHistory.length > 60) this.fpsHistory.shift();

    const avgFps = this.fpsHistory.reduce((a, b) => a + b) / this.fpsHistory.length;

    if (avgFps < 50 && this.currentQuality !== 'low') {
      this.downgradeQuality();
    } else if (avgFps > 58 && this.currentQuality !== 'high') {
      this.upgradeQuality();
    }
  }

  downgradeQuality() {
    if (this.currentQuality === 'high') {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      this.currentQuality = 'medium';
    } else if (this.currentQuality === 'medium') {
      particleSystem.setMaxParticles(50);
      this.currentQuality = 'low';
    }
  }
}
```

---

## Preventive Measures

### 1. CORS and Module Loading

**Vite Configuration (vite.config.js):**
```javascript
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',  // Or '/gorilla-tag-fun/' for GitHub Pages subdirectory

  server: {
    port: 5173,
    host: true,  // Expose to network
    cors: true,
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin'
    }
  },

  build: {
    target: 'es2015',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'three': ['three'],
          'rapier': ['@dimforge/rapier3d-compat'],
          'howler': ['howler']
        }
      }
    }
  },

  optimizeDeps: {
    include: ['three', '@dimforge/rapier3d-compat', 'howler', '@tweenjs/tween.js']
  }
});
```

**Package.json Scripts:**
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:e2e": "playwright test",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src/**/*.js",
    "format": "prettier --write src/**/*.js"
  }
}
```

### 2. Browser Compatibility

**Feature Detection:**
```javascript
// Check for required features
function checkBrowserSupport() {
  const required = {
    webgl: () => {
      const canvas = document.createElement('canvas');
      return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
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
    showUnsupportedBrowserMessage(missing);
    return false;
  }
  return true;
}
```

**Polyfills (if needed):**
```javascript
// Add to index.html
<script crossorigin src="https://polyfill.io/v3/polyfill.min.js?features=es2015"></script>
```

### 3. Mobile Performance

**Touch Event Optimization:**
```javascript
// Prevent default touch behaviors
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();  // Prevent scrolling
}, { passive: false });

// Use passive listeners where possible
window.addEventListener('touchmove', handleTouchMove, { passive: true });

// Throttle touch events
let lastTouchTime = 0;
function handleTouchMove(e) {
  const now = performance.now();
  if (now - lastTouchTime < 16) return;  // ~60fps
  lastTouchTime = now;

  // Process touch
}
```

**Battery and Thermal Management:**
```javascript
// Pause game when tab not visible
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    game.pause();
  } else {
    game.resume();
  }
});

// Reduce update rate when battery low
if ('getBattery' in navigator) {
  navigator.getBattery().then((battery) => {
    battery.addEventListener('levelchange', () => {
      if (battery.level < 0.2 && !battery.charging) {
        performanceMonitor.enablePowerSaveMode();
      }
    });
  });
}
```

### 4. Asset Loading Strategy

**Progressive Loading:**
```javascript
// Phase 1: Critical assets (show loading screen)
await assetLoader.loadCriticalAssets();
stateManager.setState('MENU');

// Phase 2: Tutorial assets (background load)
assetLoader.loadLevel('tutorial').then(() => {
  console.log('Tutorial ready');
});

// Phase 3: Preload next level when current is 50% complete
if (currentLevel.completionPercent > 50) {
  assetLoader.preloadNextLevel(nextLevelId);
}
```

**Error Handling:**
```javascript
assetLoader.on('error', (assetId, error) => {
  console.error(`Failed to load ${assetId}:`, error);

  // Retry with fallback
  if (assetId.endsWith('.glb')) {
    // Use simple cube as fallback
    assetLoader.setFallback(assetId, createFallbackCube());
  }

  // Show user-friendly error
  showToast(`Some assets failed to load. Continuing with limited features.`);
});
```

### 5. Security and Privacy

**Content Security Policy:**
```html
<!-- In index.html -->
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'wasm-unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data:;
  media-src 'self';
  connect-src 'self';
  font-src 'self';
">
```

**No Analytics for Kids:**
```javascript
// Do NOT include:
// - Google Analytics
// - Facebook Pixel
// - Any third-party tracking

// If progress tracking needed, use local storage only
// Never send personal data to servers
```

**Input Sanitization:**
```javascript
// If allowing player names (future feature)
function sanitizeInput(input) {
  return input
    .trim()
    .slice(0, 20)  // Max length
    .replace(/[<>]/g, '')  // Remove HTML chars
    .replace(/\s+/g, ' ');  // Normalize whitespace
}
```

---

## Success Criteria

### Functional Requirements

**Must Have:**
- [x] Player can move through 3D environment using keyboard/touch
- [x] Physics-based movement with momentum feels responsive
- [x] Math problems appear at designated points in level
- [x] Correct answers grant rewards (speed boost or unlock)
- [x] Wrong answers allow retry without harsh penalty
- [x] Progress saves to localStorage
- [x] Game runs on desktop (Chrome, Firefox, Safari)
- [x] Game runs on mobile (iOS Safari, Android Chrome)
- [x] Tutorial level teaches controls
- [x] At least 2 additional levels
- [x] Sound effects for key actions
- [x] Main menu, pause menu, settings

**Should Have:**
- [ ] Background music
- [ ] Particle effects for all interactions
- [ ] Achievement system
- [ ] Leaderboard (local only)
- [ ] Multiple character skins
- [ ] Parent dashboard for progress

**Nice to Have:**
- [ ] Multiplayer (future)
- [ ] Level editor
- [ ] VR mode (future)

### Performance Requirements

- **FPS:** 60fps on iPhone 12, mid-range Android (2022+)
- **Load Time:** <3 seconds on 4G connection
- **Memory:** <200MB during gameplay
- **Bundle Size:** <2MB initial load (excluding lazy-loaded levels)
- **Test Coverage:** 80%+ for core logic

### User Experience Requirements

- **Controls:** Intuitive within 30 seconds (measured in playtests)
- **Math Flow:** Problems solved in 5-10 seconds on average
- **Engagement:** Target audience plays 10+ minutes per session
- **Accessibility:** Keyboard-navigable UI, readable font sizes
- **Mobile:** Touch targets >44px, responsive layout

### Quality Requirements

- **Browser Support:**
  - Chrome 90+
  - Firefox 88+
  - Safari 14+
  - Mobile Safari 14+
  - Chrome Android 90+

- **Zero Critical Bugs:**
  - No game-breaking bugs on launch
  - No data loss issues
  - No audio failures

- **Code Quality:**
  - ESLint passing
  - All E2E tests passing
  - No console errors in production

### Launch Readiness Checklist

- [ ] All automated tests passing
- [ ] Manual testing on 3+ iOS devices
- [ ] Manual testing on 3+ Android devices
- [ ] Desktop testing on Chrome, Firefox, Safari
- [ ] 5+ kids playtested and enjoyed
- [ ] Performance benchmarks met
- [ ] README documentation complete
- [ ] GitHub Pages deployment working
- [ ] CI/CD pipeline configured
- [ ] Demo video/screenshots ready
- [ ] License file added
- [ ] No hardcoded secrets or API keys

---

## Appendix

### Dependencies (package.json)

```json
{
  "name": "gorilla-tag-fun",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:e2e": "playwright test",
    "test:coverage": "vitest --coverage",
    "lint": "eslint src/**/*.js",
    "format": "prettier --write src/**/*.js"
  },
  "dependencies": {
    "three": "^0.158.0",
    "@dimforge/rapier3d-compat": "^0.12.0",
    "howler": "^2.2.4",
    "@tweenjs/tween.js": "^21.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "vitest": "^1.0.0",
    "@vitest/coverage-v8": "^1.0.0",
    "@playwright/test": "^1.40.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.1"
  }
}
```

### File Size Budgets

| Asset Type | Budget | Notes |
|------------|--------|-------|
| Critical JS | 200KB | Three.js core, game engine |
| Critical Assets | 300KB | Player model, sounds, tutorial level |
| Per-Level Assets | 500KB | Models, textures for one level |
| Total Bundle | 2MB | All levels loaded |

### Browser APIs Used

- **WebGL** (via Three.js): 3D rendering
- **WebAssembly** (via Rapier): Physics engine
- **Web Audio API** (via Howler): Sound
- **LocalStorage**: Save progress
- **Touch Events**: Mobile controls
- **Pointer Lock API**: Optional mouse control
- **Fullscreen API**: Optional fullscreen mode
- **Page Visibility API**: Pause when hidden

### Third-Party Licenses

All libraries use permissive licenses compatible with educational/commercial use:
- Three.js: MIT
- Rapier: Apache 2.0
- Howler: MIT
- Tween.js: MIT
- Vite: MIT

---

**Architecture Version:** 1.0
**Last Updated:** 2025-11-08
**Status:** Ready for Implementation
**Confidence Level:** HIGH
