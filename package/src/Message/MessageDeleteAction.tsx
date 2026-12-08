import { factory, useProps } from '@mantine/core';
import React, { useRef } from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { MessageAction } from './MessageAction';
import { TrashIcon } from './Message.icons';
import {
  after,
  type MessageBuiltInActionFactory,
  type MessageDeleteActionProps,
} from './built-in-action';

/** Deletes the message, with `onDelete` of the store on a message `canDelete` allows; asks first in a dialog unless `withDeleteConfirm` is off */
export const MessageDeleteAction = factory<MessageBuiltInActionFactory<MessageDeleteActionProps>>(
  (_props) => {
    const { onClick, onKeyDown, confirmProps, ...others } = useProps(
      'MessageDeleteAction',
      null,
      _props
    );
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
          ctx.requestDelete(event.detail === 0 ? shiftOnKey.current : event.shiftKey, confirmProps)
        )}
      >
        <TrashIcon />
      </MessageAction>
    ) : null;
  }
);

MessageDeleteAction.displayName = 'mantine-chat/MessageDeleteAction';
MessageDeleteAction.classes = classes;
