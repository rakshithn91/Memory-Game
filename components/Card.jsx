const React = require('react');

/**
 * Card - Individual card component
 * @param {Object} card - Card data {id, value, flipped, matched}
 * @param {Function} onFlip - Click handler
 * @param {Boolean} disabled - Whether card is clickable
 */
function Card({ card, onFlip, disabled }) {
  const handleClick = () => {
    if (!disabled && !card.matched && !card.flipped) {
      onFlip(card.id);
    }
  };

  // Determine card state classes
  const getCardClass = () => {
    if (card.matched) return 'card card-matched';
    if (card.flipped) return 'card card-flipped';
    return 'card';
  };

  return (
    <button
      className={getCardClass()}
      onClick={handleClick}
      disabled={disabled || card.matched}
      aria-label={card.flipped || card.matched ? `Card ${card.value}` : 'Hidden card'}
    >
      {card.flipped || card.matched ? card.value : '?'}
    </button>
  );
}

module.exports = Card;
