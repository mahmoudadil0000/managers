
const { initializeApp } = require('firebase/app');
const { getFirestore } = require('firebase/firestore');
const { getAuth } = require('firebase/auth');

// Your web app's Firebase configuration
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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

module.exports = { db, auth };
