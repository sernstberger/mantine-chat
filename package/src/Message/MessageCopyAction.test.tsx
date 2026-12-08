import { render, screen, userEvent } from '@mantine-tests/core';
import { act } from '@testing-library/react';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const inBar = (part: React.ReactNode) => <Message.Actions>{part}</Message.Actions>;
const props = { ...testProps, withCopyButton: true };

describe('mantine-chat/MessageCopyAction', () => {
  itIsMessagePart({
    component: Message.CopyAction,
    name: 'MessageCopyAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: props,
    wrap: inBar,
  });

  it('calls its own onClick, then copies the text and says so', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    const { container } = render(
      <TestMessage {...props}>{inBar(<Message.CopyAction onClick={onClick} />)}</TestMessage>
    );
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('button', { name: 'Copied' })).toHaveAttribute('data-copied');
    expect(container).toHaveTextContent('Copied');
    // In act: the tooltip of the button finishes its transition while the clipboard is read
    expect(await act(() => navigator.clipboard.readText())).toBe('Launch is on');
  });

  it('renders nothing with withCopyButton={false}', () => {
    render(<TestMessage {...testProps}>{inBar(<Message.CopyAction />)}</TestMessage>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
