// ============================================================
// STORYVERSE — Utility Functions
// Pure, reusable helpers. No DOM, no Firebase dependencies.
// ============================================================

/**
 * Format minutes into a readable reading time string.
 * @param {number} minutes
 * @returns {string} e.g. "12 min read"
 */
export function formatReadingTime(minutes) {
  if (!minutes || minutes < 1) return "< 1 min read";
  return `${Math.round(minutes)} min read`;
}

/**
 * Truncate a string to a max length, appending ellipsis.
 * @param {string} str
 * @param {number} max
 * @returns {string}
 */
export function truncate(str, max = 120) {
  if (!str) return "";
  return str.length > max ? str.slice(0, max).trimEnd() + "…" : str;
}

/**
 * Debounce a function — delays execution until after `delay` ms
 * have elapsed since the last invocation.
 * @param {Function} fn
 * @param {number}   delay  milliseconds
 * @returns {Function}
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Generate a URL-safe slug from a title string.
 * @param {string} title
 * @returns {string}
 */
export function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

/**
 * Pick a random element from an array.
 * @template T
 * @param {T[]} arr
 * @returns {T}
 */
export function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Retrieve a value from localStorage safely (handles JSON & errors).
 * @param {string} key
 * @param {*}      fallback  default value if key absent or invalid
 * @returns {*}
 */
export function localGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Store a value in localStorage safely (handles JSON & errors).
 * @param {string} key
 * @param {*}      value
 */
export function localSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("[localSet] Could not write to localStorage:", err);
  }
}

/**
 * Remove a key from localStorage safely.
 * @param {string} key
 */
export function localRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch { /* silent */ }
}

/**
 * Estimate reading time from raw text content.
 * Assumes average reading speed of 200 wpm.
 * @param {string} text
 * @returns {number} minutes
 */
export function estimateReadingTime(text = "") {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.ceil(words / 200);
}

/**
 * Simple HTML-escape to prevent XSS when injecting user content.
 * @param {string} str
 * @returns {string}
 */
export function escapeHTML(str = "") {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Map a genre string to its CSS modifier class.
 * @param {string} genre
 * @returns {string}
 */
export function genreClass(genre = "") {
  const map = {
    fantasy:   "fantasy",
    "sci-fi":  "sci-fi",
    scifi:     "sci-fi",
    horror:    "horror",
    romance:   "romance",
    mystery:   "mystery",
    adventure: "adventure",
  };
  return map[genre.toLowerCase()] || "fantasy";
}