/**
 * Server API endpoint tests
 * Run with: npm test server.test.js
 */

const request = require('supertest');
const app = require('./server');

describe('Memory Game API', () => {
  let gameId;

  describe('POST /api/game/new', () => {
    test('should create new game with default pair count', async () => {
      const response = await request(app)
        .post('/api/game/new')
        .send({});
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('gameId');
      expect(response.body).toHaveProperty('seed');
      expect(response.body.pairCount).toBe(8);
      
      gameId = response.body.gameId;
    });

    test('should create new game with custom pair count', async () => {
      const response = await request(app)
        .post('/api/game/new')
        .send({ pairCount: 10 });
      
      expect(response.status).toBe(200);
      expect(response.body.pairCount).toBe(10);
    });

    test('should reject invalid pair count (too low)', async () => {
      const response = await request(app)
        .post('/api/game/new')
        .send({ pairCount: 1 });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should reject invalid pair count (too high)', async () => {
      const response = await request(app)
        .post('/api/game/new')
        .send({ pairCount: 25 });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('POST /api/game/score', () => {
    beforeAll(async () => {
      // Create a game for score submission tests
      const response = await request(app)
        .post('/api/game/new')
        .send({ pairCount: 8 });
      gameId = response.body.gameId;
    });

    test('should submit valid score', async () => {
      const response = await request(app)
        .post('/api/game/score')
        .send({
          gameId,
          playerName: 'TestPlayer',
          moves: 30,
          timeSeconds: 120,
          matchedPairs: 8
        });
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('score');
      expect(response.body).toHaveProperty('rank');
      expect(response.body.score.playerName).toBe('TestPlayer');
      expect(response.body.score.moves).toBe(30);
    });

    test('should reject score without gameId', async () => {
      const response = await request(app)
        .post('/api/game/score')
        .send({
          playerName: 'TestPlayer',
          moves: 30
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should reject score without playerName', async () => {
      const response = await request(app)
        .post('/api/game/score')
        .send({
          gameId,
          moves: 30
        });
      
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should reject score with invalid gameId', async () => {
      const response = await request(app)
        .post('/api/game/score')
        .send({
          gameId: 'invalid-game-id',
          playerName: 'TestPlayer',
          moves: 30
        });
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    test('should truncate long player names', async () => {
      const longName = 'A'.repeat(100);
      const response = await request(app)
        .post('/api/game/score')
        .send({
          gameId,
          playerName: longName,
          moves: 25
        });
      
      expect(response.status).toBe(200);
      expect(response.body.score.playerName.length).toBeLessThanOrEqual(50);
    });
  });

  describe('GET /api/game/leaderboard', () => {
    test('should return leaderboard', async () => {
      const response = await request(app)
        .get('/api/game/leaderboard');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('leaderboard');
      expect(response.body).toHaveProperty('total');
      expect(Array.isArray(response.body.leaderboard)).toBe(true);
    });

    test('should filter by pair count', async () => {
      const response = await request(app)
        .get('/api/game/leaderboard?pairCount=8');
      
      expect(response.status).toBe(200);
      response.body.leaderboard.forEach(entry => {
        expect(entry.pairCount).toBe(8);
      });
    });

    test('should limit results', async () => {
      const response = await request(app)
        .get('/api/game/leaderboard?limit=2');
      
      expect(response.status).toBe(200);
      expect(response.body.leaderboard.length).toBeLessThanOrEqual(2);
    });
  });

  describe('GET /api/game/stats', () => {
    test('should return server statistics', async () => {
      const response = await request(app)
        .get('/api/game/stats');
      
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('totalGames');
      expect(response.body).toHaveProperty('totalScores');
      expect(response.body).toHaveProperty('averageMoves');
    });
  });

  describe('GET /health', () => {
    test('should return health status', async () => {
      const response = await request(app)
        .get('/health');
      
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('Error handling', () => {
    test('should return 404 for invalid endpoint', async () => {
      const response = await request(app)
        .get('/api/invalid');
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });
});
