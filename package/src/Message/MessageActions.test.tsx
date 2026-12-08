import { render, screen, userEvent } from '@mantine-tests/core';
import { DirectionProvider } from '@mantine/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const handlers = { onReply: () => {}, onReact: () => {}, withCopyButton: true };
const focused = () => document.activeElement?.getAttribute('aria-label');

describe('mantine-chat/MessageActions', () => {
  itIsMessagePart({
    component: Message.Actions,
    name: 'MessageActions',
    selector: 'actions',
    refType: HTMLDivElement,
    messageProps: { ...testProps, onReply: () => {} },
  });

  it('is a toolbar named by labels.actions; the arrow keys, Home and End move between its buttons', async () => {
    const onKeyDown = jest.fn();
    render(
      <TestMessage {...testProps} {...handlers} labels={{ actions: 'Actions' }}>
        <Message.Actions onKeyDown={onKeyDown} />
      </TestMessage>
    );
    expect(screen.getByRole('toolbar', { name: 'Actions' })).toBeInTheDocument();

    await userEvent.tab();
    expect(focused()).toBe('Reply');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Add reaction');
    await userEvent.keyboard('{End}');
    expect(focused()).toBe('Copy');
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('Reply');
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Copy');
    await userEvent.keyboard('{Home}');
    expect(focused()).toBe('Reply');
    await userEvent.keyboard('a');
    expect(focused()).toBe('Reply');
    expect(onKeyDown).toHaveBeenCalledTimes(6);
  });

  it('turns the arrow keys around from right to left, and leaves the keys of its popovers alone', async () => {
    render(
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <TestMessage {...testProps} {...handlers}>
          <Message.Actions />
        </TestMessage>
      </DirectionProvider>
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Add reaction');

    await userEvent.keyboard('{Enter}');
    const emoji = await screen.findByRole('button', { name: '👍' });
    emoji.focus();
    await userEvent.keyboard('{End}');
    expect(emoji).toHaveFocus();
  });

  it('is not a toolbar as one menu button, where the arrow keys do nothing', async () => {
    render(
      <TestMessage {...testProps} {...handlers} actions={{ display: 'menu' }}>
        <Message.Actions />
      </TestMessage>
    );
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(focused()).toBe('More actions');
  });
});
