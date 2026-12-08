import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  MenuProps,
  useDirection,
  useProps,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import React from 'react';
import { classes } from './Message.classes';
import { type MessageContextValue, useMessageContext } from './Message.context';
import type { MessageActionsPosition } from './Message.types';
import { ActionsMenuPropsContext, type MessageActionsDisplay } from './MessageAction';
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

  /** How the actions show: `'bar'` is the action bar, which where nothing hovers shows on a long press and while the message has focus; `'menu'` folds them into one "More actions" menu that a long press and the context menu of the message open as well; `'auto'` is the menu on touch screens, except under an assistant answer, and the bar elsewhere @default 'auto' */
  display?: MessageActionsDisplay;

  /** Where the action bar is: `'side'` is beside the body, `'bottom'` is a row under it, `'floating'` is a toolbar over the top corner at the end. By default `'bottom'` under an assistant answer and `'side'` elsewhere; ignored for the menu of `display="menu"` */
  position?: MessageActionsPosition;

  /** Controlled state: the menu is open, or the bar is kept in view. By default the bar of the newest answer with Regenerate stays in view */
  opened?: boolean;

  /** Uncontrolled state at first @default false */
  defaultOpened?: boolean;

  /** Called when the actions open and close: on a long press, the context menu, a press outside, and when the menu closes */
  onOpenedChange?: (opened: boolean) => void;

  /** Props passed down to the `Menu` of "More actions", and of the menu of `display="menu"` */
  menuProps?: Partial<MenuProps>;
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
  const { classNames, className, style, styles, vars, children, mod, menuProps, ...rest } = props;
  const { onKeyDown, display, position, opened, defaultOpened, onOpenedChange, ...others } = rest;
  const ctx = useMessageContext();
  const { dir } = useDirection();
  const { setActionsSettings, actionsChange } = ctx;
  actionsChange.current = onOpenedChange;

  useIsomorphicEffect(() => {
    const own = { display, position, opened, defaultOpened };
    const set = Object.values(own).some((value) => value !== undefined);
    setActionsSettings(set ? own : null);

    if (defaultOpened) {
      ctx.setActionsOpened(true);
    }

    return () => setActionsSettings(null);
    // `defaultOpened` counts once, on mount
  }, [display, position, opened, setActionsSettings]);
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
          pinned: ctx.last && hasRegenerate(ctx),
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
          menuProps={menuProps}
          ref={ctx.focusRef}
        >
          {actions}
        </MessageActionsMenu>
      ) : (
        <ActionsMenuPropsContext value={menuProps}>{actions}</ActionsMenuPropsContext>
      )}
    </Box>
  );
});

MessageActions.displayName = 'mantine-chat/MessageActions';
MessageActions.classes = classes;
