/**
 * Jest test suite for GameEngine
 * Run with: npm test
 */

const GameEngine = require('./GameEngine.js');

describe('GameEngine', () => {
  let engine;

  beforeEach(() => {
    engine = new GameEngine();
  });

  describe('Deck Creation and Length', () => {
    test('should create correct number of cards for given pair count', () => {
      const state = engine.start(4);
      expect(state.cards).toHaveLength(8); // 4 pairs = 8 cards
    });

    test('should create correct number of cards for different pair counts', () => {
      expect(engine.start(6).cards).toHaveLength(12);
      expect(engine.start(8).cards).toHaveLength(16);
      expect(engine.start(10).cards).toHaveLength(20);
    });

    test('should create exactly two cards per value', () => {
      const state = engine.start(5);
      const valueCounts = {};
      
      state.cards.forEach(card => {
        valueCounts[card.value] = (valueCounts[card.value] || 0) + 1;
      });

      Object.values(valueCounts).forEach(count => {
        expect(count).toBe(2);
      });
    });

    test('should assign unique IDs to all cards', () => {
      const state = engine.start(6);
      const ids = state.cards.map(c => c.id);
      const uniqueIds = new Set(ids);
      
      expect(uniqueIds.size).toBe(ids.length);
    });
  });

  describe('Matching Logic', () => {
    test('should detect matching cards correctly', () => {
      engine.start(4);
      const state = engine.getState();
      
      // Find a matching pair
      const firstCard = state.cards[0];
      const matchingCard = state.cards.find(
        c => c.value === firstCard.value && c.id !== firstCard.id
      );

      // Flip both cards
      engine.flip(firstCard.id);
      const resultState = engine.flip(matchingCard.id);

      expect(resultState.isMatching).toBe(true);
      expect(resultState.matchedPairs).toBe(1);
      expect(resultState.moves).toBe(1);
    });

    test('should mark matched cards as matched and flipped', () => {
      engine.start(3);
      const cards = engine.getState().cards;
      
      const pair = cards.filter(c => c.value === 0);
      engine.flip(pair[0].id);
      engine.flip(pair[1].id);
      
      const state = engine.getState();
      const matchedCards = state.cards.filter(c => c.value === 0);
      
      matchedCards.forEach(card => {
        expect(card.matched).toBe(true);
        expect(card.flipped).toBe(true);
      });
    });

    test('should clear flipped cards array after match', () => {
      engine.start(4);
      const cards = engine.getState().cards;
      
      const pair = cards.filter(c => c.value === 1);
      engine.flip(pair[0].id);
      const state = engine.flip(pair[1].id);
      
      expect(state.flippedCount).toBe(0);
    });

    test('should prevent flipping already matched cards', () => {
      engine.start(3);
      const cards = engine.getState().cards;
      
      // Match a pair
      const pair = cards.filter(c => c.value === 0);
      engine.flip(pair[0].id);
      engine.flip(pair[1].id);
      
      const movesBefore = engine.getState().moves;
      
      // Try to flip matched card again
      engine.flip(pair[0].id);
      
      expect(engine.getState().moves).toBe(movesBefore);
    });
  });

  describe('Non-Match Behavior', () => {
    test('should detect non-matching cards', () => {
      engine.start(4);
      const cards = engine.getState().cards;
      
      // Find two non-matching cards
      const firstCard = cards[0];
      const nonMatchingCard = cards.find(c => c.value !== firstCard.value);

      engine.flip(firstCard.id);
      const state = engine.flip(nonMatchingCard.id);

      expect(state.isMismatched).toBe(true);
      expect(state.isMatching).toBe(false);
    });

    test('should keep non-matching cards flipped until reset', () => {
      engine.start(4);
      const cards = engine.getState().cards;
      
      const card1 = cards.find(c => c.value === 0);
      const card2 = cards.find(c => c.value === 1);

      engine.flip(card1.id);
      engine.flip(card2.id);
      
      const state = engine.getState();
      const flippedCards = state.cards.filter(c => c.flipped && !c.matched);
      
      expect(flippedCards).toHaveLength(2);
      expect(state.matchedPairs).toBe(0);
    });

    test('should unflip non-matching cards when resetFlippedCards is called', () => {
      engine.start(4);
      const cards = engine.getState().cards;
      
      const card1 = cards.find(c => c.value === 0);
      const card2 = cards.find(c => c.value === 1);

      engine.flip(card1.id);
      engine.flip(card2.id);
      
      const state = engine.resetFlippedCards();
      const flippedCards = state.cards.filter(c => c.flipped && !c.matched);
      
      expect(flippedCards).toHaveLength(0);
      expect(state.flippedCount).toBe(0);
    });

    test('should increment move counter for non-matches', () => {
      engine.start(4);
      const cards = engine.getState().cards;
      
      const card1 = cards.find(c => c.value === 0);
      const card2 = cards.find(c => c.value === 1);

      engine.flip(card1.id);
      engine.flip(card2.id);
      
      expect(engine.getState().moves).toBe(1);
    });

    test('should not allow flipping more than 2 cards at once', () => {
      engine.start(4);
      const cards = engine.getState().cards;
      
      engine.flip(cards[0].id);
      engine.flip(cards[1].id);
      
      const movesBefore = engine.getState().moves;
      
      // Try to flip third card
      engine.flip(cards[2].id);
      
      const state = engine.getState();
      expect(state.flippedCount).toBe(2);
      expect(state.moves).toBe(movesBefore);
    });
  });

  describe('Game Over Detection', () => {
    test('should detect game over when all pairs are matched', () => {
      engine.start(2); // Small game
      const cards = engine.getState().cards;
      
      // Match all pairs
      for (let i = 0; i < 2; i++) {
        const pair = cards.filter(c => c.value === i);
        engine.flip(pair[0].id);
        engine.flip(pair[1].id);
      }
      
      const state = engine.getState();
      expect(state.gameOver).toBe(true);
      expect(state.matchedPairs).toBe(2);
    });

    test('should not be game over when pairs remain unmatched', () => {
      engine.start(3);
      const cards = engine.getState().cards;
      
      // Match only one pair
      const pair = cards.filter(c => c.value === 0);
      engine.flip(pair[0].id);
      engine.flip(pair[1].id);
      
      const state = engine.getState();
      expect(state.gameOver).toBe(false);
    });

    test('should track correct number of matched pairs', () => {
      engine.start(4);
      const cards = engine.getState().cards;
      
      // Match two pairs
      for (let i = 0; i < 2; i++) {
        const pair = cards.filter(c => c.value === i);
        engine.flip(pair[0].id);
        engine.flip(pair[1].id);
      }
      
      expect(engine.getState().matchedPairs).toBe(2);
      expect(engine.getState().gameOver).toBe(false);
    });
  });

  describe('Game State and Reset', () => {
    test('should return correct initial state', () => {
      const state = engine.getState();
      
      expect(state.gameStarted).toBe(false);
      expect(state.gameOver).toBe(false);
      expect(state.moves).toBe(0);
      expect(state.cards).toHaveLength(0);
      expect(state.matchedPairs).toBe(0);
    });

    test('should reset game to initial state', () => {
      engine.start(4);
      engine.flip(engine.getState().cards[0].id);
      
      const state = engine.reset();
      
      expect(state.gameStarted).toBe(false);
      expect(state.gameOver).toBe(false);
      expect(state.moves).toBe(0);
      expect(state.cards).toHaveLength(0);
      expect(state.matchedPairs).toBe(0);
    });

    test('should set gameStarted to true after start', () => {
      const state = engine.start(4);
      expect(state.gameStarted).toBe(true);
    });
  });
});
