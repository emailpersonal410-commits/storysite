// ============================================================
// STORYVERSE — UI Module
// Reusable UI building blocks: toast, story cards, search overlay,
// mobile menu, scroll-triggered reveals, skeleton removal.
// ============================================================

import { formatReadingTime, escapeHTML, genreClass, debounce } from "./utils.js";

/* ---- Toast ------------------------------------------------- */

/**
 * Show a temporary toast notification.
 * @param {string}  message
 * @param {"info"|"success"|"error"} [type="info"]
 * @param {number}  [duration=3000] ms
 */
export function showToast(message, type = "info", duration = 3000) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const colors = { info: "#2d5a27", success: "#2d5a27", error: "#9b2335" };

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "alert");
  toast.style.borderLeftColor = colors[type] || colors.info;
  toast.textContent = message;

  container.appendChild(toast);

  // Auto-remove
  setTimeout(() => {
    toast.classList.add("removing");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  }, duration);
}

/* ---- Story Card Builder ------------------------------------ */

/**
 * Build a story card DOM element from a story data object.
 * @param {{ id, title, description, genre, coverUrl, readingTime }} story
 * @returns {HTMLElement}
 */
export function buildStoryCard(story) {
  const {
    id          = "",
    title       = "Untitled",
    description = "",
    genre       = "fantasy",
    coverUrl    = "",
    readingTime = 0,
  } = story;

  const safeTitle = escapeHTML(title);
  const safeDesc  = escapeHTML(description);
  const safeGenre = escapeHTML(genre);
  const cls       = genreClass(genre);

  const card = document.createElement("article");
  card.className = "card anim-fade-up";
  card.setAttribute("role", "article");

  card.innerHTML = `
    <a href="story.html?id=${encodeURIComponent(id)}" class="card__image-wrap"
       aria-label="Read ${safeTitle}">
      <img
        class="card__image"
        src="${escapeHTML(coverUrl)}"
        alt="${safeTitle} cover"
        loading="lazy"
        onerror="this.src='assets/images/cover-placeholder.svg'"
      />
      <span class="card__genre card__genre--${cls}">${safeGenre}</span>
    </a>
    <div class="card__body">
      <h3 class="card__title">
        <a href="story.html?id=${encodeURIComponent(id)}">${safeTitle}</a>
      </h3>
      <p class="card__desc">${safeDesc}</p>
      <div class="card__meta">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             aria-hidden="true">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
        <span>${formatReadingTime(readingTime)}</span>
      </div>
    </div>
  `;

  return card;
}

/**
 * Replace skeleton placeholders in a grid with real story cards.
 * @param {string}   gridId  — id of the container element
 * @param {Array}    stories — array of story objects
 */
export function renderStoryCards(gridId, stories) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  // Clear skeletons
  grid.innerHTML = "";

  if (!stories || stories.length === 0) {
    grid.innerHTML = `
      <p style="
        grid-column: 1/-1;
        text-align: center;
        color: var(--color-text-muted);
        font-family: var(--font-ui);
        padding: var(--space-12) 0;
      ">No stories found yet. Check back soon!</p>
    `;
    return;
  }

  stories.forEach((story) => {
    grid.appendChild(buildStoryCard(story));
  });
}

/* ---- Search Overlay --------------------------------------- */

let searchOpenCallback = null;

/**
 * Initialize the quick-search overlay.
 * @param {Function} onSearch  called with the query string as user types
 */
export function initSearchOverlay(onSearch) {
  const overlay    = document.getElementById("searchOverlay");
  const input      = document.getElementById("searchInput");
  const openBtn    = document.getElementById("searchToggle");
  const closeBtn   = document.getElementById("searchClose");
  const results    = document.getElementById("searchResults");

  if (!overlay) return;

  function openSearch() {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => input?.focus());
  }

  function closeSearch() {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    if (input) input.value = "";
    if (results) results.innerHTML = `
      <p style="color:var(--color-text-muted);font-family:var(--font-ui);
                font-size:var(--text-sm);padding:var(--space-3)">
        Start typing to search…
      </p>`;
  }

  openBtn?.addEventListener("click", openSearch);
  closeBtn?.addEventListener("click", closeSearch);

  // Close on backdrop click
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeSearch();
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("open")) closeSearch();
  });

  // Debounced search input
  if (input && onSearch) {
    const debouncedSearch = debounce((q) => onSearch(q.trim()), 280);
    input.addEventListener("input", (e) => debouncedSearch(e.target.value));
  }

  searchOpenCallback = openSearch;
}

/**
 * Render search results inside the overlay.
 * @param {Array} stories
 */
export function renderSearchResults(stories) {
  const results = document.getElementById("searchResults");
  if (!results) return;

  results.innerHTML = "";

  if (!stories || stories.length === 0) {
    results.innerHTML = `
      <p style="color:var(--color-text-muted);font-family:var(--font-ui);
                font-size:var(--text-sm);padding:var(--space-3)">
        No stories match your search.
      </p>`;
    return;
  }

  stories.slice(0, 6).forEach((story) => {
    const item = document.createElement("a");
    item.className = "search-result-item";
    item.href      = `story.html?id=${encodeURIComponent(story.id)}`;
    item.setAttribute("role", "option");
    item.innerHTML = `
      <img class="search-result-item__img"
           src="${escapeHTML(story.coverUrl || '')}"
           alt="${escapeHTML(story.title)} cover"
           loading="lazy"
           onerror="this.src='assets/images/cover-placeholder.svg'" />
      <div>
        <div class="search-result-item__title">${escapeHTML(story.title)}</div>
        <div class="search-result-item__genre">${escapeHTML(story.genre || '')}</div>
      </div>
    `;
    results.appendChild(item);
  });
}

/* ---- Mobile Menu ------------------------------------------ */

/**
 * Initialize the hamburger / mobile menu drawer.
 */
export function initMobileMenu() {
  const toggle   = document.getElementById("menuToggle");
  const close    = document.getElementById("menuClose");
  const menu     = document.getElementById("mobileMenu");

  if (!menu) return;

  function openMenu() {
    menu.classList.add("open");
    document.body.style.overflow = "hidden";
    toggle?.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    menu.classList.remove("open");
    document.body.style.overflow = "";
    toggle?.setAttribute("aria-expanded", "false");
  }

  toggle?.addEventListener("click", openMenu);
  close?.addEventListener("click",  closeMenu);

  // Close when a link is tapped
  menu.querySelectorAll(".mobile-menu__link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

/* ---- Sticky Nav ------------------------------------------- */

/**
 * Add/remove `.scrolled` class on the main nav based on scroll position.
 */
export function initStickyNav() {
  const nav = document.getElementById("mainNav");
  if (!nav) return;

  const threshold = 60;

  function onScroll() {
    nav.classList.toggle("scrolled", window.scrollY > threshold);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // run on load
}

/* ---- Scroll Reveal ---------------------------------------- */

/**
 * Observe `.reveal` elements and add `.visible` when they enter the viewport.
 */
export function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // once only
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}