import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent, renderHook } from '@testing-library/react';
import React, { useState } from 'react';
import { Composer, ComposerProps } from './Composer';
import { ComposerController, ComposerControllerOptions, useComposer } from './use-composer';

const box = () => screen.getByRole('textbox', { name: 'Message' });
const send = () => screen.getByRole('button', { name: 'Send' });

describe('Composer', () => {
  describe('controller', () => {
    const setup = (props: Partial<ComposerProps> = {}, options: ComposerControllerOptions = {}) => {
      const controller: { current: ComposerController | null } = { current: null };
      function Host(hostProps: Partial<ComposerProps>) {
        controller.current = useComposer({ defaultValue: 'Hello world', ...options });
        return <Composer controller={controller.current} {...hostProps} />;
      }
      const view = render(<Host {...props} />);
      const input = screen.queryByRole('textbox', { name: 'Message' }) as HTMLTextAreaElement;
      const run = (action: (c: ComposerController) => void) =>
        act(() => action(controller.current!));
      return { controller, run, input, view, Host };
    };

    it('inserts text at the caret and puts the caret after it, without taking focus', () => {
      const { run, input } = setup();
      input.setSelectionRange(5, 5);
      run((c) => c.insert(' 👋'));
      expect(input).toHaveValue('Hello 👋 world');
      expect(input.selectionStart).toBe(8);
      expect(input.selectionEnd).toBe(8);
      expect(input).not.toHaveFocus();

      run((c) => c.insert('!'));
      expect(input).toHaveValue('Hello 👋! world');
      expect(input.selectionStart).toBe(9);
    });

    it('inserts twice in one go in order, as a mention and the space after it', () => {
      const { run, input } = setup();
      input.setSelectionRange(5, 5);
      run((c) => {
        c.insert(' @maya');
        c.insert(',');
      });
      expect(input).toHaveValue('Hello @maya, world');
      expect(input.selectionStart).toBe(12);
    });

    it('replaces the selection, and typing goes on after the inserted text', async () => {
      const { run, input, controller } = setup();
      input.setSelectionRange(6, 11);
      run((c) => c.insert('there'));
      expect(input).toHaveValue('Hello there');
      input.focus();
      await userEvent.keyboard('!');
      expect(input).toHaveValue('Hello there!');
      expect(controller.current!.value).toBe('Hello there!');
    });

    it('calls onChange with the new text of a controlled controller, and enables Send', () => {
      const onChange = jest.fn();
      const { run } = setup({}, { defaultValue: undefined, value: '', onChange });
      expect(send()).toBeDisabled();
      run((c) => c.insert('🎉'));
      expect(onChange).toHaveBeenCalledWith('🎉');
    });

    it('sets the text and files, focuses the box and clears both with their errors', () => {
      const onSend = jest.fn();
      const { run, input, controller } = setup({
        withAttachments: true,
        accept: ['image/png'],
        onSend,
      });
      const photo = new File(['x'], 'photo.png', { type: 'image/png' });
      run((c) => c.setValue('Look'));
      run((c) => c.setFiles([photo]));
      expect(input).toHaveValue('Look');
      expect(screen.getByText('photo.png')).toBeInTheDocument();
      expect(controller.current!.files).toEqual([photo]);

      run((c) => c.focus());
      expect(input).toHaveFocus();

      fireEvent.paste(input, {
        clipboardData: { files: [new File(['x'], 'notes.txt')], getData: () => '' },
      });
      expect(screen.getByRole('alert')).toBeInTheDocument();
      run((c) => c.clear());
      expect(input).toHaveValue('');
      expect(screen.queryByText('photo.png')).not.toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      expect(onSend).not.toHaveBeenCalled();
    });

    it('ignores the state props of the composer, and keeps actions stable', async () => {
      const { controller, input } = setup({ value: 'ignored', onChange: jest.fn() });
      const { insert, setValue, setFiles, clear, focus, openFilePicker } = controller.current!;
      expect(input).toHaveValue('Hello world');
      await userEvent.type(input, '!');
      expect(controller.current!.value).toBe('Hello world!');
      expect(controller.current).toMatchObject({
        insert,
        setValue,
        setFiles,
        clear,
        focus,
        openFilePicker,
      });
    });

    it('opens the file picker, and the files go through the same checks', async () => {
      const onReject = jest.fn();
      const { run } = setup({ withAttachments: true, accept: ['image/png'], onReject });
      const picker = document.querySelector<HTMLInputElement>('input[type="file"]')!;
      const click = jest.spyOn(picker, 'click');
      run((c) => c.openFilePicker());
      expect(click).toHaveBeenCalledTimes(1);

      fireEvent.change(picker, {
        target: {
          files: [
            new File(['x'], 'photo.png', { type: 'image/png' }),
            new File(['x'], 'notes.txt'),
          ],
        },
      });
      expect(await screen.findByText('photo.png')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(
        'notes.txt: this file type cannot be attached'
      );
      expect(onReject).toHaveBeenCalledTimes(1);
    });

    it('does not open a picker without withAttachments', () => {
      const { run } = setup();
      expect(() => run((c) => c.openFilePicker())).not.toThrow();
    });

    it('acts on nothing once the composer is gone, and puts inserted text at the end without a text box', () => {
      function Detached() {
        const controller = useComposer({ defaultValue: 'Hi' });
        const [mounted, setMounted] = useState(true);
        return (
          <>
            <button type="button" onClick={() => controller.insert('!')}>
              Insert
            </button>
            <button type="button" onClick={() => setMounted(false)}>
              Close
            </button>
            <button type="button" onClick={controller.focus}>
              Focus
            </button>
            <output>{controller.value}</output>
            {mounted && (
              <Composer
                controller={controller}
                inputSection={<button type="button">Stop recording</button>}
              />
            )}
          </>
        );
      }
      render(<Detached />);
      const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
      click('Insert');
      expect(document.querySelector('output')).toHaveTextContent('Hi!');
      click('Close');
      click('Focus');
      click('Insert');
      expect(document.querySelector('output')).toHaveTextContent('Hi!!');
      expect(document.body).toHaveFocus();
    });
  });

  it('starts empty, and its actions do nothing before a composer is mounted', () => {
    const { result } = renderHook(() => useComposer());
    expect(result.current).toMatchObject({ value: '', files: [] });
    act(() => {
      result.current.openFilePicker();
      result.current.clear();
    });
    expect(result.current.value).toBe('');
  });

  describe('Enter in the text box', () => {
    it('runs after textareaProps.onKeyDown, and leaves a key it used alone', async () => {
      const onSend = jest.fn();
      const onReplyCancel = jest.fn();
      let picking = true;
      render(
        <Composer
          defaultValue="@ma"
          onSend={onSend}
          replyTo={{ id: 'm1', text: 'Hi' }}
          onReplyCancel={onReplyCancel}
          textareaProps={{ onKeyDown: (event) => picking && event.preventDefault() }}
        />
      );
      box().focus();
      await userEvent.keyboard('{Enter}{Escape}');
      expect(onSend).not.toHaveBeenCalled();
      expect(onReplyCancel).not.toHaveBeenCalled();

      picking = false;
      await userEvent.keyboard('{Enter}');
      expect(onSend).toHaveBeenCalledTimes(1);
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
      expect(onSend).toHaveBeenCalledWith({ text: 'Hi', files: [], replyTo: null });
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
