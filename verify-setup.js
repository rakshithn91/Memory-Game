/**
 * Verify React App Setup
 * Checks if all necessary files and dependencies are in place
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying React App Setup...\n');

let allGood = true;

// Check required files
const requiredFiles = [
  'src/App.jsx',
  'src/index.js',
  'public/index.html',
  'components/GameWithAPI.jsx',
  'components/Leaderboard.jsx',
  'server.js',
  'package.json'
];

console.log('📁 Checking required files:');
requiredFiles.forEach(file => {
  const exists = fs.existsSync(path.join(__dirname, file));
  console.log(`   ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allGood = false;
});

// Check package.json scripts
console.log('\n📜 Checking package.json scripts:');
const pkg = require('./package.json');
const requiredScripts = ['start', 'build', 'dev:all', 'server'];

requiredScripts.forEach(script => {
  const exists = pkg.scripts && pkg.scripts[script];
  console.log(`   ${exists ? '✅' : '❌'} ${script}`);
  if (!exists) allGood = false;
});

// Check dependencies
console.log('\n📦 Checking key dependencies:');
const requiredDeps = {
  dependencies: ['express', 'cors'],
  devDependencies: ['react', 'react-dom', 'parcel', 'concurrently']
};

Object.keys(requiredDeps).forEach(depType => {
  requiredDeps[depType].forEach(dep => {
    const exists = pkg[depType] && pkg[depType][dep];
    console.log(`   ${exists ? '✅' : '❌'} ${dep} (${depType})`);
    if (!exists) allGood = false;
  });
});

// Summary
console.log('\n' + '='.repeat(50));
if (allGood) {
  console.log('✅ All checks passed! Your React app is ready.\n');
  console.log('Quick Start:');
  console.log('  1. npm run dev:all     (starts both servers)');
  console.log('  2. Open http://localhost:1234');
  console.log('  3. Play the game!\n');
} else {
  console.log('❌ Some checks failed. Please review above.\n');
  console.log('Try running: npm install\n');
}
console.log('='.repeat(50));
