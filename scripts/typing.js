/**
 * typing.js — Terminal typing effect engine
 * 
 * Types out a sequence of command/output lines in the hero terminal,
 * simulating a real terminal session. Each line can be a "command" 
 * (typed character-by-character) or "output" (printed instantly).
 * 
 * No external dependencies — pure vanilla JS.
 * 
 * @module typing
 */

(function () {
  'use strict';

  /** @type {HTMLElement} The terminal body where lines are injected */
  const terminalBody = document.getElementById('heroTerminal');

  // Bail out if the terminal element doesn't exist
  if (!terminalBody) return;

  /**
   * Configuration for typing speeds and delays.
   * @type {Object}
   */
  const CONFIG = {
    typeSpeed: 50,        // ms between each character when typing a command
    lineDelay: 600,       // ms pause between lines
    outputDelay: 300,     // ms delay before showing output after a command
    cursorBlinkDuration: 400, // ms to show blinking cursor at the end
    startDelay: 800       // ms initial delay before typing starts
  };

  /**
   * The script of lines to type in the hero terminal.
   * Each entry is an object with:
   *   - type: 'command' (typed char-by-char) or 'output' (printed instantly)
   *   - prompt: the prompt symbol (e.g. '>' or '$')
   *   - text: the text content
   *   - class: optional CSS class for styling ('terminal__highlight', etc.)
   * 
   * @type {Array<Object>}
   */
  const SCRIPT = [
    { type: 'command', prompt: '>', text: ' whoami' },
    { type: 'output',  text: 'Dinesh Manoharan', class: 'terminal__highlight' },
    { type: 'command', prompt: '>', text: ' cat role.txt' },
    { type: 'output',  text: 'Platform Architect', class: 'terminal__success' },
    { type: 'command', prompt: '>', text: ' cat interests.txt' },
    { type: 'output',  text: 'AI, Agentic AI, Cloud Architecture, Scalable Platforms', class: 'terminal__output' },
    { type: 'command', prompt: '>', text: ' ls skills/' },
    { type: 'output',  text: 'AI  Agentic-AI  AWS  Azure  Docker  K8s  Python  Node.js  React', class: 'terminal__tag' },
    { type: 'command', prompt: '>', text: ' echo "Welcome to my portfolio!"' },
    { type: 'output',  text: 'Welcome to my portfolio!', class: 'terminal__highlight' }
  ];

  /**
   * Creates a DOM element for a single terminal line.
   * @param {Object} lineData - The line configuration object
   * @returns {HTMLDivElement} The constructed terminal line element
   */
  function createLineElement(lineData) {
    const lineEl = document.createElement('div');
    lineEl.classList.add('terminal__line');

    if (lineData.type === 'command') {
      // Add the prompt symbol
      const promptSpan = document.createElement('span');
      promptSpan.classList.add('terminal__prompt');
      promptSpan.textContent = lineData.prompt || '>';
      lineEl.appendChild(promptSpan);

      // Add a span for the command text (filled char-by-char)
      const cmdSpan = document.createElement('span');
      cmdSpan.classList.add('terminal__command');
      lineEl.appendChild(cmdSpan);
    } else {
      // Output line — just a text span
      const outSpan = document.createElement('span');
      outSpan.classList.add(lineData.class || 'terminal__output');
      lineEl.appendChild(outSpan);
    }

    return lineEl;
  }

  /**
   * Adds a blinking cursor element to the terminal.
   * @returns {HTMLSpanElement} The cursor element
   */
  function addCursor() {
    const cursor = document.createElement('span');
    cursor.classList.add('terminal__cursor');
    cursor.id = 'typingCursor';
    terminalBody.appendChild(cursor);
    return cursor;
  }

  /**
   * Removes the blinking cursor from the terminal.
   */
  function removeCursor() {
    const cursor = document.getElementById('typingCursor');
    if (cursor) cursor.remove();
  }

  /**
   * Types a string character-by-character into a target element.
   * Returns a promise that resolves when typing is complete.
   * @param {HTMLElement} targetEl - Element to type into
   * @param {string} text - The text to type
   * @param {number} speed - Delay in ms between characters
   * @returns {Promise<void>}
   */
  function typeText(targetEl, text, speed) {
    return new Promise(function (resolve) {
      let i = 0;
      function typeChar() {
        if (i < text.length) {
          targetEl.textContent += text.charAt(i);
          i++;
          setTimeout(typeChar, speed);
        } else {
          resolve();
        }
      }
      typeChar();
    });
  }

  /**
   * Waits for the specified number of milliseconds.
   * @param {number} ms - Milliseconds to wait
   * @returns {Promise<void>}
   */
  function wait(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  /**
   * Runs the entire typing sequence defined in SCRIPT.
   * Types commands char-by-char and prints output lines instantly.
   * @returns {Promise<void>}
   */
  async function runTypingSequence() {
    // Initial delay before anything starts
    await wait(CONFIG.startDelay);

    for (let i = 0; i < SCRIPT.length; i++) {
      const lineData = SCRIPT[i];
      const lineEl = createLineElement(lineData);

      // Remove cursor before adding new line, then re-add after
      removeCursor();
      terminalBody.appendChild(lineEl);

      if (lineData.type === 'command') {
        // Get the command text span (second child after prompt)
        const cmdSpan = lineEl.querySelector('.terminal__command');
        const cursor = addCursor();
        // Move cursor into the line element for proper positioning
        lineEl.appendChild(cursor);

        // Type each character
        await typeText(cmdSpan, lineData.text, CONFIG.typeSpeed);

        // Remove inline cursor after command is typed
        removeCursor();

        // Small pause after command
        await wait(CONFIG.outputDelay);
      } else {
        // Output: print text instantly
        const outSpan = lineEl.querySelector('span');
        outSpan.textContent = lineData.text;
      }

      // Pause between lines
      if (i < SCRIPT.length - 1) {
        await wait(CONFIG.lineDelay);
      }
    }

    // Add final blinking cursor after the last line
    await wait(200);
    addCursor();
  }

  // --- Start the typing effect ---
  runTypingSequence();
})();

