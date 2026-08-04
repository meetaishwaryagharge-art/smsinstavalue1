/* ============================================================
   INSTAVALUE SMS — SHARED FIREBASE CONFIG
   ------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT.
   Replace the 6 values below with your real Firebase project
   config (Firebase Console -> Project settings -> Your apps
   -> Web app -> SDK setup and configuration -> Config).

   Every page (index, contact, digital_marketing, admin
   dashboard) loads this one file, so you edit it once.
============================================================ */

const firebaseConfig = {
  apiKey: "AIzaSyDTDE5NYuVj9uqX0BuMd95JoAMnDV3XlOc",
  authDomain: "instavalue-dd924.firebaseapp.com",
  projectId: "instavalue-dd924",
  storageBucket: "instavalue-dd924.firebasestorage.app",
  messagingSenderId: "704261455802",
  appId: "1:704261455802:web:64e573731eee3f8228a783",
  measurementId: "G-LBFRCMK4W6"
};

/* ---------- Do not edit below this line ---------- */

window.__firebaseReady = false;
window.__firebaseError = null;

(function initFirebase() {
  // Guard: refuse to init while the placeholders are still in place.
  // Without this, firebase.initializeApp() succeeds but every read/write
  // fails silently and the dashboard just shows "No enquiries yet".
  var stillPlaceholder = Object.keys(firebaseConfig).some(function (k) {
    return String(firebaseConfig[k]).indexOf("YOUR_") === 0 ||
           String(firebaseConfig[k]).indexOf("YOUR_PROJECT") === 0;
  });

  if (stillPlaceholder) {
    window.__firebaseError =
      "Firebase is not configured yet. Open firebase-config.js and paste your real project config.";
    console.error("[Instavalue] " + window.__firebaseError);
    return;
  }

  if (typeof firebase === "undefined") {
    window.__firebaseError =
      "Firebase SDK failed to load. Check your internet connection or any ad/script blocker.";
    console.error("[Instavalue] " + window.__firebaseError);
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    window.db = firebase.firestore();
    window.__firebaseReady = true;
  } catch (e) {
    window.__firebaseError = "Firebase init failed: " + (e && e.message ? e.message : e);
    console.error("[Instavalue]", e);
  }
})();
