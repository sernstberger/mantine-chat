import { tests } from '@mantine-tests/core';
import React from 'react';
import { itSupportsAttributes } from '../../../test-utils/it-supports-attributes';
import { MessageList } from './MessageList';
import type { MessageListTypingProps, MessageListTypingStylesNames } from './MessageListTyping';

const props: MessageListTypingProps = { typing: [{ id: 'maya', name: 'Maya Chen' }] };

describe('mantine-chat/MessageListTyping', () => {
  tests.axe([<MessageList.Typing {...props} />, <MessageList.Typing typing={[]} />]);

  tests.itSupportsSystemProps<MessageListTypingProps, MessageListTypingStylesNames>({
    component: MessageList.Typing,
    props,
    styleProps: true,
    mod: true,
    withProps: true,
    id: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'mantine-chat/MessageListTyping',
    stylesApiSelectors: ['root', 'dots', 'label'],
  });

  itSupportsAttributes({
    component: MessageList.Typing,
    props,
    name: 'MessageListTyping',
    selector: 'label',
  });
});
