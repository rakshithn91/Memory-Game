const React = require('react');
const Card = require('./Card');

/**
 * Board - Card grid component
 * @param {Array} cards - Array of card objects
 * @param {Function} onFlip - Card flip handler
 * @param {Boolean} disabled - Whether flipping is disabled
 */
function Board({ cards, onFlip, disabled = false }) {
  return (
    <div className="board">
      {cards.map(card => (
        <Card
          key={card.id}
          card={card}
          onFlip={onFlip}
          disabled={disabled}
        />
      ))}
    </div>
  );
}

module.exports = Board;
