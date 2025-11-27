const { useState, useCallback } = require('react');

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

/**
 * React hook for Memory Game API integration
 * @returns {Object} API methods and state
 */
function useGameAPI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentGameId, setCurrentGameId] = useState(null);

  /**
   * Create new game session
   */
  const createGame = useCallback(async (pairCount = 8) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/game/new`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pairCount })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      
      const data = await response.json();
      setCurrentGameId(data.gameId);
      return data;
      
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Submit score
   */
  const submitScore = useCallback(async ({ playerName, moves, timeSeconds, matchedPairs }) => {
    if (!currentGameId) {
      throw new Error('No active game. Create a game first.');
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/game/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: currentGameId,
          playerName,
          moves,
          timeSeconds,
          matchedPairs
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error);
      }
      
      return await response.json();
      
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentGameId]);

  /**
   * Get leaderboard
   */
  const getLeaderboard = useCallback(async (pairCount = null, limit = 10) => {
    setLoading(true);
    setError(null);
    
    try {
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
      
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Get server stats
   */
  const getStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/game/stats`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }
      
      return await response.json();
      
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    // State
    loading,
    error,
    currentGameId,
    
    // Methods
    createGame,
    submitScore,
    getLeaderboard,
    getStats
  };
}

module.exports = { useGameAPI };
module.exports.default = useGameAPI;
