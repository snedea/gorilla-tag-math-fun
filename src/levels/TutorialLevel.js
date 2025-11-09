/**
 * TutorialLevel.js - Tutorial level configuration
 *
 * Teaches the player:
 * - Basic movement controls
 * - Arm swinging mechanics
 * - Math problem solving
 * - Goal completion
 */

export const TutorialLevel = {
  id: 'tutorial',
  name: 'Tutorial: Learn to Swing',
  description: 'Learn the basic controls and mechanics',

  environment: {
    skybox: 'sky-blue',
    lighting: 'day',
    fogDistance: 100,
    backgroundColor: 0x87ceeb
  },

  spawnPoint: {
    x: 0,
    y: 5,
    z: 0
  },

  platforms: [
    // Starting platform
    {
      id: 'platform-start',
      position: { x: 0, y: 0, z: 0 },
      size: { x: 15, y: 1, z: 15 },
      color: 0x4caf50,
      material: 'grass'
    },

    // Second platform - requires a small jump
    {
      id: 'platform-jump',
      position: { x: 20, y: 2, z: 0 },
      size: { x: 12, y: 1, z: 12 },
      color: 0x8bc34a,
      material: 'grass'
    },

    // Third platform - first math problem
    {
      id: 'platform-math1',
      position: { x: 35, y: 1, z: 0 },
      size: { x: 15, y: 1, z: 15 },
      color: 0x66bb6a,
      material: 'grass'
    },

    // Fourth platform - elevated
    {
      id: 'platform-elevated',
      position: { x: 52, y: 5, z: 0 },
      size: { x: 12, y: 1, z: 12 },
      color: 0x43a047,
      material: 'grass'
    },

    // Final platform
    {
      id: 'platform-finish',
      position: { x: 68, y: 3, z: 0 },
      size: { x: 18, y: 1, z: 18 },
      color: 0xffd700,
      material: 'gold'
    }
  ],

  questionBlocks: [
    // First easy problem
    {
      id: 'question-1',
      position: { x: 35, y: 4, z: 0 },
      problem: {
        type: 'addition',
        difficulty: 1,
        fixedProblem: {
          operands: [2, 3],
          operator: '+',
          correctAnswer: 5,
          displayText: '2 + 3 = ?'
        },
        reward: {
          type: 'speedBoost',
          duration: 5,
          multiplier: 1.5
        }
      }
    },

    // Second problem - slightly harder
    {
      id: 'question-2',
      position: { x: 52, y: 8, z: 0 },
      problem: {
        type: 'addition',
        difficulty: 1,
        fixedProblem: {
          operands: [5, 4],
          operator: '+',
          correctAnswer: 9,
          displayText: '5 + 4 = ?'
        },
        reward: {
          type: 'unlock',
          unlocks: 'gate-finish'
        }
      }
    }
  ],

  gates: [
    {
      id: 'gate-finish',
      position: { x: 68, y: 6, z: 0 },
      size: { x: 8, y: 5, z: 2 },
      unlockRequirement: {
        type: 'questionBlock',
        blockId: 'question-2'
      },
      color: 0xff6b6b,
      unlockedColor: 0x51cf66
    }
  ],

  collectibles: [
    // Star collectibles for bonus points
    {
      id: 'star-1',
      position: { x: 20, y: 5, z: 0 },
      type: 'star',
      points: 100
    },
    {
      id: 'star-2',
      position: { x: 35, y: 5, z: 5 },
      type: 'star',
      points: 100
    },
    {
      id: 'star-3',
      position: { x: 52, y: 10, z: 0 },
      type: 'star',
      points: 100
    }
  ],

  goals: {
    primary: 'Reach the golden platform',
    secondary: [
      'Answer both math problems correctly',
      'Collect all 3 stars',
      'Complete in under 2 minutes'
    ]
  },

  tutorialMessages: [
    {
      id: 'welcome',
      position: { x: 0, y: 5, z: 0 },
      trigger: 'onSpawn',
      message: 'Welcome! Use WASD or Arrow keys to move. Press Q or E to swing your arms!',
      duration: 5000
    },
    {
      id: 'jump-hint',
      position: { x: 12, y: 2, z: 0 },
      trigger: 'proximity',
      radius: 5,
      message: 'Press SPACE to jump! Swing your arms while jumping to go further!',
      duration: 4000
    },
    {
      id: 'math-hint',
      position: { x: 30, y: 2, z: 0 },
      trigger: 'proximity',
      radius: 5,
      message: 'See that question block? Touch it to solve a math problem!',
      duration: 4000
    },
    {
      id: 'reward-hint',
      position: { x: 35, y: 4, z: 0 },
      trigger: 'afterQuestion',
      questionId: 'question-1',
      message: 'Great job! Correct answers give you power-ups!',
      duration: 3000
    },
    {
      id: 'gate-hint',
      position: { x: 60, y: 4, z: 0 },
      trigger: 'proximity',
      radius: 8,
      message: 'Answer the next question to unlock the gate!',
      duration: 4000
    },
    {
      id: 'finish-hint',
      position: { x: 68, y: 6, z: 0 },
      trigger: 'proximity',
      radius: 6,
      message: 'You did it! Step into the golden area to complete the tutorial!',
      duration: 4000
    }
  ],

  completionTrigger: {
    type: 'zone',
    position: { x: 68, y: 3, z: 0 },
    radius: 8
  },

  timeLimit: null, // No time limit for tutorial

  scoring: {
    baseScore: 500,
    starBonus: 100,
    timeBonus: false,
    perfectBonus: 300 // Bonus for completing all secondary goals
  }
};

export default TutorialLevel;
