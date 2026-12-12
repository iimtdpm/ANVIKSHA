import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ConfidenceSlider } from './ConfidenceSlider';

describe('ConfidenceSlider', () => {
  it('starts unset and says so', () => {
    render(<ConfidenceSlider onChange={() => {}} />);
    expect(screen.getByRole('slider', { name: 'Confidence' })).toHaveAttribute('aria-valuetext', 'Not set');
  });

  it('does not record a value when focus merely arrives by Tab', () => {
    const onChange = vi.fn();
    render(<ConfidenceSlider onChange={onChange} />);
    fireEvent.keyUp(screen.getByRole('slider'), { key: 'Tab' });
    expect(onChange).not.toHaveBeenCalled();
  });

  it('records the resting value when the student clicks it or uses a slider key', () => {
    const onChange = vi.fn();
    render(<ConfidenceSlider onChange={onChange} />);
    const slider = screen.getByRole('slider');
    fireEvent.pointerUp(slider);
    expect(onChange).toHaveBeenLastCalledWith(60);
    fireEvent.keyUp(slider, { key: 'Home' });
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('records a moved value', () => {
    const onChange = vi.fn();
    render(<ConfidenceSlider onChange={onChange} />);
    fireEvent.change(screen.getByRole('slider'), { target: { value: '80' } });
    expect(onChange).toHaveBeenLastCalledWith(80);
  });
});
