import {
  ActionIcon,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Menu,
  useProps,
} from '@mantine/core';
import React, { createContext, useContext } from 'react';
import { IconTooltip } from '../utils/IconTooltip';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';

/** Where actions render: buttons of the action bar, or items of a menu */
export type MessageActionsDisplay = 'bar' | 'menu';

const DisplayContext = createContext<MessageActionsDisplay>('bar');

export const MessageActionsDisplayProvider = DisplayContext.Provider;
export const useActionsDisplay = () => useContext(DisplayContext);

/** Closes the menu that an action is an item of */
export const MenuCloseContext = createContext<(() => void) | null>(null);

export interface MessageActionProps
  extends BoxProps, CompoundStylesApiProps<MessageActionFactory>, ElementProps<'button'> {
  /** Name of the action: the accessible label and the tooltip of the button, and the text of the item in a menu */
  label: string;

  /** Icon of the action */
  children?: React.ReactNode;
}

export type MessageActionFactory = Factory<{
  props: MessageActionProps;
  ref: HTMLButtonElement;
  stylesNames: 'action';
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
      <Menu.Item leftSection={children} className={className} style={style} {...others}>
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
