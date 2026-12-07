import React, { createContext, use } from 'react';

type MarkdownRenderer<Tag extends 'a' | 'code' | 'pre'> = React.ComponentType<
  React.ComponentPropsWithoutRef<Tag>
>;

export interface MarkdownRenderers {
  /** Link: opens in a new tab with `rel="noopener noreferrer"` */
  a: MarkdownRenderer<'a'>;

  /** Inline code */
  code: MarkdownRenderer<'code'>;

  /** Code block, shown with `CodeHighlight`; its only child is the `code` element */
  pre: MarkdownRenderer<'pre'>;
}

export interface MarkdownAdapter {
  /** Renders one top-level block of markdown; `renderers` are the Mantine elements of `Message` */
  render: (markdown: string, renderers: MarkdownRenderers) => React.ReactNode;

  /**
   * Text is rendered block by block, so a streaming answer parses only its last block again. Set
   * `false` when a plugin can change where blocks end: the text is then rendered whole
   * @default true
   */
  splitBlocks?: boolean;
}

const MarkdownAdapterContext = createContext<MarkdownAdapter | null>(null);

export interface MarkdownAdapterProviderProps {
  /** Renders the text parts of every `Message` below as markdown */
  adapter: MarkdownAdapter;
  children: React.ReactNode;
}

/** Text parts of the messages inside render as markdown with the `adapter`; without a provider they stay plain text */
export function MarkdownAdapterProvider({ adapter, children }: MarkdownAdapterProviderProps) {
  return <MarkdownAdapterContext value={adapter}>{children}</MarkdownAdapterContext>;
}

export function useMarkdownAdapter() {
  return use(MarkdownAdapterContext);
}
