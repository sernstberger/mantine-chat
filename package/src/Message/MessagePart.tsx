import { Anchor, Box, Loader, Text } from '@mantine/core';
import React from 'react';
import type { ChatMessagePart } from '../types';
import { formatBytes } from '../utils/format';
import { useMessageContext } from './Message.context';

function icon(paths: string[]) {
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
const CheckIcon = icon(['M20 6 9 17l-5-5']);
const ErrorIcon = icon(['M12 8v5', 'M12 16.5v.01', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z']);

const TOOL_LABELS = { running: 'toolRunning', done: 'toolDone', error: 'toolError' } as const;

/** Default rendering of one part of a message */
export function MessagePart({ part }: { part: ChatMessagePart }) {
  const { getStyles, unstyled, labels, locale } = useMessageContext();

  if (part.type === 'text') {
    return (
      <Text component="div" inherit unstyled={unstyled} {...getStyles('text')}>
        <bdi>{part.text}</bdi>
      </Text>
    );
  }

  if (part.type === 'file' && part.mediaType?.startsWith('image/')) {
    return (
      <Anchor href={part.url} target="_blank" unstyled={unstyled} {...getStyles('imageLink')}>
        <img src={part.url} alt={part.name} {...getStyles('image')} />
      </Anchor>
    );
  }

  if (part.type === 'file') {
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

  if (part.type === 'reasoning') {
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

  // Data from a server can hold part types this version does not know
  if (part.type !== 'tool') {
    return null;
  }

  return (
    <Box mod={{ state: part.state }} {...getStyles('tool')}>
      {part.state === 'running' ? (
        <Loader size={14} unstyled={unstyled} aria-hidden />
      ) : part.state === 'done' ? (
        <CheckIcon />
      ) : (
        <ErrorIcon />
      )}
      <span {...getStyles('toolTitle')}>{part.title ?? part.name}</span>
      <span {...getStyles('toolState')}>{labels[TOOL_LABELS[part.state]]}</span>
    </Box>
  );
}
