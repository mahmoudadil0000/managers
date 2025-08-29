
# VIP Code Management System - Static Version

This is a static version of the VIP Code Management System that works with Firebase as the backend and can be deployed on GitHub Pages.

## Features

- Admin login and user management
- Manager promotion system
- VIP code generation and management
- Manager VIP code assignment and usage
- Client-side Firebase integration

## Deployment on GitHub Pages

1. **Upload files to GitHub repository**:
   - `index.html`
   - `js/app.js`

2. **Enable GitHub Pages**:
   - Go to your repository settings
   - Scroll down to "Pages" section
   - Select "Deploy from a branch"
   - Choose "main" branch and "/ (root)" folder
   - Click Save

3. **Access your site**:
   - Your site will be available at `https://yourusername.github.io/repository-name`

## Firebase Configuration

The Firebase configuration is embedded in the HTML file. Make sure your Firebase project has:

- Authentication enabled
- Firestore database set up
- Proper security rules configured

## Admin Access

- Admin email: `mahmod.adil2001@gmail.com`
- Only the admin can promote users to managers
- Only admin and managers can login

## File Structure

```
├── index.html          # Main HTML file with Firebase config
├── js/
│   └── app.js         # Client-side JavaScript logic
└── README.md          # This file
```

## Local Development

Simply open `index.html` in a web browser or use a local server like:
```bash
python -m http.server 8000
```

Then navigate to `http://localhost:8000`
