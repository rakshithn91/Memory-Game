# React Components

Minimal presentational components for the memory game using the useGameEngine hook.

## Components

### Card
Individual card component with flip interaction.

```javascript
const Card = require('./Card');

<Card 
  card={{ id: 'card-1', value: 5, flipped: false, matched: false }}
  onFlip={(cardId) => console.log('Flipped:', cardId)}
  disabled={false}
/>
```

**Props:**
- `card` (Object) - Card data with `id`, `value`, `flipped`, `matched`
- `onFlip` (Function) - Called with card ID when clicked
- `disabled` (Boolean) - Prevents clicking when true

**States:**
- Hidden: Shows "?"
- Flipped: Shows card value with blue background
- Matched: Shows card value with green background

---

### Board
Grid container that renders all cards.

```javascript
const Board = require('./Board');

<Board 
  cards={gameState.cards}
  onFlip={(cardId) => flip(cardId)}
  disabled={false}
/>
```

**Props:**
- `cards` (Array) - Array of card objects
- `onFlip` (Function) - Card click handler
- `disabled` (Boolean, optional) - Disables all cards

**Layout:**
- 4-column grid by default
- Responsive: adjusts on mobile

---

### Controls
Game stats and control buttons.

```javascript
const Controls = require('./Controls');

<Controls 
  moves={5}
  matchedPairs={3}
  gameOver={false}
  onNewGame={() => startNewGame()}
/>
```

**Props:**
- `moves` (Number) - Current move count
- `matchedPairs` (Number) - Number of matched pairs
- `gameOver` (Boolean) - Whether game is complete
- `onNewGame` (Function) - New game button handler

**Features:**
- Displays real-time stats
- Shows win message when gameOver is true
- Single "New Game" button

---

### Game
Main component integrating all parts with game logic.

```javascript
const Game = require('./Game');

<Game pairCount={8} />
```

**Props:**
- `pairCount` (Number, optional) - Number of card pairs (default: 8)

**Features:**
- Uses useGameEngine hook for state management
- Auto-clears mismatched cards after 1 second
- Prevents flipping during mismatch animation
- Complete game flow out of the box

## Usage Example

```javascript
const React = require('react');
const ReactDOM = require('react-dom/client');
const Game = require('./components/Game');

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Game pairCount={8} />);
```

## Styling

Include the CSS file for minimal styling:

```html
<link rel="stylesheet" href="components/styles.css">
```

**CSS Classes:**
- `.game` - Main container
- `.game-title` - Title heading
- `.controls` - Stats and button container
- `.board` - Card grid
- `.card` - Individual card
- `.card-flipped` - Flipped state
- `.card-matched` - Matched state

### Customization

Override CSS variables or classes for custom styling:

```css
.card {
  border-radius: 12px;
  font-size: 28px;
}

.card-matched {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

## Component Architecture

```
Game (Container)
├── Controls (Presentational)
│   ├── Stats Display
│   └── New Game Button
└── Board (Presentational)
    └── Card × N (Presentational)
```

**Separation of Concerns:**
- `Game.jsx` - Container with logic and useGameEngine hook
- `Controls.jsx` - Pure presentational, displays stats
- `Board.jsx` - Pure presentational, renders grid
- `Card.jsx` - Pure presentational, individual card UI

## Integration with useGameEngine

The `Game` component demonstrates full integration:

1. **Initialize**: `useGameEngine(pairCount)` starts game
2. **State binding**: `state` object provides all game data
3. **Actions**: `flip`, `clearFlipped`, `start` methods
4. **Auto-clear**: useEffect watches `state.isMismatched`
5. **UI updates**: React re-renders on state changes

```javascript
const { state, flip, clearFlipped, start } = useGameEngine(8);

// Auto-clear mismatched cards
useEffect(() => {
  if (state.isMismatched) {
    setCanFlip(false);
    setTimeout(() => {
      clearFlipped();
      setCanFlip(true);
    }, 1000);
  }
}, [state.isMismatched]);
```

## File Structure

```
components/
├── Card.jsx          - Individual card component
├── Board.jsx         - Card grid layout
├── Controls.jsx      - Stats and controls
├── Game.jsx          - Main game container
├── styles.css        - Minimal styling
├── index.js          - Component exports
├── Card.test.js      - Card tests (7 tests)
├── Board.test.js     - Board tests (4 tests)
├── Controls.test.js  - Controls tests (6 tests)
└── README.md         - This file
```

## Props Reference Table

| Component | Prop | Type | Required | Default | Description |
|-----------|------|------|----------|---------|-------------|
| Card | card | Object | Yes | - | Card data object |
| Card | onFlip | Function | Yes | - | Click handler |
| Card | disabled | Boolean | No | false | Disable clicking |
| Board | cards | Array | Yes | - | Array of cards |
| Board | onFlip | Function | Yes | - | Card click handler |
| Board | disabled | Boolean | No | false | Disable all cards |
| Controls | moves | Number | Yes | - | Move count |
| Controls | matchedPairs | Number | Yes | - | Matched pairs count |
| Controls | gameOver | Boolean | Yes | - | Game complete flag |
| Controls | onNewGame | Function | Yes | - | New game handler |
| Game | pairCount | Number | No | 8 | Number of card pairs |

## Accessibility

All components include basic accessibility features:

- **Semantic HTML**: Uses proper button elements
- **ARIA labels**: Cards have descriptive labels
- **Keyboard navigation**: All interactive elements focusable
- **Visual feedback**: Clear hover and active states
- **Color contrast**: Meets WCAG AA standards

## Performance

- **Memoization**: Functions wrapped in useCallback
- **Minimal re-renders**: Only affected components update
- **Small bundle**: ~3KB minified (components only)
- **No dependencies**: Uses only React built-ins

## Browser Support

- Chrome/Edge: Last 2 versions
- Firefox: Last 2 versions
- Safari: Last 2 versions
- Mobile browsers: iOS 12+, Android 8+

## Next Steps

To enhance these components:

1. Add animations (CSS transitions or Framer Motion)
2. Add sound effects on flip/match
3. Add difficulty selector
4. Add timer/leaderboard
5. Add themes/custom card designs
6. Add multiplayer support
