
const express = require('express');
const { getAllUsers, makeUserManager, getAllManagers } = require('../services/userService');
const { createVIPCode, getAllVIPCodes, sendVIPCodeToManager, expireVIPCode } = require('../services/vipService');

const router = express.Router();

router.get('/users', async (req, res) => {
  try {
    const users = await getAllUsers();
    const managers = await getAllManagers();
    
    res.json({
      users: users,
      managers: managers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
});

router.post('/promote', async (req, res) => {
  const { userEmail, userName } = req.body;
  
  try {
    await makeUserManager(userEmail, userName);
    res.json({
      success: true,
      message: `User ${userEmail} promoted to manager`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error promoting user'
    });
  }
});

router.post('/generate-vip-code', async (req, res) => {
  const { assignedTo } = req.body;
  
  try {
    const code = await createVIPCode(assignedTo);
    res.json({
      success: true,
      code: code,
      message: assignedTo ? `VIP code generated and sent to ${assignedTo}` : 'VIP code generated and saved to library'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating VIP code'
    });
  }
});

router.get('/vip-codes', async (req, res) => {
  try {
    const codes = await getAllVIPCodes();
    const managers = await getAllManagers();
    
    res.json({
      success: true,
      codes: codes,
      managers: managers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching VIP codes'
    });
  }
});

router.post('/send-vip-code', async (req, res) => {
  const { codeId, managerEmail } = req.body;
  
  try {
    await sendVIPCodeToManager(codeId, managerEmail);
    res.json({
      success: true,
      message: `VIP code sent to ${managerEmail}`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error sending VIP code'
    });
  }
});

router.post('/expire-vip-code', async (req, res) => {
  const { codeId } = req.body;
  
  try {
    await expireVIPCode(codeId);
    res.json({
      success: true,
      message: 'VIP code expired successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error expiring VIP code'
    });
  }
});

module.exports = router;
