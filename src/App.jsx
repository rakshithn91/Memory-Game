// src/App.jsx
import React from 'react';
import { GameWithAPI } from '../components';

export default function App() {
  return (
    <div className="app">
      <GameWithAPI pairCount={8} />
    </div>
  );
}