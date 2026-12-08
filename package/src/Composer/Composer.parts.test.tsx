import { render, screen, userEvent } from '@mantine-tests/core';
import { createTheme, MantineProvider } from '@mantine/core';
import { fireEvent, render as renderPlain } from '@testing-library/react';
import React, { useState } from 'react';
import { getRenderError } from '../../../test-utils/get-render-error';
import { Composer, ComposerProps } from './Composer';

const box = () => screen.getByRole('textbox', { name: 'Message' });
const send = () => screen.getByRole('button', { name: 'Send' });
const bottom = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-position="bottom"]')!;
const picker = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
const png = new File(['x'], 'photo.png', { type: 'image/png' });

describe('Composer.Send', () => {
  it('leaves the send button out with withSendButton={false}; Enter still sends', async () => {
    const onSend = jest.fn();
    render(<Composer withSendButton={false} onSend={onSend} />);
    expect(screen.queryByRole('button')).toBeNull();
    await userEvent.type(box(), 'Hi{Enter}');
    expect(onSend).toHaveBeenCalledWith({ text: 'Hi', files: [], replyTo: null });
  });

  it('is the same button where the app places it: disabled when empty, sends, keeps focus in the box', async () => {
    const onSend = jest.fn();
    const { container } = render(
      <Composer
        withSendButton={false}
        onSend={onSend}
        bottomSection={<Composer.Send className="mine" data-test="send" />}
      />
    );
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(bottom(container)).toContainElement(send());
    expect(send()).toHaveClass('mantine-Composer-send', 'mine');
    expect(send()).toHaveAttribute('data-test', 'send');
    expect(send()).toBeDisabled();
    await userEvent.type(box(), 'Hi');
    await userEvent.click(send());
    expect(onSend).toHaveBeenCalledWith({ text: 'Hi', files: [], replyTo: null });
    expect(box()).toHaveFocus();
  });

  it('is the stop button while streaming', async () => {
    const onStop = jest.fn();
    render(
      <Composer withSendButton={false} streaming onStop={onStop} rightSection={<Composer.Send />} />
    );
    const stop = screen.getByRole('button', { name: 'Stop' });
    expect(stop).toHaveAttribute('data-streaming', 'true');
    await userEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('shows children in place of its icon and keeps its label', () => {
    render(
      <Composer
        withSendButton={false}
        rightSection={
          <Composer.Send>
            <span data-testid="arrow" />
          </Composer.Send>
        }
      />
    );
    expect(send()).toContainElement(screen.getByTestId('arrow'));
    expect(send().querySelector('svg')).toBeNull();
  });

  it('gives way to another button while the box is empty', async () => {
    function Demo() {
      const [value, setValue] = useState('');
      return (
        <Composer
          value={value}
          onChange={setValue}
          withSendButton={false}
          rightSection={
            value.trim() ? <Composer.Send /> : <button type="button">Record a voice message</button>
          }
        />
      );
    }

    render(<Demo />);
    expect(screen.getByRole('button')).toHaveTextContent('Record a voice message');
    await userEvent.type(box(), 'Hi');
    expect(screen.getByRole('button')).toBe(send());
    expect(box()).toHaveFocus();
  });

  it('takes default props from the theme, a ref and the unstyled prop of the composer', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const theme = createTheme({
      components: { ComposerSend: Composer.Send.extend({ defaultProps: { title: 'Themed' } }) },
    });
    const { container } = renderPlain(
      <MantineProvider theme={theme}>
        <Composer unstyled withSendButton={false} rightSection={<Composer.Send ref={ref} />} />
      </MantineProvider>
    );
    expect(ref.current).toBe(send());
    expect(send()).toHaveAttribute('title', 'Themed');
    expect(container.querySelector('[class*="m_"]')).toBeNull();
  });

  it('takes the props of ActionIcon: size, variant, color and radius', () => {
    render(
      <Composer
        withSendButton={false}
        withAttachments
        withAttachButton={false}
        dropzoneProps={{ withinPortal: false }}
        leftSection={<Composer.Attach size={28} variant="light" color="blue" radius="sm" />}
        rightSection={<Composer.Send size="sm" variant="outline" color="red" radius="sm" />}
      />
    );
    const attachButton = screen.getByRole('button', { name: 'Attach files' });
    expect(send()).toHaveAttribute('data-size', 'sm');
    expect(send()).toHaveAttribute('data-variant', 'outline');
    expect(send().style.getPropertyValue('--ai-radius')).toBe('var(--mantine-radius-sm)');
    expect(send().style.getPropertyValue('--ai-color')).toBe('var(--mantine-color-red-outline)');
    expect(attachButton).toHaveAttribute('data-variant', 'light');
    expect(attachButton.style.getPropertyValue('--ai-size')).toBe(
      'calc(1.75rem * var(--mantine-scale))'
    );
    expect(attachButton.style.getPropertyValue('--ai-color')).toBe(
      'var(--mantine-color-blue-light-color)'
    );
  });

  it('throws outside a Composer, and has Mantine names', () => {
    expect(getRenderError(<Composer.Send />)).toEqual(
      new Error('Composer component was not found in the tree')
    );
    expect(Composer.Send.displayName).toBe('mantine-chat/ComposerSend');
    expect(Composer.Attach.displayName).toBe('mantine-chat/ComposerAttach');
  });
});

describe('Composer.Attach', () => {
  const props: ComposerProps = { withAttachments: true, dropzoneProps: { withinPortal: false } };
  const attach = () => screen.getAllByRole('button', { name: 'Attach files' });

  it('leaves the attach button out with withAttachButton={false}; pasted files still attach', () => {
    render(<Composer {...props} withAttachButton={false} />);
    expect(screen.queryByRole('button', { name: 'Attach files' })).toBeNull();
    fireEvent.paste(box(), { clipboardData: { files: [png], getData: () => '' } });
    expect(screen.getByRole('list', { name: 'Attached files' })).toHaveTextContent('photo.png');
  });

  it('is the same button where the app places it, and opens the file picker', async () => {
    const { container } = render(
      <Composer
        {...props}
        withAttachButton={false}
        bottomSection={<Composer.Attach className="mine" data-test="attach" />}
      />
    );
    expect(attach()).toHaveLength(1);
    expect(bottom(container)).toContainElement(attach()[0]);
    expect(attach()[0]).toHaveClass('mantine-Composer-attach', 'mine');
    expect(attach()[0]).toHaveAttribute('data-test', 'attach');
    const click = jest.spyOn(picker(), 'click');
    await userEvent.click(attach()[0]);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('is disabled with the composer, and takes a ref and children as its icon', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <Composer
        {...props}
        disabled
        withAttachButton={false}
        leftSection={
          <Composer.Attach ref={ref}>
            <span data-testid="plus" />
          </Composer.Attach>
        }
      />
    );
    expect(ref.current).toBe(attach()[0]);
    expect(attach()[0]).toHaveAttribute('aria-disabled', 'true');
    expect(attach()[0]).toContainElement(screen.getByTestId('plus'));
    expect(attach()[0].querySelector('svg')).toBeNull();
  });

  it('does nothing without withAttachments, which holds the file picker', async () => {
    render(<Composer leftSection={<Composer.Attach />} />);
    expect(picker()).toBeNull();
    await userEvent.click(attach()[0]);
    expect(box()).toHaveValue('');
  });

  describe('on a touch screen', () => {
    const { matchMedia } = window;

    beforeEach(() => {
      window.matchMedia = ((query: string) => ({
        ...matchMedia(query),
        matches: query === '(pointer: coarse)',
      })) as typeof matchMedia;
    });

    afterEach(() => {
      window.matchMedia = matchMedia;
    });

    it('opens the menu with the camera and the photo library from where it is placed', async () => {
      const { container } = render(
        <Composer {...props} withAttachButton={false} bottomSection={<Composer.Attach />} />
      );
      await userEvent.click(attach()[0]);
      expect((await screen.findAllByRole('menuitem')).map((node) => node.textContent)).toEqual([
        'Take photo',
        'Photo library',
        'Files',
      ]);
      fireEvent.change(container.querySelector('input[capture]')!, { target: { files: [png] } });
      expect(screen.getByRole('list', { name: 'Attached files' })).toHaveTextContent('photo.png');
    });
  });
});
