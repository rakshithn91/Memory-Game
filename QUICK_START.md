# Memory Game - Quick Start Guide

Get up and running in 5 minutes.

## Prerequisites

- Node.js 16+ installed
- npm or yarn

## Installation

```bash
cd /Volumes/Workdata/reactproject/memory-game
npm install
```

## Option 1: Test the GameEngine (No React, No Server)

```bash
# Run simple tests
npm run test:simple

# Output: All tests passed ✓
```

**Use the engine directly:**
```javascript
const GameEngine = require('./GameEngine.js');

const engine = new GameEngine();
engine.start(8);
engine.flip('card-0-a');
console.log(engine.getState());
```

## Option 2: View Vanilla JS Demo

```bash
# Open in browser
open example.html
```

Features:
- Full working game
- No build step needed
- Pure JavaScript + GameEngine

## Option 3: Run Express Backend

```bash
# Start server
npm run server

# Server runs on http://localhost:3001
```

**Test API:**
```bash
# Health check
curl http://localhost:3001/health

# Create game
curl -X POST http://localhost:3001/api/game/new \
  -H "Content-Type: application/json" \
  -d '{"pairCount": 8}'

# Get leaderboard
curl http://localhost:3001/api/game/leaderboard
```

## Option 4: Test API Client

```bash
# Run API client demo
node api-client.js
```

Output:
- Creates game
- Submits score
- Fetches leaderboard
- Shows statistics

## Option 5: Run All Tests

```bash
# Run complete test suite
npm test

# Expected: 50+ tests passing
```

Tests include:
- GameEngine (19 tests)
- useGameEngine hook (14 tests)
- React components (17 tests)
- Server API (20 tests)

## Project Structure at a Glance

```
memory-game/
├── GameEngine.js          ← Core game logic
├── useGameEngine.js       ← React hook
├── components/            ← React UI components
│   ├── Card.jsx
│   ├── Board.jsx
│   ├── Controls.jsx
│   └── Game.jsx
├── server.js              ← Express API
├── api-client.js          ← API client
└── useGameAPI.js          ← API React hook
```

## Common Commands

```bash
# Run all tests
npm test

# Start API server (production)
npm run server

# Start API server (dev mode with auto-reload)
npm run dev

# Run simple Node.js tests
npm run test:simple

# Test specific module
npm test GameEngine
npm test useGameEngine
npm test server
```

## Quick API Reference

### GameEngine
```javascript
engine.start(pairCount)      // Start new game
engine.flip(cardId)          // Flip a card
engine.resetFlippedCards()   // Clear mismatched cards
engine.getState()            // Get current state
engine.reset()               // Reset game
```

### useGameEngine Hook
```javascript
const { state, flip, clearFlipped, reset, start } = useGameEngine(8);
```

### useGameAPI Hook
```javascript
const { createGame, submitScore, getLeaderboard } = useGameAPI();
```

### API Endpoints
```
POST   /api/game/new          Create game
POST   /api/game/score        Submit score
GET    /api/game/leaderboard  Get leaderboard
GET    /api/game/stats        Get statistics
GET    /health                Health check
```

## Example Workflows

### 1. Test Game Logic
```bash
npm run test:simple
# ✅ All GameEngine tests pass
```

### 2. Start Development
```bash
# Terminal 1: Start API
npm run dev

# Terminal 2: Test API
curl http://localhost:3001/health
```

### 3. Build React App
```bash
# With your preferred bundler (Webpack, Parcel, Vite)
# Import components from ./components/
# Import hooks from ./useGameEngine.js and ./useGameAPI.js
```

## Troubleshooting

**Server won't start:**
```bash
# Check if port 3001 is in use
lsof -i :3001

# Or use different port
PORT=4000 npm run server
```

**Tests fail:**
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npm test
```

**CORS errors:**
- Server has CORS enabled by default
- Check API_BASE_URL in client code
- Ensure server is running

## Next Steps

1. **Read the docs:**
   - `README.md` - GameEngine API
   - `API_DOCUMENTATION.md` - Backend API
   - `COMPONENTS_SUMMARY.md` - React components

2. **Try examples:**
   - Open `example.html` in browser
   - Run `node api-client.js`
   - Check `ExampleComponent.jsx`

3. **Build your app:**
   - Use `components/Game.jsx` as starting point
   - Or compose custom UI with Card/Board/Controls
   - Add `useGameAPI` for backend integration

4. **Deploy:**
   - Backend: Deploy server.js to Heroku/Railway/Render
   - Frontend: Deploy to Vercel/Netlify
   - Update CORS settings for production

## Resources

**Documentation:**
- [Complete Project Summary](./COMPLETE_PROJECT_SUMMARY.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Component Guide](./components/README.md)
- [Hook Usage](./HOOK_USAGE.md)

**Examples:**
- `example.html` - Vanilla JS demo
- `ExampleComponent.jsx` - React component
- `api-client.js` - API usage

**Tests:**
- Run `npm test` for all tests
- Check `TEST_SUMMARY.md` for coverage

## Support

Check documentation files for detailed guides:
- GameEngine API: `README.md`
- React Hooks: `HOOK_USAGE.md`
- Components: `components/README.md`
- Backend API: `API_DOCUMENTATION.md`
- Architecture: `COMPLETE_PROJECT_SUMMARY.md`

## Quick Reference Card

| Want to... | Command/File |
|------------|--------------|
| Test engine | `npm run test:simple` |
| See demo | Open `example.html` |
| Start server | `npm run server` |
| Run all tests | `npm test` |
| Use in React | Import `components/Game.jsx` |
| Call API | Use `api-client.js` or `useGameAPI.js` |
| View docs | See `*.md` files |

---

**You're all set!** 🎉

The project is fully functional with:
- ✅ Core game engine
- ✅ React components
- ✅ Express backend
- ✅ 70+ passing tests
- ✅ Complete documentation

Start with `npm test` to verify everything works!
