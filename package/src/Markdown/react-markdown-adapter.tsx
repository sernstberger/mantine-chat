import React from 'react';
import type { MarkdownAdapter } from './MarkdownAdapterProvider';

export interface ReactMarkdownAdapterOptions {
  /** Remark plugins, for example `[remarkGfm]` for tables, task lists and bare addresses as links: none are added for you */
  remarkPlugins?: unknown[];

  /** Rehype plugins. Leave `rehype-raw` out: with it, HTML in a message becomes elements */
  rehypePlugins?: unknown[];

  /** Renderers by tag name, replacing the ones of `Message` for `a`, `code`, `pre` and `img`, and adding others */
  components?: Record<string, React.ComponentType<any>>;

  /**
   * Set `false` when a remark plugin can change where blocks end
   * @default true
   */
  splitBlocks?: boolean;
}

type ImageProps = React.ComponentPropsWithoutRef<'img'> & { node?: unknown };

/** An image of the text; none when react-markdown removed its address as unsafe, as an empty `src` loads the page again */
function MarkdownImage({ node: _, src, alt, ...others }: ImageProps) {
  return src ? <img src={src} alt={alt} {...others} /> : null;
}

/**
 * Adapter for react-markdown, which you install and pass in as `Markdown` (its default export).
 * Raw HTML in the text shows as text, as it does in react-markdown without rehype plugins
 */
export function createReactMarkdownAdapter(
  Markdown: React.ComponentType<any>,
  { remarkPlugins, rehypePlugins, components, splitBlocks }: ReactMarkdownAdapterOptions = {}
): MarkdownAdapter {
  return {
    splitBlocks,
    render: (markdown, renderers) => (
      <Markdown
        remarkPlugins={remarkPlugins}
        {...(rehypePlugins && { rehypePlugins })}
        components={{ img: MarkdownImage, ...renderers, ...components }}
      >
        {markdown}
      </Markdown>
    ),
  };
}
