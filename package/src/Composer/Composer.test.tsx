import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import React, { useState } from 'react';
import { Composer, ComposerProps, ComposerStylesNames } from './Composer';
import { itHasStaticVarsResolver } from '../../../test-utils/it-has-static-vars-resolver';
import { itSupportsAttributes } from '../../../test-utils/it-supports-attributes';

const defaultProps: ComposerProps = { leftSection: 'left', rightSection: 'right' };
const box = () => screen.getByRole('textbox', { name: 'Message' });
const getRoot = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.mantine-Composer-root')!;

describe('Composer', () => {
  tests.axe([<Composer />, <Composer streaming />, <Composer disabled defaultValue="Hi" />]);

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
    displayName: 'Composer',
    stylesApiSelectors: ['root', 'section', 'input', 'send'],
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
    expect(onSend).toHaveBeenCalledWith('Hello');
    expect(box()).toHaveValue('');
    expect(box()).toHaveFocus();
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
    expect(onSend).toHaveBeenCalledWith('Hi');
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
    expect(onSend).toHaveBeenCalledWith('Draft');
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

  it('disables the box and the button', () => {
    const { container } = render(<Composer disabled defaultValue="Hi" />);
    expect(box()).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(getRoot(container)).toHaveAttribute('data-disabled', 'true');
  });

  it('keeps its own data attributes next to the ones from mod', () => {
    const { container } = render(<Composer disabled mod={{ pinned: true }} />);
    expect(getRoot(container)).toHaveAttribute('data-disabled', 'true');
    expect(getRoot(container)).toHaveAttribute('data-pinned', 'true');
  });

  it('renders the sections around the box, only when set', () => {
    const { container, rerender } = render(<Composer {...defaultProps} />);
    expect(getRoot(container).textContent).toBe('leftright');
    expect(container.querySelector('[data-position="left"]')).toHaveTextContent('left');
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
        textareaProps={{ onKeyDown, onChange, className: 'own', name: 'message' }}
      />
    );
    expect(inputRef.current).toBe(box());
    expect(box()).toHaveAttribute('name', 'message');
    expect(box().closest('.mantine-Composer-input')).toHaveClass('own');
    await userEvent.type(box(), 'Hi{Enter}');
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onKeyDown).toHaveBeenCalledTimes(3);
    expect(onSend).toHaveBeenCalledWith('Hi');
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
});
