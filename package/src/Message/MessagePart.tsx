import { Anchor, Box, Text, UnstyledButton, VisuallyHidden } from '@mantine/core';
import React from 'react';
import type { ChatMessagePart } from '../types';
import { formatBytes } from '../utils/format';
import { IconTooltip } from '../utils/IconTooltip';
import { splitLinks } from '../utils/links';
import { useMarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import { mediaKind } from '../utils/media';
import { isUnfinished } from '../utils/message';
import { useMessageContext } from './Message.context';
import type { MessageLabels } from './Message.labels';
import { MessageLink } from './MessageLink';
import { MessageMarkdown } from './MessageMarkdown';
import { MEDIA_PARTS, useMediaOpen } from './MessageMedia';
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
const DownloadIcon = icon(['M12 4v11', 'm7 11 5 5 5-5', 'M5 20h14']);

type PartProps<T extends ChatMessagePart['type']> = { part: Extract<ChatMessagePart, { type: T }> };

function TextPart({ part, suffix }: PartProps<'text'> & { suffix?: React.ReactNode }) {
  const { getStyles, unstyled, message, renderText } = useMessageContext();
  const adapter = useMarkdownAdapter();
  const last = part === message.parts.at(-1);
  const writing = last && message.status === 'streaming';

  if (adapter) {
    return (
      <>
        <MessageMarkdown
          text={part.text}
          adapter={adapter}
          streaming={isUnfinished(message) && last}
          writing={writing}
        />
        {suffix}
      </>
    );
  }

  return (
    <Text
      component="div"
      inherit
      unstyled={unstyled}
      mod={{ streaming: writing }}
      {...getStyles('text')}
    >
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
      {suffix}
    </Text>
  );
}

function FilePart({ part }: PartProps<'file'>) {
  const { getStyles, unstyled, locale, labels } = useMessageContext();
  const open = useMediaOpen(part);
  const kind = mediaKind(part);

  if (kind) {
    const Media = MEDIA_PARTS[kind];
    return <Media part={part} />;
  }

  const size = part.size !== undefined && (
    <span {...getStyles('fileSize')}>{formatBytes(part.size, locale)}</span>
  );

  if (!open) {
    return (
      <Anchor href={part.url} target="_blank" inherit unstyled={unstyled} {...getStyles('file')}>
        <FileIcon />
        <span>{part.name}</span>
        {size}
      </Anchor>
    );
  }

  const download = labels.downloadFile(part.name);

  return (
    <Box {...getStyles('fileWrapper')}>
      <UnstyledButton unstyled={unstyled} onClick={open} {...getStyles('file')}>
        <FileIcon />
        <VisuallyHidden>{labels.openFile(part.name)}</VisuallyHidden>
        <span aria-hidden>{part.name}</span>
        {size}
      </UnstyledButton>
      <IconTooltip label={download} unstyled={unstyled}>
        <Anchor
          href={part.url}
          download={part.name}
          target="_blank"
          inherit
          unstyled={unstyled}
          aria-label={download}
          {...getStyles('fileDownload')}
        >
          <DownloadIcon />
        </Anchor>
      </IconTooltip>
    </Box>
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
    <details open={streaming} data-streaming={streaming || undefined} {...getStyles('reasoning')}>
      <summary {...getStyles('reasoningLabel', { focusable: true })}>
        {reasoningLabel(part, labels)}
      </summary>
      <div {...getStyles('reasoningText')}>
        <bdi>{part.text}</bdi>
      </div>
    </details>
  );
}

const PARTS: Record<string, React.ComponentType<{ part: any; suffix?: React.ReactNode }>> = {
  text: TextPart,
  file: FilePart,
  reasoning: ReasoningPart,
  tool: ToolPart,
};

interface MessagePartProps {
  part: ChatMessagePart;

  /** Shown in the line of a text part, after its text: the edited note */
  suffix?: React.ReactNode;
}

/** Default rendering of one part of a message */
export function MessagePart({ part, suffix }: MessagePartProps) {
  // A data part is for `renderPart`, and data from a server can hold types this version does not know
  const Part = PARTS[part.type];
  return Part ? <Part part={part} suffix={suffix} /> : null;
}
