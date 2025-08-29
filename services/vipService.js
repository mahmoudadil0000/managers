
const { collection, addDoc, getDocs, doc, updateDoc, query, where } = require('firebase/firestore');
const { db } = require('../config/firebase');
const { ADMIN_EMAIL } = require('./authService');

// Generate VIP code function
function generateVIPCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Create VIP code function
async function createVIPCode(assignedTo = null) {
  try {
    const code = generateVIPCode();
    await addDoc(collection(db, 'vip_codes'), {
      code: code,
      used: false,
      createdAt: new Date().toISOString(),
      createdBy: ADMIN_EMAIL,
      assignedTo: assignedTo,
      sentAt: assignedTo ? new Date().toISOString() : null,
      expired: false,
      usedBy: null
    });
    return code;
  } catch (error) {
    throw error;
  }
}

// Get all VIP codes function
async function getAllVIPCodes() {
  try {
    const codesSnapshot = await getDocs(collection(db, 'vip_codes'));
    const codes = [];
    codesSnapshot.forEach((doc) => {
      codes.push({ id: doc.id, ...doc.data() });
    });
    return codes;
  } catch (error) {
    throw error;
  }
}

// Send VIP code to manager function
async function sendVIPCodeToManager(codeId, managerEmail) {
  try {
    const codeDoc = doc(db, 'vip_codes', codeId);
    await updateDoc(codeDoc, {
      assignedTo: managerEmail,
      sentAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    throw error;
  }
}

// Expire VIP code function
async function expireVIPCode(codeId) {
  try {
    const codeDoc = doc(db, 'vip_codes', codeId);
    await updateDoc(codeDoc, {
      expired: true,
      expiredAt: new Date().toISOString()
    });
    return true;
  } catch (error) {
    throw error;
  }
}

// Get VIP codes for manager function
async function getManagerVIPCodes(managerEmail) {
  try {
    const codesQuery = query(collection(db, 'vip_codes'), where('assignedTo', '==', managerEmail));
    const codesSnapshot = await getDocs(codesQuery);
    const codes = [];
    codesSnapshot.forEach((doc) => {
      codes.push({ id: doc.id, ...doc.data() });
    });
    return codes;
  } catch (error) {
    throw error;
  }
}

// Use VIP code function
async function useVIPCode(code, userEmail, userName, managerEmail) {
  try {
    const trimmedCode = code.trim();
    
    const codeQuery = query(collection(db, 'vip_codes'), where('code', '==', trimmedCode), where('used', '==', false), where('expired', '==', false));
    const codeSnapshot = await getDocs(codeQuery);
    
    if (codeSnapshot.empty) {
      throw new Error('Invalid, already used, or expired VIP code');
    }
    
    const userQuery = query(collection(db, 'users'), where('الايميل', '==', userEmail));
    const userSnapshot = await getDocs(userQuery);
    
    if (!userSnapshot.empty) {
      const userData = userSnapshot.docs[0].data();
      if (userData.vipStatus === true) {
        throw new Error('User already has VIP status. VIP codes can only be used by non-VIP users.');
      }
      
      const userDoc = userSnapshot.docs[0];
      await updateDoc(userDoc.ref, {
        vipStatus: true,
        vipPromotedAt: new Date().toISOString(),
        vipPromotedBy: managerEmail
      });
    } else {
      await addDoc(collection(db, 'users'), {
        'الايميل': userEmail,
        'الاسم الكامل': userName,
        vipStatus: true,
        vipPromotedAt: new Date().toISOString(),
        vipPromotedBy: managerEmail
      });
    }
    
    const codeDoc = codeSnapshot.docs[0];
    await updateDoc(codeDoc.ref, {
      used: true,
      usedAt: new Date().toISOString(),
      usedBy: userEmail,
      usedByManager: managerEmail
    });
    
    return true;
  } catch (error) {
    throw error;
  }
}

module.exports = {
  createVIPCode,
  getAllVIPCodes,
  sendVIPCodeToManager,
  expireVIPCode,
  getManagerVIPCodes,
  useVIPCode
};
