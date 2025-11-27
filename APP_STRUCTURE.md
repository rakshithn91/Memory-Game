# React App Structure

Visual guide to the Memory Game React app architecture.

## File Structure

```
memory-game/
│
├── 📁 src/                          React app source
│   ├── App.jsx                      Main app component
│   └── index.js                     React entry point
│
├── 📁 public/                       Static assets
│   └── index.html                   HTML template
│
├── 📁 components/                   React components
│   ├── GameWithAPI.jsx              Integrated game (NEW)
│   ├── Leaderboard.jsx              Leaderboard display (NEW)
│   ├── Board.jsx                    Card grid
│   ├── Card.jsx                     Card component
│   ├── Controls.jsx                 Game controls
│   ├── Game.jsx                     Basic game (standalone)
│   ├── styles.css                   All styles
│   └── index.js                     Component exports
│
├── 📁 Core Engine/                  Framework-free logic
│   ├── GameEngine.js                Game logic + seeded shuffle
│   ├── useGameEngine.js             React hook wrapper
│   └── useGameAPI.js                API integration hook
│
├── 📁 Backend/                      Express server
│   ├── server.js                    API server
│   └── api-client.js                API client class
│
├── 📁 Tests/                        Test suites
│   ├── GameEngine.test.js           Engine tests (19)
│   ├── useGameEngine.test.js        Hook tests (14)
│   ├── server.test.js               API tests (20)
│   ├── test-integration.js          Integration tests (9)
│   └── components/*.test.js         Component tests (17)
│
├── 📁 Documentation/                Guides
│   ├── REACT_APP_SETUP.md           This app setup (NEW)
│   ├── INTEGRATION_GUIDE.md         Frontend/backend integration
│   ├── API_DOCUMENTATION.md         API reference
│   ├── COMPONENTS_SUMMARY.md        Component guide
│   └── QUICK_START.md               Quick start guide
│
└── 📄 Configuration
    ├── package.json                 Dependencies + scripts
    ├── .parcelrc                    Parcel config
    └── jest.config.js               Jest config
```

## Component Hierarchy

```
<App>                               src/App.jsx
  └── <GameWithAPI>                 components/GameWithAPI.jsx
       ├── <Controls>               components/Controls.jsx
       │    ├── moves
       │    ├── matchedPairs
       │    └── onNewGame button
       │
       ├── <Board>                  components/Board.jsx
       │    └── <Card> × 16         components/Card.jsx
       │         ├── value
       │         ├── flipped
       │         ├── matched
       │         └── onFlip
       │
       ├── <ScoreModal>             (conditional)
       │    ├── name input
       │    ├── submit button
       │    └── skip button
       │
       └── <Sidebar>
            ├── <Leaderboard>       components/Leaderboard.jsx
            │    └── top 5 scores
            └── <GameInfo>
                 └── instructions
```

## Data Flow

```
┌─────────────────────────────────────────────────────┐
│                    src/index.js                      │
│  ReactDOM.createRoot().render(<App />)              │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│                    src/App.jsx                       │
│  <GameWithAPI pairCount={8} />                      │
└──────────────────┬──────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────┐
│            components/GameWithAPI.jsx                │
│                                                      │
│  const { state, flip, start } = useGameEngine(8);   │
│  const { createGame, submitScore } = useGameAPI();  │
└──────────┬───────────────────────┬───────────────────┘
           │                       │
           ▼                       ▼
    useGameEngine             useGameAPI
           │                       │
           ▼                       ▼
      GameEngine              API Client
      (local state)           (HTTP fetch)
           │                       │
           │                       ▼
           │                Express Server
           │                 (port 3001)
           │                       │
           ▼                       ▼
       UI Updates            Leaderboard Data
```

## State Management

### Local State (useGameEngine)
```javascript
{
  cards: [...],              // Card array
  flippedCards: [...],       // Currently flipped
  matchedPairs: 0,           // Number matched
  moves: 0,                  // Total moves
  gameStarted: true,         // Game active
  gameOver: false,           // Game complete
  lastMatchResult: null      // 'match' | 'mismatch'
}
```

### Component State (GameWithAPI)
```javascript
{
  canFlip: true,             // Can flip cards
  playerName: '',            // Player input
  showNameInput: false,      // Show modal
  leaderboard: [...],        // Top 5 scores
  startTime: Date.now(),     // Game start
  gameTime: 0                // Elapsed seconds
}
```

### API State (useGameAPI)
```javascript
{
  loading: false,            // API in progress
  error: null,               // Error message
  currentGameId: ''          // Active game
}
```

## Build Pipeline

```
src/index.js
     │
     ├─ imports App.jsx
     ├─ imports components/*
     ├─ imports styles.css
     │
     ▼
  Parcel Bundler
     │
     ├─ Transpile JSX → JS
     ├─ Bundle modules
     ├─ Process CSS
     ├─ Optimize assets
     │
     ▼
   dist/
     ├─ index.html
     ├─ index.[hash].js
     └─ index.[hash].css
```

## Execution Flow

### 1. App Start
```
npm run dev:all
  ├─ Terminal 1: nodemon server.js (port 3001)
  └─ Terminal 2: parcel public/index.html (port 1234)
```

### 2. Browser Load
```
http://localhost:1234
  ├─ Load public/index.html
  ├─ Execute bundled src/index.js
  ├─ Render <App />
  └─ Mount <GameWithAPI />
```

### 3. Game Initialization
```
GameWithAPI mounts
  ├─ useGameEngine(8) initializes
  ├─ useGameAPI() connects
  ├─ Load leaderboard from server
  └─ Wait for user to click "New Game"
```

### 4. New Game
```
User clicks "New Game"
  ├─ POST /api/game/new → { gameId, seed, pairCount }
  ├─ start(8, seed) → creates seeded deck
  ├─ setStartTime(Date.now())
  └─ Render cards
```

### 5. Game Play
```
User clicks cards
  ├─ flip(cardId) → updates engine state
  ├─ React re-renders
  ├─ Auto-clear mismatches after 1s
  └─ Check if gameOver
```

### 6. Game Complete
```
All pairs matched
  ├─ state.gameOver = true
  ├─ Show score modal
  ├─ User enters name
  ├─ POST /api/game/score
  ├─ GET /api/game/leaderboard
  └─ Display updated leaderboard
```

## API Integration Points

### New Game
```javascript
// Frontend
const gameData = await createGame(pairCount);
start(pairCount, gameData.seed);

// Backend
POST /api/game/new
→ { gameId, seed, pairCount }
```

### Submit Score
```javascript
// Frontend
await submitScore({
  playerName: 'Alice',
  moves: 24,
  timeSeconds: 120,
  matchedPairs: 8
});

// Backend
POST /api/game/score
→ { score, rank, totalScores }
```

### Get Leaderboard
```javascript
// Frontend
const scores = await getLeaderboard(pairCount, 5);

// Backend
GET /api/game/leaderboard?pairCount=8&limit=5
→ [{ id, playerName, moves, timeSeconds, ... }]
```

## Development Workflow

```
┌─────────────────┐
│   Edit Code     │
│  src/App.jsx    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Parcel Detects  │
│    Changes      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Hot Reload     │
│  (~100ms)       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Browser Updates │
│  Automatically  │
└─────────────────┘
```

## Production Build

```
npm run build
     │
     ▼
Parcel builds with optimizations
     ├─ Minify JavaScript
     ├─ Optimize CSS
     ├─ Tree shake unused code
     ├─ Generate source maps
     ├─ Hash filenames
     │
     ▼
  dist/ folder ready to deploy
     ├─ index.html
     ├─ index.[hash].js   (~50KB gzipped)
     └─ index.[hash].css  (~5KB gzipped)
```

## Key Files Explained

### src/index.js
Entry point that:
- Imports React and ReactDOM
- Imports App component
- Imports styles
- Creates root and renders App

### src/App.jsx
Main component that:
- Renders GameWithAPI
- Can add header/footer
- Can wrap multiple games

### components/GameWithAPI.jsx
Integrated game that:
- Uses useGameEngine for game logic
- Uses useGameAPI for backend
- Manages timer
- Shows score modal
- Displays leaderboard

### public/index.html
HTML template with:
- Root div (#root)
- Meta tags
- Title

### package.json
Configuration with:
- Scripts (start, build, dev:all)
- Dependencies
- Dev dependencies

## URL Structure

### Development
- Frontend: `http://localhost:1234`
- Backend: `http://localhost:3001`
- API: `http://localhost:3001/api/*`

### Production
- Frontend: `https://your-app.vercel.app`
- Backend: `https://your-api.herokuapp.com`
- API: `https://your-api.herokuapp.com/api/*`

## Commands Quick Reference

```bash
# Development
npm run dev:all        # Start both servers
npm start              # Frontend only
npm run server         # Backend only

# Production
npm run build          # Build for prod

# Testing
npm test               # All tests
node verify-setup.js   # Verify setup
node test-integration.js  # Integration test

# Debugging
rm -rf .parcel-cache   # Clear cache
rm -rf node_modules && npm install  # Fresh install
```

## What's Different from Standalone Components

### Before (Basic Game)
```javascript
// Just Game.jsx
<Game pairCount={8} />
```

- No backend integration
- No leaderboard
- No score submission
- Random shuffle only
- No timer

### After (GameWithAPI)
```javascript
// Integrated GameWithAPI.jsx
<GameWithAPI pairCount={8} />
```

- ✅ Backend integration
- ✅ Live leaderboard
- ✅ Score submission
- ✅ Seeded shuffle
- ✅ Timer tracking

## Summary

**React App Structure:**
- ✅ src/App.jsx - Main component
- ✅ src/index.js - Entry point
- ✅ public/index.html - Template
- ✅ Parcel bundler configured
- ✅ Scripts ready (start, build, dev:all)
- ✅ Full backend integration
- ✅ Hot reload enabled
- ✅ Production build optimized

**Ready to run:** `npm run dev:all`
