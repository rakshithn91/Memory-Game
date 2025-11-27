/**
 * Jest tests for useGameEngine hook
 * Run with: npm test useGameEngine.test.js
 */

const { renderHook, act } = require('@testing-library/react');
const { useGameEngine } = require('./useGameEngine');

describe('useGameEngine', () => {
  describe('Initialization', () => {
    test('should initialize with default pair count', () => {
      const { result } = renderHook(() => useGameEngine());
      
      expect(result.current.state.gameStarted).toBe(true);
      expect(result.current.state.cards).toHaveLength(16); // 8 pairs default
      expect(result.current.state.moves).toBe(0);
    });

    test('should initialize with custom pair count', () => {
      const { result } = renderHook(() => useGameEngine(6));
      
      expect(result.current.state.cards).toHaveLength(12); // 6 pairs
      expect(result.current.state.gameStarted).toBe(true);
    });

    test('should provide all required methods', () => {
      const { result } = renderHook(() => useGameEngine());
      
      expect(typeof result.current.flip).toBe('function');
      expect(typeof result.current.clearFlipped).toBe('function');
      expect(typeof result.current.reset).toBe('function');
      expect(typeof result.current.start).toBe('function');
    });
  });

  describe('State Updates', () => {
    test('should update state after flip', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      const cardId = result.current.state.cards[0].id;
      
      act(() => {
        result.current.flip(cardId);
      });
      
      expect(result.current.state.flippedCount).toBe(1);
    });

    test('should update state after matching cards', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      const firstCard = result.current.state.cards[0];
      const matchingCard = result.current.state.cards.find(
        c => c.value === firstCard.value && c.id !== firstCard.id
      );
      
      act(() => {
        result.current.flip(firstCard.id);
        result.current.flip(matchingCard.id);
      });
      
      expect(result.current.state.isMatching).toBe(true);
      expect(result.current.state.matchedPairs).toBe(1);
      expect(result.current.state.moves).toBe(1);
    });

    test('should update state after clearFlipped', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      const card1 = result.current.state.cards.find(c => c.value === 0);
      const card2 = result.current.state.cards.find(c => c.value === 1);
      
      act(() => {
        result.current.flip(card1.id);
        result.current.flip(card2.id);
      });
      
      expect(result.current.state.isMismatched).toBe(true);
      
      act(() => {
        result.current.clearFlipped();
      });
      
      expect(result.current.state.flippedCount).toBe(0);
      expect(result.current.state.isMismatched).toBe(false);
    });

    test('should update state after reset', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      // Play some moves
      act(() => {
        result.current.flip(result.current.state.cards[0].id);
      });
      
      expect(result.current.state.flippedCount).toBe(1);
      
      act(() => {
        result.current.reset();
      });
      
      expect(result.current.state.gameStarted).toBe(false);
      expect(result.current.state.cards).toHaveLength(0);
      expect(result.current.state.moves).toBe(0);
    });
  });

  describe('Method Behavior', () => {
    test('flip should return new state', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      let returnedState;
      act(() => {
        returnedState = result.current.flip(result.current.state.cards[0].id);
      });
      
      expect(returnedState).toBeDefined();
      expect(returnedState.flippedCount).toBe(1);
    });

    test('clearFlipped should return new state', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      act(() => {
        const card1 = result.current.state.cards.find(c => c.value === 0);
        const card2 = result.current.state.cards.find(c => c.value === 1);
        result.current.flip(card1.id);
        result.current.flip(card2.id);
      });
      
      let returnedState;
      act(() => {
        returnedState = result.current.clearFlipped();
      });
      
      expect(returnedState).toBeDefined();
      expect(returnedState.flippedCount).toBe(0);
    });

    test('reset should return new state', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      let returnedState;
      act(() => {
        returnedState = result.current.reset();
      });
      
      expect(returnedState).toBeDefined();
      expect(returnedState.gameStarted).toBe(false);
    });

    test('start should restart game with new pair count', () => {
      const { result } = renderHook(() => useGameEngine(4));
      
      expect(result.current.state.cards).toHaveLength(8);
      
      act(() => {
        result.current.start(6);
      });
      
      expect(result.current.state.cards).toHaveLength(12);
      expect(result.current.state.gameStarted).toBe(true);
      expect(result.current.state.moves).toBe(0);
    });
  });

  describe('Game Flow', () => {
    test('should handle complete match sequence', () => {
      const { result } = renderHook(() => useGameEngine(2));
      
      const cards = result.current.state.cards;
      
      // Match first pair
      const pair1 = cards.filter(c => c.value === 0);
      act(() => {
        result.current.flip(pair1[0].id);
        result.current.flip(pair1[1].id);
      });
      
      expect(result.current.state.matchedPairs).toBe(1);
      expect(result.current.state.gameOver).toBe(false);
      
      // Match second pair
      const pair2 = cards.filter(c => c.value === 1);
      act(() => {
        result.current.flip(pair2[0].id);
        result.current.flip(pair2[1].id);
      });
      
      expect(result.current.state.matchedPairs).toBe(2);
      expect(result.current.state.gameOver).toBe(true);
    });

    test('should handle mismatch and clear sequence', () => {
      const { result } = renderHook(() => useGameEngine(3));
      
      const card1 = result.current.state.cards.find(c => c.value === 0);
      const card2 = result.current.state.cards.find(c => c.value === 1);
      
      // Flip non-matching cards
      act(() => {
        result.current.flip(card1.id);
        result.current.flip(card2.id);
      });
      
      expect(result.current.state.isMismatched).toBe(true);
      expect(result.current.state.moves).toBe(1);
      
      // Clear the mismatch
      act(() => {
        result.current.clearFlipped();
      });
      
      expect(result.current.state.isMismatched).toBe(false);
      expect(result.current.state.flippedCount).toBe(0);
      
      // Verify we can flip again
      const card3 = result.current.state.cards.find(c => c.value === 2);
      act(() => {
        result.current.flip(card3.id);
      });
      
      expect(result.current.state.flippedCount).toBe(1);
    });
  });

  describe('Engine Instance Persistence', () => {
    test('should maintain same engine instance across renders', () => {
      const { result, rerender } = renderHook(() => useGameEngine(4));
      
      const firstCardId = result.current.state.cards[0].id;
      
      act(() => {
        result.current.flip(firstCardId);
      });
      
      const movesBefore = result.current.state.moves;
      
      // Force re-render
      rerender();
      
      // State should persist
      const flippedCard = result.current.state.cards.find(c => c.id === firstCardId);
      expect(flippedCard.flipped).toBe(true);
      expect(result.current.state.moves).toBe(movesBefore);
    });
  });
});
