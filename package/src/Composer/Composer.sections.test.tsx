import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React, { useState } from 'react';
import { Composer, ComposerProps } from './Composer';
import { useComposerContext } from './Composer.context';

const box = () => screen.getByRole('textbox', { name: 'Message' });
const root = () => document.querySelector<HTMLElement>('.mantine-Composer-root')!;
const field = () => document.querySelector<HTMLElement>('.mantine-Composer-field')!;
const section = (position: string) =>
  document.querySelector<HTMLElement>(`.mantine-Composer-section[data-position="${position}"]`)!;
const picker = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
const file = (name: string, type: string) => new File(['x'], name, { type });

describe('Composer sections', () => {
  describe('outsideSection', () => {
    it('keeps everything in the field, which is the box only with an outsideSection', () => {
      const { rerender } = render(<Composer leftSection="left" bottomSection="bottom" />);
      expect(root().children).toHaveLength(1);
      expect(root()).toHaveAttribute('data-box', 'true');
      expect(field()).not.toHaveAttribute('data-box');
      expect(field()).toContainElement(box());
      expect(field().lastElementChild).toBe(section('bottom'));

      rerender(
        <Composer leftSection="left" outsideSection={<button type="button">Record</button>} />
      );
      expect(root()).not.toHaveAttribute('data-box');
      expect(field()).toHaveAttribute('data-box', 'true');
      expect(root().lastElementChild).toBe(section('outside'));
      expect(field()).not.toContainElement(section('outside'));
      expect(section('outside')).toContainElement(screen.getByRole('button', { name: 'Record' }));
      expect(field()).toContainElement(screen.getByRole('button', { name: 'Send' }));
    });

    it('holds Composer.Send after the field, which sends and keeps focus in the box', async () => {
      const onSend = jest.fn();
      render(
        <Composer withSendButton={false} onSend={onSend} outsideSection={<Composer.Send />} />
      );
      const send = screen.getByRole('button', { name: 'Send' });
      expect(section('outside')).toContainElement(send);
      await userEvent.type(box(), 'Hi');
      await userEvent.click(send);
      expect(onSend).toHaveBeenCalledWith({ text: 'Hi', files: [] });
      expect(box()).toHaveFocus();
    });

    it('carries the state of the composer on the field that is the box', () => {
      render(<Composer disabled variant="filled" outsideSection="after" />);
      expect(field()).toHaveAttribute('data-disabled', 'true');
      expect(field()).toHaveAttribute('data-variant', 'filled');
      expect(root()).toHaveAttribute('data-disabled', 'true');
    });
  });

  describe('useComposerContext in a section', () => {
    function SendOrVoice() {
      const { canSend } = useComposerContext();
      return canSend ? <Composer.Send /> : <button type="button">Voice</button>;
    }

    function Says({ name }: { name: string }) {
      return `${name}:${useComposerContext().canSend}`;
    }

    it('says whether there is something to send, so another button can stand in for Send', async () => {
      render(<Composer withSendButton={false} withAttachments rightSection={<SendOrVoice />} />);
      expect(screen.getByRole('button', { name: 'Voice' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();

      await userEvent.type(box(), 'Hi');
      expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
      expect(screen.queryByRole('button', { name: 'Voice' })).not.toBeInTheDocument();

      await userEvent.clear(box());
      fireEvent.change(picker(), { target: { files: [file('photo.png', 'image/png')] } });
      expect(await screen.findByRole('button', { name: 'Send' })).toBeInTheDocument();
    });

    it('is read in every section, and canSend is false while disabled or streaming', () => {
      const props: ComposerProps = {
        defaultValue: 'Hi',
        leftSection: <Says name="left" />,
        rightSection: <Says name="right" />,
        bottomSection: <Says name="bottom" />,
        outsideSection: <Says name="outside" />,
        inputSection: <Says name="input" />,
      };
      const { rerender } = render(<Composer {...props} />);
      ['left', 'right', 'bottom', 'outside', 'input'].forEach((position) =>
        expect(section(position)).toHaveTextContent(`${position}:true`)
      );

      rerender(<Composer {...props} streaming />);
      expect(section('outside')).toHaveTextContent('outside:false');
      rerender(<Composer {...props} disabled />);
      expect(section('right')).toHaveTextContent('right:false');
    });
  });

  describe('inputSection', () => {
    const recorder = <span data-testid="recorder">0:03</span>;

    function Recording(props: ComposerProps) {
      const [recording, setRecording] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setRecording(!recording)}>
            Record
          </button>
          <Composer {...props} inputSection={recording && recorder} />
        </>
      );
    }

    it('shows in place of the text box, and the composer keeps its text, files and reply', async () => {
      const onSend = jest.fn();
      const props: ComposerProps = {
        withAttachments: true,
        onSend,
        replyTo: { id: 'm1', text: 'See you at 10' },
        onCancelReply: jest.fn(),
      };
      render(<Recording {...props} />);
      await userEvent.type(box(), 'Half a thought');
      fireEvent.change(picker(), { target: { files: [file('photo.png', 'image/png')] } });
      expect(await screen.findByText('photo.png')).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Record' }));
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
      expect(section('input')).toContainElement(screen.getByTestId('recorder'));
      expect(field()).toContainElement(section('input'));
      expect(screen.getByText('photo.png')).toBeInTheDocument();
      expect(screen.getByText('See you at 10')).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Record' }));
      expect(box()).toHaveValue('Half a thought');
      await userEvent.type(box(), '{Enter}');
      expect(onSend).toHaveBeenCalledWith(
        expect.objectContaining({ text: 'Half a thought', files: [expect.any(File)] })
      );
    });

    it('keeps the buttons working without a text box to move focus to', async () => {
      const onSend = jest.fn();
      const onStop = jest.fn();
      const onCancelReply = jest.fn();
      const insertRef = React.createRef<(text: string) => void>();
      const props: ComposerProps = {
        defaultValue: 'Hi',
        defaultFiles: [file('photo.png', 'image/png')],
        withAttachments: true,
        inputSection: recorder,
        insertRef,
        onSend,
        onStop,
        onCancelReply,
        replyTo: { id: 'm1', text: 'See you at 10' },
      };
      const { rerender } = render(<Composer {...props} />);
      act(() => insertRef.current!(' there'));
      await userEvent.click(screen.getByRole('button', { name: 'Cancel reply' }));
      expect(onCancelReply).toHaveBeenCalledTimes(1);
      await userEvent.click(screen.getByRole('button', { name: 'Remove photo.png' }));
      fireEvent.change(picker(), { target: { files: [file('plan.pdf', 'application/pdf')] } });
      expect(await screen.findByText('plan.pdf')).toBeInTheDocument();

      await userEvent.click(screen.getByRole('button', { name: 'Send' }));
      expect(onSend).toHaveBeenCalledWith(
        expect.objectContaining({ text: 'Hi there', files: [expect.any(File)] })
      );

      rerender(<Composer {...props} streaming />);
      await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
      expect(onStop).toHaveBeenCalledTimes(1);
    });
  });

  describe('focus without a text box', () => {
    const body = () => expect(document.body).not.toHaveFocus();

    function Voice({ withDiscard = true }: { withDiscard?: boolean }) {
      const [step, setStep] = useState<'idle' | 'recording' | 'preview'>('recording');
      const bar =
        step === 'recording' ? (
          <>
            {withDiscard && (
              <button type="button" onClick={() => setStep('idle')}>
                Discard
              </button>
            )}
            <button type="button" onClick={() => setStep('preview')}>
              Pause
            </button>
          </>
        ) : (
          <button type="button" disabled>
            Play
          </button>
        );

      return (
        <Composer
          defaultValue="Hi"
          withSendButton={false}
          inputSection={step !== 'idle' && bar}
          onSend={() => setStep('idle')}
          onStop={() => setStep('idle')}
          outsideSection={
            step === 'idle' ? (
              <button type="button" onClick={() => setStep('recording')}>
                Record
              </button>
            ) : (
              <Composer.Send />
            )
          }
        />
      );
    }

    it('goes to the text box when the section unmounts after Send', async () => {
      render(<Voice />);
      await userEvent.click(screen.getByRole('button', { name: 'Send' }));
      expect(box()).toHaveFocus();
    });

    it('goes to the text box when the control that had focus leaves with the section', async () => {
      render(<Voice />);
      await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
      expect(box()).toHaveFocus();
    });

    it('goes to the first control of the section while it shows, after Stop', async () => {
      const onStop = jest.fn();
      render(
        <Composer streaming onStop={onStop} inputSection={<button type="button">Discard</button>} />
      );
      await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
      expect(onStop).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: 'Discard' })).toHaveFocus();
    });

    it('goes to the section itself when its content swaps and nothing in it takes focus', async () => {
      render(<Voice />);
      await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
      expect(section('input')).toHaveFocus();
      body();
    });

    it('goes to the first control that is left when the one that had focus is swapped out', async () => {
      function Swap() {
        const [paused, setPaused] = useState(false);
        return (
          <Composer
            inputSection={
              <>
                <button type="button">Discard</button>
                {!paused && (
                  <button type="button" onClick={() => setPaused(true)}>
                    Pause
                  </button>
                )}
              </>
            }
          />
        );
      }
      render(<Swap />);
      await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
      expect(screen.getByRole('button', { name: 'Discard' })).toHaveFocus();
    });

    it('stays where the reader put it: outside the composer, or on a control that is still there', async () => {
      function Outside() {
        const [recording, setRecording] = useState(true);
        return (
          <>
            <button type="button" onClick={() => setRecording(false)}>
              End
            </button>
            <Composer
              inputSection={recording && <button type="button">Discard</button>}
              rightSection={<button type="button">Emoji</button>}
            />
          </>
        );
      }
      render(<Outside />);
      await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
      await userEvent.click(screen.getByRole('button', { name: 'End' }));
      expect(screen.getByRole('button', { name: 'End' })).toHaveFocus();
    });

    it('does not take focus that was never in the composer', () => {
      const { rerender } = render(
        <Composer inputSection={<button type="button">Discard</button>} />
      );
      rerender(<Composer />);
      expect(document.body).toHaveFocus();
    });
  });

  describe('openPickerRef', () => {
    it('opens the file picker from the app, and the files go through the same checks', async () => {
      const openPickerRef = React.createRef<() => void>();
      const onReject = jest.fn();
      render(
        <Composer
          withAttachments
          withAttachButton={false}
          accept={['image/png']}
          onReject={onReject}
          openPickerRef={openPickerRef}
        />
      );
      const click = jest.spyOn(picker(), 'click');
      act(() => openPickerRef.current!());
      expect(click).toHaveBeenCalledTimes(1);

      fireEvent.change(picker(), {
        target: { files: [file('photo.png', 'image/png'), file('notes.txt', 'text/plain')] },
      });
      expect(await screen.findByText('photo.png')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent(
        'notes.txt: this file type cannot be attached'
      );
      expect(onReject).toHaveBeenCalledTimes(1);
    });

    it('does nothing without withAttachments, which has no picker', () => {
      const openPickerRef = React.createRef<() => void>();
      render(<Composer openPickerRef={openPickerRef} />);
      expect(() => openPickerRef.current!()).not.toThrow();
    });
  });

  it('has a filled variant', () => {
    render(<Composer variant="filled" />);
    expect(root()).toHaveAttribute('data-variant', 'filled');
  });
});
