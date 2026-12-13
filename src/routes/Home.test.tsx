import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import Home from './Home';

describe('Home', () => {
  it('puts the case library ahead of optional reading', () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('trust this AI?');
    expect(screen.getByRole('link', { name: /Start Sahyadri/ })).toHaveAttribute(
      'href',
      '/play/sahyadri-valley-fpo',
    );
    expect(screen.getByText('How the lab works').closest('details')).not.toHaveAttribute('open');
  });
});
