import { factory, Menu, useProps } from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { RegenerateIcon } from './Message.icons';
import { MessageAction, useActionsDisplay } from './MessageAction';
import { MessageActionsMenu } from './MessageActionsMenu';
import {
  after,
  hasRegenerate,
  type MessageBuiltInActionFactory,
  type MessageRegenerateActionProps,
} from './built-in-action';

/** Asks for a new answer, with `onRegenerate` on an assistant answer that is done; with children it opens them as a menu instead */
export const MessageRegenerateAction = factory<
  MessageBuiltInActionFactory<MessageRegenerateActionProps>
>((_props) => {
  const { children, onClick, ...others } = useProps('MessageRegenerateAction', null, _props);
  const ctx = useMessageContext();
  const inMenu = useActionsDisplay() === 'menu';
  const label = others.label ?? ctx.labels.regenerate;

  if (!hasRegenerate(ctx)) {
    return null;
  }

  if (children === undefined) {
    return (
      <MessageAction
        {...others}
        label={label}
        onClick={after(onClick, () => ctx.onRegenerate!(ctx.message))}
      >
        <RegenerateIcon />
      </MessageAction>
    );
  }

  return inMenu ? (
    <>
      <Menu.Label>{label}</Menu.Label>
      {children}
    </>
  ) : (
    <MessageActionsMenu
      icon={<RegenerateIcon />}
      position="bottom-start"
      {...others}
      label={label}
      onClick={onClick}
    >
      {children}
    </MessageActionsMenu>
  );
});

MessageRegenerateAction.displayName = 'mantine-chat/MessageRegenerateAction';
MessageRegenerateAction.classes = classes;
