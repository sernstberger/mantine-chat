import { Modal } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { TestMessage } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};

describe('Message break-it', () => {
  it('closes the editor with Escape and keeps a Modal around the message open', async () => {
    const onClose = jest.fn();
    render(
      <Modal opened onClose={onClose} title="Pinned" transitionProps={{ duration: 0 }}>
        <TestMessage message={message} own timeZone="UTC" onEdit={jest.fn()} />
      </Modal>
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes the quick reactions with Escape and keeps a Modal around the message open', async () => {
    const onClose = jest.fn();
    render(
      <Modal opened onClose={onClose} title="Pinned" transitionProps={{ duration: 0 }}>
        <TestMessage message={message} timeZone="UTC" onReact={jest.fn()} />
      </Modal>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Add reaction' }));
    await screen.findByRole('button', { name: '👍' });
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: '👍' })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('opens files and images in a new tab without telling their site which page linked them', () => {
    const files: ChatMessage = {
      ...message,
      parts: [
        {
          type: 'file',
          name: 'plan.pdf',
          mediaType: 'application/pdf',
          url: 'https://files.example/plan.pdf',
        },
        {
          type: 'file',
          name: 'notes.txt',
          mediaType: 'text/plain',
          url: 'https://files.example/notes.txt',
        },
        {
          type: 'file',
          name: 'photo.png',
          mediaType: 'image/png',
          url: 'https://files.example/photo.png',
        },
      ],
    };
    const { unmount } = render(<TestMessage message={files} timeZone="UTC" />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);
    links.forEach((link) => expect(link).toHaveAttribute('rel', 'noopener noreferrer'));
    unmount();

    render(<TestMessage message={files} timeZone="UTC" onMediaClick={jest.fn()} />);
    expect(screen.getByRole('link', { name: 'Download plan.pdf' })).toHaveAttribute(
      'rel',
      'noopener noreferrer'
    );
  });
});
