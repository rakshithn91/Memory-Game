const React = require('react');
const { render, screen, fireEvent } = require('@testing-library/react');
const Card = require('./Card');

describe('Card Component', () => {
  const mockCard = {
    id: 'card-1',
    value: 5,
    flipped: false,
    matched: false
  };

  test('renders hidden card', () => {
    render(<Card card={mockCard} onFlip={() => {}} disabled={false} />);
    expect(screen.getByText('?')).toBeInTheDocument();
  });

  test('renders flipped card value', () => {
    const flippedCard = { ...mockCard, flipped: true };
    render(<Card card={flippedCard} onFlip={() => {}} disabled={false} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  test('renders matched card value', () => {
    const matchedCard = { ...mockCard, matched: true };
    render(<Card card={matchedCard} onFlip={() => {}} disabled={false} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  test('calls onFlip when clicked', () => {
    const onFlip = jest.fn();
    render(<Card card={mockCard} onFlip={onFlip} disabled={false} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(onFlip).toHaveBeenCalledWith('card-1');
  });

  test('does not call onFlip when disabled', () => {
    const onFlip = jest.fn();
    render(<Card card={mockCard} onFlip={onFlip} disabled={true} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(onFlip).not.toHaveBeenCalled();
  });

  test('does not call onFlip when card is matched', () => {
    const onFlip = jest.fn();
    const matchedCard = { ...mockCard, matched: true };
    render(<Card card={matchedCard} onFlip={onFlip} disabled={false} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(onFlip).not.toHaveBeenCalled();
  });

  test('applies correct CSS classes', () => {
    const { rerender } = render(<Card card={mockCard} onFlip={() => {}} disabled={false} />);
    expect(screen.getByRole('button')).toHaveClass('card');
    
    rerender(<Card card={{ ...mockCard, flipped: true }} onFlip={() => {}} disabled={false} />);
    expect(screen.getByRole('button')).toHaveClass('card-flipped');
    
    rerender(<Card card={{ ...mockCard, matched: true }} onFlip={() => {}} disabled={false} />);
    expect(screen.getByRole('button')).toHaveClass('card-matched');
  });
});
