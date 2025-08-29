
// Firebase configuration for client-side use
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

const firebaseConfig = {
  apiKey: "AIzaSyC7fpq7eVdxt5L5Vd22GfsU1BUMJ3Wc5oU",
  authDomain: "nothing-ddb83.firebaseapp.com",
  databaseURL: "https://nothing-ddb83-default-rtdb.firebaseio.com",
  projectId: "nothing-ddb83",
  storageBucket: "nothing-ddb83.firebasestorage.app",
  messagingSenderId: "911669187957",
  appId: "1:911669187957:web:e9df63dbaf7eca46d22f3c",
  measurementId: "G-2TPPCSQCRG"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

window.firebaseAuth = auth;
