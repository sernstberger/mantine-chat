import {
  ActionIcon,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Menu,
  type MenuProps,
  useProps,
} from '@mantine/core';
import React, { createContext, useContext } from 'react';
import { IconTooltip } from '../utils/IconTooltip';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

/** How the actions show: `'bar'` is the action bar, `'menu'` is one "More actions" menu, `'auto'` is the menu on touch screens and the bar elsewhere */
export type MessageActionsDisplay = 'auto' | 'bar' | 'menu';

/** Where an action renders: a button of the action bar, or an item of a menu */
type ActionDisplay = Exclude<MessageActionsDisplay, 'auto'>;

const DisplayContext = createContext<ActionDisplay>('bar');

export const MessageActionsDisplayProvider = DisplayContext.Provider;
export const useActionsDisplay = () => useContext(DisplayContext);

/** `menuProps` of `Message.Actions`, for `Message.MoreAction` */
export const ActionsMenuPropsContext = createContext<Partial<MenuProps> | undefined>(undefined);

/** Closes the menu that an action is an item of */
export const MenuCloseContext = createContext<(() => void) | null>(null);

export interface MessageActionProps
  extends BoxProps, CompoundStylesApiProps<MessageActionFactory>, ElementProps<'button'> {
  /** Name of the action: the accessible label and the tooltip of the button, and the text of the item in a menu */
  label: string;

  /** Icon of the action */
  children?: React.ReactNode;
}

export type MessageActionStylesNames = 'action' | 'actionItem';

export type MessageActionFactory = Factory<{
  props: MessageActionProps;
  ref: HTMLButtonElement;
  stylesNames: MessageActionStylesNames;
  compound: true;
}>;

/** One action of a message: an icon button with a tooltip in the action bar, an item with its label in a menu */
export const MessageAction = factory<MessageActionFactory>((_props) => {
  const { classNames, className, style, styles, vars, label, children, ...others } = useProps(
    'MessageAction',
    null,
    _props
  );
  const { getStyles, unstyled } = useMessageContext();

  if (useActionsDisplay() === 'menu') {
    return (
      <Menu.Item
        leftSection={children}
        // What styles the button of the bar reaches the item as well
        {...getStyles('actionItem', {
          className: [classNames?.action, className].filter(Boolean).join(' '),
          style: [styles?.action, style],
          classNames,
          styles,
        })}
        {...others}
      >
        {label}
      </Menu.Item>
    );
  }

  return (
    <IconTooltip label={label} unstyled={unstyled}>
      <ActionIcon
        variant="subtle"
        color="gray"
        size="md"
        unstyled={unstyled}
        aria-label={label}
        {...getStyles('action', { className, style, classNames, styles })}
        {...others}
      >
        {children}
      </ActionIcon>
    </IconTooltip>
  );
});

MessageAction.displayName = 'mantine-chat/MessageAction';
MessageAction.classes = classes;
