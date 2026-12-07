import { Modal } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatReply } from '../types';
import { Composer } from './Composer';

const replyTo: ChatReply = { id: '1', author: { id: 'maya', name: 'Maya Chen' }, text: 'Hi' };

describe('Composer break-it', () => {
  it('cancels the reply with Escape and keeps a dialog around the composer open', async () => {
    const onClose = jest.fn();
    const onReplyCancel = jest.fn();
    const onPageKeyDown = jest.fn();
    document.addEventListener('keydown', onPageKeyDown);
    render(
      <Modal opened onClose={onClose} title="Chat" transitionProps={{ duration: 0 }}>
        <Composer replyTo={replyTo} onReplyCancel={onReplyCancel} />
      </Modal>
    );
    await userEvent.click(screen.getByRole('textbox', { name: 'Message' }));
    await userEvent.keyboard('{Escape}');
    expect(onReplyCancel).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(onPageKeyDown).not.toHaveBeenCalled();
    document.removeEventListener('keydown', onPageKeyDown);
  });
});
