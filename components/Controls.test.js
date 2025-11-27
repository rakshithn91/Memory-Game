const React = require('react');
const { render, screen, fireEvent } = require('@testing-library/react');
const Controls = require('./Controls');

describe('Controls Component', () => {
  test('displays move count', () => {
    render(<Controls moves={5} matchedPairs={2} gameOver={false} onNewGame={() => {}} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Moves:')).toBeInTheDocument();
  });

  test('displays matched pairs count', () => {
    render(<Controls moves={3} matchedPairs={2} gameOver={false} onNewGame={() => {}} />);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Matched:')).toBeInTheDocument();
  });

  test('shows game over message when complete', () => {
    render(<Controls moves={10} matchedPairs={8} gameOver={true} onNewGame={() => {}} />);
    expect(screen.getByText(/You Won in 10 moves/i)).toBeInTheDocument();
  });

  test('does not show game over message during play', () => {
    render(<Controls moves={5} matchedPairs={2} gameOver={false} onNewGame={() => {}} />);
    expect(screen.queryByText(/You Won/i)).not.toBeInTheDocument();
  });

  test('calls onNewGame when button clicked', () => {
    const onNewGame = jest.fn();
    render(<Controls moves={5} matchedPairs={2} gameOver={false} onNewGame={onNewGame} />);
    
    fireEvent.click(screen.getByText('New Game'));
    expect(onNewGame).toHaveBeenCalledTimes(1);
  });

  test('renders New Game button', () => {
    render(<Controls moves={0} matchedPairs={0} gameOver={false} onNewGame={() => {}} />);
    expect(screen.getByText('New Game')).toBeInTheDocument();
  });
});
