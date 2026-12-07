import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message } from 'mantine-chat';
import React, { useState } from 'react';
import { DEMO_TIME_ZONE, threads } from './data';

const [, own] = threads.maya;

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
