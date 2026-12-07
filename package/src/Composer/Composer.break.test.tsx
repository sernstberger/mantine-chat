import { Modal } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatReply } from '../types';
import { Composer } from './Composer';

const replyTo: ChatReply = { id: '1', author: { id: 'maya', name: 'Maya Chen' }, text: 'Hi' };

describe('Composer break-it', () => {
  it('cancels the reply with Escape and keeps a dialog around the composer open', async () => {
    const onClose = jest.fn();
    const onCancelReply = jest.fn();
    const onPanelKeyDown = jest.fn();
    render(
      <Modal opened onClose={onClose} title="Chat" transitionProps={{ duration: 0 }}>
        <div role="dialog" aria-label="Support" onKeyDown={onPanelKeyDown}>
          <Composer replyTo={replyTo} onCancelReply={onCancelReply} />
        </div>
      </Modal>
    );
    await userEvent.click(screen.getByRole('textbox', { name: 'Message' }));
    await userEvent.keyboard('{Escape}');
    expect(onCancelReply).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    expect(onPanelKeyDown).not.toHaveBeenCalled();
  });
});
