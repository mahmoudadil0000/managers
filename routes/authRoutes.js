
const express = require('express');
const { loginUser } = require('../services/authService');

const router = express.Router();

router.post('/', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const result = await loginUser(email, password);
    res.json({
      success: true,
      user: result.user.email,
      role: result.role,
      message: `Welcome ${result.role}!`
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

module.exports = router;
