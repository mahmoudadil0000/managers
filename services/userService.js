
const { collection, addDoc, getDocs, query, where } = require('firebase/firestore');
const { db } = require('../config/firebase');
const { ADMIN_EMAIL } = require('./authService');

// Get all users function
async function getAllUsers() {
  try {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    const users = [];
    usersSnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });
    return users;
  } catch (error) {
    throw error;
  }
}

// Make user manager function
async function makeUserManager(userEmail, userName) {
  try {
    await addDoc(collection(db, 'managers'), {
      email: userEmail,
      name: userName,
      promotedAt: new Date().toISOString(),
      promotedBy: ADMIN_EMAIL
    });
    console.log(`User ${userEmail} has been promoted to manager`);
  } catch (error) {
    throw error;
  }
}

// Get all managers function
async function getAllManagers() {
  try {
    const managersSnapshot = await getDocs(collection(db, 'managers'));
    const managers = [];
    managersSnapshot.forEach((doc) => {
      managers.push({ id: doc.id, ...doc.data() });
    });
    return managers;
  } catch (error) {
    throw error;
  }
}

// Check if user exists function
async function checkUserExists(userEmail) {
  try {
    const userQuery = query(collection(db, 'users'), where('الايميل', '==', userEmail));
    const userSnapshot = await getDocs(userQuery);
    
    if (!userSnapshot.empty) {
      const userData = userSnapshot.docs[0].data();
      return {
        exists: true,
        user: userData,
        hasVip: userData.vipStatus === true
      };
    }
    
    return {
      exists: false,
      user: null,
      hasVip: false
    };
  } catch (error) {
    throw error;
  }
}

module.exports = {
  getAllUsers,
  makeUserManager,
  getAllManagers,
  checkUserExists
};
