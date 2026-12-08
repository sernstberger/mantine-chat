import { MantineProvider } from '@mantine/core';
import { act, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { MessageList, type MessageListItem } from './MessageList';

interface Note extends ChatMessage {
  chunks?: number;
}

const note = (id: string, chunks = 0): Note => ({
  id,
  role: 'assistant',
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
  chunks,
});

const renderMessage = ({ message }: MessageListItem<Note>) => (
  <div>
    <button type="button">{`Copy ${message.id}`}</button>
    {Array.from({ length: message.chunks! }, (_, index) => (
      <a key={index} href="/source">{`Source ${message.id} ${index}`}</a>
    ))}
  </div>
);
const list = (messages: Note[]) => (
  <MessageList messages={messages} renderMessage={renderMessage} />
);
const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;
const copy = (id: string) => screen.getByRole('button', { name: `Copy ${id}` });
const setup = (ui: React.ReactElement) => render(ui, { wrapper: MantineProvider });
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

describe('MessageList tab stop sync', () => {
  it('syncs only the message whose content changed, as each chunk of a streaming answer', async () => {
    const { rerender } = setup(list([note('a'), note('b')]));
    await frame();
    // What a sync of every message would put back
    copy('a').removeAttribute('tabindex');
    item('a').removeAttribute('tabindex');

    rerender(list([note('a'), note('b', 1)]));
    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Source b 0' })).toHaveAttribute('tabindex', '-1')
    );
    expect(copy('a')).not.toHaveAttribute('tabindex');
    expect(item('a')).not.toHaveAttribute('tabindex');
    expect(item('b')).toHaveAttribute('tabindex', '0');
  });

  it('syncs once a frame, however many chunks arrive in it', async () => {
    const { rerender } = setup(list([note('a'), note('b')]));
    await frame();
    const request = jest.spyOn(window, 'requestAnimationFrame');
    const query = jest.spyOn(item('b'), 'querySelectorAll');

    rerender(list([note('a'), note('b', 1)]));
    await Promise.resolve();
    rerender(list([note('a'), note('b', 2)]));
    await Promise.resolve();
    rerender(list([note('a'), note('b', 3)]));
    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Source b 2' })).toHaveAttribute('tabindex', '-1')
    );
    expect(request).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledTimes(1);
    request.mockRestore();
  });

  it('syncs the message that comes and the one that changed in the same frame, not the others', async () => {
    const { rerender } = setup(list([note('a'), note('b')]));
    await frame();
    // What a sync of every message would put back
    copy('a').removeAttribute('tabindex');

    rerender(list([note('a'), note('b', 1)]));
    await Promise.resolve();
    rerender(list([note('a'), note('b', 1), note('c')]));
    await Promise.resolve();
    rerender(list([note('a'), note('b', 2), note('c')]));
    await waitFor(() => expect(item('c')).toHaveAttribute('tabindex', '0'));
    expect(copy('c')).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('link', { name: 'Source b 1' })).toHaveAttribute('tabindex', '-1');
    expect(item('b')).toHaveAttribute('tabindex', '-1');
    expect(copy('a')).not.toHaveAttribute('tabindex');
  });

  it('moves the tab stop from the old message to the new one when focus moves, and queries no controls', async () => {
    const many = Array.from({ length: 50 }, (_, index) => note(`m${index}`, 1));
    setup(list(many));
    await frame();
    const query = jest.spyOn(Element.prototype, 'querySelectorAll');

    act(() => item('m10').focus());
    act(() => item('m11').focus());
    expect(query).toHaveBeenCalledTimes(2);
    query.mockRestore();
    expect(item('m11')).toHaveAttribute('tabindex', '0');
    expect(item('m10')).toHaveAttribute('tabindex', '-1');
    expect(item('m49')).toHaveAttribute('tabindex', '-1');
  });

  it('gives the message focus when a chunk takes away the control that had it', async () => {
    const { rerender } = setup(list([note('a'), note('b', 1)]));
    await frame();
    item('b').focus();
    screen.getByRole('link', { name: 'Source b 0' }).focus();

    rerender(list([note('a'), note('b')]));
    await waitFor(() => expect(item('b')).toHaveFocus());
  });

  it('drops a sync that is due when the list unmounts', async () => {
    const cancel = jest.spyOn(window, 'cancelAnimationFrame');
    const { rerender, unmount } = setup(list([note('a')]));
    await frame();
    rerender(list([note('a', 1)]));
    await Promise.resolve();
    unmount();
    expect(cancel.mock.calls.some(([id]) => id !== 0)).toBe(true);
    await frame();
    cancel.mockRestore();
  });
});
