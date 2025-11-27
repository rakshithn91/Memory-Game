const React = require('react');

/**
 * Leaderboard - Display top scores
 * @param {Array} scores - Array of score entries
 * @param {Boolean} loading - Loading state
 * @param {String} error - Error message
 */
function Leaderboard({ scores = [], loading = false, error = null }) {
  if (loading) {
    return (
      <div className="leaderboard">
        <h3>Top Players</h3>
        <div className="loading">Loading leaderboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="leaderboard">
        <h3>Top Players</h3>
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  if (!scores || scores.length === 0) {
    return (
      <div className="leaderboard">
        <h3>Top Players</h3>
        <div className="empty">No scores yet. Be the first!</div>
      </div>
    );
  }

  return (
    <div className="leaderboard">
      <h3>Top Players</h3>
      <table className="leaderboard-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>Moves</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {scores.map((score, index) => (
            <tr key={score.id}>
              <td className="rank">#{index + 1}</td>
              <td className="player">{score.playerName}</td>
              <td className="moves">{score.moves}</td>
              <td className="time">
                {score.timeSeconds 
                  ? `${Math.floor(score.timeSeconds / 60)}:${(score.timeSeconds % 60).toString().padStart(2, '0')}`
                  : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

module.exports = Leaderboard;
