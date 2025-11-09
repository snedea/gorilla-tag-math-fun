/**
 * MathProblemUI.js - Math problem overlay
 *
 * Displays math problems with:
 * - Problem text
 * - Answer input
 * - Timer countdown
 * - Visual feedback (correct/wrong)
 * - Mobile-friendly number pad
 */

export class MathProblemUI {
  constructor() {
    this.element = null;
    this.currentProblem = null;
    this.timerInterval = null;
    this.timeRemaining = 0;
    this.callbacks = {};
    this.isMobile = this.detectMobile();
  }

  /**
   * Detect if device is mobile
   */
  detectMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  /**
   * Initialize the math problem UI
   */
  init() {
    this.element = document.getElementById('math-overlay');
    if (!this.element) {
      console.warn('Math overlay element not found, creating it');
      this.createMathOverlay();
    }

    this.attachEventListeners();
  }

  /**
   * Create the math overlay DOM structure
   */
  createMathOverlay() {
    this.element = document.createElement('div');
    this.element.id = 'math-overlay';
    this.element.className = 'math-overlay hidden';

    this.element.innerHTML = `
      <div class="math-overlay-backdrop"></div>
      <div class="math-problem-card">
        <div class="math-header">
          <div class="timer-container">
            <div class="timer-icon">⏱</div>
            <div class="timer-value" id="math-timer">10</div>
          </div>
          <div class="problem-difficulty" id="problem-difficulty">Easy</div>
        </div>

        <div class="problem-text" id="problem-text">5 + 3 = ?</div>

        <div class="answer-section">
          <input
            type="number"
            id="math-answer"
            class="answer-input"
            placeholder="Your answer"
            autocomplete="off"
            inputmode="numeric"
          />

          <div class="number-pad" id="number-pad" style="display: none;">
            <button class="num-button" data-value="7">7</button>
            <button class="num-button" data-value="8">8</button>
            <button class="num-button" data-value="9">9</button>
            <button class="num-button" data-value="4">4</button>
            <button class="num-button" data-value="5">5</button>
            <button class="num-button" data-value="6">6</button>
            <button class="num-button" data-value="1">1</button>
            <button class="num-button" data-value="2">2</button>
            <button class="num-button" data-value="3">3</button>
            <button class="num-button clear" data-value="clear">⌫</button>
            <button class="num-button" data-value="0">0</button>
            <button class="num-button negative" data-value="-">-</button>
          </div>

          <div class="button-row">
            <button id="submit-answer" class="submit-button">Submit</button>
            <button id="skip-problem" class="skip-button">Skip</button>
          </div>
        </div>

        <div class="hint-text" id="hint-text"></div>

        <div class="feedback-overlay" id="feedback-overlay">
          <div class="feedback-content">
            <div class="feedback-icon" id="feedback-icon"></div>
            <div class="feedback-message" id="feedback-message"></div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(this.element);
  }

  /**
   * Attach event listeners
   */
  attachEventListeners() {
    const submitButton = document.getElementById('submit-answer');
    const skipButton = document.getElementById('skip-problem');
    const answerInput = document.getElementById('math-answer');
    const numberPad = document.getElementById('number-pad');

    if (submitButton) {
      submitButton.addEventListener('click', () => this.submitAnswer());
    }

    if (skipButton) {
      skipButton.addEventListener('click', () => this.skipProblem());
    }

    if (answerInput) {
      // Submit on Enter key
      answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.submitAnswer();
        }
      });

      // Show number pad on mobile when focused
      if (this.isMobile) {
        answerInput.addEventListener('focus', () => {
          this.showNumberPad();
        });
      }
    }

    // Number pad buttons
    if (numberPad) {
      const buttons = numberPad.querySelectorAll('.num-button');
      buttons.forEach(button => {
        button.addEventListener('click', (e) => {
          const value = e.target.dataset.value;
          this.handleNumberPadInput(value);
        });
      });
    }
  }

  /**
   * Show number pad
   */
  showNumberPad() {
    const numberPad = document.getElementById('number-pad');
    if (numberPad) {
      numberPad.style.display = 'grid';
    }
  }

  /**
   * Hide number pad
   */
  hideNumberPad() {
    const numberPad = document.getElementById('number-pad');
    if (numberPad) {
      numberPad.style.display = 'none';
    }
  }

  /**
   * Handle number pad input
   */
  handleNumberPadInput(value) {
    const answerInput = document.getElementById('math-answer');
    if (!answerInput) return;

    if (value === 'clear') {
      answerInput.value = answerInput.value.slice(0, -1);
    } else if (value === '-') {
      // Toggle negative
      if (answerInput.value.startsWith('-')) {
        answerInput.value = answerInput.value.slice(1);
      } else {
        answerInput.value = '-' + answerInput.value;
      }
    } else {
      answerInput.value += value;
    }

    answerInput.focus();
  }

  /**
   * Display a math problem
   */
  showProblem(problem) {
    this.currentProblem = problem;
    this.timeRemaining = problem.timeLimit || 30;

    // Update problem text
    const problemText = document.getElementById('problem-text');
    if (problemText) {
      problemText.textContent = problem.displayText;
    }

    // Update difficulty label
    const difficultyLabel = document.getElementById('problem-difficulty');
    if (difficultyLabel) {
      const difficulties = ['Easy', 'Medium', 'Hard', 'Expert'];
      const level = Math.min(problem.difficulty - 1, difficulties.length - 1);
      difficultyLabel.textContent = difficulties[Math.max(0, level)];
    }

    // Clear previous answer
    const answerInput = document.getElementById('math-answer');
    if (answerInput) {
      answerInput.value = '';
      answerInput.disabled = false;
    }

    // Clear hint
    const hintText = document.getElementById('hint-text');
    if (hintText) {
      hintText.textContent = '';
    }

    // Show overlay
    this.show();

    // Focus input
    setTimeout(() => {
      if (answerInput && !this.isMobile) {
        answerInput.focus();
      }
    }, 100);

    // Start timer
    this.startTimer();
  }

  /**
   * Start countdown timer
   */
  startTimer() {
    this.stopTimer();

    const timerElement = document.getElementById('math-timer');

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;

      if (timerElement) {
        timerElement.textContent = this.timeRemaining;

        // Add warning class when time is low
        if (this.timeRemaining <= 5) {
          timerElement.classList.add('warning');
        } else {
          timerElement.classList.remove('warning');
        }
      }

      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeout();
      }
    }, 1000);
  }

  /**
   * Stop timer
   */
  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  /**
   * Handle timeout
   */
  handleTimeout() {
    this.showFeedback(false, 'Time\'s up!');
    setTimeout(() => {
      this.emit('timeout', this.currentProblem);
      this.hide();
    }, 2000);
  }

  /**
   * Submit answer
   */
  submitAnswer() {
    const answerInput = document.getElementById('math-answer');
    if (!answerInput) return;

    const answer = parseFloat(answerInput.value);

    if (isNaN(answer)) {
      this.showHint('Please enter a number');
      return;
    }

    this.stopTimer();
    answerInput.disabled = true;

    const isCorrect = answer === this.currentProblem.correctAnswer;
    this.showFeedback(isCorrect, isCorrect ? 'Correct!' : `Wrong! The answer is ${this.currentProblem.correctAnswer}`);

    setTimeout(() => {
      this.emit('answer', {
        problem: this.currentProblem,
        answer: answer,
        isCorrect: isCorrect,
        timeTaken: (this.currentProblem.timeLimit || 30) - this.timeRemaining
      });
      this.hide();
    }, 2000);
  }

  /**
   * Skip problem
   */
  skipProblem() {
    this.stopTimer();
    this.emit('skip', this.currentProblem);
    this.hide();
  }

  /**
   * Show hint
   */
  showHint(message) {
    const hintText = document.getElementById('hint-text');
    if (hintText) {
      hintText.textContent = message;
      hintText.classList.add('show');

      setTimeout(() => {
        hintText.classList.remove('show');
      }, 3000);
    }
  }

  /**
   * Show feedback overlay
   */
  showFeedback(isCorrect, message) {
    const feedbackOverlay = document.getElementById('feedback-overlay');
    const feedbackIcon = document.getElementById('feedback-icon');
    const feedbackMessage = document.getElementById('feedback-message');

    if (!feedbackOverlay || !feedbackIcon || !feedbackMessage) return;

    feedbackIcon.textContent = isCorrect ? '✓' : '✗';
    feedbackMessage.textContent = message;

    feedbackOverlay.className = 'feedback-overlay show ' + (isCorrect ? 'correct' : 'wrong');

    setTimeout(() => {
      feedbackOverlay.classList.remove('show');
    }, 1500);
  }

  /**
   * Show the overlay
   */
  show() {
    if (this.element) {
      this.element.classList.remove('hidden');
      this.element.classList.add('show');
    }
  }

  /**
   * Hide the overlay
   */
  hide() {
    this.stopTimer();
    if (this.element) {
      this.element.classList.remove('show');
      this.element.classList.add('hidden');
    }
    if (!this.isMobile) {
      this.hideNumberPad();
    }
  }

  /**
   * Event emitter - register callback
   */
  on(event, callback) {
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    this.callbacks[event].push(callback);
  }

  /**
   * Event emitter - emit event
   */
  emit(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => callback(data));
    }
  }

  /**
   * Cleanup
   */
  destroy() {
    this.stopTimer();
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.callbacks = {};
  }
}
