import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { TestMessage } from '../../../test-utils/test-message';
import { Composer } from './Composer';

const TOUCH = '(hover: none) and (pointer: coarse)';
const box = () => screen.getByRole('textbox', { name: 'Message' });

describe('Composer Enter', () => {
  it('sends with Enter and makes a new line with Shift+Enter where a keyboard is the way to type', async () => {
    const onSend = jest.fn();
    render(<Composer onSend={onSend} />);
    expect(box()).toHaveAttribute('enterkeyhint', 'send');
    await userEvent.type(box(), 'One{Shift>}{Enter}{/Shift}Two{Enter}');
    expect(onSend).toHaveBeenCalledWith({ text: 'One\nTwo', files: [], replyTo: null });
  });

  describe('on a touch screen without a hover pointer', () => {
    const { matchMedia } = window;

    beforeEach(() => {
      window.matchMedia = ((query: string) => ({
        ...matchMedia(query),
        matches: query === TOUCH,
      })) as typeof matchMedia;
    });

    afterEach(() => {
      window.matchMedia = matchMedia;
    });

    it('makes a new line with Enter, as phone chat apps do, and sends with the send button', async () => {
      const onSend = jest.fn();
      render(<Composer onSend={onSend} />);
      expect(box()).toHaveAttribute('enterkeyhint', 'enter');
      await userEvent.type(box(), 'One{Enter}Two');
      expect(onSend).not.toHaveBeenCalled();
      expect(box()).toHaveValue('One\nTwo');
      await userEvent.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSend).toHaveBeenCalledWith({ text: 'One\nTwo', files: [], replyTo: null });
    });

    it('makes a new line with Enter in a text box of the input section', async () => {
      const onSend = jest.fn();
      render(
        <Composer
          onSend={onSend}
          withAttachments
          dropzoneProps={{ withinPortal: false }}
          defaultFiles={[new File(['x'], 'plan.pdf', { type: 'application/pdf' })]}
          inputSection={<textarea aria-label="Own" />}
        />
      );
      await userEvent.type(screen.getByRole('textbox', { name: 'Own' }), 'a{Enter}b');
      expect(onSend).not.toHaveBeenCalled();
    });

    it('makes a new line with Enter in the editor of a message, which saves with its button', async () => {
      const onEdit = jest.fn();
      render(
        <TestMessage
          message={{
            id: '1',
            role: 'user',
            author: { id: 'me', name: 'Me' },
            createdAt: '2026-11-13T09:41:00Z',
            parts: [{ type: 'text', text: 'Hi' }],
          }}
          own
          timeZone="UTC"
          onEdit={onEdit}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
      const editor = screen.getByRole('textbox', { name: 'Edit message' });
      expect(editor).toHaveAttribute('enterkeyhint', 'enter');
      await userEvent.type(editor, '{Enter}there');
      expect(onEdit).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      expect(onEdit).toHaveBeenCalledWith(expect.anything(), 'Hi\nthere');
    });
  });
});
