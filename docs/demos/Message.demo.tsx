import { Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message } from 'mantine-chat';
import React, { useState } from 'react';
import { assistantMessages, DEMO_TIME_ZONE, threads } from './data';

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
import { ChatMessage, Message } from 'mantine-chat';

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
import { ChatMessage, Message } from 'mantine-chat';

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
