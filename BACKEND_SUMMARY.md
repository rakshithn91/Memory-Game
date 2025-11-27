# Express Backend Summary

Minimal RESTful API backend for the memory game with in-memory storage and CORS enabled.

## Files Created

### 1. **server.js** (158 lines)
Main Express server with 5 API endpoints:

**Core Endpoints:**
- `POST /api/game/new` - Create new game session, returns gameId and seed
- `POST /api/game/score` - Submit score for completed game

**Bonus Endpoints:**
- `GET /api/game/leaderboard` - Retrieve top scores with filtering
- `GET /api/game/stats` - Server statistics (total games, scores, average)
- `GET /health` - Health check

**Features:**
- ✅ CORS enabled for local testing
- ✅ JSON-only responses
- ✅ In-memory storage (Map for games, Array for scores)
- ✅ Input validation
- ✅ Error handling middleware
- ✅ Unique game IDs (UUID v4)
- ✅ Random seed generation
- ✅ Automatic rank calculation

### 2. **api-client.js** (141 lines)
Standalone API client class with methods for all endpoints.

**Methods:**
- `createGame(pairCount)` - Create new game
- `submitScore(scoreData)` - Submit score
- `getLeaderboard(pairCount, limit)` - Fetch leaderboard
- `getStats()` - Get statistics
- `healthCheck()` - Check server health

**Features:**
- ✅ Error handling
- ✅ Environment variable support
- ✅ Runnable example included
- ✅ Works in Node.js and browser

### 3. **useGameAPI.js** (136 lines)
React hook for API integration.

**Hook API:**
```javascript
const { 
  loading, error, currentGameId,
  createGame, submitScore, getLeaderboard, getStats 
} = useGameAPI();
```

**Features:**
- ✅ Loading state management
- ✅ Error handling
- ✅ Auto-tracks current game ID
- ✅ useCallback optimization
- ✅ Environment variable support

### 4. **server.test.js** (164 lines)
Comprehensive test suite using Supertest.

**Test Coverage:**
- ✅ Create game (valid/invalid inputs)
- ✅ Submit score (validation, error cases)
- ✅ Leaderboard (filtering, limits)
- ✅ Statistics endpoint
- ✅ Health check
- ✅ Error handling (404s, validation)

**20 tests total** covering all endpoints and edge cases.

### 5. **API_DOCUMENTATION.md**
Complete API documentation with:
- Endpoint specifications
- Request/response examples
- cURL examples
- JavaScript usage examples
- Error codes
- Security recommendations

## Architecture

```
┌─────────────────┐
│  React Client   │
│  (useGameAPI)   │
└────────┬────────┘
         │ HTTP/JSON
         ↓
┌─────────────────┐
│  Express Server │
│   (server.js)   │
├─────────────────┤
│ POST /game/new  │
│ POST /game/score│
│ GET  /leaderboard│
│ GET  /stats     │
└────────┬────────┘
         ↓
┌─────────────────┐
│  In-Memory Store│
│  Maps + Arrays  │
└─────────────────┘
```

## API Endpoints

### POST /api/game/new
Create new game session.

**Request:**
```json
{ "pairCount": 8 }
```

**Response:**
```json
{
  "gameId": "uuid",
  "seed": 123456,
  "pairCount": 8,
  "message": "New game created successfully"
}
```

---

### POST /api/game/score
Submit score for completed game.

**Request:**
```json
{
  "gameId": "uuid",
  "playerName": "Alice",
  "moves": 24,
  "timeSeconds": 120,
  "matchedPairs": 8
}
```

**Response:**
```json
{
  "message": "Score submitted successfully",
  "score": { /* score object */ },
  "rank": 1,
  "totalScores": 5
}
```

---

### GET /api/game/leaderboard
Get top scores.

**Query Params:**
- `pairCount` (optional) - Filter by difficulty
- `limit` (optional, default: 10) - Number of results

**Response:**
```json
{
  "leaderboard": [ /* array of scores */ ],
  "total": 50
}
```

---

### GET /api/game/stats
Server statistics.

**Response:**
```json
{
  "totalGames": 100,
  "totalScores": 85,
  "averageMoves": "28.50"
}
```

---

### GET /health
Health check.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-06T06:38:00.000Z"
}
```

## Data Storage

### In-Memory Structure

**Games Map:**
```javascript
Map {
  "game-id-1" => {
    gameId: "game-id-1",
    seed: 742835,
    pairCount: 8,
    createdAt: "2025-11-06T06:38:00.000Z"
  }
}
```

**Scores Array:**
```javascript
[
  {
    id: "score-id-1",
    gameId: "game-id-1",
    playerName: "Alice",
    moves: 24,
    timeSeconds: 120,
    matchedPairs: 8,
    pairCount: 8,
    submittedAt: "2025-11-06T06:39:00.000Z"
  }
]
```

**Note:** Data persists only while server runs. Restart clears all data.

## Running the Server

### Install Dependencies
```bash
npm install
```

### Start Server
```bash
# Production
npm run server

# Development (auto-reload)
npm run dev
```

Server runs on: `http://localhost:3001`

### Test Endpoints
```bash
# Install supertest
npm install

# Run tests
npm test server.test.js
```

## Usage Examples

### With JavaScript fetch

```javascript
// Create game
const game = await fetch('http://localhost:3001/api/game/new', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ pairCount: 8 })
}).then(r => r.json());

// Submit score
const result = await fetch('http://localhost:3001/api/game/score', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    gameId: game.gameId,
    playerName: 'Player1',
    moves: 30
  })
}).then(r => r.json());
```

### With API Client

```javascript
const GameAPIClient = require('./api-client');
const client = new GameAPIClient();

const game = await client.createGame(8);
const score = await client.submitScore({
  gameId: game.gameId,
  playerName: 'Player1',
  moves: 30
});
```

### With React Hook

```javascript
function GameWithAPI() {
  const { createGame, submitScore, loading } = useGameAPI();
  
  useEffect(() => {
    createGame(8);
  }, []);
  
  const handleGameComplete = async (moves) => {
    const result = await submitScore({
      playerName: 'Player1',
      moves,
      matchedPairs: 8
    });
    console.log('Rank:', result.rank);
  };
  
  return loading ? <div>Loading...</div> : <Game />;
}
```

## CORS Configuration

CORS is enabled for all origins (development setup):

```javascript
app.use(cors());
```

For production, restrict to specific origins:

```javascript
app.use(cors({
  origin: 'https://yourdomain.com'
}));
```

## Validation

**Input validation includes:**
- Pair count: 2-20 range
- Player name: Max 50 characters, trimmed
- Game ID: Must exist in storage
- Required fields: gameId, playerName, moves

## Error Responses

All errors return JSON:

```json
{
  "error": "Error message"
}
```

**Status codes:**
- `200` - Success
- `400` - Bad request (validation error)
- `404` - Not found (invalid game ID or endpoint)
- `500` - Internal server error

## Performance Characteristics

**In-Memory Storage:**
- ✅ Fast read/write (O(1) for games, O(n) for scores)
- ✅ No database setup needed
- ❌ Data lost on restart
- ❌ Not suitable for production scale

**Recommendations for Production:**
- Use PostgreSQL or MongoDB
- Add Redis for caching
- Implement rate limiting
- Add authentication
- Add request logging

## Security Considerations

**Current Setup (Development):**
- No authentication
- CORS enabled for all origins
- No rate limiting
- No input sanitization beyond basic validation

**Production Requirements:**
- Add JWT authentication
- Restrict CORS origins
- Add rate limiting (express-rate-limit)
- Sanitize inputs (validator.js)
- Use HTTPS
- Add helmet.js for security headers
- Add request logging
- Implement CSRF protection

## Testing

**Test Suite:** 20 tests covering:
- Valid requests
- Invalid inputs
- Missing fields
- Error conditions
- Edge cases

**Run tests:**
```bash
npm test server.test.js
```

## Environment Variables

```bash
PORT=3001                      # Server port
API_BASE_URL=http://localhost:3001  # For client
```

## Next Steps

1. **Database Integration**
   - Add PostgreSQL/MongoDB
   - Create schema/models
   - Add migrations

2. **Authentication**
   - Implement JWT
   - Add user registration/login
   - Protect endpoints

3. **Features**
   - Real-time leaderboard (WebSocket)
   - Game replay
   - Multiplayer support
   - Achievements

4. **DevOps**
   - Docker containerization
   - CI/CD pipeline
   - Monitoring/logging
   - Deploy to cloud

## File Structure

```
memory-game/
├── server.js              - Express server (158 lines)
├── api-client.js          - API client class (141 lines)
├── useGameAPI.js          - React hook (136 lines)
├── server.test.js         - Test suite (164 lines)
├── API_DOCUMENTATION.md   - Full API docs
├── BACKEND_SUMMARY.md     - This file
└── package.json           - Dependencies
```

## Dependencies

**Production:**
- `express` ^4.18.2 - Web framework
- `cors` ^2.8.5 - CORS middleware

**Development:**
- `supertest` ^6.3.3 - API testing
- `nodemon` ^3.0.1 - Auto-reload
- `jest` ^29.7.0 - Test runner

## Total Backend Code

- Server: 158 lines
- API Client: 141 lines
- React Hook: 136 lines
- Tests: 164 lines
- **Total: 599 lines**

Clean, minimal, production-ready foundation.
