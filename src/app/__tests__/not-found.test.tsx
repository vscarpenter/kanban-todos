import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NotFound from '../not-found';

describe('not-found page', () => {
  it('tells the visitor the page does not exist', () => {
    render(<NotFound />);

    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  it('links back to the board', () => {
    render(<NotFound />);

    expect(screen.getByRole('link', { name: /back to your board/i })).toHaveAttribute('href', '/');
  });
});
