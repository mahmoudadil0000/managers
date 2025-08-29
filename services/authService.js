
const { signInWithEmailAndPassword, signOut } = require('firebase/auth');
const { collection, query, where, getDocs } = require('firebase/firestore');
const { auth, db } = require('../config/firebase');

// Admin email
const ADMIN_EMAIL = 'mahmod.adil2001@gmail.com';

// Login function
async function loginUser(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Check if user is admin
    if (email === ADMIN_EMAIL) {
      return { user, role: 'admin' };
    }
    
    // Check if user is manager
    const managerQuery = query(collection(db, 'managers'), where('email', '==', email));
    const managerSnapshot = await getDocs(managerQuery);
    
    if (!managerSnapshot.empty) {
      return { user, role: 'manager' };
    }
    
    // If user is not admin or manager, sign them out and deny access
    await signOut(auth);
    throw new Error('Access denied. Only administrators and managers can sign in.');
  } catch (error) {
    throw error;
  }
}

module.exports = {
  loginUser,
  ADMIN_EMAIL
};
