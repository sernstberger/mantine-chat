import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { act, fireEvent, within } from '@testing-library/react';
import { Menu } from '@mantine/core';
import React, { useState } from 'react';
import { Composer, ComposerProps, ComposerStylesNames } from './Composer';
import { itHasStaticVarsResolver } from '../../../test-utils/it-has-static-vars-resolver';
import { itSupportsAttributes } from '../../../test-utils/it-supports-attributes';

const defaultProps: ComposerProps = {
  leftSection: 'left',
  rightSection: 'right',
  withAttachments: true,
  dropzoneProps: { withinPortal: false },
};
const file = (name: string, type: string, size = 4) => new File(['x'.repeat(size)], name, { type });
const png = file('photo.png', 'image/png', 2048);
const pdf = file('plan.pdf', 'application/pdf');
const picker = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
const chips = () =>
  within(screen.getByRole('list', { name: 'Attached files' })).getAllByRole('listitem');
const clipboard = (files: File[], text = '') => ({
  files,
  getData: (format: string) => (format === 'text/plain' ? text : ''),
});
const paste = (...files: File[]) => fireEvent.paste(box(), { clipboardData: clipboard(files) });
const box = () => screen.getByRole('textbox', { name: 'Message' });
const getRoot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.mantine-Composer-root')!;

describe('Composer', () => {
  tests.axe([
    <Composer />,
    <Composer streaming />,
    <Composer disabled defaultValue="Hi" />,
    <Composer withAttachments />,
  ]);

  tests.itSupportsSystemProps<ComposerProps, ComposerStylesNames>({
    component: Composer,
    props: defaultProps,
    styleProps: true,
    mod: true,
    withProps: true,
    id: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'mantine-chat/Composer',
    stylesApiSelectors: ['root', 'field', 'section', 'input', 'send', 'attach', 'dropzone'],
  });

  itSupportsAttributes({
    component: Composer,
    props: defaultProps,
    name: 'Composer',
    selector: 'section',
  });

  itHasStaticVarsResolver({ component: Composer });

  it('sends the trimmed text on Enter, empties the box and keeps focus in it', async () => {
    const onSend = jest.fn();
    render(<Composer onSend={onSend} />);
    await userEvent.type(box(), '  Hello{Enter}');
    expect(onSend).toHaveBeenCalledWith({ text: 'Hello', files: [], replyTo: null });
    expect(box()).toHaveValue('');
    expect(box()).toHaveFocus();
  });

  it('is a group named by labels.composer, or by aria-label', () => {
    const { rerender } = render(<Composer />);
    expect(screen.getByRole('group', { name: 'Write a message' })).toContainElement(box());
    rerender(<Composer labels={{ composer: 'Reply in thread' }} />);
    expect(screen.getByRole('group', { name: 'Reply in thread' })).toBeInTheDocument();
    rerender(<Composer aria-label="Ask" />);
    expect(screen.getByRole('group', { name: 'Ask' })).toBeInTheDocument();
  });

  it('starts a new line on Shift+Enter', async () => {
    const onSend = jest.fn();
    render(<Composer onSend={onSend} />);
    await userEvent.type(box(), 'One{Shift>}{Enter}{/Shift}Two');
    expect(onSend).not.toHaveBeenCalled();
    expect(box()).toHaveValue('One\nTwo');
  });

  it('does not send while an input method editor composes a character', () => {
    const onSend = jest.fn();
    render(<Composer onSend={onSend} defaultValue="に" />);
    fireEvent.keyDown(box(), { key: 'Enter', isComposing: true });
    expect(onSend).not.toHaveBeenCalled();
  });

  it('does not send on the Enter that ends a composition in Safari, which reports it as key code 229', () => {
    const onSend = jest.fn();
    render(<Composer onSend={onSend} defaultValue="に" />);
    fireEvent.keyDown(box(), { key: 'Enter', keyCode: 229 });
    expect(onSend).not.toHaveBeenCalled();
    expect(box()).toHaveValue('に');
  });

  it('sends with the button, which is disabled for empty or blank text', async () => {
    const onSend = jest.fn();
    render(<Composer onSend={onSend} />);
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toBeDisabled();
    await userEvent.type(box(), '   {Enter}');
    expect(send).toBeDisabled();
    expect(onSend).not.toHaveBeenCalled();
    await userEvent.type(box(), 'Hi');
    await userEvent.click(send);
    expect(onSend).toHaveBeenCalledWith({ text: 'Hi', files: [], replyTo: null });
    expect(box()).toHaveFocus();
  });

  it('works without onSend', async () => {
    render(<Composer />);
    await userEvent.type(box(), 'Hi{Enter}');
    expect(box()).toHaveValue('');
  });

  it('is controlled with value and onChange', async () => {
    const onChange = jest.fn();
    const onSend = jest.fn();
    render(<Composer value="Draft" onChange={onChange} onSend={onSend} />);
    await userEvent.type(box(), '!');
    expect(onChange).toHaveBeenLastCalledWith('Draft!');
    expect(box()).toHaveValue('Draft');
    await userEvent.type(box(), '{Enter}');
    expect(onSend).toHaveBeenCalledWith({ text: 'Draft', files: [], replyTo: null });
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('shows a stop button while streaming, and sends nothing', async () => {
    const onSend = jest.fn();
    const onStop = jest.fn();
    render(<Composer streaming onSend={onSend} onStop={onStop} defaultValue="Next question" />);
    expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();
    await userEvent.type(box(), '{Enter}');
    expect(onSend).not.toHaveBeenCalled();
    const stop = screen.getByRole('button', { name: 'Stop' });
    expect(stop).toHaveAttribute('data-streaming', 'true');
    await userEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('moves focus to the box when the stop button is pressed, so it is not left on a disabled send button', async () => {
    function Stoppable() {
      const [streaming, setStreaming] = useState(true);
      return <Composer streaming={streaming} onStop={() => setStreaming(false)} />;
    }

    render(<Stoppable />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(box()).toHaveFocus();
  });

  it('works without onStop', async () => {
    render(<Composer streaming />);
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(box()).toHaveFocus();
  });

  it('disables the box and the button, and keeps the focus in the box', async () => {
    const onSend = jest.fn();
    let disable = () => {};
    function SlowMode() {
      const [disabled, setDisabled] = useState(false);
      disable = () => setDisabled(true);
      return <Composer disabled={disabled} defaultValue="Hi" onSend={onSend} />;
    }
    const { container } = render(<SlowMode />);
    box().focus();
    act(() => disable());
    expect(box()).toHaveFocus();
    expect(box()).toHaveAttribute('aria-disabled', 'true');
    expect(box()).toHaveAttribute('data-disabled', 'true');
    expect(box()).toHaveAttribute('readonly');
    const send = screen.getByRole('button', { name: 'Send' });
    expect(send).toHaveAttribute('aria-disabled', 'true');
    expect(send).not.toBeDisabled();
    expect(getRoot(container)).toHaveAttribute('data-disabled', 'true');

    await userEvent.type(box(), 'there{Enter}');
    await userEvent.click(send);
    expect(box()).toHaveValue('Hi');
    expect(onSend).not.toHaveBeenCalled();
  });

  it('keeps its own data attributes next to the ones from mod', () => {
    const { container } = render(<Composer disabled mod={{ pinned: true }} />);
    expect(getRoot(container)).toHaveAttribute('data-disabled', 'true');
    expect(getRoot(container)).toHaveAttribute('data-pinned', 'true');
  });

  it('renders the sections around the box, only when set', () => {
    const { container, rerender } = render(
      <Composer leftSection="left" rightSection="right" bottomSection="bottom" />
    );
    expect(getRoot(container).textContent).toBe('leftrightbottom');
    expect(container.querySelector('[data-position="left"]')).toHaveTextContent('left');
    expect(container.querySelector('.mantine-Composer-field')!.lastElementChild).toHaveAttribute(
      'data-position',
      'bottom'
    );
    rerender(<Composer />);
    expect(container.querySelector('.mantine-Composer-section')).toBeNull();
  });

  it('labels the box and buttons from labels, and takes a placeholder', () => {
    const { rerender } = render(<Composer labels={{ input: 'Ask', send: 'Go', stop: 'Halt' }} />);
    expect(screen.getByRole('textbox', { name: 'Ask' })).toHaveAttribute('placeholder', 'Ask');
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
    rerender(<Composer labels={{ stop: 'Halt' }} streaming placeholder="Type here" />);
    expect(box()).toHaveAttribute('placeholder', 'Type here');
    expect(screen.getByRole('button', { name: 'Halt' })).toBeInTheDocument();
  });

  it('passes textareaProps and inputRef to the textarea, and still handles keys and changes', async () => {
    const onKeyDown = jest.fn();
    const onChange = jest.fn();
    const onSend = jest.fn();
    const inputRef = React.createRef<HTMLTextAreaElement>();
    render(
      <Composer
        inputRef={inputRef}
        onSend={onSend}
        textareaProps={{
          onKeyDown,
          onChange,
          className: 'own',
          name: 'message',
          'data-autofocus': true,
        }}
      />
    );
    expect(inputRef.current).toBe(box());
    expect(box()).toHaveAttribute('name', 'message');
    expect(box()).toHaveAttribute('data-autofocus', 'true');
    expect(box().closest('.mantine-Composer-input')).toHaveClass('own');
    await userEvent.type(box(), 'Hi{Enter}');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onKeyDown).toHaveBeenCalledTimes(3);
    expect(onSend).toHaveBeenCalledWith({ text: 'Hi', files: [], replyTo: null });
  });

  it('sets the radius and color variables', () => {
    const { container, rerender } = render(<Composer />);
    const value = (name: string) => getRoot(container).style.getPropertyValue(name);
    expect(value('--composer-radius')).toBe('');
    expect(value('--composer-color')).toBe('');
    rerender(<Composer radius="md" color="teal" />);
    expect(value('--composer-radius')).toBe('var(--mantine-radius-md)');
    expect(value('--composer-color')).toBe('var(--mantine-color-teal-filled)');
  });

  it('passes unstyled to the textarea and the button', () => {
    const { container } = render(<Composer unstyled />);
    expect(container.querySelector('[class*="m_"]')).toBeNull();
  });

  describe('attachments', () => {
    it('has no attach button, drop area or pasted files without withAttachments', () => {
      render(<Composer />);
      expect(screen.queryByRole('button', { name: 'Attach files' })).not.toBeInTheDocument();
      expect(picker()).toBeNull();
      paste(png);
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('keeps the drop area out of the tab order and away from screen readers', () => {
      render(<Composer withAttachments />);
      const area = picker().parentElement!;
      expect(area).toHaveAttribute('aria-hidden', 'true');
      expect(area).not.toHaveAttribute('tabindex');
      expect(picker()).toHaveAttribute('tabindex', '-1');
    });

    it('opens the file picker with the attach button', async () => {
      render(<Composer withAttachments />);
      const click = jest.spyOn(picker(), 'click');
      await userEvent.click(screen.getByRole('button', { name: 'Attach files' }));
      expect(click).toHaveBeenCalledTimes(1);
    });

    it('shows picked files as chips with name and size, added to the ones already there', async () => {
      render(<Composer withAttachments />);
      expect(picker()).toHaveAttribute('multiple');
      fireEvent.change(picker(), { target: { files: [png] } });
      expect(await screen.findByText('photo.png')).toBeInTheDocument();
      expect(box()).toHaveFocus();
      fireEvent.change(picker(), { target: { files: [pdf] } });
      expect(await screen.findByText('plan.pdf')).toBeInTheDocument();
      expect(chips().map((chip) => chip.textContent)).toEqual(['photo.png2 kB', 'plan.pdf4 bytes']);
    });

    it('removes a file with its labeled button and moves focus to the box', async () => {
      render(<Composer withAttachments />);
      paste(png, pdf);
      await userEvent.click(screen.getByRole('button', { name: 'Remove photo.png' }));
      expect(chips()).toHaveLength(1);
      expect(box()).toHaveFocus();
      await userEvent.click(screen.getByRole('button', { name: 'Remove plan.pdf' }));
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
    });

    it('sends files without text, then empties both', async () => {
      const onSend = jest.fn();
      render(<Composer withAttachments onSend={onSend} />);
      const send = screen.getByRole('button', { name: 'Send' });
      expect(send).toBeDisabled();
      paste(png);
      expect(send).toBeEnabled();
      await userEvent.click(send);
      expect(onSend).toHaveBeenCalledWith({ text: '', files: [png], replyTo: null });
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      expect(send).toBeDisabled();
    });

    it('sends text and files together on Enter', async () => {
      const onSend = jest.fn();
      render(<Composer withAttachments onSend={onSend} />);
      paste(png, pdf);
      await userEvent.type(box(), 'Here{Enter}');
      expect(onSend).toHaveBeenCalledWith({ text: 'Here', files: [png, pdf], replyTo: null });
    });

    it('controls the attached files with files and onFilesChange, and starts with defaultFiles', async () => {
      function Controlled() {
        const [files, setFiles] = useState([png]);
        return (
          <>
            <Composer withAttachments files={files} onFilesChange={setFiles} />
            <output>{files.map((item) => item.name).join(',')}</output>
          </>
        );
      }

      const { unmount } = render(<Controlled />);
      expect(chips()).toHaveLength(1);
      paste(pdf);
      expect(screen.getByRole('status')).toHaveTextContent('photo.png,plan.pdf');
      await userEvent.click(screen.getByRole('button', { name: 'Remove photo.png' }));
      expect(screen.getByRole('status')).toHaveTextContent('plan.pdf');
      await userEvent.click(screen.getByRole('button', { name: 'Send' }));
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
      unmount();

      render(<Composer withAttachments defaultFiles={[pdf]} />);
      expect(chips().map((chip) => chip.textContent)).toEqual(['plan.pdf4 bytes']);
    });

    it('attaches pasted files and leaves pasted text alone', () => {
      const onPaste = jest.fn();
      render(<Composer withAttachments textareaProps={{ onPaste }} />);
      expect(paste(png)).toBe(false);
      expect(chips()).toHaveLength(1);
      expect(fireEvent.paste(box(), { clipboardData: clipboard([]) })).toBe(true);
      expect(onPaste).toHaveBeenCalledTimes(2);
    });

    it('pastes the text when the clipboard also holds an image, as Excel and Word put it', () => {
      render(<Composer withAttachments />);
      const office = clipboard([png], 'Q1\t1,200');
      expect(fireEvent.paste(box(), { clipboardData: office })).toBe(true);
      expect(screen.queryByRole('list', { name: 'Attached files' })).toBeNull();
    });

    it('attaches files dropped on the window', async () => {
      render(<Composer withAttachments />);
      expect(screen.getByText('Drop files to attach')).toBeInTheDocument();
      fireEvent.drop(picker().parentElement!, {
        dataTransfer: {
          files: [pdf],
          items: [{ kind: 'file', type: pdf.type, getAsFile: () => pdf }],
          types: ['Files'],
        },
      });
      expect(await screen.findByText('plan.pdf')).toBeInTheDocument();
    });

    it('rejects files by type, size and count with a labeled error, and calls onReject', () => {
      const onReject = jest.fn();
      render(
        <Composer
          withAttachments
          accept={['image/png', 'application/pdf']}
          maxSize={1024}
          maxFiles={2}
          onReject={onReject}
        />
      );
      expect(picker()).toHaveAttribute('accept', 'image/png,application/pdf');
      paste(file('notes.txt', 'text/plain'), png, pdf, pdf, pdf, pdf);
      expect(chips()).toHaveLength(2);
      expect(screen.getByRole('alert').textContent).toBe(
        [
          'notes.txt: this file type cannot be attached',
          'photo.png is larger than 1 kB',
          'Only 2 files can be attached',
        ].join('')
      );
      expect(onReject).toHaveBeenCalledTimes(1);
      expect(
        onReject.mock.calls[0][0].map((rejection: any) => [
          rejection.file.name,
          rejection.errors[0].code,
        ])
      ).toEqual([
        ['notes.txt', 'file-invalid-type'],
        ['photo.png', 'file-too-large'],
        ['plan.pdf', 'too-many-files'],
        ['plan.pdf', 'too-many-files'],
      ]);
    });

    it('clears the error when files are added, removed or sent', async () => {
      render(<Composer withAttachments accept={['image/png']} />);
      paste(pdf);
      expect(screen.getByRole('alert')).toBeInTheDocument();
      paste(png);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      paste(pdf);
      await userEvent.click(screen.getByRole('button', { name: 'Remove photo.png' }));
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
      paste(png, pdf);
      await userEvent.type(box(), '{Enter}');
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('picks one file at a time when maxFiles is 1', () => {
      render(<Composer withAttachments maxFiles={1} />);
      expect(picker()).not.toHaveAttribute('multiple');
      paste(png, pdf);
      expect(screen.getByRole('alert')).toHaveTextContent('Only 1 file can be attached');
    });

    it('takes every text from labels and the locale for sizes', () => {
      render(
        <Composer
          withAttachments
          locale="de"
          accept={['image/png']}
          maxSize={1024}
          maxFiles={1}
          labels={{
            attach: 'Anhängen',
            files: 'Anhänge',
            removeFile: (name) => `${name} entfernen`,
            drop: 'Hier ablegen',
            rejectType: (name) => `${name}: falscher Typ`,
            rejectSize: (name, size) => `${name}: mehr als ${size}`,
            rejectCount: (count) => `Höchstens ${count}`,
          }}
        />
      );
      expect(screen.getByRole('button', { name: 'Anhängen' })).toBeInTheDocument();
      expect(screen.getByText('Hier ablegen')).toBeInTheDocument();
      paste(file('klein.png', 'image/png', 1536 - 512), pdf, file('gross.png', 'image/png', 1536));
      expect(screen.getByRole('list', { name: 'Anhänge' })).toHaveTextContent('klein.png1 kB');
      expect(screen.getByRole('button', { name: 'klein.png entfernen' })).toBeInTheDocument();
      expect(screen.getByRole('alert').textContent).toBe(
        'plan.pdf: falscher Typgross.png: mehr als 1 kB'
      );
      paste(file('zwei.png', 'image/png'));
      expect(screen.getByRole('alert')).toHaveTextContent('Höchstens 1');
    });

    it('disables the attach button, pasting and dropping when disabled', async () => {
      render(<Composer withAttachments disabled dropzoneProps={{ withinPortal: false }} />);
      const click = jest.spyOn(picker(), 'click');
      await userEvent.click(screen.getByRole('button', { name: 'Attach files' }));
      expect(click).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Attach files' })).toHaveAttribute(
        'aria-disabled',
        'true'
      );
      expect(picker().parentElement).toHaveAttribute('data-disabled', 'true');
      paste(png);
      expect(screen.queryByRole('list', { name: 'Attached files' })).not.toBeInTheDocument();
    });

    it('names the parts of attached files and the error for the Styles API', () => {
      const { container } = render(<Composer withAttachments accept={['image/png']} />);
      paste(png, pdf);

      for (const name of ['files', 'file', 'fileName', 'fileSize', 'fileRemove', 'error']) {
        expect(container.querySelector(`.mantine-Composer-${name}`)).toBeInTheDocument();
      }
    });
  });

  describe('attachments on a touch screen', () => {
    const { matchMedia } = window;
    const picker = () => document.querySelector<HTMLInputElement>('input[type="file"][tabindex]')!;
    const camera = () => document.querySelector<HTMLInputElement>('input[capture]')!;
    const library = () =>
      document.querySelector<HTMLInputElement>('input[type="file"]:not([capture], [tabindex])')!;
    const openMenu = () => userEvent.click(screen.getByRole('button', { name: 'Attach files' }));
    const item = (name: string) => screen.findByRole('menuitem', { name });

    beforeEach(() => {
      window.matchMedia = ((query: string) => ({
        ...matchMedia(query),
        matches: query === '(pointer: coarse)',
      })) as typeof matchMedia;
    });

    afterEach(() => {
      window.matchMedia = matchMedia;
    });

    tests.axe([<Composer withAttachments />]);

    it('opens a menu with Take photo, Photo library and Files, not the file picker', async () => {
      render(<Composer withAttachments />);
      const click = jest.spyOn(picker(), 'click');
      expect(screen.getByRole('button', { name: 'Attach files' })).toHaveAttribute(
        'aria-haspopup',
        'menu'
      );
      await openMenu();
      expect((await screen.findAllByRole('menuitem')).map((node) => node.textContent)).toEqual([
        'Take photo',
        'Photo library',
        'Files',
      ]);
      expect(click).not.toHaveBeenCalled();
      await userEvent.click(await item('Files'));
      expect(click).toHaveBeenCalledTimes(1);
    });

    it('takes one photo with the camera on the back and attaches it', async () => {
      render(<Composer withAttachments />);
      expect(camera()).toHaveAttribute('capture', 'environment');
      expect(camera()).toHaveAttribute('accept', 'image/*');
      expect(camera()).not.toHaveAttribute('multiple');
      const click = jest.spyOn(camera(), 'click');
      await openMenu();
      await userEvent.click(await item('Take photo'));
      expect(click).toHaveBeenCalledTimes(1);
      fireEvent.change(camera(), { target: { files: [] } });
      expect(screen.queryByRole('list')).not.toBeInTheDocument();
      fireEvent.change(camera(), { target: { files: [png] } });
      expect(chips().map((chip) => chip.textContent)).toEqual(['photo.png2 kB']);
      expect(box()).toHaveFocus();
    });

    it('picks pictures and videos from the photo library, one when maxFiles is 1', async () => {
      const { rerender } = render(<Composer withAttachments />);
      expect(library()).toHaveAttribute('accept', 'image/*,video/*');
      expect(library()).toHaveAttribute('multiple');
      const click = jest.spyOn(library(), 'click');
      await openMenu();
      await userEvent.click(await item('Photo library'));
      expect(click).toHaveBeenCalledTimes(1);
      fireEvent.change(library(), { target: { files: [png, file('clip.mp4', 'video/mp4')] } });
      expect(chips()).toHaveLength(2);
      fireEvent.change(library(), { target: { files: null } });
      expect(chips()).toHaveLength(2);

      rerender(<Composer withAttachments maxFiles={1} />);
      expect(library()).not.toHaveAttribute('multiple');
    });

    it('checks a photo against the limits as any other file', () => {
      render(<Composer withAttachments maxSize={1024} />);
      fireEvent.change(camera(), { target: { files: [png] } });
      expect(screen.getByRole('alert')).toHaveTextContent('photo.png is larger than 1 kB');
    });

    it('leaves out the entries that accept rules out', async () => {
      const { rerender } = render(
        <Composer withAttachments accept={['image/png', 'application/pdf']} />
      );
      expect(camera()).toHaveAttribute('accept', 'image/png');
      expect(library()).toHaveAttribute('accept', 'image/png');

      rerender(<Composer withAttachments accept={['video/mp4', 'application/pdf']} />);
      expect(camera()).toBeNull();
      expect(library()).toHaveAttribute('accept', 'video/mp4');
      await openMenu();
      expect(await item('Photo library')).toBeInTheDocument();
      expect(screen.queryByRole('menuitem', { name: 'Take photo' })).not.toBeInTheDocument();
    });

    it('stays one button that opens the file picker when accept has no pictures or videos', async () => {
      render(<Composer withAttachments accept={['application/pdf']} />);
      const click = jest.spyOn(picker(), 'click');
      await openMenu();
      expect(click).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Attach files' })).not.toHaveAttribute(
        'aria-haspopup'
      );
    });

    it('takes the text of the entries from labels', async () => {
      render(
        <Composer
          withAttachments
          labels={{
            takePhoto: 'Foto aufnehmen',
            photoLibrary: 'Fotomediathek',
            chooseFiles: 'Dateien',
          }}
        />
      );
      await openMenu();
      expect((await screen.findAllByRole('menuitem')).map((node) => node.textContent)).toEqual([
        'Foto aufnehmen',
        'Fotomediathek',
        'Dateien',
      ]);
    });

    it('does not open the menu when disabled, and passes unstyled to it', async () => {
      const { rerender } = render(<Composer withAttachments disabled />);
      await openMenu();
      expect(screen.queryByRole('menu')).not.toBeInTheDocument();

      rerender(<Composer withAttachments unstyled />);
      await openMenu();
      expect(await item('Files')).not.toHaveClass(Menu.classes.item);
    });
  });
});
