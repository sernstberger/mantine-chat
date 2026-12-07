import { factory, useProps } from '@mantine/core';
import React, { useRef } from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { MessageAction } from './MessageAction';
import { TrashIcon } from './Message.icons';
import { after, type MessageBuiltInActionFactory } from './built-in-action';

/** Deletes the message, with `onDelete` on a message `canDelete` allows */
export const MessageDeleteAction = factory<MessageBuiltInActionFactory>((_props) => {
  const { onClick, onKeyDown, ...others } = useProps('MessageDeleteAction', null, _props);
  const ctx = useMessageContext();
  // Firefox leaves Shift off the click that Enter makes, so a keyboard click reads it from the key
  const shiftOnKey = useRef(false);

  return ctx.deletable ? (
    <MessageAction
      label={ctx.labels.delete}
      data-danger
      {...others}
      onKeyDown={after(onKeyDown, (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          shiftOnKey.current = event.shiftKey;
        }
      })}
      onClick={after(onClick, (event) =>
        ctx.requestDelete(event.detail === 0 ? shiftOnKey.current : event.shiftKey)
      )}
    >
      <TrashIcon />
    </MessageAction>
  ) : null;
});

MessageDeleteAction.displayName = 'mantine-chat/MessageDeleteAction';
MessageDeleteAction.classes = classes;
