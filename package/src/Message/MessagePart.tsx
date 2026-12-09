import { Anchor, Box, Text, UnstyledButton, VisuallyHidden } from '@mantine/core';
import React, { use } from 'react';
import type { ChatMessagePart } from '../types';
import { isFileSize, visibleFileName } from '../utils/files';
import { formatBytes } from '../utils/format';
import { IconTooltip } from '../utils/IconTooltip';
import { splitLinks } from '../utils/links';
import { useMarkdownAdapter } from '../Markdown/MarkdownAdapterProvider';
import { lookup } from '../utils/lookup';
import { mediaKind } from '../utils/media';
import { isUnfinished } from '../utils/message';
import { PartsContext, useMessageContext } from './Message.context';
import { DownloadIcon, FileIcon } from './Message.icons';
import type { MessageLabels } from './Message.labels';
import { MessageLink } from './MessageLink';
import { MessageMarkdown } from './MessageMarkdown';
import { MEDIA_PARTS, useMediaOpen } from './MessageMedia';
import { ToolPart } from './MessageTool';

type PartProps<T extends ChatMessagePart['type']> = { part: Extract<ChatMessagePart, { type: T }> };

function TextPart({ part }: PartProps<'text'>) {
  const { getStyles, unstyled, message } = useMessageContext();
  const { renderText } = use(PartsContext);
  const adapter = useMarkdownAdapter();
  const last = part === message.parts.at(-1);
  const writing = last && message.status === 'streaming';
  // A server can send a text part without its text
  const text = part.text ?? '';

  if (adapter) {
    return (
      <MessageMarkdown
        text={text}
        adapter={adapter}
        streaming={isUnfinished(message) && last}
        writing={writing}
      />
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
        {splitLinks(text).map((piece, index) =>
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
  const { getStyles, unstyled, locale, labels } = useMessageContext();
  const open = useMediaOpen(part);
  const kind = mediaKind(part);

  if (kind) {
    const Media = MEDIA_PARTS[kind];
    return <Media part={part} />;
  }

  const name = visibleFileName(part.name);
  const size = isFileSize(part.size) && (
    <span {...getStyles('fileSize')}>{formatBytes(part.size, locale)}</span>
  );

  if (!open) {
    return (
      <Anchor
        href={part.url}
        target="_blank"
        rel="noopener noreferrer"
        inherit
        unstyled={unstyled}
        {...getStyles('file')}
      >
        <FileIcon />
        <span>{name}</span>
        {size}
      </Anchor>
    );
  }

  const download = labels.downloadFile(name);

  return (
    <Box {...getStyles('fileWrapper')}>
      <UnstyledButton unstyled={unstyled} onClick={open} {...getStyles('file')}>
        <FileIcon />
        <VisuallyHidden>{labels.openFile(name)}</VisuallyHidden>
        <span aria-hidden>{name}</span>
        {size}
      </UnstyledButton>
      <IconTooltip label={download} unstyled={unstyled}>
        <Anchor
          href={part.url}
          download={name}
          target="_blank"
          rel="noopener noreferrer"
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

const PARTS: Record<string, React.ComponentType<{ part: any }>> = {
  text: TextPart,
  file: FilePart,
  reasoning: ReasoningPart,
  tool: ToolPart,
};

interface MessagePartProps {
  part: ChatMessagePart;
}

/** Default rendering of one part of a message */
export function MessagePart({ part }: MessagePartProps) {
  // A data part is for `renderPart`, and data from a server can hold types this version does not know
  const Part = lookup(PARTS, part.type);
  return Part ? <Part part={part} /> : null;
}
