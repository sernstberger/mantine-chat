import { CodeHighlight } from '@mantine/code-highlight';
import { Code, Typography } from '@mantine/core';
import React, { memo, useMemo } from 'react';
import { completeMarkdown } from '../Markdown/complete-markdown';
import type { MarkdownAdapter, MarkdownRenderers } from '../Markdown/MarkdownAdapterProvider';
import { splitMarkdownBlocks } from '../Markdown/split-blocks';
import { useMessageContext } from './Message.context';
import { MessageLink } from './MessageLink';

function MarkdownCode({ children }: React.ComponentPropsWithoutRef<'code'>) {
  const { getStyles, unstyled } = useMessageContext();

  return (
    <Code unstyled={unstyled} {...getStyles('code')}>
      {children}
    </Code>
  );
}

// Text of rendered nodes, so the spans of a highlighter plugin still count as the code
function nodeText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(nodeText).join('');
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return nodeText(node.props.children);
  }

  return '';
}

function MarkdownPre({ children }: React.ComponentPropsWithoutRef<'pre'>) {
  const { getStyles, unstyled, labels } = useMessageContext();
  const className = React.isValidElement<{ className?: string }>(children)
    ? children.props.className
    : undefined;

  return (
    <CodeHighlight
      code={nodeText(children)}
      language={/language-(\S+)/.exec(className ?? '')?.[1]}
      copyLabel={labels.copy}
      copiedLabel={labels.copied}
      withBorder
      radius="md"
      unstyled={unstyled}
      // Long lines scroll sideways: the keyboard reaches them through the code
      attributes={{ pre: { tabIndex: 0, 'aria-label': labels.code } }}
      {...getStyles('codeBlock')}
    />
  );
}

// Module-level: a component type created per render would remount every code block
const renderers: MarkdownRenderers = { a: MessageLink, code: MarkdownCode, pre: MarkdownPre };

interface FallbackProps {
  text: string;
  children: React.ReactNode;
}

/** A block the engine throws on, for example one nested thousands deep, shows as plain text: the rest of the page stays */
class PlainTextFallback extends React.Component<FallbackProps, { text: string; failed: boolean }> {
  state = { text: this.props.text, failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: FallbackProps, state: { text: string }) {
    return props.text === state.text ? null : { text: props.text, failed: false };
  }

  render() {
    return this.state.failed ? <FallbackText text={this.props.text} /> : this.props.children;
  }
}

function FallbackText({ text }: { text: string }) {
  const { getStyles } = useMessageContext();
  return <p {...getStyles('text')}>{text}</p>;
}

const MarkdownSegment = memo(function MarkdownSegment({
  text,
  adapter,
}: {
  text: string;
  adapter: MarkdownAdapter;
}) {
  return adapter.render(text, renderers);
});

interface MessageMarkdownProps {
  text: string;
  adapter: MarkdownAdapter;

  /** The text is still being written, or broke off: markdown that is open at its end is completed */
  streaming: boolean;

  /** The text is being written right now: `data-streaming`, for example for a cursor after it */
  writing: boolean;
}

/** A text part as markdown, block by block, so a streaming answer parses only its last block again */
export function MessageMarkdown({ text, adapter, streaming, writing }: MessageMarkdownProps) {
  const { getStyles, unstyled } = useMessageContext();
  const blocks = useMemo(
    () => (adapter.splitBlocks === false ? [text] : splitMarkdownBlocks(text)),
    [text, adapter]
  );

  return (
    <Typography
      dir="auto"
      unstyled={unstyled}
      mod={{ streaming: writing }}
      {...getStyles('markdown')}
    >
      {blocks.map((block, index) => (
        <PlainTextFallback key={index} text={block}>
          <MarkdownSegment
            adapter={adapter}
            text={streaming && index === blocks.length - 1 ? completeMarkdown(block) : block}
          />
        </PlainTextFallback>
      ))}
    </Typography>
  );
}
