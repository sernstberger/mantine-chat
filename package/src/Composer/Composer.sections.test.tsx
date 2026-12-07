import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React, { useState } from 'react';
import { Composer, ComposerProps } from './Composer';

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

  describe('a section as a function', () => {
    it('says whether there is something to send, so another button can stand in for Send', async () => {
      const voice = ({ canSend }: { canSend: boolean }) =>
        canSend ? <Composer.Send /> : <button type="button">Voice</button>;
      render(<Composer withSendButton={false} withAttachments rightSection={voice} />);
      expect(screen.getByRole('button', { name: 'Voice' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Send' })).not.toBeInTheDocument();

      await userEvent.type(box(), 'Hi');
      expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
      expect(screen.queryByRole('button', { name: 'Voice' })).not.toBeInTheDocument();

      await userEvent.clear(box());
      fireEvent.change(picker(), { target: { files: [file('photo.png', 'image/png')] } });
      expect(await screen.findByRole('button', { name: 'Send' })).toBeInTheDocument();
    });

    it('is taken by every section, and is false while disabled or streaming', () => {
      const says = (name: string) => (state: { canSend: boolean }) => `${name}:${state.canSend}`;
      const props: ComposerProps = {
        defaultValue: 'Hi',
        leftSection: says('left'),
        rightSection: says('right'),
        bottomSection: says('bottom'),
        outsideSection: says('outside'),
      };
      const { rerender } = render(<Composer {...props} />);
      ['left', 'right', 'bottom', 'outside'].forEach((position) =>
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
