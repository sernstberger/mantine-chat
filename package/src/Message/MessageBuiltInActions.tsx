import { factory, type Factory, Menu, useProps } from '@mantine/core';
import { useClipboard, useMergedRef } from '@mantine/hooks';
import React from 'react';
import { canRegenerate } from '../utils/message';
import { classes } from './Message.classes';
import { type MessageContextValue, useMessageContext } from './Message.context';
import {
  CheckIcon,
  CopyIcon,
  EditIcon,
  RegenerateIcon,
  ReplyIcon,
  TrashIcon,
} from './Message.icons';
import {
  MessageAction,
  type MessageActionProps,
  type MessageActionStylesNames,
  useActionsDisplay,
} from './MessageAction';
import { MessageActionsMenu } from './MessageActionsMenu';

/** Props of a built-in action: those of `Message.Action`, all optional; the icon is its own */
export type MessageBuiltInActionProps = Omit<Partial<MessageActionProps>, 'children'>;

export type MessageBuiltInActionFactory<
  Props extends Record<string, any> = MessageBuiltInActionProps,
> = Factory<{
  props: Props;
  ref: HTMLButtonElement;
  stylesNames: MessageActionStylesNames;
  compound: true;
}>;

export interface MessageRegenerateActionProps extends MessageBuiltInActionProps {
  /** Items of a menu that the button opens instead of calling `onRegenerate`, for example `Message.Action` components that ask for the answer again in other ways */
  children?: React.ReactNode;
}

export interface MessageMoreActionProps extends MessageBuiltInActionProps {
  /** Items of the menu, for example `Message.Action` components; `renderMenu` of `Message` by default */
  children?: React.ReactNode;
}

type Click = React.MouseEventHandler<HTMLButtonElement>;

/** `onClick` of the app runs first, then what the action does */
const after =
  (onClick: Click | undefined, action: Click): Click =>
  (event) => {
    onClick?.(event);
    action(event);
  };

/** Reply, with `onReply` */
export const MessageReplyAction = factory<MessageBuiltInActionFactory>((_props) => {
  const { onClick, ...others } = useProps('MessageReplyAction', null, _props);
  const ctx = useMessageContext();

  return ctx.onReply ? (
    <MessageAction
      label={ctx.labels.reply}
      {...others}
      onClick={after(onClick, () => ctx.onReply!(ctx.message))}
    >
      <ReplyIcon />
    </MessageAction>
  ) : null;
});

/** Copies the text parts, unless `withCopyButton` is off; a check mark for a moment */
export const MessageCopyAction = factory<MessageBuiltInActionFactory>((_props) => {
  const { onClick, ...others } = useProps('MessageCopyAction', null, _props);
  const ctx = useMessageContext();
  const { copied, copy } = useClipboard({ timeout: 1000 });

  return hasCopy(ctx) ? (
    <MessageAction
      label={copied ? ctx.labels.copied : ctx.labels.copy}
      mod={{ copied }}
      {...others}
      onClick={after(onClick, () => {
        copy(ctx.text);
        ctx.announce(ctx.labels.copied);
      })}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </MessageAction>
  ) : null;
});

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

/** A message with text, once it is written: an answer that is streaming has no Copy */
export const hasCopy = (ctx: MessageContextValue) =>
  Boolean(ctx.withCopyButton && ctx.text && ctx.message.status !== 'streaming');

export const hasRegenerate = (ctx: MessageContextValue) =>
  Boolean(ctx.onRegenerate && canRegenerate(ctx.message));

const isNothing = (node: React.ReactNode) => node === null || node === undefined || node === false;

/** What the More menu holds: `renderMenu`, or Edit and Delete where they apply */
export function getMenuContent(ctx: MessageContextValue): React.ReactNode {
  if (ctx.renderMenu) {
    return ctx.renderMenu(ctx.message);
  }

  return ctx.editable || ctx.deletable ? (
    <>
      <MessageEditAction />
      <MessageDeleteAction />
    </>
  ) : null;
}

/** The "More actions" button and its menu; inside a menu its items follow the others */
export const MessageMoreAction = factory<MessageBuiltInActionFactory<MessageMoreActionProps>>(
  (_props) => {
    const { children, ref, ...others } = useProps('MessageMoreAction', null, _props);
    const ctx = useMessageContext();
    const inMenu = useActionsDisplay() === 'menu';
    const mergedRef = useMergedRef(ref, ctx.focusRef);
    const content = children ?? getMenuContent(ctx);

    if (isNothing(content)) {
      return null;
    }

    return inMenu ? (
      content
    ) : (
      <MessageActionsMenu {...others} ref={mergedRef}>
        {content}
      </MessageActionsMenu>
    );
  }
);

MessageReplyAction.displayName = 'mantine-chat/MessageReplyAction';
MessageReplyAction.classes = classes;
MessageCopyAction.displayName = 'mantine-chat/MessageCopyAction';
MessageCopyAction.classes = classes;
MessageEditAction.displayName = 'mantine-chat/MessageEditAction';
MessageEditAction.classes = classes;
MessageDeleteAction.displayName = 'mantine-chat/MessageDeleteAction';
MessageDeleteAction.classes = classes;
MessageRegenerateAction.displayName = 'mantine-chat/MessageRegenerateAction';
MessageRegenerateAction.classes = classes;
MessageMoreAction.displayName = 'mantine-chat/MessageMoreAction';
MessageMoreAction.classes = classes;
