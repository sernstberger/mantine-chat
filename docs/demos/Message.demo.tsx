import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import React, { useRef, useState } from 'react';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '@mantine/emoji';
import { Lightbox } from '@mantine/lightbox';
import {
  assistantMessages,
  DEMO_TIME_ZONE,
  editText,
  me,
  mediaSlides,
  replyTo,
  threadReplies,
  threads,
  threadSummary,
  toggleReaction,
} from './data';
import { logoImages, logoVideo, mockupImages, voiceMessage } from './media';

const [, own, , withFile] = threads.maya;
const [, answer] = assistantMessages;

const variantsCode = `
import { Stack } from '@mantine/core';
import { Message } from 'mantine-chat';
import { messages } from './data';

function Demo() {
  return (
    <Stack>
      <Message message={messages[0]} own={false} />
      <Message message={messages[1]} own />
      <Message message={messages[0]} own={false} variant="row" />
      <Message message={messages[1]} own variant="row" />
    </Stack>
  );
}
`;

function VariantsDemo() {
  return (
    <Stack>
      <Message message={withFile} own={false} timeZone={DEMO_TIME_ZONE} />
      <Message message={own} own timeZone={DEMO_TIME_ZONE} />
      <Message message={withFile} own={false} variant="row" timeZone={DEMO_TIME_ZONE} />
      <Message message={own} own variant="row" timeZone={DEMO_TIME_ZONE} />
    </Stack>
  );
}

export const messageVariants: MantineDemo = {
  type: 'code',
  component: VariantsDemo,
  code: variantsCode,
};

const partsCode = `
import { Code } from '@mantine/core';
import { ChatMessage, Message, MessageList } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'assistant',
  author: { id: 'assistant', name: 'Assistant' },
  createdAt: '2026-11-13T09:40:05Z',
  parts: [
    { type: 'reasoning', text: 'The user asks about Button width...', state: 'done' },
    { type: 'tool', name: 'search_docs', title: 'Search docs: "Button fullWidth"', state: 'done' },
    { type: 'text', text: 'Set the fullWidth prop...' },
  ],
};

function Demo() {
  return (
    <Message
      message={message}
      variant="row"
      // Return undefined to keep the default rendering of a part
      renderPart={(part) =>
        part.type === 'text' ? <Code block>{part.text}</Code> : undefined
      }
    />
  );
}
`;

function PartsDemo() {
  return <Message message={answer as ChatMessage} variant="row" timeZone={DEMO_TIME_ZONE} />;
}

export const messageParts: MantineDemo = {
  type: 'code',
  component: PartsDemo,
  code: partsCode,
};

const compoundCode = `
import { Message } from 'mantine-chat';
import { message } from './data';

function Demo() {
  return (
    <Message message={message} variant="row">
      <Message.Avatar radius="sm" />
      <Message.Author />
      <Message.Meta />
      <Message.Body />
    </Message>
  );
}
`;

function CompoundDemo() {
  return (
    <Message message={withFile} variant="row" timeZone={DEMO_TIME_ZONE}>
      <Message.Avatar radius="sm" />
      <Message.Author />
      <Message.Meta />
      <Message.Body />
    </Message>
  );
}

export const messageCompound: MantineDemo = {
  type: 'code',
  component: CompoundDemo,
  code: compoundCode,
};

const retryCode = `
import { useState } from 'react';
import { ChatMessage, Message, MessageList } from 'mantine-chat';

const failed: ChatMessage = {
  id: '1',
  role: 'user',
  createdAt: '2026-11-13T09:44:00Z',
  status: 'error',
  parts: [{ type: 'text', text: 'Looks great. Want to walk through it at 10?' }],
};

function Demo() {
  const [message, setMessage] = useState(failed);

  // A real app sends the message again and sets the status from the result
  const retry = () => {
    setMessage({ ...failed, status: 'sending' });
    setTimeout(() => setMessage({ ...failed, status: 'delivered' }), 1000);
  };

  return <Message message={message} onRetry={retry} />;
}
`;

function RetryDemo() {
  const failed: ChatMessage = { ...own, status: 'error' };
  const [message, setMessage] = useState(failed);

  const retry = () => {
    setMessage({ ...failed, status: 'sending' });
    setTimeout(() => setMessage({ ...failed, status: 'delivered' }), 1000);
  };

  return <Message message={message} onRetry={retry} timeZone={DEMO_TIME_ZONE} />;
}

export const messageRetry: MantineDemo = {
  type: 'code',
  component: RetryDemo,
  code: retryCode,
};

const reactionsCode = `
import { useState } from 'react';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '@mantine/emoji';
import { ChatMessage, ChatReaction, ChatUser, Message } from 'mantine-chat';

const emojiData = emojiMartAdapter(data);
const me: ChatUser = { id: 'me', name: 'You' };
const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };

const initial: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:48:00Z',
  parts: [{ type: 'text', text: 'Perfect, see you at 10' }],
  reactions: [
    { emoji: '👍', users: [omar, me] },
    { emoji: '🎉', users: [omar] },
  ],
};

// Adds the user to the reaction with this emoji, or removes them
function toggleReaction(reactions: ChatReaction[] = [], emoji: string, user: ChatUser) {
  const existing = reactions.find((reaction) => reaction.emoji === emoji);

  if (!existing) {
    return [...reactions, { emoji, users: [user] }];
  }

  const mine = existing.users.some((item) => item.id === user.id);
  const users = mine
    ? existing.users.filter((item) => item.id !== user.id)
    : [...existing.users, user];
  return reactions.map((reaction) => (reaction === existing ? { emoji, users } : reaction));
}

function Demo() {
  const [message, setMessage] = useState(initial);

  return (
    <Message
      message={message}
      own={false}
      currentUserId={me.id}
      emojiData={emojiData}
      onReact={(_, emoji) =>
        setMessage({ ...message, reactions: toggleReaction(message.reactions, emoji, me) })
      }
    />
  );
}
`;

const emojiData = emojiMartAdapter(data);
const omar = { id: 'omar', name: 'Omar Haddad' };

function ReactionsDemo() {
  const [message, setMessage] = useState<ChatMessage>({
    ...threads.maya.at(-1)!,
    reactions: [
      { emoji: '👍', users: [omar, me] },
      { emoji: '🎉', users: [omar] },
    ],
  });

  return (
    <Message
      message={message}
      own={false}
      timeZone={DEMO_TIME_ZONE}
      currentUserId={me.id}
      emojiData={emojiData}
      onReact={(_, emoji) =>
        setMessage({ ...message, reactions: toggleReaction(message.reactions, emoji, me) })
      }
    />
  );
}

export const messageReactions: MantineDemo = {
  type: 'code',
  component: ReactionsDemo,
  code: reactionsCode,
};

const quoteCode = `
import { useRef } from 'react';
import { ChatMessage, Message, MessageList } from 'mantine-chat';
import { messages } from './data';

// The last message answers the first one
const thread: ChatMessage[] = [
  ...messages,
  {
    id: 'answer',
    role: 'user',
    createdAt: '2026-11-13T09:50:00Z',
    parts: [{ type: 'text', text: 'It is. I moved QA up by a day.' }],
    replyTo: { id: messages[0].id, author: messages[0].author, text: 'Did you get a chance...' },
  },
];

function Demo() {
  const scrollToMessage = useRef<(messageId: string) => void>(null);

  return (
    <MessageList
      h={280}
      messages={thread}
      scrollToMessageRef={scrollToMessage}
      renderMessage={(message) => (
        <Message message={message} onQuoteClick={(id) => scrollToMessage.current?.(id)} />
      )}
    />
  );
}
`;

const quoteThread: ChatMessage[] = [
  ...threads.maya,
  {
    id: 'answer',
    role: 'user',
    author: me,
    createdAt: '2026-11-13T09:50:00Z',
    parts: [{ type: 'text', text: 'It is. I moved QA up by a day.' }],
    replyTo: replyTo(threads.maya[0]),
  },
];

function QuoteDemo() {
  const scrollToMessage = useRef<(messageId: string) => void>(null);

  return (
    <MessageList
      h={280}
      messages={quoteThread}
      timeZone={DEMO_TIME_ZONE}
      currentUserId={me.id}
      scrollToMessageRef={scrollToMessage}
      renderMessage={(message) => (
        <Message
          message={message}
          own={message.author?.id === me.id}
          timeZone={DEMO_TIME_ZONE}
          onQuoteClick={(id) => scrollToMessage.current?.(id)}
        />
      )}
    />
  );
}

export const messageQuote: MantineDemo = {
  type: 'code',
  component: QuoteDemo,
  code: quoteCode,
};

const actionsCode = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const initial: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'You' },
  createdAt: '2026-11-12T16:24:00Z',
  parts: [{ type: 'text', text: 'Reading it now. The timeline looks tight but doable.' }],
};

function Demo() {
  const [message, setMessage] = useState(initial);
  const [last, setLast] = useState('Hover the message, or tab into it.');

  return (
    <Stack>
      <Message
        message={message}
        withCopyButton
        onReply={() => setLast('Reply pressed')}
        onEdit={(_, text) => {
          setMessage({ ...message, parts: [{ type: 'text', text }], edited: true });
          setLast('Edited');
        }}
        onDelete={() => {
          setMessage({ ...message, deleted: true });
          setLast('Deleted');
        }}
      />
      <Text size="sm">{last}</Text>
    </Stack>
  );
}
`;

function ActionsDemo() {
  const [message, setMessage] = useState<ChatMessage>(own);
  const [last, setLast] = useState('Hover the message, or tab into it.');

  return (
    <Stack pt="md">
      <Message
        message={message}
        own
        timeZone={DEMO_TIME_ZONE}
        withCopyButton
        onReply={() => setLast('Reply pressed')}
        onEdit={(_, text) => {
          setMessage({ ...message, ...editText(message, text) });
          setLast('Edited');
        }}
        onDelete={() => {
          setMessage({ ...message, deleted: true });
          setLast('Deleted');
        }}
      />
      <Text size="sm">{last}</Text>
    </Stack>
  );
}

export const messageActions: MantineDemo = {
  type: 'code',
  component: ActionsDemo,
  code: actionsCode,
};

const threadCode = `
import { useState } from 'react';
import { Stack, Text } from '@mantine/core';
import { ChatMessage, Message } from 'mantine-chat';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'lena', name: 'Lena Vogel' },
  createdAt: '2026-11-12T14:02:00Z',
  parts: [{ type: 'text', text: 'Quick poll: does the new header feel too dark to anyone?' }],
  thread: {
    count: 3,
    lastReplyAt: '2026-11-12T14:15:00Z',
    participants: [
      { id: 'priya', name: 'Priya Nair' },
      { id: 'lena', name: 'Lena Vogel' },
    ],
  },
};

function Demo() {
  const [opened, setOpened] = useState(false);

  return (
    <Stack>
      <Message message={message} own={false} onOpenThread={() => setOpened(true)} />
      <Text size="sm">{opened ? 'Your app opens the thread here.' : 'Press the summary.'}</Text>
    </Stack>
  );
}
`;

const [poll] = threads.design;

function ThreadDemo() {
  const [opened, setOpened] = useState(false);

  return (
    <Stack>
      <Message
        message={{ ...poll, thread: threadSummary(threadReplies[poll.id]) }}
        own={false}
        timeZone={DEMO_TIME_ZONE}
        onOpenThread={() => setOpened(true)}
      />
      <Text size="sm">{opened ? 'Your app opens the thread here.' : 'Press the summary.'}</Text>
    </Stack>
  );
}

export const messageThread: MantineDemo = {
  type: 'code',
  component: ThreadDemo,
  code: threadCode,
};

const imagesCode = `
import { Stack } from '@mantine/core';
import { Lightbox, LightboxSlideData } from '@mantine/lightbox';
import { ChatFilePart, ChatMessage, Message } from 'mantine-chat';
import { messages } from './data';

const slide = ({ url, name, mediaType = '', tracks }: ChatFilePart): LightboxSlideData | undefined =>
  mediaType.startsWith('image/')
    ? { src: url, alt: name }
    : mediaType.startsWith('video/')
      ? { type: 'video', src: url, label: name, tracks }
      : undefined;

// Every image and video of the conversation in order; the viewer starts at the one that was pressed
function mediaSlides(messages: ChatMessage[], opened: ChatFilePart) {
  const parts = messages
    .flatMap((message) => message.parts)
    .filter((part) => part.type === 'file')
    .filter((part) => slide(part));
  return {
    slides: parts.map((part) => slide(part)!),
    startIndex: Math.max(parts.indexOf(opened), 0),
  };
}

function Demo() {
  return (
    <Stack>
      <Lightbox.Provider withZoom withThumbnails />
      {messages.map((message) => (
        <Message
          key={message.id}
          message={message}
          onMediaClick={(part) => Lightbox.open(mediaSlides(messages, part))}
        />
      ))}
    </Stack>
  );
}
`;

const imageMessages: ChatMessage[] = [
  {
    ...threads.design[13],
    id: 'images-1',
    parts: [{ type: 'text', text: 'The logo on both headers.' }, ...logoImages],
  },
  {
    ...threads.design[4],
    id: 'images-2',
    parts: [{ type: 'text', text: 'And the page I tried it on.' }, mockupImages[0]],
  },
];

function ImagesDemo() {
  return (
    <Stack>
      <Lightbox.Provider withZoom withThumbnails />
      {imageMessages.map((message) => (
        <Message
          key={message.id}
          message={message}
          own={message.author?.id === me.id}
          timeZone={DEMO_TIME_ZONE}
          onMediaClick={(part) => Lightbox.open(mediaSlides(imageMessages, part))}
        />
      ))}
    </Stack>
  );
}

export const messageImages: MantineDemo = {
  type: 'code',
  component: ImagesDemo,
  code: imagesCode,
};

const mediaCode = `
import { Stack } from '@mantine/core';
import { Message } from 'mantine-chat';
import { messages } from './data';

// messages[0].parts: [{ type: 'file', name: 'voice-message.mp3', mediaType: 'audio/mpeg', url }]
// messages[1].parts: [{ type: 'file', name: 'logo-in-both-themes.mp4', mediaType: 'video/mp4', url }]
function Demo() {
  return (
    <Stack>
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
    </Stack>
  );
}
`;

const mediaMessages: ChatMessage[] = [
  { ...threads.design[13], id: 'media-1', parts: [voiceMessage] },
  {
    ...threads.design[4],
    id: 'media-2',
    parts: [{ type: 'text', text: 'Here is the logo in both themes.' }, logoVideo],
  },
];

function MediaDemo() {
  return (
    <Stack>
      {mediaMessages.map((message) => (
        <Message
          key={message.id}
          message={message}
          own={message.author?.id === me.id}
          timeZone={DEMO_TIME_ZONE}
        />
      ))}
    </Stack>
  );
}

export const messageMedia: MantineDemo = {
  type: 'code',
  component: MediaDemo,
  code: mediaCode,
};
