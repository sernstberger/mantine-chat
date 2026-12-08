import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useDirection,
  useProps,
} from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { type MessageContextValue, useMessageContext } from './Message.context';
import { MessageActionsMenu } from './MessageActionsMenu';
import {
  getMenuContent,
  hasCopy,
  hasRegenerate,
  MessageCopyAction,
  MessageMoreAction,
  MessageRegenerateAction,
  MessageReplyAction,
} from './MessageBuiltInActions';
import { MessageReactAction } from './MessageReactAction';

export interface MessageActionsProps
  extends BoxProps, CompoundStylesApiProps<MessageActionsFactory>, ElementProps<'div'> {
  /** The actions in your own order: `Message.Action` for your own and the built-in ones, `Message.ReplyAction`, `.ReactAction`, `.CopyAction`, `.EditAction`, `.DeleteAction`, `.RegenerateAction` and `.MoreAction`. Reply, React, Copy, Regenerate and More by default */
  children?: React.ReactNode;

  /** Keeps the bar in view instead of showing it on hover and focus; by default the bar of an answer with Regenerate is pinned */
  pinned?: boolean;
}

export type MessageActionsFactory = Factory<{
  props: MessageActionsProps;
  ref: HTMLDivElement;
  stylesNames: 'actions';
  compound: true;
}>;

/** The default set has nothing to show: no handlers, no text to copy, an empty menu */
function isEmpty(ctx: MessageContextValue) {
  const withMenu = Boolean(getMenuContent(ctx));
  return !(ctx.onReply || ctx.onReact || hasCopy(ctx) || hasRegenerate(ctx) || withMenu);
}

const STEPS: Record<string, (from: number, last: number, forward: 1 | -1) => number> = {
  ArrowRight: (from, last, forward) => (from + forward + last + 1) % (last + 1),
  ArrowLeft: (from, last, forward) => (from - forward + last + 1) % (last + 1),
  Home: () => 0,
  End: (_from, last) => last,
};

/**
 * The keys of a toolbar: the arrow keys, Home and End move between the buttons of the bar. Tab is
 * not taken: in a `MessageList` it goes around every control of the message, the bar included
 */
function moveInBar(event: React.KeyboardEvent<HTMLDivElement>, rtl: boolean) {
  const bar = event.currentTarget;
  // The buttons of a menu or a popover that opens inside the bar are not its own
  const buttons = Array.from(bar.querySelectorAll<HTMLElement>('button:not(:disabled)')).filter(
    (button) => button.closest('[role="toolbar"], [role="dialog"], [role="menu"]') === bar
  );
  const from = buttons.indexOf(event.target as HTMLElement);
  const step = STEPS[event.key];

  if (from !== -1 && step) {
    event.preventDefault();
    buttons[step(from, buttons.length - 1, rtl ? -1 : 1)].focus();
  }
}

/** The action bar, shown while the message is hovered or has focus: Reply, React, Copy, Regenerate on an assistant answer and a menu with Edit and Delete, or its children */
export const MessageActions = factory<MessageActionsFactory>((_props) => {
  const props = useProps('MessageActions', null, _props);
  const { classNames, className, style, styles, vars, children, mod, pinned, ...rest } = props;
  const { onKeyDown, ...others } = rest;
  const ctx = useMessageContext();
  const { dir } = useDirection();
  const hidden = ctx.message.deleted || ctx.editing || (children === undefined && isEmpty(ctx));

  if (hidden) {
    return null;
  }

  const actions = children ?? (
    <>
      <MessageReplyAction />
      <MessageReactAction />
      <MessageCopyAction />
      <MessageRegenerateAction />
      <MessageMoreAction />
    </>
  );
  const inMenu = ctx.actionsDisplay === 'menu';

  return (
    <Box
      mod={[
        {
          pinned: pinned ?? hasRegenerate(ctx),
          display: ctx.actionsDisplay,
          opened: ctx.actionsOpened,
        },
        mod,
      ]}
      {...ctx.getStyles('actions', { className, style, classNames, styles })}
      {...(!inMenu && { role: 'toolbar', 'aria-label': ctx.labels.actions })}
      {...others}
      onKeyDown={(event) => {
        onKeyDown?.(event);

        if (!inMenu) {
          moveInBar(event, dir === 'rtl');
        }
      }}
    >
      {inMenu ? (
        <MessageActionsMenu
          opened={ctx.actionsOpened}
          onOpenedChange={ctx.setActionsOpened}
          menuProps={ctx.menuProps}
          ref={ctx.focusRef}
        >
          {actions}
        </MessageActionsMenu>
      ) : (
        actions
      )}
    </Box>
  );
});

MessageActions.displayName = 'mantine-chat/MessageActions';
MessageActions.classes = classes;
