// ============================================================
// STORYVERSE — Firebase Module
// Initializes Firebase and exports shared service instances.
// All other modules import from here — never re-initialize.
// ============================================================

import { initializeApp }        from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore }         from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth }              from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getStorage }           from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";
import { firebaseConfig }       from "../firebase/firebase-config.js";

// Initialize once
const app = initializeApp(firebaseConfig);

// Export shared instances
export const db      = getFirestore(app);
export const auth    = getAuth(app);
export const storage = getStorage(app);

console.log("[Firebase] Initialized ✓");