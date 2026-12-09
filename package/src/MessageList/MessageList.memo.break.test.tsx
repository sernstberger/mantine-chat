import { MantineProvider } from '@mantine/core';
import { act, render } from '@testing-library/react';
import React, { useState } from 'react';
import type { ChatMessage } from '../types';
import { Message } from '../Message/Message';
import { useOptionalMessageContext } from '../Message/Message.context';
import { TestList } from '../../../test-utils/test-list';
import { MessageList } from './MessageList';
import { useMessageList } from './use-message-list';

const note = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
});
const messages = [note('a'), note('b'), note('c')];

describe('MessageList rendering break-it', () => {
  it('renders no message again when the app renders again with the same messages', () => {
    const renderMessage = jest.fn(({ message }: { message: ChatMessage }) => message.id);
    const { rerender } = render(
      <TestList messages={messages} renderMessage={renderMessage} timeZone="UTC" />,
      { wrapper: MantineProvider }
    );
    renderMessage.mockClear();
    rerender(<TestList messages={messages} renderMessage={renderMessage} timeZone="UTC" />);
    expect(renderMessage).not.toHaveBeenCalled();
  });

  it('renders no message again for quickReactions written inline, until the emoji change', () => {
    const rendered = jest.fn();
    function Part() {
      useOptionalMessageContext();
      rendered();
      return null;
    }
    const renderMessage = ({ message }: { message: ChatMessage }) => (
      <Message message={message}>
        <Part />
      </Message>
    );
    let setEmoji: (emoji: string) => void;
    function App() {
      const [emoji, set] = useState('👍');
      const [, rerender] = useState(0);
      setEmoji = (next) => {
        set(next);
        rerender((count) => count + 1);
      };
      const store = useMessageList({ messages, onReact: () => {}, quickReactions: [emoji] });
      return <MessageList store={store} renderMessage={renderMessage} timeZone="UTC" />;
    }
    render(
      <MantineProvider>
        <App />
      </MantineProvider>
    );
    rendered.mockClear();

    act(() => setEmoji('👍'));
    expect(rendered).not.toHaveBeenCalled();

    act(() => setEmoji('🎉'));
    expect(rendered).toHaveBeenCalledTimes(3);
  });

  it('renders no message of its own again when older messages load above them', () => {
    const renderPart = jest.fn((_payload: { message: ChatMessage }) => undefined);
    const theme = { components: { Message: Message.extend({ defaultProps: { renderPart } }) } };
    let loadOlder: () => void;
    function App() {
      const [items, setItems] = useState(messages);
      loadOlder = () =>
        setItems([{ ...note('older'), author: { id: 'omar', name: 'Omar' } }, ...messages]);
      return <MessageList messages={items} timeZone="UTC" />;
    }
    render(
      <MantineProvider theme={theme}>
        <App />
      </MantineProvider>
    );
    renderPart.mockClear();

    act(() => loadOlder());
    const rendered = renderPart.mock.calls.map(([{ message }]) => message.id);
    expect(new Set(rendered)).toEqual(new Set(['older']));
  });
});
