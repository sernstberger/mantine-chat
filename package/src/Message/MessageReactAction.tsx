import { factory, useProps } from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { useActionsDisplay } from './MessageAction';
import {
  MessageQuickReactions,
  type MessageReactActionFactory,
  ReactionPickerBase,
} from './MessageReactionPicker';

/** The button that opens the quick reactions, with `onReact`; the quick reactions themselves in a menu */
export const MessageReactAction = factory<MessageReactActionFactory>((_props) => {
  const { label, ...others } = useProps('MessageReactAction', null, _props);
  const ctx = useMessageContext();
  const inMenu = useActionsDisplay() === 'menu';

  if (!ctx.onReact) {
    return null;
  }

  return inMenu ? (
    <MessageQuickReactions {...others} />
  ) : (
    <ReactionPickerBase {...others} labels={label === undefined ? undefined : { react: label }} />
  );
});

MessageReactAction.displayName = 'mantine-chat/MessageReactAction';
MessageReactAction.classes = classes;
