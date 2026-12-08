import { MantineDemo } from '@mantinex/demo';
import {
  ChatMessage,
  createReactMarkdownAdapter,
  MarkdownAdapterProvider,
  Message,
  useMessageList,
} from 'mantine-chat';
import React, { useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { seedMessages } from './Assistant/answers';
import { DEMO_TIME_ZONE } from './data';

const [, answer] = seedMessages;

const markdownAdapter = createReactMarkdownAdapter(Markdown, { remarkPlugins: [remarkGfm] });

const actionsCode = `
import { useState } from 'react';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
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

  const chat = useMessageList({
    messages: [message],
    onRetry: answerAgain,
    onRegenerate: answerAgain,
  });

  return (
    <Message message={message} variant="row" store={chat} />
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

  const chat = useMessageList({
    messages: [message],
    onRetry: answerAgain,
    onRegenerate: answerAgain,
  });

  return (
    <MarkdownAdapterProvider adapter={markdownAdapter}>
      <Message message={message} variant="row" timeZone={DEMO_TIME_ZONE} store={chat} />
    </MarkdownAdapterProvider>
  );
}

export const messageAnswerActions: MantineDemo = {
  type: 'code',
  component: ActionsDemo,
  code: actionsCode,
};
