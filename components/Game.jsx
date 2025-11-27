const React = require('react');
const { useState, useEffect } = React;
const { useGameEngine } = require('../useGameEngine');
const Board = require('./Board');
const Controls = require('./Controls');

/**
 * Game - Main game component integrating all parts
 * @param {Number} pairCount - Number of card pairs (default: 8)
 */
function Game({ pairCount = 8 }) {
  const { state, flip, clearFlipped, start } = useGameEngine(pairCount);
  const [canFlip, setCanFlip] = useState(true);

  // Auto-clear mismatched cards after delay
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

  const handleNewGame = () => {
    setCanFlip(true);
    start(pairCount);
  };

  return (
    <div className="game">
      <h1 className="game-title">Memory Game</h1>
      
      <Controls
        moves={state.moves}
        matchedPairs={state.matchedPairs}
        gameOver={state.gameOver}
        onNewGame={handleNewGame}
      />
      
      <Board
        cards={state.cards}
        onFlip={flip}
        disabled={!canFlip}
      />
    </div>
  );
}

module.exports = Game;
