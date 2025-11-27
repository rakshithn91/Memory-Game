# Frontend-Backend Integration Guide

Complete guide for the integrated React frontend with Express backend.

## Overview

The integrated system connects React components with the Express backend to provide:
- Server-generated game seeds for reproducible games
- Score submission and leaderboard tracking
- Real-time game timer
- Persistent high scores

## Architecture

```
┌─────────────────────────────────────────────┐
│         GameWithAPI Component               │
│  ┌──────────────┐    ┌──────────────┐      │
│  │useGameEngine │    │  useGameAPI  │      │
│  │   (client)   │    │   (server)   │      │
│  └──────┬───────┘    └──────┬───────┘      │
└─────────┼────────────────────┼──────────────┘
          │                    │
          │                    ▼
          │           POST /api/game/new
          │              (get seed)
          │                    │
          ▼                    ▼
    start(pairCount, seed) ◄─── seed
          │
          │ [Game Play]
          │
          ▼
    state.gameOver = true
          │
          ▼
    Show score input form
          │
          ▼
    POST /api/game/score
          │
          ▼
    GET /api/game/leaderboard
          │
          ▼
    Display top 5 scores
```

## Key Changes

### 1. GameEngine - Seeded Shuffling

**Added features:**
- Seed-based random number generator (Linear Congruential Generator)
- Deterministic card shuffling when seed provided
- Backward compatible (works without seed)

```javascript
// With seed (reproducible)
engine.start(8, 12345);

// Without seed (random)
engine.start(8);
```

**Implementation:**
```javascript
_seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

_shuffle(array) {
  const random = this.seed ? this._seededRandom(this.seed) : Math.random;
  // Fisher-Yates with seeded or standard random
}
```

### 2. useGameEngine Hook - Seed Support

**Updated `start()` method:**
```javascript
start(pairCount, seed)  // Now accepts optional seed parameter
```

### 3. New Components

#### GameWithAPI
Main integrated component combining:
- Game logic (useGameEngine)
- API calls (useGameAPI)
- Timer tracking
- Score submission
- Leaderboard display

#### Leaderboard
Displays top 5 scores with:
- Rank, player name, moves, time
- Loading state
- Empty state
- Error handling

## Integration Flow

### 1. Starting a New Game

```javascript
const handleNewGame = async () => {
  // 1. Fetch game config from server
  const gameData = await createGame(pairCount);
  // Response: { gameId, seed, pairCount }
  
  // 2. Start game with server seed
  start(pairCount, gameData.seed);
  
  // 3. Start timer
  setStartTime(Date.now());
};
```

**Benefits:**
- Server tracks which games were created
- Seed enables game replay/verification
- Consistent experience across sessions

### 2. Playing the Game

Normal game flow using useGameEngine:
- Flip cards with `flip(cardId)`
- Auto-clear mismatches with `clearFlipped()`
- Timer updates every second
- No server calls during play

### 3. Game Completion

```javascript
useEffect(() => {
  if (state.gameOver) {
    setShowNameInput(true);  // Show score submission form
  }
}, [state.gameOver]);
```

### 4. Score Submission

```javascript
const handleSubmitScore = async (e) => {
  e.preventDefault();
  
  const result = await submitScore({
    playerName: playerName.trim(),
    moves: state.moves,
    timeSeconds: gameTime,
    matchedPairs: state.matchedPairs
  });
  
  // Response: { score, rank, totalScores }
  console.log('Your rank:', result.rank);
  
  // Reload leaderboard
  await loadLeaderboard();
};
```

### 5. Leaderboard Display

```javascript
const loadLeaderboard = async () => {
  const scores = await getLeaderboard(pairCount, 5);
  setLeaderboard(scores);
};
```

Shows top 5 players sorted by moves (ascending).

## Usage

### Install and Start

```bash
# Terminal 1: Start backend
npm run server

# Terminal 2: Use GameWithAPI component
```

### Basic Usage

```javascript
const React = require('react');
const ReactDOM = require('react-dom/client');
const { GameWithAPI } = require('./components');

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<GameWithAPI pairCount={8} />);
```

### Custom Usage

```javascript
function MyApp() {
  return (
    <div>
      <h1>My Memory Game</h1>
      <GameWithAPI pairCount={6} />
    </div>
  );
}
```

## API Integration Details

### useGameAPI Hook State

```javascript
const {
  loading,         // Boolean - API request in progress
  error,           // String - Error message
  currentGameId,   // String - Active game ID
  createGame,      // Function - Create new game
  submitScore,     // Function - Submit score
  getLeaderboard   // Function - Fetch leaderboard
} = useGameAPI();
```

### Error Handling

```javascript
try {
  const gameData = await createGame(8);
} catch (err) {
  console.error('API Error:', err);
  // Fallback: start game without seed
  start(8);
}
```

## UI Features

### Timer Display

Shows elapsed time in MM:SS format:
```javascript
const [gameTime, setGameTime] = useState(0);

useEffect(() => {
  if (state.gameStarted && !state.gameOver) {
    const interval = setInterval(() => {
      setGameTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }
}, [state.gameStarted, state.gameOver]);
```

### Score Submission Modal

Overlay that appears when game ends:
- Congratulations message
- Shows final stats (moves, time)
- Name input field (max 50 chars)
- Submit/Skip buttons
- Prevents further card flips

### Leaderboard Panel

Sidebar showing:
- Top 5 players
- Rank, name, moves, time
- Updates after score submission
- Loading/empty/error states

### Game Info

Help text:
- How to play
- Game rules
- Scoring system

## Testing

### Test Seeded Shuffle

```javascript
const engine = new GameEngine();

// Same seed = same shuffle
engine.start(8, 12345);
const cards1 = engine.getState().cards;

engine.start(8, 12345);
const cards2 = engine.getState().cards;

// cards1 and cards2 have identical order
```

### Test Full Integration

```bash
# Terminal 1
npm run server

# Terminal 2
node -e "
const GameAPIClient = require('./api-client.js');
const client = new GameAPIClient();

(async () => {
  const game = await client.createGame(8);
  console.log('Game ID:', game.gameId);
  console.log('Seed:', game.seed);
  
  const score = await client.submitScore({
    gameId: game.gameId,
    playerName: 'Test',
    moves: 25,
    timeSeconds: 120,
    matchedPairs: 8
  });
  console.log('Rank:', score.rank);
})();
"
```

## Environment Variables

```bash
# Frontend
REACT_APP_API_URL=http://localhost:3001

# Backend
PORT=3001
```

## File Structure

```
memory-game/
├── GameEngine.js              - Updated with seed support
├── useGameEngine.js           - Updated start() method
├── useGameAPI.js              - API integration hook
├── components/
│   ├── GameWithAPI.jsx        - Integrated game component
│   ├── Leaderboard.jsx        - Leaderboard display
│   ├── styles.css             - Updated with new styles
│   └── index.js               - Updated exports
└── server.js                  - Backend API (unchanged)
```

## Key Features

✅ **Seeded Shuffling** - Reproducible games from server seed  
✅ **Score Tracking** - Persistent leaderboard on server  
✅ **Timer** - Real-time game duration tracking  
✅ **Modal UI** - Clean score submission flow  
✅ **Top 5 Leaderboard** - Shows best players  
✅ **Error Handling** - Graceful fallbacks if API fails  
✅ **Loading States** - Visual feedback during API calls  
✅ **Responsive** - Works on mobile and desktop  

## Customization

### Change Leaderboard Size

```javascript
// Show top 10 instead of 5
const scores = await getLeaderboard(pairCount, 10);
```

### Custom Styling

```css
/* Override leaderboard colors */
.leaderboard {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.leaderboard-table th {
  background: rgba(255,255,255,0.2);
}
```

### Disable Timer

```javascript
// Remove timer display
<div className="game-timer">
  {/* Timer code */}
</div>
```

### Skip Score Submission

```javascript
// Auto-skip score submission
useEffect(() => {
  if (state.gameOver) {
    // Don't show form, just reload leaderboard
    loadLeaderboard();
  }
}, [state.gameOver]);
```

## Production Considerations

### 1. API URL Configuration

```javascript
// Use environment variable
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
```

### 2. Error Boundaries

```javascript
class ErrorBoundary extends React.Component {
  componentDidCatch(error) {
    console.error('Game error:', error);
  }
}
```

### 3. Loading States

Show skeleton while loading:
```javascript
if (loading && !state.gameStarted) {
  return <LoadingSkeleton />;
}
```

### 4. Offline Support

```javascript
if (!navigator.onLine) {
  // Fallback to local-only mode
  start(pairCount); // No seed
}
```

## Troubleshooting

**Issue: Leaderboard not loading**
- Check server is running: `curl http://localhost:3001/health`
- Check CORS settings in server.js
- Verify API_BASE_URL in useGameAPI.js

**Issue: Seed not working**
- Verify server returns seed in response
- Check seed is passed to start() method
- Test: Same seed should produce same card order

**Issue: Score not submitting**
- Check gameId is valid
- Verify player name is not empty
- Check server logs for errors

**Issue: Timer not working**
- Verify startTime is set on game start
- Check useEffect cleanup on component unmount

## Next Steps

1. **Add Authentication**
   - User accounts
   - Personal best tracking
   - Profile pages

2. **Enhanced Features**
   - Game replay from seed
   - Share game links
   - Challenge friends

3. **Analytics**
   - Track popular difficulty levels
   - Average completion times
   - Player retention

4. **Animations**
   - Card flip animations
   - Score submission confetti
   - Leaderboard transitions

## Complete Example

See `components/GameWithAPI.jsx` for full implementation.

**Try it:**
```bash
npm run server
# Then open demo with GameWithAPI component
```

---

**Integration complete!** 🎉

The frontend now fully communicates with the backend for:
- Game creation with seeds
- Score submission
- Leaderboard display
