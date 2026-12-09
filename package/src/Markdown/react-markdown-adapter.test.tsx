import { render, screen } from '@mantine-tests/core';
import React from 'react';
import type { MarkdownRenderers } from './MarkdownAdapterProvider';
import { createReactMarkdownAdapter } from './react-markdown-adapter';

// react-markdown is ESM only, which Jest cannot load: the adapter takes the component, so a stand-in does
function Markdown(props: Record<string, unknown>) {
  return (
    <output>{JSON.stringify({ ...props, components: Object.keys(props.components!) })}</output>
  );
}

const renderers = { a: 'a', code: 'code', pre: 'pre' } as unknown as MarkdownRenderers;
const rendered = () => JSON.parse(screen.getByRole('status').textContent);

describe('createReactMarkdownAdapter', () => {
  it('renders the text with the renderers of Message, and no plugins of its own', () => {
    const adapter = createReactMarkdownAdapter(Markdown);
    render(<>{adapter.render('**Hi**', renderers)}</>);
    expect(rendered()).toEqual({ children: '**Hi**', components: ['img', 'a', 'code', 'pre'] });
    expect(adapter.splitBlocks).toBeUndefined();
  });

  it('passes the plugins, extra components and splitBlocks you give it', () => {
    const adapter = createReactMarkdownAdapter(Markdown, {
      remarkPlugins: ['gfm'],
      rehypePlugins: ['slug'],
      components: { a: () => null, h1: () => null },
      splitBlocks: false,
    });
    render(<>{adapter.render('Hi', renderers)}</>);
    expect(rendered()).toEqual({
      children: 'Hi',
      remarkPlugins: ['gfm'],
      rehypePlugins: ['slug'],
      components: ['img', 'a', 'code', 'pre', 'h1'],
    });
    expect(adapter.splitBlocks).toBe(false);
  });
});
