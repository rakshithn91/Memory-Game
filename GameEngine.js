/**
 * GameEngine - Standalone memory card game logic module
 * Framework-free, returns plain JSON state objects
 */

class GameEngine {
  constructor() {
    this.cards = [];
    this.flippedCards = [];
    this.matchedPairs = [];
    this.moves = 0;
    this.gameStarted = false;
    this.gameOver = false;
    this.lastMatchResult = null; // 'match', 'mismatch', or null
    this.seed = null; // Optional seed for reproducible shuffles
  }

  /**
   * Initialize and start a new game
   * @param {number} pairCount - Number of card pairs (default: 8)
   * @param {number} seed - Optional seed for reproducible shuffle
   */
  start(pairCount = 8, seed = null) {
    this.seed = seed;
    this.cards = this._createDeck(pairCount);
    this.flippedCards = [];
    this.matchedPairs = [];
    this.moves = 0;
    this.gameStarted = true;
    this.gameOver = false;
    this.lastMatchResult = null;
    return this.getState();
  }

  /**
   * Create and shuffle a deck of card pairs
   * @param {number} pairCount - Number of pairs to create
   * @returns {Array} Shuffled deck
   */
  _createDeck(pairCount) {
    const deck = [];
    // Create pairs with unique values
    for (let i = 0; i < pairCount; i++) {
      deck.push({ id: `card-${i}-a`, value: i, flipped: false, matched: false });
      deck.push({ id: `card-${i}-b`, value: i, flipped: false, matched: false });
    }
    return this._shuffle(deck);
  }

  /**
   * Seeded random number generator (simple LCG)
   * @param {number} seed - Seed value
   * @returns {function} Random function
   */
  _seededRandom(seed) {
    let value = seed;
    return () => {
      value = (value * 9301 + 49297) % 233280;
      return value / 233280;
    };
  }

  /**
   * Fisher-Yates shuffle algorithm (with optional seed)
   * @param {Array} array - Array to shuffle
   * @returns {Array} Shuffled array
   */
  _shuffle(array) {
    const shuffled = [...array];
    const random = this.seed ? this._seededRandom(this.seed) : Math.random;
    
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Flip a card and handle matching logic
   * @param {string} cardId - ID of the card to flip
   * @returns {Object} Current game state
   */
  flip(cardId) {
    if (!this.gameStarted || this.gameOver) {
      return this.getState();
    }

    const card = this.cards.find(c => c.id === cardId);
    
    // Ignore invalid cards, already matched, or already flipped cards
    if (!card || card.matched || card.flipped) {
      return this.getState();
    }

    // Can't flip more than 2 cards at once
    if (this.flippedCards.length >= 2) {
      return this.getState();
    }

    // Flip the card
    card.flipped = true;
    this.flippedCards.push(card);

    // Check for match when two cards are flipped
    if (this.flippedCards.length === 2) {
      this.moves++;
      
      const [first, second] = this.flippedCards;
      
      if (first.value === second.value) {
        // Match found
        this.lastMatchResult = 'match';
        first.matched = true;
        second.matched = true;
        this.matchedPairs.push(first.value);
        this.flippedCards = [];
        
        // Check for game over
        if (this.matchedPairs.length === this.cards.length / 2) {
          this.gameOver = true;
        }
      } else {
        // Mismatch
        this.lastMatchResult = 'mismatch';
      }
      // If no match, cards will be unflipped by the UI after a delay
      // The UI should call resetFlippedCards() after showing the mismatch
    }

    return this.getState();
  }

  /**
   * Reset flipped cards that don't match (called externally after delay)
   */
  resetFlippedCards() {
    this.flippedCards.forEach(card => {
      if (!card.matched) {
        card.flipped = false;
      }
    });
    this.flippedCards = [];
    this.lastMatchResult = null;
    return this.getState();
  }

  /**
   * Get current game state as plain JSON
   * @returns {Object} Game state
   */
  getState() {
    return {
      cards: this.cards.map(card => ({
        id: card.id,
        value: card.value,
        flipped: card.flipped,
        matched: card.matched
      })),
      moves: this.moves,
      gameStarted: this.gameStarted,
      gameOver: this.gameOver,
      flippedCount: this.flippedCards.length,
      matchedPairs: this.matchedPairs.length,
      isMatching: this.lastMatchResult === 'match',
      isMismatched: this.lastMatchResult === 'mismatch'
    };
  }

  /**
   * Reset the game to initial state
   * @returns {Object} Initial game state
   */
  reset() {
    this.cards = [];
    this.flippedCards = [];
    this.matchedPairs = [];
    this.moves = 0;
    this.gameStarted = false;
    this.gameOver = false;
    this.lastMatchResult = null;
    return this.getState();
  }
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameEngine;
}
