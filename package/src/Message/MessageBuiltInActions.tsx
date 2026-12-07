import { ActionIcon, Menu, type MenuProps } from '@mantine/core';
import { useClipboard, useUncontrolled } from '@mantine/hooks';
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
  MenuCloseContext,
  MessageAction,
  MessageActionsDisplayProvider,
  type MessageActionProps,
  useActionsDisplay,
} from './MessageAction';
import { MessageQuickReactions, MessageReactionPicker } from './MessageReactButton';

/** Props of a built-in action: those of `Message.Action`, all optional; the icon is its own */
export type MessageBuiltInActionProps = Omit<Partial<MessageActionProps>, 'children'>;

export interface MessageRegenerateActionProps extends Omit<
  MessageBuiltInActionProps,
  'onChange' | 'classNames' | 'styles' | 'vars'
> {
  /** Items of a menu that the button opens instead of calling `onRegenerate`, for example `Message.Action` components that ask for the answer again in other ways */
  children?: React.ReactNode;
}

export interface MessageMoreActionProps {
  /** Items of the menu, for example `Message.Action` components; `renderMenu` of `Message` by default */
  children?: React.ReactNode;
}

// Not `color="red"`: Mantine's red is below 4.5:1 on a menu and on the page, and red 4 on the hovered item of a dark menu
const DANGER = 'light-dark(var(--mantine-color-red-9), var(--mantine-color-red-3))';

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
  const Reactions = useActionsDisplay() === 'menu' ? MessageQuickReactions : MessageReactionPicker;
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

/** Asks for a new answer, with `onRegenerate` on an assistant answer that is done; with children it opens them as a menu instead */
export function MessageRegenerateAction({ children, ...props }: MessageRegenerateActionProps) {
  const ctx = useMessageContext();
  const inMenu = useActionsDisplay() === 'menu';
  const label = props.label ?? ctx.labels.regenerate;

  if (!hasRegenerate(ctx)) {
    return null;
  }

  if (children === undefined) {
    return (
      <MessageAction label={label} onClick={() => ctx.onRegenerate!(ctx.message)} {...props}>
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
    <MessageActionsMenu label={label} icon={<RegenerateIcon />} position="bottom-start" {...props}>
      {children}
    </MessageActionsMenu>
  );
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

interface ActionsMenuProps extends Omit<
  MessageBuiltInActionProps,
  'onChange' | 'classNames' | 'styles' | 'vars'
> {
  children: React.ReactNode;

  /** The icon of the button; the dots of "More actions" by default */
  icon?: React.ReactNode;
  position?: MenuProps['position'];
  opened?: boolean;
  onChange?: (opened: boolean) => void;

  /** The button gets focus back when editing ends */
  focusRef?: React.Ref<HTMLButtonElement>;
}

/** A button of the action bar and the menu it opens, where actions are items: "More actions" by default. Its tooltip is closed while the menu is open */
export function MessageActionsMenu(props: ActionsMenuProps) {
  const { children, icon, position = 'bottom-end', focusRef, onChange, ...button } = props;
  const { opened: _, label: __, ...others } = button;
  const ctx = useMessageContext();
  const { unstyled } = ctx;
  const label = props.label ?? ctx.labels.more;
  const [opened, setOpened] = useUncontrolled({
    value: props.opened,
    defaultValue: false,
    onChange,
  });

  return (
    <Menu position={position} unstyled={unstyled} opened={opened} onChange={setOpened}>
      <IconTooltip label={label} unstyled={unstyled} disabled={opened}>
        <Menu.Target>
          <ActionIcon
            ref={focusRef}
            variant="subtle"
            color="gray"
            size="md"
            unstyled={unstyled}
            aria-label={label}
            {...ctx.getStyles('action')}
            {...others}
          >
            {icon ?? <DotsIcon />}
          </ActionIcon>
        </Menu.Target>
      </IconTooltip>
      <Menu.Dropdown>
        <MessageActionsDisplayProvider value="menu">
          <MenuCloseContext value={() => setOpened(false)}>{children}</MenuCloseContext>
        </MessageActionsDisplayProvider>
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

  return inMenu ? (
    content
  ) : (
    <MessageActionsMenu focusRef={ctx.focusRef}>{content}</MessageActionsMenu>
  );
}
