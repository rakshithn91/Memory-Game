/**
 * API Client for Memory Game Backend
 * Simple wrapper for API calls
 */

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3001';

class GameAPIClient {
  /**
   * Create a new game session
   * @param {number} pairCount - Number of card pairs (2-20)
   * @returns {Promise<Object>} Game configuration with gameId and seed
   */
  async createGame(pairCount = 8) {
    const response = await fetch(`${API_BASE_URL}/api/game/new`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pairCount })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create game');
    }
    
    return response.json();
  }

  /**
   * Submit score for completed game
   * @param {Object} scoreData - Score submission data
   * @returns {Promise<Object>} Score entry with rank
   */
  async submitScore({ gameId, playerName, moves, timeSeconds, matchedPairs }) {
    const response = await fetch(`${API_BASE_URL}/api/game/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameId,
        playerName,
        moves,
        timeSeconds,
        matchedPairs
      })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to submit score');
    }
    
    return response.json();
  }

  /**
   * Get leaderboard
   * @param {number} pairCount - Filter by pair count
   * @param {number} limit - Number of results
   * @returns {Promise<Array>} Leaderboard entries
   */
  async getLeaderboard(pairCount = null, limit = 10) {
    const params = new URLSearchParams();
    if (pairCount) params.append('pairCount', pairCount);
    params.append('limit', limit);
    
    const response = await fetch(
      `${API_BASE_URL}/api/game/leaderboard?${params}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch leaderboard');
    }
    
    const data = await response.json();
    return data.leaderboard;
  }

  /**
   * Get server statistics
   * @returns {Promise<Object>} Server stats
   */
  async getStats() {
    const response = await fetch(`${API_BASE_URL}/api/game/stats`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch stats');
    }
    
    return response.json();
  }

  /**
   * Health check
   * @returns {Promise<boolean>} Server health status
   */
  async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      return data.status === 'ok';
    } catch (error) {
      return false;
    }
  }
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameAPIClient;
}

// Usage example
if (require.main === module) {
  const client = new GameAPIClient();
  
  (async () => {
    try {
      console.log('Creating new game...');
      const game = await client.createGame(8);
      console.log('Game created:', game);
      
      console.log('\nSubmitting score...');
      const score = await client.submitScore({
        gameId: game.gameId,
        playerName: 'TestPlayer',
        moves: 25,
        timeSeconds: 90,
        matchedPairs: 8
      });
      console.log('Score submitted:', score);
      
      console.log('\nFetching leaderboard...');
      const leaderboard = await client.getLeaderboard(8, 5);
      console.log('Leaderboard:', leaderboard);
      
      console.log('\nFetching stats...');
      const stats = await client.getStats();
      console.log('Stats:', stats);
      
    } catch (error) {
      console.error('Error:', error.message);
    }
  })();
}
