const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage
const games = new Map(); // gameId -> { seed, pairCount, timestamp }
const scores = []; // Array of score submissions

/**
 * POST /api/game/new
 * Creates a new game session and returns config
 */
app.post('/api/game/new', (req, res) => {
  const { pairCount = 8 } = req.body;
  
  // Validate pair count
  if (pairCount < 2 || pairCount > 20) {
    return res.status(400).json({
      error: 'Invalid pair count. Must be between 2 and 20.'
    });
  }
  
  // Generate unique game ID and seed
  const gameId = crypto.randomUUID();
  const seed = Math.floor(Math.random() * 1000000);
  
  // Store game config
  games.set(gameId, {
    gameId,
    seed,
    pairCount,
    createdAt: new Date().toISOString()
  });
  
  // Return game config
  res.json({
    gameId,
    seed,
    pairCount,
    message: 'New game created successfully'
  });
});

/**
 * POST /api/game/score
 * Submit score for a completed game
 */
app.post('/api/game/score', (req, res) => {
  const { gameId, playerName, moves, timeSeconds, matchedPairs } = req.body;
  
  // Validate required fields
  if (!gameId || !playerName || moves === undefined) {
    return res.status(400).json({
      error: 'Missing required fields: gameId, playerName, moves'
    });
  }
  
  // Verify game exists
  const game = games.get(gameId);
  if (!game) {
    return res.status(404).json({
      error: 'Game not found. Create a new game first.'
    });
  }
  
  // Create score entry
  const scoreEntry = {
    id: crypto.randomUUID(),
    gameId,
    playerName: playerName.trim().substring(0, 50),
    moves,
    timeSeconds: timeSeconds || null,
    matchedPairs: matchedPairs || 0,
    pairCount: game.pairCount,
    submittedAt: new Date().toISOString()
  };
  
  // Store score
  scores.push(scoreEntry);
  
  // Calculate rank (lower moves = better)
  const rank = scores
    .filter(s => s.pairCount === game.pairCount)
    .sort((a, b) => a.moves - b.moves)
    .findIndex(s => s.id === scoreEntry.id) + 1;
  
  res.json({
    message: 'Score submitted successfully',
    score: scoreEntry,
    rank,
    totalScores: scores.filter(s => s.pairCount === game.pairCount).length
  });
});

/**
 * GET /api/game/leaderboard
 * Get top scores (optional bonus endpoint)
 */
app.get('/api/game/leaderboard', (req, res) => {
  const { pairCount, limit = 10 } = req.query;
  
  let leaderboard = [...scores];
  
  // Filter by pair count if specified
  if (pairCount) {
    leaderboard = leaderboard.filter(s => s.pairCount === parseInt(pairCount));
  }
  
  // Sort by moves (ascending) then by time (ascending)
  leaderboard.sort((a, b) => {
    if (a.moves !== b.moves) return a.moves - b.moves;
    return (a.timeSeconds || 999999) - (b.timeSeconds || 999999);
  });
  
  // Limit results
  leaderboard = leaderboard.slice(0, parseInt(limit));
  
  res.json({
    leaderboard,
    total: scores.length
  });
});

/**
 * GET /api/game/stats
 * Get server statistics
 */
app.get('/api/game/stats', (req, res) => {
  res.json({
    totalGames: games.size,
    totalScores: scores.length,
    averageMoves: scores.length > 0 
      ? (scores.reduce((sum, s) => sum + s.moves, 0) / scores.length).toFixed(2)
      : 0
  });
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Memory Game API server running on http://localhost:${PORT}`);
  console.log(`API endpoints:`);
  console.log(`  POST /api/game/new - Create new game`);
  console.log(`  POST /api/game/score - Submit score`);
  console.log(`  GET  /api/game/leaderboard - View leaderboard`);
  console.log(`  GET  /api/game/stats - View statistics`);
  console.log(`  GET  /health - Health check`);
});

module.exports = app;
