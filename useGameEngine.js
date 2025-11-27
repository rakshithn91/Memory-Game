const { useState, useCallback, useRef, useEffect } = require('react');
const GameEngine = require('./GameEngine.js');

/**
 * React hook that wraps GameEngine module
 * @param {number} pairCount - Number of card pairs (default: 8)
 * @returns {Object} Game state and control methods
 */
function useGameEngine(pairCount = 8) {
  // Use ref to maintain single engine instance across renders
  const engineRef = useRef(null);
  
  // Initialize engine once
  if (!engineRef.current) {
    engineRef.current = new GameEngine();
  }

  // React state holds engine state for component updates
  const [gameState, setGameState] = useState(() => 
    engineRef.current.getState()
  );

  // Auto-start game on mount with specified pair count
  useEffect(() => {
    const state = engineRef.current.start(pairCount);
    setGameState(state);
  }, [pairCount]);

  /**
   * Flip a card by ID
   * @param {string} cardId - Card identifier
   */
  const flip = useCallback((cardId) => {
    const newState = engineRef.current.flip(cardId);
    setGameState(newState);
    return newState;
  }, []);

  /**
   * Clear flipped cards that didn't match
   * Call after showing mismatch to user
   */
  const clearFlipped = useCallback(() => {
    const newState = engineRef.current.resetFlippedCards();
    setGameState(newState);
    return newState;
  }, []);

  /**
   * Reset game to initial state
   */
  const reset = useCallback(() => {
    const newState = engineRef.current.reset();
    setGameState(newState);
    return newState;
  }, []);

  /**
   * Start new game with specified pair count and optional seed
   * @param {number} pairs - Number of card pairs
   * @param {number} seed - Optional seed for reproducible shuffle
   */
  const start = useCallback((pairs = pairCount, seed = null) => {
    const newState = engineRef.current.start(pairs, seed);
    setGameState(newState);
    return newState;
  }, [pairCount]);

  return {
    // Current game state
    state: gameState,
    
    // Control methods
    flip,
    clearFlipped,
    reset,
    start
  };
}

// Export for CommonJS and ES modules
module.exports = { useGameEngine };
module.exports.default = useGameEngine;
