/**
 * Integration test - Frontend + Backend
 * Tests the complete flow from game creation to score submission
 * 
 * Run with: node test-integration.js
 * (Server must be running on port 3001)
 */

const GameEngine = require('./GameEngine.js');
const GameAPIClient = require('./api-client.js');

async function testIntegration() {
  console.log('🧪 Running Integration Tests...\n');
  
  const client = new GameAPIClient();
  const engine = new GameEngine();
  
  try {
    // Test 1: Server health check
    console.log('1. Testing server health...');
    const isHealthy = await client.healthCheck();
    if (!isHealthy) {
      throw new Error('Server is not responding');
    }
    console.log('✅ Server is healthy\n');
    
    // Test 2: Create game with seed
    console.log('2. Creating game with server seed...');
    const gameData = await client.createGame(4);
    console.log(`   Game ID: ${gameData.gameId}`);
    console.log(`   Seed: ${gameData.seed}`);
    console.log(`   Pair Count: ${gameData.pairCount}`);
    console.log('✅ Game created\n');
    
    // Test 3: Start engine with seed
    console.log('3. Starting GameEngine with seed...');
    engine.start(4, gameData.seed);
    const state1 = engine.getState();
    console.log(`   Cards created: ${state1.cards.length}`);
    console.log('✅ Engine started\n');
    
    // Test 4: Verify seed reproducibility
    console.log('4. Testing seed reproducibility...');
    engine.start(4, gameData.seed);
    const state2 = engine.getState();
    
    let same = true;
    for (let i = 0; i < state1.cards.length; i++) {
      if (state1.cards[i].value !== state2.cards[i].value) {
        same = false;
        break;
      }
    }
    
    if (!same) {
      throw new Error('Same seed produced different shuffles');
    }
    console.log('✅ Seed produces reproducible shuffles\n');
    
    // Test 5: Simulate game play
    console.log('5. Simulating game play...');
    const cards = engine.getState().cards;
    let moves = 0;
    
    // Match all pairs
    for (let i = 0; i < 4; i++) {
      const pair = cards.filter(c => c.value === i);
      engine.flip(pair[0].id);
      engine.flip(pair[1].id);
      moves++;
    }
    
    const finalState = engine.getState();
    console.log(`   Moves: ${finalState.moves}`);
    console.log(`   Matched pairs: ${finalState.matchedPairs}`);
    console.log(`   Game over: ${finalState.gameOver}`);
    
    if (!finalState.gameOver) {
      throw new Error('Game should be over');
    }
    console.log('✅ Game completed\n');
    
    // Test 6: Submit score
    console.log('6. Submitting score to server...');
    const scoreResult = await client.submitScore({
      gameId: gameData.gameId,
      playerName: 'IntegrationTest',
      moves: finalState.moves,
      timeSeconds: 45,
      matchedPairs: finalState.matchedPairs
    });
    
    console.log(`   Score ID: ${scoreResult.score.id}`);
    console.log(`   Rank: ${scoreResult.rank}`);
    console.log(`   Total Scores: ${scoreResult.totalScores}`);
    console.log('✅ Score submitted\n');
    
    // Test 7: Fetch leaderboard
    console.log('7. Fetching leaderboard...');
    const leaderboard = await client.getLeaderboard(4, 5);
    console.log(`   Leaderboard entries: ${leaderboard.length}`);
    
    if (leaderboard.length > 0) {
      console.log(`   Top player: ${leaderboard[0].playerName} (${leaderboard[0].moves} moves)`);
    }
    console.log('✅ Leaderboard retrieved\n');
    
    // Test 8: Verify score in leaderboard
    console.log('8. Verifying score in leaderboard...');
    const foundScore = leaderboard.find(s => s.id === scoreResult.score.id);
    
    if (!foundScore) {
      throw new Error('Submitted score not found in leaderboard');
    }
    console.log('✅ Score appears in leaderboard\n');
    
    // Test 9: Get server stats
    console.log('9. Fetching server statistics...');
    const stats = await client.getStats();
    console.log(`   Total games: ${stats.totalGames}`);
    console.log(`   Total scores: ${stats.totalScores}`);
    console.log(`   Average moves: ${stats.averageMoves}`);
    console.log('✅ Stats retrieved\n');
    
    // All tests passed
    console.log('═══════════════════════════════════');
    console.log('🎉 All Integration Tests Passed!');
    console.log('═══════════════════════════════════');
    console.log('\nIntegration Summary:');
    console.log('✅ Server communication');
    console.log('✅ Seeded game creation');
    console.log('✅ Reproducible shuffles');
    console.log('✅ Game logic execution');
    console.log('✅ Score submission');
    console.log('✅ Leaderboard retrieval');
    console.log('✅ Data persistence');
    console.log('✅ Statistics tracking');
    
  } catch (error) {
    console.error('\n❌ Integration Test Failed:');
    console.error(error.message);
    process.exit(1);
  }
}

// Run tests
testIntegration();
