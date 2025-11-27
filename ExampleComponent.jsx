import React, { useEffect, useState } from 'react';
import { useGameEngine } from './useGameEngine';

/**
 * Example component demonstrating useGameEngine hook
 * This is NOT a complete UI - just shows hook integration
 */
function MemoryGameExample() {
  const { state, flip, clearFlipped, reset, start } = useGameEngine(8);
  const [canFlip, setCanFlip] = useState(true);

  // Auto-clear mismatched cards after 1 second
  useEffect(() => {
    if (state.isMismatched) {
      setCanFlip(false);
      const timer = setTimeout(() => {
        clearFlipped();
        setCanFlip(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.isMismatched, clearFlipped]);

  const handleCardClick = (cardId) => {
    if (!canFlip) return;
    flip(cardId);
  };

  const handleNewGame = () => {
    setCanFlip(true);
    reset();
  };

  const handleDifficultyChange = (pairs) => {
    setCanFlip(true);
    start(pairs);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Memory Game</h1>
      
      {/* Game Stats */}
      <div style={{ margin: '20px 0' }}>
        <div>Moves: {state.moves}</div>
        <div>Matched Pairs: {state.matchedPairs}</div>
        <div>Status: {state.gameOver ? '🎉 You Won!' : 'Playing'}</div>
      </div>

      {/* Controls */}
      <div style={{ marginBottom: '20px' }}>
        <button onClick={handleNewGame}>New Game</button>
        <button onClick={() => handleDifficultyChange(6)}>Easy (6 pairs)</button>
        <button onClick={() => handleDifficultyChange(8)}>Medium (8 pairs)</button>
        <button onClick={() => handleDifficultyChange(10)}>Hard (10 pairs)</button>
      </div>

      {/* Card Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 100px)',
        gap: '10px'
      }}>
        {state.cards.map(card => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            disabled={card.matched || (card.flipped && !canFlip)}
            style={{
              width: '100px',
              height: '100px',
              fontSize: '24px',
              cursor: card.matched ? 'default' : 'pointer',
              backgroundColor: card.matched ? '#4CAF50' : card.flipped ? '#2196F3' : '#f0f0f0',
              color: (card.flipped || card.matched) ? 'white' : 'black',
              border: '2px solid #333',
              borderRadius: '4px'
            }}
          >
            {card.flipped || card.matched ? card.value : '?'}
          </button>
        ))}
      </div>
    </div>
  );
}

export default MemoryGameExample;
