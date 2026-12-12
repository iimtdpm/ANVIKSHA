import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Home from './Home';

describe('Home', () => {
  it('shows the subtitle and tagline from the brief', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ANVIKSHA');
    expect(screen.getByText('The Managerial Judgement Lab for the AI Age')).toBeInTheDocument();
    expect(screen.getByText('Investigate before you believe — or dismiss.')).toBeInTheDocument();
  });
});
