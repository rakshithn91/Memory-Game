# Memory Game API Documentation

RESTful API backend for the memory game with in-memory storage.

## Base URL

```
http://localhost:3001
```

## Endpoints

### 1. Create New Game

Creates a new game session and returns configuration.

**Endpoint:** `POST /api/game/new`

**Request Body:**
```json
{
  "pairCount": 8
}
```

**Parameters:**
- `pairCount` (optional, number): Number of card pairs (2-20, default: 8)

**Response:** `200 OK`
```json
{
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "seed": 742835,
  "pairCount": 8,
  "message": "New game created successfully"
}
```

**Error Response:** `400 Bad Request`
```json
{
  "error": "Invalid pair count. Must be between 2 and 20."
}
```

**Example:**
```bash
curl -X POST http://localhost:3001/api/game/new \
  -H "Content-Type: application/json" \
  -d '{"pairCount": 8}'
```

---

### 2. Submit Score

Submit score for a completed game.

**Endpoint:** `POST /api/game/score`

**Request Body:**
```json
{
  "gameId": "550e8400-e29b-41d4-a716-446655440000",
  "playerName": "Player1",
  "moves": 24,
  "timeSeconds": 120,
  "matchedPairs": 8
}
```

**Parameters:**
- `gameId` (required, string): Game session ID from `/api/game/new`
- `playerName` (required, string): Player name (max 50 chars)
- `moves` (required, number): Total moves made
- `timeSeconds` (optional, number): Time taken in seconds
- `matchedPairs` (optional, number): Number of pairs matched

**Response:** `200 OK`
```json
{
  "message": "Score submitted successfully",
  "score": {
    "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
    "gameId": "550e8400-e29b-41d4-a716-446655440000",
    "playerName": "Player1",
    "moves": 24,
    "timeSeconds": 120,
    "matchedPairs": 8,
    "pairCount": 8,
    "submittedAt": "2025-11-06T06:38:00.000Z"
  },
  "rank": 1,
  "totalScores": 1
}
```

**Error Responses:**

`400 Bad Request` - Missing required fields
```json
{
  "error": "Missing required fields: gameId, playerName, moves"
}
```

`404 Not Found` - Invalid game ID
```json
{
  "error": "Game not found. Create a new game first."
}
```

**Example:**
```bash
curl -X POST http://localhost:3001/api/game/score \
  -H "Content-Type: application/json" \
  -d '{
    "gameId": "550e8400-e29b-41d4-a716-446655440000",
    "playerName": "Alice",
    "moves": 24,
    "timeSeconds": 120,
    "matchedPairs": 8
  }'
```

---

### 3. Get Leaderboard (Bonus)

Retrieve top scores with optional filtering.

**Endpoint:** `GET /api/game/leaderboard`

**Query Parameters:**
- `pairCount` (optional, number): Filter by pair count
- `limit` (optional, number): Number of results (default: 10)

**Response:** `200 OK`
```json
{
  "leaderboard": [
    {
      "id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
      "gameId": "550e8400-e29b-41d4-a716-446655440000",
      "playerName": "Alice",
      "moves": 24,
      "timeSeconds": 120,
      "matchedPairs": 8,
      "pairCount": 8,
      "submittedAt": "2025-11-06T06:38:00.000Z"
    }
  ],
  "total": 1
}
```

**Example:**
```bash
curl http://localhost:3001/api/game/leaderboard?pairCount=8&limit=5
```

---

### 4. Get Statistics (Bonus)

Retrieve server statistics.

**Endpoint:** `GET /api/game/stats`

**Response:** `200 OK`
```json
{
  "totalGames": 10,
  "totalScores": 8,
  "averageMoves": "28.50"
}
```

**Example:**
```bash
curl http://localhost:3001/api/game/stats
```

---

### 5. Health Check

Check server status.

**Endpoint:** `GET /health`

**Response:** `200 OK`
```json
{
  "status": "ok",
  "timestamp": "2025-11-06T06:38:00.000Z"
}
```

**Example:**
```bash
curl http://localhost:3001/health
```

---

## Error Handling

All endpoints return JSON error responses:

**500 Internal Server Error**
```json
{
  "error": "Internal server error",
  "message": "Error details"
}
```

**404 Not Found** (Invalid endpoint)
```json
{
  "error": "Endpoint not found"
}
```

---

## CORS

CORS is enabled for all origins to support local development. For production, configure specific origins:

```javascript
app.use(cors({
  origin: 'https://yourdomain.com'
}));
```

---

## Data Storage

**In-Memory Storage** - Data persists only while server is running:
- `games` Map: Stores game configurations
- `scores` Array: Stores all score submissions

**Note:** Data is lost on server restart. For production, use a database.

---

## Usage with React Components

### Creating a New Game

```javascript
const startNewGame = async (pairCount = 8) => {
  const response = await fetch('http://localhost:3001/api/game/new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pairCount })
  });
  
  const data = await response.json();
  console.log('Game ID:', data.gameId);
  console.log('Seed:', data.seed);
  return data;
};
```

### Submitting a Score

```javascript
const submitScore = async (gameId, playerName, moves, timeSeconds) => {
  const response = await fetch('http://localhost:3001/api/game/score', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      gameId,
      playerName,
      moves,
      timeSeconds,
      matchedPairs: 8
    })
  });
  
  const data = await response.json();
  console.log('Rank:', data.rank);
  return data;
};
```

### Getting Leaderboard

```javascript
const getLeaderboard = async (pairCount = 8) => {
  const response = await fetch(
    `http://localhost:3001/api/game/leaderboard?pairCount=${pairCount}&limit=10`
  );
  
  const data = await response.json();
  return data.leaderboard;
};
```

---

## Running the Server

### Install Dependencies

```bash
npm install
```

### Start Server

```bash
# Production mode
npm run server

# Development mode (with auto-reload)
npm run dev
```

Server will start on `http://localhost:3001`

### Environment Variables

- `PORT` - Server port (default: 3001)

```bash
PORT=4000 npm run server
```

---

## Testing Endpoints

### Using cURL

```bash
# Create game
curl -X POST http://localhost:3001/api/game/new \
  -H "Content-Type: application/json" \
  -d '{"pairCount": 8}'

# Submit score
curl -X POST http://localhost:3001/api/game/score \
  -H "Content-Type: application/json" \
  -d '{
    "gameId": "YOUR_GAME_ID",
    "playerName": "TestPlayer",
    "moves": 30,
    "timeSeconds": 150
  }'

# Get leaderboard
curl http://localhost:3001/api/game/leaderboard

# Get stats
curl http://localhost:3001/api/game/stats
```

### Using JavaScript fetch

```javascript
// Test in browser console
fetch('http://localhost:3001/api/game/new', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ pairCount: 8 })
})
.then(r => r.json())
.then(console.log);
```

---

## Rate Limiting

Currently no rate limiting implemented. For production, consider adding:

```bash
npm install express-rate-limit
```

---

## Security Considerations

**Development Setup:**
- CORS enabled for all origins
- No authentication/authorization
- In-memory storage

**Production Recommendations:**
- Add authentication (JWT, OAuth)
- Configure CORS for specific origins
- Add rate limiting
- Use database (MongoDB, PostgreSQL)
- Add input validation library (Joi, Yup)
- Add logging (Winston, Morgan)
- Add request ID tracking
- Use HTTPS

---

## File Structure

```
server.js           - Express server with API endpoints
package.json        - Dependencies and scripts
API_DOCUMENTATION.md - This file
```

---

## Next Steps

1. Add persistent storage (database)
2. Implement authentication
3. Add WebSocket for real-time leaderboard
4. Add game replay feature
5. Add multiplayer support
6. Add analytics/metrics
