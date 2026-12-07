import { factory, useProps } from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { MessageAction } from './MessageAction';
import { TrashIcon } from './Message.icons';
import { after, type MessageBuiltInActionFactory } from './built-in-action';

/** Deletes the message, with `onDelete` on a message `canDelete` allows */
export const MessageDeleteAction = factory<MessageBuiltInActionFactory>((_props) => {
  const { onClick, ...others } = useProps('MessageDeleteAction', null, _props);
  const ctx = useMessageContext();

  return ctx.deletable ? (
    <MessageAction
      label={ctx.labels.delete}
      data-danger
      {...others}
      onClick={after(onClick, (event) => ctx.requestDelete(event.shiftKey))}
    >
      <TrashIcon />
    </MessageAction>
  ) : null;
});

MessageDeleteAction.displayName = 'mantine-chat/MessageDeleteAction';
MessageDeleteAction.classes = classes;
