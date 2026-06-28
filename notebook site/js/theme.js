// ============================================================
// STORYVERSE — Theme Module
// Manages dark/light mode. Persists preference in localStorage.
// ============================================================

import { localGet, localSet } from "./utils.js";

const STORAGE_KEY = "storynest-theme";
const DARK        = "dark";
const LIGHT       = "light";

// DOM refs (resolved lazily so module can be imported before DOM ready)
let moonIcon, sunIcon, themeToggleBtn;

/**
 * Apply a theme to <html data-theme="..."> and sync the toggle icon.
 * @param {"dark"|"light"} theme
 */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);

  if (moonIcon && sunIcon) {
    if (theme === DARK) {
      moonIcon.style.display = "none";
      sunIcon.style.display  = "block";
      if (themeToggleBtn) themeToggleBtn.setAttribute("aria-label", "Switch to light mode");
    } else {
      moonIcon.style.display = "block";
      sunIcon.style.display  = "none";
      if (themeToggleBtn) themeToggleBtn.setAttribute("aria-label", "Switch to dark mode");
    }
  }

  localSet(STORAGE_KEY, theme);
}

/**
 * Read the saved preference, fall back to OS preference.
 * @returns {"dark"|"light"}
 */
function resolveInitialTheme() {
  const saved = localGet(STORAGE_KEY);
  if (saved === DARK || saved === LIGHT) return saved;
  // Respect OS preference
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? DARK : LIGHT;
}

/**
 * Toggle between dark and light.
 */
function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === DARK ? LIGHT : DARK);
}

/**
 * Initialize the theme system.
 * Call this once the DOM is ready.
 */
export function initTheme() {
  // Cache DOM refs
  moonIcon       = document.getElementById("moonIcon");
  sunIcon        = document.getElementById("sunIcon");
  themeToggleBtn = document.getElementById("themeToggle");

  // Apply initial theme immediately (avoids flash)
  applyTheme(resolveInitialTheme());

  // Bind toggle button
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", toggleTheme);
  }

  // Listen for OS-level changes
  window.matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (e) => {
      // Only auto-switch if user hasn't manually chosen
      const saved = localGet(STORAGE_KEY);
      if (!saved) applyTheme(e.matches ? DARK : LIGHT);
    });
}

/**
 * Get the current active theme string.
 * @returns {"dark"|"light"}
 */
export function getCurrentTheme() {
  return document.documentElement.getAttribute("data-theme") || LIGHT;
}