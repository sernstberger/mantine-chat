import { Anchor, Box, Loader, Text } from '@mantine/core';
import React from 'react';
import type { ChatMessagePart } from '../types';
import { formatBytes } from '../utils/format';
import { splitLinks } from '../utils/links';
import { useMarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import { useMessageContext } from './Message.context';
import { MessageLink } from './MessageLink';
import { MessageMarkdown } from './MessageMarkdown';

export function icon(paths: string[]) {
  return function Icon() {
    return (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
        {paths.map((d) => (
          <path
            key={d}
            d={d}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    );
  };
}

const FileIcon = icon(['M14 3H6v18h12V7Z', 'M14 3v4h4']);
export const CheckIcon = icon(['M20 6 9 17l-5-5']);
export const ErrorIcon = icon(['M12 8v5', 'M12 16.5v.01', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z']);

const TOOL_LABELS = { running: 'toolRunning', done: 'toolDone', error: 'toolError' } as const;

type PartProps<T extends ChatMessagePart['type']> = { part: Extract<ChatMessagePart, { type: T }> };

function TextPart({ part }: PartProps<'text'>) {
  const { getStyles, unstyled, message } = useMessageContext();
  const adapter = useMarkdownAdapter();

  if (adapter) {
    return (
      <MessageMarkdown
        text={part.text}
        adapter={adapter}
        streaming={message.status === 'streaming' && part === message.parts.at(-1)}
      />
    );
  }

  return (
    <Text component="div" inherit unstyled={unstyled} {...getStyles('text')}>
      <bdi>
        {splitLinks(part.text).map((piece, index) =>
          typeof piece === 'string' ? (
            piece
          ) : (
            <MessageLink key={index} href={piece.href}>
              {piece.text}
            </MessageLink>
          )
        )}
      </bdi>
    </Text>
  );
}

function FilePart({ part }: PartProps<'file'>) {
  const { getStyles, unstyled, locale } = useMessageContext();

  if (part.mediaType?.startsWith('image/')) {
    return (
      <Anchor href={part.url} target="_blank" unstyled={unstyled} {...getStyles('imageLink')}>
        <img src={part.url} alt={part.name} {...getStyles('image')} />
      </Anchor>
    );
  }

  return (
    <Anchor href={part.url} target="_blank" inherit unstyled={unstyled} {...getStyles('file')}>
      <FileIcon />
      <span>{part.name}</span>
      {part.size !== undefined && (
        <span {...getStyles('fileSize')}>{formatBytes(part.size, locale)}</span>
      )}
    </Anchor>
  );
}

function ReasoningPart({ part }: PartProps<'reasoning'>) {
  const { getStyles, labels } = useMessageContext();
  const streaming = part.state === 'streaming';

  return (
    <details open={streaming} {...getStyles('reasoning')}>
      <summary {...getStyles('reasoningLabel', { focusable: true })}>
        {streaming ? labels.reasoningStreaming : labels.reasoning}
      </summary>
      <div {...getStyles('reasoningText')}>
        <bdi>{part.text}</bdi>
      </div>
    </details>
  );
}

const TOOL_ICONS = {
  running: null,
  done: <CheckIcon />,
  error: <ErrorIcon />,
};

function ToolPart({ part }: PartProps<'tool'>) {
  const { getStyles, unstyled, labels } = useMessageContext();

  return (
    <Box mod={{ state: part.state }} {...getStyles('tool')}>
      {TOOL_ICONS[part.state] ?? <Loader size={14} unstyled={unstyled} aria-hidden />}
      <span {...getStyles('toolTitle')}>{part.title ?? part.name}</span>
      <span {...getStyles('toolState')}>{labels[TOOL_LABELS[part.state]]}</span>
    </Box>
  );
}

const PARTS: Record<string, React.ComponentType<{ part: any }>> = {
  text: TextPart,
  file: FilePart,
  reasoning: ReasoningPart,
  tool: ToolPart,
};

/** Default rendering of one part of a message */
export function MessagePart({ part }: { part: ChatMessagePart }) {
  // Data from a server can hold part types this version does not know
  const Part = PARTS[part.type];
  return Part ? <Part part={part} /> : null;
}
