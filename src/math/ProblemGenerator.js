/**
 * ProblemGenerator.js
 *
 * Creates specific math problems by type and difficulty level.
 * Supports addition, subtraction, multiplication, and division
 * for grades 1-6 (ages 7-12).
 */

class ProblemGenerator {
  constructor() {
    // Define grade-level ranges for each operation type
    this.difficultyRanges = {
      1: { max: 10, operations: ['addition', 'subtraction'] },
      2: { max: 20, operations: ['addition', 'subtraction'] },
      3: { max: 50, operations: ['addition', 'subtraction', 'multiplication'] },
      4: { max: 100, operations: ['addition', 'subtraction', 'multiplication'] },
      5: { max: 100, operations: ['addition', 'subtraction', 'multiplication', 'division'] },
      6: { max: 144, operations: ['addition', 'subtraction', 'multiplication', 'division'] }
    };
  }

  /**
   * Generate a problem by type and difficulty
   * @param {string} type - 'addition', 'subtraction', 'multiplication', 'division'
   * @param {number} difficulty - Grade level (1-6)
   * @returns {Object} Problem object
   */
  generateByType(type, difficulty) {
    difficulty = Math.max(1, Math.min(6, Math.round(difficulty)));

    switch (type) {
      case 'addition':
        return this.generateAddition(difficulty);
      case 'subtraction':
        return this.generateSubtraction(difficulty);
      case 'multiplication':
        return this.generateMultiplication(difficulty);
      case 'division':
        return this.generateDivision(difficulty);
      default:
        return this.generateAddition(difficulty);
    }
  }

  /**
   * Generate mixed problem types based on difficulty
   * @param {number} difficulty - Grade level (1-6)
   * @param {Array} types - Optional array of types to choose from
   * @returns {Object} Problem object
   */
  generateMixed(difficulty, types = null) {
    difficulty = Math.max(1, Math.min(6, Math.round(difficulty)));

    const availableTypes = types || this.difficultyRanges[difficulty].operations;
    const randomType = availableTypes[Math.floor(Math.random() * availableTypes.length)];

    return this.generateByType(randomType, difficulty);
  }

  /**
   * Generate addition problem
   * @param {number} difficulty - Grade level (1-6)
   * @returns {Object} Problem object
   */
  generateAddition(difficulty) {
    const maxNum = this.difficultyRanges[difficulty].max;

    let a, b;
    if (difficulty <= 2) {
      // Simpler numbers for younger kids
      a = this.randomInt(1, maxNum);
      b = this.randomInt(1, maxNum - a); // Ensure sum doesn't exceed maxNum * 2
    } else {
      a = this.randomInt(1, maxNum);
      b = this.randomInt(1, maxNum);
    }

    return {
      operands: [a, b],
      operator: '+',
      answer: a + b,
      type: 'addition'
    };
  }

  /**
   * Generate subtraction problem
   * @param {number} difficulty - Grade level (1-6)
   * @returns {Object} Problem object
   */
  generateSubtraction(difficulty) {
    const maxNum = this.difficultyRanges[difficulty].max;

    let a, b;
    if (difficulty <= 2) {
      // Ensure positive result for younger kids
      a = this.randomInt(5, maxNum);
      b = this.randomInt(1, a); // b < a ensures positive result
    } else {
      // Allow more challenging problems
      a = this.randomInt(10, maxNum);
      b = this.randomInt(1, a);
    }

    return {
      operands: [a, b],
      operator: '-',
      answer: a - b,
      type: 'subtraction'
    };
  }

  /**
   * Generate multiplication problem
   * @param {number} difficulty - Grade level (1-6)
   * @returns {Object} Problem object
   */
  generateMultiplication(difficulty) {
    let maxNum;

    if (difficulty <= 3) {
      // Times tables up to 10
      maxNum = 10;
    } else if (difficulty === 4) {
      // Times tables up to 12
      maxNum = 12;
    } else {
      // More challenging
      maxNum = 15;
    }

    const a = this.randomInt(1, maxNum);
    const b = this.randomInt(1, maxNum);

    return {
      operands: [a, b],
      operator: '×',
      answer: a * b,
      type: 'multiplication'
    };
  }

  /**
   * Generate division problem
   * @param {number} difficulty - Grade level (1-6)
   * @returns {Object} Problem object
   */
  generateDivision(difficulty) {
    let maxDivisor, maxQuotient;

    if (difficulty <= 4) {
      maxDivisor = 10;
      maxQuotient = 10;
    } else if (difficulty === 5) {
      maxDivisor = 12;
      maxQuotient = 12;
    } else {
      maxDivisor = 15;
      maxQuotient = 15;
    }

    // Generate division with whole number results
    const divisor = this.randomInt(2, maxDivisor);
    const quotient = this.randomInt(1, maxQuotient);
    const dividend = divisor * quotient;

    return {
      operands: [dividend, divisor],
      operator: '÷',
      answer: quotient,
      type: 'division'
    };
  }

  /**
   * Validate that a problem is solvable and appropriate
   * @param {Object} problem - Problem to validate
   * @returns {boolean} True if valid
   */
  validateProblem(problem) {
    if (!problem || !problem.operands || problem.operands.length !== 2) {
      return false;
    }

    const [a, b] = problem.operands;
    const { operator, answer } = problem;

    // Check operands are positive
    if (a <= 0 || b <= 0) {
      return false;
    }

    // Verify answer is correct
    let expectedAnswer;
    switch (operator) {
      case '+':
        expectedAnswer = a + b;
        break;
      case '-':
        expectedAnswer = a - b;
        break;
      case '×':
        expectedAnswer = a * b;
        break;
      case '÷':
        expectedAnswer = a / b;
        break;
      default:
        return false;
    }

    // Check answer is correct and a whole number
    if (Math.round(expectedAnswer) !== expectedAnswer || expectedAnswer !== answer) {
      return false;
    }

    // Check answer is positive (no negative results)
    if (answer < 0) {
      return false;
    }

    return true;
  }

  /**
   * Generate a random integer between min and max (inclusive)
   * @param {number} min - Minimum value
   * @param {number} max - Maximum value
   * @returns {number} Random integer
   */
  randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Get available operations for a difficulty level
   * @param {number} difficulty - Grade level (1-6)
   * @returns {Array} Array of operation types
   */
  getAvailableOperations(difficulty) {
    difficulty = Math.max(1, Math.min(6, Math.round(difficulty)));
    return this.difficultyRanges[difficulty].operations;
  }
}

export default ProblemGenerator;
