
const express = require('express');
const { getManagerVIPCodes, useVIPCode } = require('../services/vipService');
const { checkUserExists } = require('../services/userService');

const router = express.Router();

router.get('/my-vip-codes', async (req, res) => {
  const { managerEmail } = req.query;
  
  try {
    const codes = await getManagerVIPCodes(managerEmail);
    res.json({
      success: true,
      codes: codes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching manager VIP codes'
    });
  }
});

router.post('/use-vip-code', async (req, res) => {
  const { code, userEmail, userName, managerEmail } = req.body;
  
  try {
    await useVIPCode(code, userEmail, userName, managerEmail);
    res.json({
      success: true,
      message: `VIP status granted to ${userEmail} by ${managerEmail}`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Error using VIP code'
    });
  }
});

router.post('/check-user', async (req, res) => {
  const { userEmail } = req.body;
  
  try {
    const userCheck = await checkUserExists(userEmail);
    
    if (userCheck.exists) {
      res.json({
        success: true,
        exists: true,
        user: userCheck.user,
        hasVip: userCheck.hasVip,
        message: userCheck.hasVip ? 'المستخدم موجود ولديه VIP بالفعل' : 'المستخدم موجود'
      });
    } else {
      res.json({
        success: true,
        exists: false,
        message: 'المستخدم غير موجود'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في فحص المستخدم'
    });
  }
});

module.exports = router;
