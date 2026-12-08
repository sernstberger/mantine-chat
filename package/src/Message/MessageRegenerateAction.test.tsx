import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testAnswer, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const inBar = (part: React.ReactNode) => <Message.Actions>{part}</Message.Actions>;
const props = { ...testProps, message: testAnswer, onRegenerate: () => {} };

describe('mantine-chat/MessageRegenerateAction', () => {
  itIsMessagePart({
    component: Message.RegenerateAction,
    name: 'MessageRegenerateAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: props,
    wrap: inBar,
  });

  it('calls its own onClick, then onRegenerate with the answer', async () => {
    const calls: string[] = [];
    const onRegenerate = jest.fn(() => calls.push('regenerate'));
    render(
      <TestMessage {...props} onRegenerate={onRegenerate}>
        {inBar(<Message.RegenerateAction onClick={() => calls.push('click')} />)}
      </TestMessage>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Regenerate' }));
    expect(calls).toEqual(['click', 'regenerate']);
    expect(onRegenerate).toHaveBeenCalledWith(testAnswer);
  });

  it('passes its props and its Styles API to the button of its menu, which keeps the action class', async () => {
    const onClick = jest.fn();
    render(
      <TestMessage {...props}>
        {inBar(
          <Message.RegenerateAction
            className="own-class"
            classNames={{ action: 'from-part' }}
            onClick={onClick}
          >
            <Message.Action label="Shorter" />
          </Message.RegenerateAction>
        )}
      </TestMessage>
    );
    const button = screen.getByRole('button', { name: 'Regenerate' });
    expect(button).toHaveClass('mantine-Message-action', 'own-class', 'from-part');

    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('menuitem', { name: 'Shorter' })).toBeInTheDocument();
  });
});
