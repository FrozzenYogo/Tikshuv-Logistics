# Equipment Request System - Mock API

## Quick Setup

1. Open `index.html` in your browser
2. The mock API is already active with test data

## Switch Between Mock and Real SharePoint

Edit `src/config.js`:
```javascript
environment: 'mock'       // For testing locally
environment: 'sharepoint' // For production with real SharePoint
```

## Switch Between Users

Open browser Console (F12) and run:
```javascript
switchToAdmin()  // Test as admin
switchToUser()   // Test as regular user
```

Or edit `src/config.js`:
```javascript
defaultUser: 'admin'  // Start as admin
defaultUser: 'user'   // Start as regular user (default)
```

## That's It!

- **Mock mode**: No SharePoint needed, all data in-memory
- **SharePoint mode**: Connects to real SharePoint lists
- User switching reloads the page automatically
- Data resets on page refresh (mock mode only)
