// firebase.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-firestore.js';
import { getDatabase } from 'https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js';

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBPCWvLgBxiWJb1S6Lx8Hd4Pg3Ff5shtgI",
  authDomain: "palgiaguard.firebaseapp.com",
  databaseURL: "https://palgiaguard-default-rtdb.firebaseio.com",
  projectId: "palgiaguard",
  storageBucket: "palgiaguard.firebasestorage.app",
  messagingSenderId: "1085931859380",
  appId: "1:1085931859380:web:f8984246336aecf15f96e1",
  measurementId: "G-PBW4NWPWC3"
};

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const rtdb = getDatabase(app);

// Export the initialized services for use in other modules
export { auth, db, rtdb };
