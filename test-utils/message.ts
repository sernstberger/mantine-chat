import type { ChatMessage } from '../package/src/types';
import type { MessageProps } from '../package/src/Message/Message';

/** A message and the props of a `Message` for the tests of its parts */
export const testMessage: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};

export const testAnswer: ChatMessage = { ...testMessage, role: 'assistant' };

export const testProps: MessageProps = {
  message: testMessage,
  own: false,
  timeZone: 'UTC',
  withCopyButton: false,
};
