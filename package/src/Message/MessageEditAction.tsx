import { factory, useProps } from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { MessageAction } from './MessageAction';
import { useMergedRef } from '@mantine/hooks';
import { EditIcon } from './Message.icons';
import { after, type MessageBuiltInActionFactory } from './built-in-action';

/** Edits the text in place, with `onEdit` on a message `canEdit` allows */
export const MessageEditAction = factory<MessageBuiltInActionFactory>((_props) => {
  const { onClick, ref, ...others } = useProps('MessageEditAction', null, _props);
  const ctx = useMessageContext();
  const mergedRef = useMergedRef(ref, ctx.focusRef);

  return ctx.editable ? (
    <MessageAction
      label={ctx.labels.edit}
      {...others}
      ref={mergedRef}
      onClick={after(onClick, () => ctx.setEditing(true))}
    >
      <EditIcon />
    </MessageAction>
  ) : null;
});

MessageEditAction.displayName = 'mantine-chat/MessageEditAction';
MessageEditAction.classes = classes;
