/**
 * theme.js — Dark/Light mode toggle with localStorage persistence
 * 
 * Handles toggling between dark and light themes using a data-theme
 * attribute on the <html> element. Persists the user's preference
 * in localStorage and respects the OS-level prefers-color-scheme
 * on first visit.
 * 
 * @module theme
 */

(function () {
  'use strict';

  /** @type {string} localStorage key for storing theme preference */
  const STORAGE_KEY = 'portfolio-theme';

  /** @type {HTMLElement} The root <html> element */
  const root = document.documentElement;

  /** @type {HTMLButtonElement} The theme toggle button */
  const toggleBtn = document.getElementById('themeToggle');

  /** @type {HTMLSpanElement} The icon inside the toggle button */
  const iconEl = document.getElementById('themeIcon');

  // Unicode icons for sun (light mode indicator) and moon (dark mode indicator)
  const ICON_SUN = '\u2600';   // ☀ — shown when dark mode is active (click to go light)
  const ICON_MOON = '\u263E';  // ☾ — shown when light mode is active (click to go dark)

  /**
   * Applies the given theme to the document and updates the UI icon.
   * @param {string} theme - Either 'dark' or 'light'
   */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    // Show the opposite icon so the user knows what clicking will do
    iconEl.textContent = theme === 'dark' ? ICON_SUN : ICON_MOON;
    // Re-trigger the rotate-in animation on icon change
    iconEl.classList.remove('theme-toggle__icon');
    void iconEl.offsetWidth; // Force reflow to restart animation
    iconEl.classList.add('theme-toggle__icon');
  }

  /**
   * Determines the initial theme based on (in priority order):
   * 1. Previously saved preference in localStorage
   * 2. OS-level prefers-color-scheme media query
   * 3. Defaults to 'dark' (the terminal aesthetic default)
   * @returns {string} 'dark' or 'light'
   */
  function getInitialTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;

    // Check OS preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }

    return 'dark';
  }

  /**
   * Toggles the current theme and persists the new preference.
   */
  function toggleTheme() {
    const current = root.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  // --- Initialization ---
  // Apply the correct theme immediately (prevents FOUC)
  applyTheme(getInitialTheme());

  // Attach click handler to the toggle button
  if (toggleBtn) {
    toggleBtn.addEventListener('click', toggleTheme);
  }

  // Listen for OS-level theme changes in real-time
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      // Only auto-switch if the user hasn't manually set a preference this session
      if (!localStorage.getItem(STORAGE_KEY)) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }
})();

