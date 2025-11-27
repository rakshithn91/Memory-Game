/**
 * Simple test suite for GameEngine
 * Run with: node test.js
 */

const GameEngine = require('./GameEngine.js');

function assert(condition, message) {
  if (!condition) {
    console.error('❌ FAILED:', message);
    process.exit(1);
  }
  console.log('✅ PASSED:', message);
}

console.log('Running GameEngine Tests...\n');

// Test 1: Initial state
const engine = new GameEngine();
let state = engine.getState();
assert(state.gameStarted === false, 'Game should not be started initially');
assert(state.moves === 0, 'Moves should be 0 initially');
assert(state.cards.length === 0, 'Should have no cards initially');

// Test 2: Start game
state = engine.start(4);
assert(state.gameStarted === true, 'Game should be started');
assert(state.cards.length === 8, 'Should have 8 cards (4 pairs)');
assert(state.gameOver === false, 'Game should not be over');

// Test 3: Cards are properly created
const values = state.cards.map(c => c.value).sort();
assert(values[0] === 0 && values[1] === 0, 'Should have pair of 0s');
assert(values[6] === 3 && values[7] === 3, 'Should have pair of 3s');

// Test 4: Flip first card
const firstCardId = state.cards[0].id;
state = engine.flip(firstCardId);
assert(state.flippedCount === 1, 'Should have 1 flipped card');
const firstCard = state.cards.find(c => c.id === firstCardId);
assert(firstCard.flipped === true, 'First card should be flipped');

// Test 5: Flip second card (matching)
const matchingCard = state.cards.find(c => c.value === firstCard.value && c.id !== firstCardId);
state = engine.flip(matchingCard.id);
assert(state.moves === 1, 'Should have 1 move after flipping 2 cards');

if (state.isMatching) {
  assert(state.matchedPairs === 1, 'Should have 1 matched pair');
  assert(state.flippedCount === 0, 'Matched cards should be cleared from flipped');
  console.log('✅ PASSED: Matching logic works');
}

// Test 6: Reset game
state = engine.reset();
assert(state.gameStarted === false, 'Game should not be started after reset');
assert(state.moves === 0, 'Moves should be 0 after reset');
assert(state.cards.length === 0, 'Should have no cards after reset');

// Test 7: Complete game simulation
engine.start(2); // Small game for quick test
const cards = engine.getState().cards;

// Match all pairs
for (let i = 0; i < 2; i++) {
  const pair = cards.filter(c => c.value === i);
  engine.flip(pair[0].id);
  engine.flip(pair[1].id);
}

state = engine.getState();
assert(state.gameOver === true, 'Game should be over when all pairs matched');
assert(state.matchedPairs === 2, 'Should have 2 matched pairs');

console.log('\n🎉 All tests passed!');
