import { MantineProvider } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { render as renderInProvider } from '@testing-library/react';
import React from 'react';
import type { ChatReply } from '../types';
import { Composer } from './Composer';

const replyTo: ChatReply = {
  id: '1',
  author: { id: 'maya', name: 'Maya Chen' },
  text: 'Are we still on?\nI can move it.',
};
const box = () => screen.getByRole('textbox', { name: 'Message' });

describe('Composer reply bar', () => {
  it('shows who is answered and the first line of their message, in a status that is announced', () => {
    const { container, rerender } = render(<Composer replyTo={replyTo} />);
    const bar = container.querySelector('.mantine-Composer-reply')!;
    expect(bar).toHaveTextContent('Replying to Maya ChenAre we still on?');
    expect(bar).not.toHaveTextContent('I can move it.');
    expect(screen.getByRole('status')).toBe(bar);
    // Two lines: who is answered, then the quote
    expect(container.querySelector('.mantine-Composer-replyAuthor')).toHaveTextContent(
      /^Replying to Maya Chen$/
    );
    expect(container.querySelector('.mantine-Composer-replyText')).toHaveTextContent(
      /^Are we still on\?$/
    );
    expect(container.querySelector('.mantine-Composer-replyIcon svg')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    expect(box()).not.toHaveFocus();

    rerender(<Composer replyTo={null} />);
    expect(container.querySelector('.mantine-Composer-reply')).not.toBeInTheDocument();
  });

  it('moves focus to the box when a reply starts, and not without one', () => {
    // rerender of @mantine-tests/core drops its Fragment and mounts the Composer again
    const { rerender } = renderInProvider(<Composer />, { wrapper: MantineProvider });
    expect(box()).not.toHaveFocus();
    rerender(<Composer replyTo={replyTo} />);
    expect(box()).toHaveFocus();
  });

  it('cancels the reply with the close button or Escape, and keeps focus in the box', async () => {
    const onReplyCancel = jest.fn();
    const { rerender } = render(<Composer replyTo={replyTo} onReplyCancel={onReplyCancel} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel reply' }));
    expect(onReplyCancel).toHaveBeenCalledTimes(1);
    expect(box()).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onReplyCancel).toHaveBeenCalledTimes(2);

    rerender(<Composer replyTo={replyTo} />);
    await userEvent.keyboard('{Escape}');
    rerender(<Composer onReplyCancel={onReplyCancel} />);
    await userEvent.keyboard('{Escape}');
    expect(onReplyCancel).toHaveBeenCalledTimes(2);
  });

  it('shows the bar first, then the files, then the text box', () => {
    const { container } = render(
      <Composer
        replyTo={replyTo}
        withAttachments
        dropzoneProps={{ withinPortal: false }}
        defaultFiles={[new File(['x'], 'plan.pdf', { type: 'application/pdf' })]}
      />
    );
    const order = ['reply', 'files', 'input'].map((name) =>
      container.querySelector(`.mantine-Composer-${name}`)
    );
    expect(order[0]!.compareDocumentPosition(order[1]!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(order[1]!.compareDocumentPosition(order[2]!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('sends the message that is answered with the text, and nothing extra without a reply', async () => {
    const onSend = jest.fn();
    const { rerender } = render(<Composer replyTo={replyTo} onSend={onSend} />);
    await userEvent.type(box(), 'Yes{Enter}');
    expect(onSend).toHaveBeenLastCalledWith({ text: 'Yes', files: [], replyTo });

    rerender(<Composer onSend={onSend} />);
    await userEvent.type(box(), 'OK{Enter}');
    expect(onSend).toHaveBeenLastCalledWith({ text: 'OK', files: [], replyTo: null });
  });

  it('takes its words from labels and shows a reply to a message without an author', () => {
    const { container } = render(
      <Composer
        replyTo={{ id: '1', text: 'Hello' }}
        labels={{ replyingTo: (name) => `Antwort an ${name}`.trim(), cancelReply: 'Abbrechen' }}
      />
    );
    expect(container.querySelector('.mantine-Composer-replyAuthor')).toHaveTextContent(
      /^Antwort an$/
    );
    expect(container.querySelector('.mantine-Composer-replyText')).toHaveTextContent('Hello');
    expect(screen.getByRole('button', { name: 'Abbrechen' })).toBeInTheDocument();
  });

  it('puts the name where the words of the language put it, and keeps it bold', () => {
    const { container } = render(
      <Composer replyTo={replyTo} labels={{ replyingTo: (name) => `${name} に返信` }} />
    );
    expect(container.querySelector('.mantine-Composer-replyAuthor')).toHaveTextContent(
      /^Maya Chen に返信$/
    );
    expect(screen.getByText('Maya Chen').tagName).toBe('B');
  });
});
