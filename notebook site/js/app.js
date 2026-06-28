// ============================================================
// STORYVERSE — app.js
// Homepage entry point. Orchestrates all modules for index.html.
// ============================================================

import { initTheme }           from "./theme.js";
import {
  initSearchOverlay,
  renderSearchResults,
  renderStoryCards,
  initMobileMenu,
  initStickyNav,
  initScrollReveal,
  showToast,
}                              from "./ui.js";

// Firebase imports (tree-shaken by browser module system)
import { db }                  from "./firebase.js";
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  where,
}                              from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ---- DEMO DATA (shown when Firebase isn't configured yet) ----
// Remove this block once your Firebase project is set up.
const DEMO_STORIES = [
  {
    id:          "demo-1",
    title:       "The Forgotten King",
    description: "A king without a kingdom. A war without an end.",
    genre:       "Fantasy",
    coverUrl:    "assets/images/cover-placeholder.svg",
    readingTime: 12,
  },
  {
    id:          "demo-2",
    title:       "Echoes of Tomorrow",
    description: "In the future, memories are the only currency.",
    genre:       "Sci-Fi",
    coverUrl:    "assets/images/cover-placeholder.svg",
    readingTime: 8,
  },
  {
    id:          "demo-3",
    title:       "Whispers in the Dark",
    description: "Not all shadows are created by light.",
    genre:       "Horror",
    coverUrl:    "assets/images/cover-placeholder.svg",
    readingTime: 10,
  },
  {
    id:          "demo-4",
    title:       "Letters Unspoken",
    description: "Sometimes, silence says it all.",
    genre:       "Romance",
    coverUrl:    "assets/images/cover-placeholder.svg",
    readingTime: 7,
  },
];

// ---- Helpers ------------------------------------------------

/**
 * Detect if Firebase is properly configured (not placeholder values).
 * @returns {boolean}
 */
function isFirebaseReady() {
  try {
    return db !== null;
  } catch {
    return false;
  }
}

/**
 * Fetch latest stories from Firestore.
 * @param {number} [count=4]
 * @returns {Promise<Array>}
 */
async function fetchLatestStories(count = 4) {
  const q = query(
    collection(db, "stories"),
    where("published", "==", true),
    orderBy("createdAt", "desc"),
    limit(count)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

/**
 * Search stories by title (client-side filter on fetched set).
 * For production scale, replace with Algolia or Firestore full-text search.
 * @param {string} query
 * @returns {Promise<Array>}
 */
async function searchStories(queryStr) {
  if (!queryStr) return [];

  const q = query(
    collection(db, "stories"),
    where("published", "==", true),
    orderBy("titleLower"),
    limit(40)          // fetch a set, then filter locally
  );

  const snapshot = await getDocs(q);
  const lower    = queryStr.toLowerCase();

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((s) => s.titleLower?.includes(lower) || s.genre?.toLowerCase().includes(lower));
}

// ---- Initializers -------------------------------------------

/**
 * Load and render homepage story cards.
 */
async function loadHomepageStories() {
  try {
    let stories;

    if (isFirebaseReady()) {
      stories = await fetchLatestStories(4);
      // Fallback to demo if Firestore is empty
      if (!stories.length) stories = DEMO_STORIES;
    } else {
      stories = DEMO_STORIES;
    }

    renderStoryCards("storiesGrid", stories);
  } catch (err) {
    console.warn("[app] Story fetch failed, using demo data:", err.message);
    renderStoryCards("storiesGrid", DEMO_STORIES);
  }
}

/**
 * Handle search queries from the overlay.
 * @param {string} q
 */
async function handleSearch(q) {
  if (!q) {
    renderSearchResults([]);
    return;
  }

  try {
    let results;

    if (isFirebaseReady()) {
      results = await searchStories(q);
    } else {
      // Demo: filter local array
      const lower = q.toLowerCase();
      results = DEMO_STORIES.filter(
        (s) =>
          s.title.toLowerCase().includes(lower) ||
          s.genre.toLowerCase().includes(lower)
      );
    }

    renderSearchResults(results);
  } catch (err) {
    console.warn("[app] Search failed:", err.message);
    renderSearchResults([]);
  }
}

// ---- Bootstrap ----------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  // 1. Theme (must be first to avoid flash)
  initTheme();

  // 2. Navigation behaviours
  initStickyNav();
  initMobileMenu();

  // 3. Scroll-triggered reveals
  initScrollReveal();

  // 4. Search overlay
  initSearchOverlay(handleSearch);

  // 5. Load story cards
  loadHomepageStories();

  console.log("[StoryNest] Homepage ready ✓");
});