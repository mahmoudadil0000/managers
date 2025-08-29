const express = require('express');
const path = require('path');
const { getLoginPageHTML } = require('./views/loginPage');

// Import routes
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const managerRoutes = require('./routes/managerRoutes');

const app = express();

// Middleware
app.use(express.json());

// Static files first - this is crucial
app.use(express.static('public'));

// Home page route
app.get('/', (req, res) => {
  res.send(getLoginPageHTML());
});

// API Routes with specific prefixes
app.use('/api/admin', adminRoutes);
app.use('/api/manager', managerRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});