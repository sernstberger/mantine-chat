import { Anchor, Text } from '@mantine/core';
import React from 'react';
import type { ChatMessagePart } from '../types';
import { formatBytes } from '../utils/format';
import { splitLinks } from '../utils/links';
import { useMarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import { mediaKind } from '../utils/media';
import { useMessageContext } from './Message.context';
import type { MessageLabels } from './Message.labels';
import { MessageLink } from './MessageLink';
import { MessageMarkdown } from './MessageMarkdown';
import { MEDIA_PARTS } from './MessageMedia';
import { ToolPart } from './MessageTool';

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

type PartProps<T extends ChatMessagePart['type']> = { part: Extract<ChatMessagePart, { type: T }> };

function TextPart({ part }: PartProps<'text'>) {
  const { getStyles, unstyled, message, renderText } = useMessageContext();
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
            <React.Fragment key={index}>{renderText ? renderText(piece) : piece}</React.Fragment>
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
  const kind = mediaKind(part);

  if (kind) {
    const Media = MEDIA_PARTS[kind];
    return <Media part={part} />;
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

function reasoningLabel(part: PartProps<'reasoning'>['part'], labels: MessageLabels) {
  if (part.state === 'streaming') {
    return labels.reasoningStreaming;
  }

  return part.duration === undefined ? labels.reasoning : labels.reasoningDuration(part.duration);
}

function ReasoningPart({ part }: PartProps<'reasoning'>) {
  const { getStyles, labels } = useMessageContext();
  const streaming = part.state === 'streaming';

  return (
    <details open={streaming} {...getStyles('reasoning')}>
      <summary {...getStyles('reasoningLabel', { focusable: true })}>
        {reasoningLabel(part, labels)}
      </summary>
      <div {...getStyles('reasoningText')}>
        <bdi>{part.text}</bdi>
      </div>
    </details>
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
  // A data part is for `renderPart`, and data from a server can hold types this version does not know
  const Part = PARTS[part.type];
  return Part ? <Part part={part} /> : null;
}
