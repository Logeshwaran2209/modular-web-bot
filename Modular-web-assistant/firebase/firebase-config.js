// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-database.js";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAHwucfgcQR3Wa5DkbiRCu2jp6amsO_fnY",
  authDomain: "modular-web-assistant.firebaseapp.com",
  projectId: "modular-web-assistant",
  storageBucket: "modular-web-assistant.appspot.com",
  messagingSenderId: "634559834890",
  appId: "1:634559834890:web:86aa7780f57d701e92e8f3",
  databaseURL: "https://modular-web-assistant-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

console.log("🔥 Initializing Firebase with config:", firebaseConfig);

// Initialize Firebase
let app, auth, db, realtimeDB;

try {
  app = initializeApp(firebaseConfig);
  console.log("✅ Firebase app initialized successfully");

  // Initialize services
  auth = getAuth(app);
  console.log("✅ Auth initialized");

  db = getFirestore(app);
  console.log("✅ Firestore initialized");

  console.log("configured databaseURL:", firebaseConfig.databaseURL);
  try {
    realtimeDB = getDatabase(app);
    console.log("✅ Realtime Database initialized");
  } catch (dbErr) {
    console.error("❌ Realtime Database init error:", dbErr);
  }
} catch (error) {
  console.error("❌ Firebase initialization error:", error);
}

// Export them
export { auth, db, realtimeDB };