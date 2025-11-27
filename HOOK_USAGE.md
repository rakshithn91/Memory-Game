# useGameEngine Hook - Usage Guide

A React hook that wraps the GameEngine module with automatic state management and React updates.

## API

```javascript
const { state, flip, clearFlipped, reset, start } = useGameEngine(pairCount);
```

### Parameters

- **pairCount** (optional, default: 8) - Number of card pairs to create

### Returns

Object containing:

- **state** - Current game state (auto-updates React on changes)
- **flip(cardId)** - Flip a card by ID
- **clearFlipped()** - Clear non-matched flipped cards
- **reset()** - Reset game to initial state
- **start(pairs)** - Start new game with optional pair count

## State Object

```javascript
{
  cards: Array,           // Card data with id, value, flipped, matched
  moves: Number,          // Move counter
  gameStarted: Boolean,   // Game initialized flag
  gameOver: Boolean,      // All pairs matched flag
  flippedCount: Number,   // Currently flipped cards
  matchedPairs: Number,   // Number of matched pairs
  isMatching: Boolean,    // Last flip was a match
  isMismatched: Boolean   // Last flip was a mismatch
}
```

## Basic Example

```javascript
import React, { useEffect } from 'react';
import { useGameEngine } from './useGameEngine';

function MemoryGame() {
  const { state, flip, clearFlipped, reset } = useGameEngine(8);

  // Auto-clear mismatched cards after delay
  useEffect(() => {
    if (state.isMismatched) {
      const timer = setTimeout(() => {
        clearFlipped();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.isMismatched, clearFlipped]);

  return (
    <div>
      <div>Moves: {state.moves}</div>
      <div>Matched: {state.matchedPairs}</div>
      
      {state.gameOver && <div>You Won!</div>}
      
      <button onClick={reset}>New Game</button>
      
      <div className="grid">
        {state.cards.map(card => (
          <button
            key={card.id}
            onClick={() => flip(card.id)}
            disabled={card.matched || card.flipped}
          >
            {card.flipped || card.matched ? card.value : '?'}
          </button>
        ))}
      </div>
    </div>
  );
}
```

## Advanced Example with Auto-Clear

```javascript
function GameWithAutoHide() {
  const { state, flip, clearFlipped, start } = useGameEngine(6);
  const [canFlip, setCanFlip] = useState(true);

  // Handle mismatch with delay
  useEffect(() => {
    if (state.isMismatched) {
      setCanFlip(false);
      const timer = setTimeout(() => {
        clearFlipped();
        setCanFlip(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.isMismatched, clearFlipped]);

  const handleFlip = (cardId) => {
    if (!canFlip) return;
    flip(cardId);
  };

  return (
    <div>
      <button onClick={() => start(8)}>Easy (8 pairs)</button>
      <button onClick={() => start(12)}>Hard (12 pairs)</button>
      
      <div>
        {state.cards.map(card => (
          <Card
            key={card.id}
            card={card}
            onClick={() => handleFlip(card.id)}
            disabled={!canFlip}
          />
        ))}
      </div>
    </div>
  );
}
```

## Testing Your Components

```javascript
import { renderHook, act } from '@testing-library/react';
import { useGameEngine } from './useGameEngine';

test('game logic works', () => {
  const { result } = renderHook(() => useGameEngine(4));
  
  act(() => {
    result.current.flip(result.current.state.cards[0].id);
  });
  
  expect(result.current.state.flippedCount).toBe(1);
});
```

## Key Features

✅ **Auto-initialization** - Game starts automatically on mount  
✅ **Reactive state** - React components re-render on engine changes  
✅ **Persistent instance** - Single engine instance across renders  
✅ **Memoized callbacks** - Stable function references  
✅ **Clean API** - Simple methods matching game actions

## Typical Workflow

1. **Mount**: Hook auto-starts game with specified pairs
2. **User flips card**: Call `flip(cardId)`
3. **Check state**: Use `state.isMatching` or `state.isMismatched`
4. **Handle mismatch**: If mismatched, wait then call `clearFlipped()`
5. **Game over**: Check `state.gameOver` to show win message
6. **Restart**: Call `reset()` or `start(newPairCount)`

## Why This Hook?

- **Separation of concerns**: Logic in GameEngine, React integration in hook
- **Framework-free core**: GameEngine can be used outside React
- **Type-safe state**: Single source of truth via GameEngine
- **Testable**: Both engine and hook can be tested independently
- **Performance**: useCallback prevents unnecessary re-renders
