import { Code, Stack } from '@mantine/core';
import React from 'react';
import Markdown from 'react-markdown';
import { assistantMessages, DEMO_TIME_ZONE, threads } from '../../../docs/demos/data';
import { messageActionsPosition } from '../../../docs/demos/Message.demo.actionsPosition';
import { messageAuthorColors } from '../../../docs/demos/Message.demo.authorColors';
import { messageBottomSection } from '../../../docs/demos/Message.demo.bottomSection';
import { messageDeleteConfirm } from '../../../docs/demos/Message.demo.deleteConfirm';
import { messageGroupBubbles } from '../../../docs/demos/Message.demo.groupBubbles';
import { messageInlineTime } from '../../../docs/demos/Message.demo.inlineTime';
import { messageQuoteLines } from '../../../docs/demos/Message.demo.quoteLines';
import { messageQuoteTop } from '../../../docs/demos/Message.demo.quoteTop';
import { messageReadTime } from '../../../docs/demos/Message.demo.readTime';
import { messageRowLayout } from '../../../docs/demos/Message.demo.rowLayout';
import { messageSystem } from '../../../docs/demos/Message.demo.system';
import { logoImages, logoVideo, voiceMessage } from '../../../docs/demos/media';
import { MarkdownAdapterProvider } from '../Markdown/MarkdownAdapterProvider';
import { createReactMarkdownAdapter } from '../Markdown/react-markdown-adapter';
import type { ChatMessage } from '../types';
import { MessageList, type MessageListItem } from '../MessageList/MessageList';
import { useMessageList } from '../MessageList/use-message-list';
import { Message } from './Message';

export default { title: 'Message' };

const [, own, , withFile] = threads.maya;
const [prompt, answer] = assistantMessages;

export function Usage() {
  return (
    <Stack p={40} maw={640}>
      <Message message={withFile} own={false} timeZone={DEMO_TIME_ZONE} />
      <Message message={own} own timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

export function Row() {
  return (
    <Stack p={40} maw={640}>
      <Message message={prompt} variant="row" timeZone={DEMO_TIME_ZONE} />
      <Message message={answer} variant="row" timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

export function Statuses() {
  const statuses = ['sending', 'sent', 'read', 'error', 'cancelled'] as const;
  const streaming: ChatMessage = { ...answer, status: 'streaming', parts: [] };
  return (
    <Stack p={40} maw={640}>
      {statuses.map((status) => (
        <Message key={status} message={{ ...own, status }} own timeZone={DEMO_TIME_ZONE} />
      ))}
      <Message message={streaming} timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

export function Parts() {
  const parts: ChatMessage = {
    ...answer,
    parts: [
      { type: 'reasoning', text: 'Still thinking about it', state: 'streaming' },
      { type: 'tool', name: 'search_docs', state: 'running' },
      { type: 'tool', name: 'read_file', title: 'Read theme.ts', state: 'done' },
      { type: 'tool', name: 'run_tests', state: 'error' },
      { type: 'text', text: 'Text keeps its\nline breaks.' },
      { type: 'file', name: 'report.pdf', url: '#', size: 48_000 },
    ],
  };
  return (
    <Stack p={40} maw={640}>
      <Message message={parts} variant="row" timeZone={DEMO_TIME_ZONE} />
      <Message message={parts} own timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

export function WithRenderPart() {
  return (
    <Stack p={40} maw={640}>
      <Message
        message={answer}
        variant="row"
        timeZone={DEMO_TIME_ZONE}
        renderPart={({ part }) =>
          part.type === 'text' ? <Code block>{part.text}</Code> : undefined
        }
      />
    </Stack>
  );
}

export function Composition() {
  return (
    <Stack p={40} maw={640}>
      <Message message={withFile} variant="row" timeZone={DEMO_TIME_ZONE}>
        <Message.Avatar radius="sm" />
        <Message.Author />
        <Message.Meta />
        <Message.Body />
      </Message>
    </Stack>
  );
}

export function WithColor() {
  return (
    <Stack p={40} maw={640}>
      <Message
        message={own}
        own
        color="yellow"
        autoContrast
        radius="sm"
        timeZone={DEMO_TIME_ZONE}
      />
    </Stack>
  );
}

const media: ChatMessage = { ...withFile, parts: [logoImages[0], voiceMessage, logoVideo] };

export function Media() {
  const store = useMessageList({ messages: [media], onMediaClick: () => {} });
  return (
    <Stack p={40} maw={640}>
      <Message message={media} store={store} timeZone={DEMO_TIME_ZONE} />
      <Message message={media} own timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

export function TouchBar() {
  const store = useMessageList({ messages: [own], currentUserId: 'me', onReply: () => {} });
  return (
    <Stack p={40} maw={640}>
      <Message message={own} store={store} timeZone={DEMO_TIME_ZONE}>
        <Message.Body />
        <Message.Actions display="bar" />
        <Message.Meta />
      </Message>
      <Message message={answer} timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

const NO_SIZE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#1c7ed6"/></svg>'
)}`;
const SMALL = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="12" fill="#1c7ed6"/></svg>'
)}`;

export function PlainParts() {
  const parts: ChatMessage = {
    ...answer,
    status: 'streaming',
    parts: [
      { type: 'tool', name: 'search_docs', title: 'Searching the docs', state: 'running' },
      { type: 'tool', name: 'read_file', title: 'Read theme.ts', state: 'done', output: 'ok' },
      { type: 'tool', name: 'run_tests', title: 'Ran the tests', state: 'error' },
      { type: 'file', name: 'no-size.svg', mediaType: 'image/svg+xml', url: NO_SIZE },
      { type: 'file', name: 'small.svg', mediaType: 'image/svg+xml', url: SMALL },
      { type: 'text', text: 'Being written' },
    ],
  };
  return (
    <Stack p={40} maw={640}>
      <Message message={parts} variant="row" timeZone={DEMO_TIME_ZONE}>
        <Message.Avatar />
        <Message.Author />
        <Message.Body>
          <Message.Parts toolVariant="plain" />
        </Message.Body>
      </Message>
      <Message message={{ ...parts, status: undefined }} own={false} timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

const renderClickTime = ({ message }: MessageListItem) => (
  <Message message={message} timeDisplay="click" />
);

/** Messages whose time shows on a press, in a list and on its own with a link, for the keyboard */
export function ClickTime() {
  const linked: ChatMessage = {
    ...own,
    id: 'linked',
    parts: [{ type: 'text', text: 'The notes are at https://mantine.dev' }],
  };

  const store = useMessageList({
    messages: threads.maya.slice(0, 3),
    currentUserId: 'me',
    onReply: () => {},
    onReact: () => {},
  });

  return (
    <Stack p={40} maw={640}>
      <MessageList
        store={store}
        renderMessage={renderClickTime}
        timeZone={DEMO_TIME_ZONE}
        h={320}
      />
      <Message message={linked} own timeDisplay="click" timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

/** The docs demos of the placement options, so the browser tests see them */
const demoStory = ({ component: Demo }: { component: React.ComponentType }) =>
  function DemoStory() {
    return (
      <Stack p={40} maw={640}>
        <Demo />
      </Stack>
    );
  };

export const RowLayout = demoStory(messageRowLayout);
export const GroupBubbles = demoStory(messageGroupBubbles);
export const BottomSection = demoStory(messageBottomSection);
export const ActionsPosition = demoStory(messageActionsPosition);
export const SystemMessage = demoStory(messageSystem);
export const ReadTime = demoStory(messageReadTime);
export const QuoteLines = demoStory(messageQuoteLines);
export const InlineTime = demoStory(messageInlineTime);
export const QuoteTop = demoStory(messageQuoteTop);
export const DeleteConfirm = demoStory(messageDeleteConfirm);
export const AuthorColors = demoStory(messageAuthorColors);

const inlineAuthor: ChatMessage = {
  id: 'inline',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel', color: 'grape' },
  createdAt: new Date(Date.UTC(2026, 10, 13, 9, 41)),
  parts: [{ type: 'text', text: 'Is the stream starting on time?' }],
};

export function InlineAuthor() {
  return (
    <Stack p={40} maw={640}>
      {(['row', 'bubble'] as const).map((variant) => (
        <Message
          key={variant}
          message={inlineAuthor}
          variant={variant}
          own={false}
          data-variant-story={variant}
        >
          <Message.Body>
            <Message.Author />
            <Message.Parts />
          </Message.Body>
        </Message>
      ))}
    </Stack>
  );
}

const timeMessage = (id: string, text: string): ChatMessage => ({
  id,
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text }],
});

export function TimeDisplay() {
  return (
    <Stack p={40} maw={640}>
      <Message
        timeZone={DEMO_TIME_ZONE}
        message={timeMessage('1', 'Hover me: my time shows in its place.')}
        timeDisplay="hover"
      />
      <Message
        timeZone={DEMO_TIME_ZONE}
        message={timeMessage('2', 'Press me: my time opens under me.')}
        timeDisplay="click"
      />
    </Stack>
  );
}

const markdown = createReactMarkdownAdapter(Markdown);

export function InlineTimeMarkdown() {
  const message: ChatMessage = {
    ...own,
    parts: [
      { type: 'text', text: 'Two paragraphs.\n\nThe time sits at the end of the **last** one.' },
    ],
  };

  return (
    <MarkdownAdapterProvider adapter={markdown}>
      <Stack p={40} maw={360}>
        <Message message={message} own timeZone={DEMO_TIME_ZONE} keepBubble>
          <Message.Body>
            <Message.Parts />
            <Message.Meta />
          </Message.Body>
        </Message>
      </Stack>
    </MarkdownAdapterProvider>
  );
}
