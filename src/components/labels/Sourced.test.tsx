import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Sourced } from './Sourced';
import { NAME_SOURCES, SOURCES, allVerified, isVerified } from '../../content/sources';
import { WhyTheName } from '../landing/WhyTheName';

describe('source gating (brief §4: if a source cannot be verified, do not show the claim)', () => {
  const verified = SOURCES.filter((s) => s.contentVerified !== null).map((s) => s.id);
  const unverified = SOURCES.filter((s) => s.contentVerified === null).map((s) => s.id);

  it('every verified source carries an ISO access date', () => {
    for (const s of SOURCES)
      if (s.contentVerified !== null) expect(s.contentVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('shows a claim whose sources are all verified', () => {
    if (verified.length === 0) return;
    render(<Sourced ids={[verified[0]!]}>shown claim</Sourced>);
    expect(screen.getByText('shown claim')).toBeInTheDocument();
  });

  it('hides a claim if any one of its sources is unverified', () => {
    if (unverified.length === 0) return;
    const { container } = render(<Sourced ids={[...verified, unverified[0]!]}>hidden claim</Sourced>);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows "Why the name" only once S20–S23 are verified', () => {
    const { container } = render(
      <MemoryRouter>
        <WhyTheName />
      </MemoryRouter>,
    );
    if (allVerified(NAME_SOURCES)) expect(container).not.toBeEmptyDOMElement();
    else expect(container).toBeEmptyDOMElement();
    expect(NAME_SOURCES.every((id) => typeof isVerified(id) === 'boolean')).toBe(true);
  });
});
