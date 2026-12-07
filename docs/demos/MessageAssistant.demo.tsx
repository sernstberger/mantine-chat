import { MantineDemo } from '@mantinex/demo';
import {
  ChatMessage,
  createReactMarkdownAdapter,
  MarkdownAdapterProvider,
  Message,
} from 'mantine-chat';
import React, { useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { seedMessages } from './Assistant/answers';
import { DEMO_TIME_ZONE } from './data';

const [, answer] = seedMessages;

const markdownAdapter = createReactMarkdownAdapter(Markdown, { remarkPlugins: [remarkGfm] });

const markdownCode = `
import '@mantine/code-highlight/styles.css';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createReactMarkdownAdapter, MarkdownAdapterProvider, Message } from 'mantine-chat';
import { message } from './data';

// Create the adapter once, outside of components
const markdown = createReactMarkdownAdapter(Markdown, { remarkPlugins: [remarkGfm] });

function Demo() {
  return (
    <MarkdownAdapterProvider adapter={markdown}>
      <Message message={message} variant="row" />
    </MarkdownAdapterProvider>
  );
}
`;

function MarkdownDemo() {
  return (
    <MarkdownAdapterProvider adapter={markdownAdapter}>
      <Message message={answer} variant="row" timeZone={DEMO_TIME_ZONE} />
    </MarkdownAdapterProvider>
  );
}

export const messageMarkdown: MantineDemo = {
  type: 'code',
  component: MarkdownDemo,
  code: markdownCode,
};

const actionsCode = `
import { useState } from 'react';
import { ChatMessage, Message } from 'mantine-chat';
import { answer } from './data';

const failed: ChatMessage = {
  ...answer,
  status: 'error',
  parts: [{ type: 'text', text: 'Set the fullWidth' }],
};

function Demo() {
  const [message, setMessage] = useState(failed);

  // A real app asks for the answer again and streams it into the message
  const answerAgain = () => {
    setMessage({ ...answer, status: 'streaming', parts: [] });
    setTimeout(() => setMessage(answer), 1000);
  };

  return (
    <Message
      message={message}
      variant="row"
      withCopyButton
      onRetry={answerAgain}
      onRegenerate={answerAgain}
    />
  );
}
`;

function ActionsDemo() {
  const failed: ChatMessage = {
    ...answer,
    status: 'error',
    parts: [{ type: 'text', text: 'Set the fullWidth' }],
  };
  const [message, setMessage] = useState(failed);

  const answerAgain = () => {
    setMessage({ ...answer, status: 'streaming', parts: [] });
    setTimeout(() => setMessage(answer), 1000);
  };

  return (
    <MarkdownAdapterProvider adapter={markdownAdapter}>
      <Message
        message={message}
        variant="row"
        timeZone={DEMO_TIME_ZONE}
        withCopyButton
        onRetry={answerAgain}
        onRegenerate={answerAgain}
      />
    </MarkdownAdapterProvider>
  );
}

export const messageAnswerActions: MantineDemo = {
  type: 'code',
  component: ActionsDemo,
  code: actionsCode,
};
