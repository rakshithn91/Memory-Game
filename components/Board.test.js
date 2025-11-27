const React = require('react');
const { render, screen } = require('@testing-library/react');
const Board = require('./Board');

describe('Board Component', () => {
  const mockCards = [
    { id: 'card-1', value: 0, flipped: false, matched: false },
    { id: 'card-2', value: 1, flipped: true, matched: false },
    { id: 'card-3', value: 0, flipped: false, matched: true },
    { id: 'card-4', value: 1, flipped: false, matched: false }
  ];

  test('renders all cards', () => {
    render(<Board cards={mockCards} onFlip={() => {}} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(4);
  });

  test('passes correct props to Card components', () => {
    render(<Board cards={mockCards} onFlip={() => {}} disabled={true} />);
    
    // Check that flipped card shows value
    expect(screen.getByText('1')).toBeInTheDocument();
    
    // Check that hidden cards show ?
    const questionMarks = screen.getAllByText('?');
    expect(questionMarks).toHaveLength(2);
  });

  test('applies board class', () => {
    const { container } = render(<Board cards={mockCards} onFlip={() => {}} />);
    expect(container.querySelector('.board')).toBeInTheDocument();
  });

  test('handles empty cards array', () => {
    render(<Board cards={[]} onFlip={() => {}} />);
    const buttons = screen.queryAllByRole('button');
    expect(buttons).toHaveLength(0);
  });
});
