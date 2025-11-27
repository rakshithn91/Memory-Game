# useGameEngine React Hook

A React hook that wraps the GameEngine module with automatic state management and React re-renders.

## Installation

```bash
npm install react@^18.0.0
```

## Quick Start

```javascript
const { useGameEngine } = require('./useGameEngine');
// or
import { useGameEngine } from './useGameEngine';

function MyGame() {
  const { state, flip, clearFlipped, reset } = useGameEngine(8);
  
  return (
    <div>
      <div>Moves: {state.moves}</div>
      {state.cards.map(card => (
        <button key={card.id} onClick={() => flip(card.id)}>
          {card.flipped ? card.value : '?'}
        </button>
      ))}
    </div>
  );
}
```

## API Reference

### Hook Signature

```javascript
const { state, flip, clearFlipped, reset, start } = useGameEngine(pairCount);
```

### Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| pairCount | number | 8 | Number of card pairs (game starts automatically) |

### Return Value

| Property | Type | Description |
|----------|------|-------------|
| state | Object | Current game state (see State Structure below) |
| flip | Function | `(cardId: string) => state` - Flip a card |
| clearFlipped | Function | `() => state` - Clear non-matched flipped cards |
| reset | Function | `() => state` - Reset game to initial state |
| start | Function | `(pairs?: number) => state` - Start new game |

### State Structure

```typescript
{
  cards: Array<{
    id: string,
    value: number,
    flipped: boolean,
    matched: boolean
  }>,
  moves: number,
  gameStarted: boolean,
  gameOver: boolean,
  flippedCount: number,
  matchedPairs: number,
  isMatching: boolean,
  isMismatched: boolean
}
```

## Usage Patterns

### Basic Game with Auto-Clear

```javascript
function MemoryGame() {
  const { state, flip, clearFlipped } = useGameEngine(8);

  useEffect(() => {
    if (state.isMismatched) {
      const timer = setTimeout(clearFlipped, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.isMismatched, clearFlipped]);

  return (
    <div>
      {state.cards.map(card => (
        <Card key={card.id} card={card} onFlip={flip} />
      ))}
    </div>
  );
}
```

### With Difficulty Levels

```javascript
function GameWithDifficulty() {
  const { state, flip, start } = useGameEngine(8);

  return (
    <div>
      <button onClick={() => start(6)}>Easy</button>
      <button onClick={() => start(8)}>Medium</button>
      <button onClick={() => start(12)}>Hard</button>
      
      <GameBoard cards={state.cards} onFlip={flip} />
    </div>
  );
}
```

### With Flip Lockout

```javascript
function GameWithLockout() {
  const { state, flip, clearFlipped } = useGameEngine(6);
  const [canFlip, setCanFlip] = useState(true);

  useEffect(() => {
    if (state.isMismatched) {
      setCanFlip(false);
      setTimeout(() => {
        clearFlipped();
        setCanFlip(true);
      }, 1500);
    }
  }, [state.isMismatched, clearFlipped]);

  const handleFlip = (id) => {
    if (canFlip) flip(id);
  };

  return <GameBoard cards={state.cards} onFlip={handleFlip} />;
}
```

### Win Detection

```javascript
function GameWithWinScreen() {
  const { state, reset } = useGameEngine(8);

  if (state.gameOver) {
    return (
      <div>
        <h1>🎉 You Won!</h1>
        <p>Completed in {state.moves} moves</p>
        <button onClick={reset}>Play Again</button>
      </div>
    );
  }

  return <GameBoard state={state} />;
}
```

## Key Features

✅ **Auto-initialization** - Game starts on mount  
✅ **Reactive updates** - State changes trigger re-renders  
✅ **Stable references** - Methods wrapped in useCallback  
✅ **Single instance** - Engine persists across renders  
✅ **Framework-free core** - GameEngine usable outside React  

## Testing

The hook includes comprehensive tests covering:
- Initialization with different pair counts
- State updates after flips, matches, and resets
- Method return values
- Complete game flows
- Engine instance persistence

```bash
npm test useGameEngine.test.js
```

**Test Results**: 14/14 tests passing ✅

## Integration Notes

1. **Auto-start**: Game starts automatically when component mounts
2. **State synchronization**: React state stays in sync with GameEngine
3. **Performance**: useCallback prevents unnecessary re-renders
4. **Cleanup**: No manual cleanup needed - React handles it
5. **SSR compatible**: Safe for server-side rendering

## Common Patterns

### Preventing Rapid Clicks

```javascript
const [isAnimating, setIsAnimating] = useState(false);

const handleFlip = (id) => {
  if (isAnimating) return;
  flip(id);
};
```

### Score Tracking

```javascript
const bestScore = useRef(Infinity);

useEffect(() => {
  if (state.gameOver && state.moves < bestScore.current) {
    bestScore.current = state.moves;
  }
}, [state.gameOver, state.moves]);
```

### Custom Animations

```javascript
const [animatingCards, setAnimatingCards] = useState([]);

useEffect(() => {
  if (state.isMatching) {
    setAnimatingCards(state.cards.filter(c => c.matched));
    setTimeout(() => setAnimatingCards([]), 500);
  }
}, [state.isMatching]);
```

## Troubleshooting

**Q: Cards don't flip**  
A: Check that you're calling `flip(card.id)` with the card's ID string, not the card object.

**Q: Game doesn't update after flip**  
A: Ensure you're using the `state` from the hook return value, not storing it separately.

**Q: Mismatched cards don't reset**  
A: You need to call `clearFlipped()` manually, typically in a useEffect with a setTimeout.

## Files

- `useGameEngine.js` - Main hook implementation
- `useGameEngine.test.js` - Test suite (14 tests)
- `ExampleComponent.jsx` - Full example component
- `HOOK_USAGE.md` - Extended usage documentation

## See Also

- [GameEngine.js](./GameEngine.js) - Core game logic
- [GameEngine.test.js](./GameEngine.test.js) - Engine tests
- [README.md](./README.md) - Full project documentation
