const React = require('react');

/**
 * Controls - Game controls and stats display
 * @param {Number} moves - Current move count
 * @param {Number} matchedPairs - Number of matched pairs
 * @param {Boolean} gameOver - Whether game is complete
 * @param {Function} onNewGame - New game handler
 */
function Controls({ moves, matchedPairs, gameOver, onNewGame }) {
  return (
    <div className="controls">
      <div className="stats">
        <div className="stat">
          <span className="stat-label">Moves:</span>
          <span className="stat-value">{moves}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Matched:</span>
          <span className="stat-value">{matchedPairs}</span>
        </div>
        {gameOver && (
          <div className="game-over">
            🎉 You Won in {moves} moves!
          </div>
        )}
      </div>
      <button className="btn-new-game" onClick={onNewGame}>
        New Game
      </button>
    </div>
  );
}

module.exports = Controls;
