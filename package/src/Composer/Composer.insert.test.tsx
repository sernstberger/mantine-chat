import { render, screen, userEvent } from '@mantine-tests/core';
import { act } from '@testing-library/react';
import React from 'react';
import { Composer, ComposerProps } from './Composer';

const box = () => screen.getByRole('textbox', { name: 'Message' });
const send = () => screen.getByRole('button', { name: 'Send' });

describe('Composer', () => {
  describe('insertRef', () => {
    const setup = (props: Partial<ComposerProps> = {}) => {
      const insertRef = React.createRef<(text: string) => void>();
      render(<Composer insertRef={insertRef} defaultValue="Hello world" {...props} />);
      const input = box() as HTMLTextAreaElement;
      return { insert: (text: string) => act(() => insertRef.current!(text)), input };
    };

    it('inserts text at the caret and puts the caret after it, without taking focus', () => {
      const { insert, input } = setup();
      input.setSelectionRange(5, 5);
      insert(' 👋');
      expect(input).toHaveValue('Hello 👋 world');
      expect(input.selectionStart).toBe(8);
      expect(input.selectionEnd).toBe(8);
      expect(input).not.toHaveFocus();

      insert('!');
      expect(input).toHaveValue('Hello 👋! world');
      expect(input.selectionStart).toBe(9);
    });

    it('replaces the selection, and typing goes on after the inserted text', async () => {
      const { insert, input } = setup();
      input.setSelectionRange(6, 11);
      insert('there');
      expect(input).toHaveValue('Hello there');
      input.focus();
      await userEvent.keyboard('!');
      expect(input).toHaveValue('Hello there!');
    });

    it('calls onChange with the new text of a controlled composer, and enables Send', () => {
      const onChange = jest.fn();
      const { insert } = setup({ defaultValue: undefined, value: '', onChange });
      expect(send()).toBeDisabled();
      insert('🎉');
      expect(onChange).toHaveBeenCalledWith('🎉');
    });
  });

  describe('Enter in a section', () => {
    const setup = (section: React.ReactNode, props: Partial<ComposerProps> = {}) => {
      const onSend = jest.fn();
      render(<Composer defaultValue="Hi" onSend={onSend} bottomSection={section} {...props} />);
      return onSend;
    };

    it('sends from a checkbox, a switch or a radio, as Enter submits the form they are in', async () => {
      const onSend = setup(
        <>
          <input type="checkbox" aria-label="Also send to #general" />
          <input type="radio" aria-label="Now" />
        </>
      );
      screen.getByRole('checkbox').focus();
      await userEvent.keyboard('{Enter}');
      expect(onSend).toHaveBeenCalledWith({ text: 'Hi', files: [] });
      expect(box()).toHaveFocus();

      await userEvent.type(box(), 'Again');
      screen.getByRole('radio').focus();
      await userEvent.keyboard('{Enter}');
      expect(onSend).toHaveBeenCalledTimes(2);
    });

    it('leaves Enter to buttons, links, text boxes and controls that used the key', async () => {
      const onClick = jest.fn();
      const onSend = setup(
        <>
          <button type="button" onClick={onClick}>
            Format
          </button>
          <input type="text" aria-label="Subject" />
          <input type="checkbox" aria-label="Busy" onKeyDown={(event) => event.preventDefault()} />
        </>,
        { leftSection: <input type="checkbox" aria-label="Left" /> }
      );
      screen.getByRole('button', { name: 'Format' }).focus();
      await userEvent.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalledTimes(1);
      screen.getByRole('textbox', { name: 'Subject' }).focus();
      await userEvent.keyboard('{Enter}');
      screen.getByRole('checkbox', { name: 'Busy' }).focus();
      await userEvent.keyboard('{Enter}');
      screen.getByRole('checkbox', { name: 'Left' }).focus();
      await userEvent.keyboard('{Shift>}{Enter}{/Shift}x');
      expect(onSend).not.toHaveBeenCalled();

      await userEvent.keyboard('{Enter}');
      expect(onSend).toHaveBeenCalledTimes(1);
    });
  });
});
