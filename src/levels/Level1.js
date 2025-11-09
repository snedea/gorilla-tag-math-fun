/**
 * Level1.js - First gameplay level
 *
 * Features:
 * - Multiple paths to explore
 * - Varied math problems (grade 2-3)
 * - Higher platforms requiring skill
 * - Multiple question blocks
 * - Time bonus for fast completion
 */

export const Level1 = {
  id: 'level-1',
  name: 'Level 1: Math Mountain',
  description: 'Climb the mountain and solve problems!',

  environment: {
    skybox: 'sky-mountain',
    lighting: 'day',
    fogDistance: 150,
    backgroundColor: 0x87ceeb
  },

  spawnPoint: {
    x: 0,
    y: 5,
    z: 0
  },

  platforms: [
    // Starting area
    {
      id: 'platform-start',
      position: { x: 0, y: 0, z: 0 },
      size: { x: 20, y: 1, z: 20 },
      color: 0x795548,
      material: 'stone'
    },

    // Left path platforms
    {
      id: 'platform-left-1',
      position: { x: -15, y: 3, z: 15 },
      size: { x: 10, y: 1, z: 10 },
      color: 0x8d6e63,
      material: 'stone'
    },
    {
      id: 'platform-left-2',
      position: { x: -25, y: 6, z: 30 },
      size: { x: 10, y: 1, z: 10 },
      color: 0xa1887f,
      material: 'stone'
    },
    {
      id: 'platform-left-3',
      position: { x: -20, y: 10, z: 45 },
      size: { x: 12, y: 1, z: 12 },
      color: 0x9e9e9e,
      material: 'stone'
    },

    // Right path platforms
    {
      id: 'platform-right-1',
      position: { x: 15, y: 4, z: 15 },
      size: { x: 10, y: 1, z: 10 },
      color: 0x8d6e63,
      material: 'stone'
    },
    {
      id: 'platform-right-2',
      position: { x: 25, y: 7, z: 30 },
      size: { x: 10, y: 1, z: 10 },
      color: 0xa1887f,
      material: 'stone'
    },
    {
      id: 'platform-right-3',
      position: { x: 30, y: 11, z: 45 },
      size: { x: 12, y: 1, z: 12 },
      color: 0x9e9e9e,
      material: 'stone'
    },

    // Center path platforms (harder but shorter)
    {
      id: 'platform-center-1',
      position: { x: 0, y: 8, z: 20 },
      size: { x: 8, y: 1, z: 8 },
      color: 0x757575,
      material: 'stone'
    },
    {
      id: 'platform-center-2',
      position: { x: 0, y: 14, z: 38 },
      size: { x: 8, y: 1, z: 8 },
      color: 0x616161,
      material: 'stone'
    },

    // Convergence platform
    {
      id: 'platform-merge',
      position: { x: 0, y: 15, z: 55 },
      size: { x: 25, y: 1, z: 15 },
      color: 0x9e9e9e,
      material: 'stone'
    },

    // Upper section
    {
      id: 'platform-upper-1',
      position: { x: 0, y: 18, z: 72 },
      size: { x: 15, y: 1, z: 15 },
      color: 0xbdbdbd,
      material: 'stone'
    },
    {
      id: 'platform-upper-2',
      position: { x: -12, y: 22, z: 88 },
      size: { x: 12, y: 1, z: 12 },
      color: 0xd7ccc8,
      material: 'stone'
    },
    {
      id: 'platform-upper-3',
      position: { x: 12, y: 22, z: 88 },
      size: { x: 12, y: 1, z: 12 },
      color: 0xd7ccc8,
      material: 'stone'
    },

    // Summit platform
    {
      id: 'platform-summit',
      position: { x: 0, y: 28, z: 105 },
      size: { x: 22, y: 1, z: 22 },
      color: 0xffd700,
      material: 'gold'
    }
  ],

  questionBlocks: [
    // Left path questions
    {
      id: 'question-left-1',
      position: { x: -15, y: 6, z: 15 },
      problem: {
        type: 'addition',
        difficulty: 2,
        reward: {
          type: 'speedBoost',
          duration: 5,
          multiplier: 1.3
        }
      }
    },
    {
      id: 'question-left-2',
      position: { x: -25, y: 9, z: 30 },
      problem: {
        type: 'subtraction',
        difficulty: 2,
        reward: {
          type: 'points',
          points: 200
        }
      }
    },

    // Right path questions
    {
      id: 'question-right-1',
      position: { x: 15, y: 7, z: 15 },
      problem: {
        type: 'multiplication',
        difficulty: 2,
        reward: {
          type: 'speedBoost',
          duration: 5,
          multiplier: 1.3
        }
      }
    },
    {
      id: 'question-right-2',
      position: { x: 25, y: 10, z: 30 },
      problem: {
        type: 'addition',
        difficulty: 3,
        reward: {
          type: 'points',
          points: 200
        }
      }
    },

    // Center path questions (harder)
    {
      id: 'question-center-1',
      position: { x: 0, y: 11, z: 20 },
      problem: {
        type: 'multiplication',
        difficulty: 3,
        reward: {
          type: 'points',
          points: 300
        }
      }
    },

    // Upper section questions
    {
      id: 'question-upper-1',
      position: { x: 0, y: 21, z: 72 },
      problem: {
        type: 'mixed',
        difficulty: 3,
        reward: {
          type: 'unlock',
          unlocks: 'gate-summit'
        }
      }
    },
    {
      id: 'question-upper-2',
      position: { x: -12, y: 25, z: 88 },
      problem: {
        type: 'multiplication',
        difficulty: 3,
        reward: {
          type: 'points',
          points: 250
        }
      }
    },
    {
      id: 'question-upper-3',
      position: { x: 12, y: 25, z: 88 },
      problem: {
        type: 'division',
        difficulty: 3,
        reward: {
          type: 'points',
          points: 250
        }
      }
    }
  ],

  gates: [
    {
      id: 'gate-summit',
      position: { x: 0, y: 31, z: 105 },
      size: { x: 10, y: 6, z: 2 },
      unlockRequirement: {
        type: 'questionBlock',
        blockId: 'question-upper-1'
      },
      color: 0xff6b6b,
      unlockedColor: 0x51cf66
    }
  ],

  collectibles: [
    // Left path stars
    {
      id: 'star-left-1',
      position: { x: -15, y: 8, z: 15 },
      type: 'star',
      points: 150
    },
    {
      id: 'star-left-2',
      position: { x: -25, y: 11, z: 30 },
      type: 'star',
      points: 150
    },
    {
      id: 'star-left-3',
      position: { x: -20, y: 15, z: 45 },
      type: 'star',
      points: 150
    },

    // Right path stars
    {
      id: 'star-right-1',
      position: { x: 15, y: 9, z: 15 },
      type: 'star',
      points: 150
    },
    {
      id: 'star-right-2',
      position: { x: 25, y: 12, z: 30 },
      type: 'star',
      points: 150
    },
    {
      id: 'star-right-3',
      position: { x: 30, y: 16, z: 45 },
      type: 'star',
      points: 150
    },

    // Center path stars (bonus)
    {
      id: 'star-center-1',
      position: { x: 0, y: 13, z: 20 },
      type: 'star',
      points: 200
    },
    {
      id: 'star-center-2',
      position: { x: 0, y: 19, z: 38 },
      type: 'star',
      points: 200
    },

    // Upper section stars
    {
      id: 'star-upper-1',
      position: { x: 0, y: 24, z: 72 },
      type: 'star',
      points: 200
    },
    {
      id: 'star-summit',
      position: { x: 0, y: 35, z: 105 },
      type: 'star',
      points: 500
    }
  ],

  goals: {
    primary: 'Reach the summit',
    secondary: [
      'Answer at least 5 math problems correctly',
      'Collect 8 or more stars',
      'Complete in under 4 minutes'
    ]
  },

  completionTrigger: {
    type: 'zone',
    position: { x: 0, y: 28, z: 105 },
    radius: 10
  },

  timeLimit: 600, // 10 minutes max

  scoring: {
    baseScore: 1000,
    starBonus: 150,
    timeBonus: true,
    timeBonusRate: 10, // Points per second under 4 minutes
    perfectBonus: 500
  },

  hints: [
    {
      id: 'path-choice',
      position: { x: 0, y: 5, z: 10 },
      trigger: 'proximity',
      radius: 8,
      message: 'Choose your path! Left and right are easier, center is harder but faster.',
      duration: 5000
    },
    {
      id: 'summit-hint',
      position: { x: 0, y: 18, z: 72 },
      trigger: 'proximity',
      radius: 10,
      message: 'Almost there! Answer the question to unlock the gate!',
      duration: 4000
    }
  ]
};

export default Level1;
