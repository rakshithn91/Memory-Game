const React = require('react');
const { useState, useEffect } = React;
const { useGameEngine } = require('../useGameEngine');
const { useGameAPI } = require('../useGameAPI');
const Board = require('./Board');
const Controls = require('./Controls');
const Leaderboard = require('./Leaderboard');

/**
 * GameWithAPI - Integrated game with backend API
 * @param {Number} pairCount - Number of card pairs (default: 8)
 */
function GameWithAPI({ pairCount = 8 }) {
  const { state, flip, clearFlipped, start } = useGameEngine(pairCount);
  const { createGame, submitScore, getLeaderboard, currentGameId, loading, error } = useGameAPI();
  
  const [canFlip, setCanFlip] = useState(true);
  const [playerName, setPlayerName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [gameTime, setGameTime] = useState(0);

  // Timer for tracking game duration
  useEffect(() => {
    if (state.gameStarted && !state.gameOver && startTime) {
      const interval = setInterval(() => {
        setGameTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [state.gameStarted, state.gameOver, startTime]);

  // Auto-clear mismatched cards after delay
  useEffect(() => {
    if (state.isMismatched) {
      setCanFlip(false);
      const timer = setTimeout(() => {
        clearFlipped();
        setCanFlip(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [state.isMismatched, clearFlipped]);

  // Load leaderboard on mount
  useEffect(() => {
    loadLeaderboard();
  }, []);

  // Show name input when game ends
  useEffect(() => {
    if (state.gameOver && !showNameInput) {
      setShowNameInput(true);
    }
  }, [state.gameOver]);

  const loadLeaderboard = async () => {
    try {
      const scores = await getLeaderboard(pairCount, 5);
      setLeaderboard(scores);
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    }
  };

  const handleNewGame = async () => {
    setCanFlip(true);
    setShowNameInput(false);
    setPlayerName('');
    setStartTime(Date.now());
    setGameTime(0);
    
    try {
      // Fetch game config from server
      const gameData = await createGame(pairCount);
      console.log('New game created:', gameData);
      
      // Start game with server seed for reproducibility
      start(pairCount, gameData.seed);
    } catch (err) {
      console.error('Failed to create game:', err);
      // Fallback: start game without seed
      start(pairCount);
    }
  };

  const handleSubmitScore = async (e) => {
    e.preventDefault();
    
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }

    try {
      const result = await submitScore({
        playerName: playerName.trim(),
        moves: state.moves,
        timeSeconds: gameTime,
        matchedPairs: state.matchedPairs
      });
      
      console.log('Score submitted:', result);
      console.log('Your rank:', result.rank);
      
      // Reload leaderboard
      await loadLeaderboard();
      
      setShowNameInput(false);
      alert(`Score submitted! You ranked #${result.rank}`);
      
    } catch (err) {
      console.error('Failed to submit score:', err);
      alert('Failed to submit score. Please try again.');
    }
  };

  return (
    <div className="game-with-api">
      <h1 className="game-title">Memory Game</h1>
      
      {error && (
        <div className="api-error">
          API Error: {error}
        </div>
      )}
      
      <div className="game-layout">
        <div className="game-main">
          <Controls
            moves={state.moves}
            matchedPairs={state.matchedPairs}
            gameOver={state.gameOver}
            onNewGame={handleNewGame}
          />
          
          <div className="game-timer">
            Time: {Math.floor(gameTime / 60)}:{(gameTime % 60).toString().padStart(2, '0')}
          </div>
          
          <Board
            cards={state.cards}
            onFlip={flip}
            disabled={!canFlip || showNameInput}
          />
          
          {showNameInput && (
            <div className="score-submit-overlay">
              <div className="score-submit-form">
                <h2>🎉 Congratulations!</h2>
                <p>You completed the game in {state.moves} moves!</p>
                <p>Time: {Math.floor(gameTime / 60)}:{(gameTime % 60).toString().padStart(2, '0')}</p>
                
                <form onSubmit={handleSubmitScore}>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    maxLength={50}
                    autoFocus
                  />
                  <div className="form-actions">
                    <button type="submit" disabled={loading}>
                      {loading ? 'Submitting...' : 'Submit Score'}
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setShowNameInput(false)}
                      className="btn-skip"
                    >
                      Skip
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
        
        <div className="game-sidebar">
          <Leaderboard 
            scores={leaderboard} 
            loading={loading && !state.gameStarted}
            error={null}
          />
          
          <div className="game-info">
            <h4>How to Play</h4>
            <ul>
              <li>Click cards to flip them</li>
              <li>Match pairs of cards</li>
              <li>Complete in fewest moves</li>
              <li>Beat the leaderboard!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

module.exports = GameWithAPI;
