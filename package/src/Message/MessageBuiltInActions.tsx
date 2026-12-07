import { ActionIcon, Menu } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import React from 'react';
import { IconTooltip } from '../utils/IconTooltip';
import { canRegenerate } from '../utils/message';
import { type MessageContextValue, useMessageContext } from './Message.context';
import {
  CheckIcon,
  CopyIcon,
  DotsIcon,
  EditIcon,
  RegenerateIcon,
  ReplyIcon,
  TrashIcon,
} from './Message.icons';
import {
  MessageAction,
  MessageActionsDisplayProvider,
  type MessageActionProps,
  useActionsDisplay,
} from './MessageAction';
import { MessageQuickReactions, MessageReactButton } from './MessageReactButton';

/** Props of a built-in action: those of `Message.Action`, all optional; the icon is its own */
export type MessageBuiltInActionProps = Omit<Partial<MessageActionProps>, 'children'>;

export interface MessageMoreActionProps {
  /** Items of the menu, for example `Message.Action` components; `renderMenu` of `Message` by default */
  children?: React.ReactNode;
}

// Not `color="red"`: Mantine's red is below 4.5:1 on a menu and on the page
const DANGER = 'light-dark(var(--mantine-color-red-9), var(--mantine-color-red-4))';

/** Reply, with `onReply` */
export function MessageReplyAction(props: MessageBuiltInActionProps) {
  const ctx = useMessageContext();

  return ctx.onReply ? (
    <MessageAction label={ctx.labels.reply} onClick={() => ctx.onReply!(ctx.message)} {...props}>
      <ReplyIcon />
    </MessageAction>
  ) : null;
}

/** The button that opens the quick reactions, with `onReact`; the quick reactions themselves in a menu */
export function MessageReactAction() {
  const ctx = useMessageContext();
  const Reactions = useActionsDisplay() === 'menu' ? MessageQuickReactions : MessageReactButton;
  return ctx.onReact ? <Reactions /> : null;
}

/** Copies the text parts, unless `withCopyButton` is off; a check mark for a moment */
export function MessageCopyAction(props: MessageBuiltInActionProps) {
  const ctx = useMessageContext();
  const { copied, copy } = useClipboard({ timeout: 1000 });

  return hasCopy(ctx) ? (
    <MessageAction
      label={copied ? ctx.labels.copied : ctx.labels.copy}
      mod={{ copied }}
      onClick={() => {
        copy(ctx.text);
        ctx.announce(ctx.labels.copied);
      }}
      {...props}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </MessageAction>
  ) : null;
}

/** Edits the text in place, with `onEdit` on a message `canEdit` allows */
export function MessageEditAction(props: MessageBuiltInActionProps) {
  const ctx = useMessageContext();

  return ctx.editable ? (
    <MessageAction
      ref={ctx.focusRef}
      label={ctx.labels.edit}
      onClick={() => ctx.setEditing(true)}
      {...props}
    >
      <EditIcon />
    </MessageAction>
  ) : null;
}

/** Deletes the message, with `onDelete` on a message `canDelete` allows */
export function MessageDeleteAction(props: MessageBuiltInActionProps) {
  const ctx = useMessageContext();

  return ctx.deletable ? (
    <MessageAction
      label={ctx.labels.delete}
      c={DANGER}
      onClick={(event) => ctx.requestDelete(event.shiftKey)}
      {...props}
    >
      <TrashIcon />
    </MessageAction>
  ) : null;
}

/** Asks for a new answer, with `onRegenerate` on an assistant answer that is done */
export function MessageRegenerateAction(props: MessageBuiltInActionProps) {
  const ctx = useMessageContext();

  return hasRegenerate(ctx) ? (
    <MessageAction
      label={ctx.labels.regenerate}
      onClick={() => ctx.onRegenerate!(ctx.message)}
      {...props}
    >
      <RegenerateIcon />
    </MessageAction>
  ) : null;
}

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

interface ActionsMenuProps {
  children: React.ReactNode;
  opened?: boolean;
  onChange?: (opened: boolean) => void;
}

/** The "More actions" button and the menu it opens, where actions are items */
export function MessageActionsMenu({ children, ...menu }: ActionsMenuProps) {
  const ctx = useMessageContext();
  const { labels, unstyled } = ctx;

  return (
    <Menu position="bottom-end" unstyled={unstyled} {...menu}>
      <IconTooltip label={labels.more} unstyled={unstyled}>
        <Menu.Target>
          <ActionIcon
            ref={ctx.focusRef}
            variant="subtle"
            color="gray"
            size="md"
            unstyled={unstyled}
            aria-label={labels.more}
            {...ctx.getStyles('action')}
          >
            <DotsIcon />
          </ActionIcon>
        </Menu.Target>
      </IconTooltip>
      <Menu.Dropdown>
        <MessageActionsDisplayProvider value="menu">{children}</MessageActionsDisplayProvider>
      </Menu.Dropdown>
    </Menu>
  );
}

/** The "More actions" button and its menu; inside a menu its items follow the others */
export function MessageMoreAction({ children }: MessageMoreActionProps) {
  const ctx = useMessageContext();
  const inMenu = useActionsDisplay() === 'menu';
  const content = children ?? getMenuContent(ctx);

  if (isNothing(content)) {
    return null;
  }

  return inMenu ? content : <MessageActionsMenu>{content}</MessageActionsMenu>;
}

MessageReplyAction.displayName = 'MessageReplyAction';
MessageReactAction.displayName = 'MessageReactAction';
MessageCopyAction.displayName = 'MessageCopyAction';
MessageEditAction.displayName = 'MessageEditAction';
MessageDeleteAction.displayName = 'MessageDeleteAction';
MessageRegenerateAction.displayName = 'MessageRegenerateAction';
MessageMoreAction.displayName = 'MessageMoreAction';
