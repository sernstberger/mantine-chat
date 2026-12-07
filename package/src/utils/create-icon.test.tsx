import { render } from '@testing-library/react';
import React from 'react';
import { createIcon } from './create-icon';

describe('createIcon', () => {
  it('draws a decorative stroked icon', () => {
    const Icon = createIcon('M5 12h14');
    const { container } = render(<Icon />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('path')).toHaveAttribute('stroke-width', '2');
  });

  it('takes a stroke width, and fills a shape with filled', () => {
    const Bold = createIcon('M5 12h14', { size: 12, strokeWidth: 2.5 });
    const Filled = createIcon('M7 7h10v10H7Z', { filled: true });
    const { container } = render(
      <>
        <Bold />
        <Filled />
      </>
    );
    const [bold, filled] = container.querySelectorAll('svg');
    expect(bold.querySelector('path')).toHaveAttribute('stroke-width', '2.5');
    expect(filled.querySelector('path')).toHaveAttribute('fill', 'currentColor');
    expect(filled.querySelector('path')).not.toHaveAttribute('stroke');
  });

  it('passes props and a style to the svg', () => {
    const Icon = createIcon('M5 12h14');
    const { container } = render(<Icon className="chevron" style={{ color: 'red' }} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveClass('chevron');
    expect(svg.style.color).toBe('red');
  });
});
