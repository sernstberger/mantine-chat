import { render, screen } from '@mantine-tests/core';
import React from 'react';
import type { MarkdownRenderers } from './MarkdownAdapterProvider';
import { createReactMarkdownAdapter } from './react-markdown-adapter';

const renderers = { a: 'a', code: 'code', pre: 'pre' } as unknown as MarkdownRenderers;

// react-markdown empties the src of an image with an unsafe address, as ![x](javascript:alert(1))
function Markdown({ components }: { components: Record<string, React.ComponentType<any>> }) {
  const Image = components.img;
  return (
    <>
      <Image src="" alt="unsafe" node={{}} />
      <Image src="https://example.com/a.png" alt="safe" node={{}} />
    </>
  );
}

describe('createReactMarkdownAdapter break-it', () => {
  it('leaves out an image whose address was removed, which would load the page again', () => {
    render(<>{createReactMarkdownAdapter(Markdown).render('x', renderers)}</>);
    expect(screen.queryByRole('img', { name: 'unsafe' })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'safe' })).toHaveAttribute(
      'src',
      'https://example.com/a.png'
    );
  });
});
