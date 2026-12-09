import { Modal } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { fireEvent, waitFor } from '@testing-library/react';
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

  it('says why a dropped file was not attached when the drop area itself turns it away', async () => {
    const onReject = jest.fn();
    render(
      <Composer
        withAttachments
        maxFiles={1}
        onReject={onReject}
        dropzoneProps={{ withinPortal: false }}
      />
    );
    const files = ['a.pdf', 'b.pdf'].map(
      (name) => new File(['x'], name, { type: 'application/pdf' })
    );
    fireEvent.drop(document.querySelector('input[type="file"]')!.parentElement!, {
      dataTransfer: {
        files,
        items: files.map((file) => ({ kind: 'file', type: file.type, getAsFile: () => file })),
        types: ['Files'],
      },
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 file can be attached');
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onReject.mock.calls[0][0].map((rejection: any) => rejection.file.name)).toEqual([
      'b.pdf',
    ]);
    expect(screen.getByText('a.pdf')).toBeInTheDocument();
  });

  it('hands a file that a validator of the drop area turns away to onReject without breaking', async () => {
    const onReject = jest.fn();
    render(
      <Composer
        withAttachments
        onReject={onReject}
        dropzoneProps={{
          withinPortal: false,
          validator: () => ({ code: 'virus', message: 'Infected' }),
        }}
      />
    );
    const file = new File(['x'], 'a.pdf', { type: 'application/pdf' });
    fireEvent.drop(document.querySelector('input[type="file"]')!.parentElement!, {
      dataTransfer: {
        files: [file],
        items: [{ kind: 'file', type: file.type, getAsFile: () => file }],
        types: ['Files'],
      },
    });
    await waitFor(() => expect(onReject).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeInTheDocument();
  });

  it('sends nothing for text of only invisible characters, such as zero-width spaces', async () => {
    const onSend = jest.fn();
    render(<Composer onSend={onSend} />);
    const box = screen.getByRole('textbox', { name: 'Message' });
    await userEvent.type(box, '\u200b\u200d\u2060\ufeff\u00ad\u200e {Enter}');
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await userEvent.type(box, '\u200bok{Enter}');
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('leaves focus where it is when the composer mounts with a reply, as a restored draft does', () => {
    render(
      <>
        <button type="button">Elsewhere</button>
        <Composer replyTo={replyTo} />
      </>
    );
    expect(screen.getByRole('textbox', { name: 'Message' })).not.toHaveFocus();
  });
});

describe('Composer file names break-it', () => {
  it('shows the name of a file without the characters that turn it around, in its chip and in why it was turned away', () => {
    render(<Composer withAttachments maxSize={1} />);
    const files = ['photo‮gnp.exe', 'big⁧fdp.exe⁩'].map(
      (name, index) => new File(['x'.repeat(index * 2)], name, { type: 'image/png' })
    );
    fireEvent.paste(screen.getByRole('textbox', { name: 'Message' }), {
      clipboardData: { files, getData: () => '' },
    });
    expect(screen.getByRole('listitem')).toHaveTextContent(/^photognp\.exe/);
    expect(screen.getByRole('button', { name: 'Remove photognp.exe' })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('bigfdp.exe');
  });
});

describe('Composer direction break-it', () => {
  it('writes text from right to left when it starts in Hebrew or Arabic, and leaves an empty box in the direction of the page', async () => {
    render(<Composer />);
    const box = screen.getByRole('textbox', { name: 'Message' });
    expect(box).not.toHaveAttribute('dir');
    await userEvent.type(box, 'שלום');
    expect(box).toHaveAttribute('dir', 'auto');
  });
});
