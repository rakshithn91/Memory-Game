module.exports = {
  testMatch: ['**/*.test.js'],
  testEnvironment: 'jsdom',
  collectCoverageFrom: ['GameEngine.js', 'useGameEngine.js'],
  coveragePathIgnorePatterns: ['/node_modules/']
};
