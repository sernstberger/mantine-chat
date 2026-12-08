import { ActionIcon, Menu, type MenuProps } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import React from 'react';
import { IconTooltip } from '../utils/IconTooltip';
import { useMessageContext } from './Message.context';
import { DotsIcon } from './Message.icons';
import {
  MenuCloseContext,
  MessageActionsDisplayProvider,
  type MessageActionProps,
} from './MessageAction';

interface ActionsMenuProps extends Partial<MessageActionProps> {
  /** The items of the menu */
  children: React.ReactNode;

  /** The icon of the button; the dots of "More actions" by default */
  icon?: React.ReactNode;
  position?: MenuProps['position'];

  /** Props passed down to the `Menu` */
  menuProps?: Partial<MenuProps>;
  opened?: boolean;
  onOpenedChange?: (opened: boolean) => void;
}

/** A button of the action bar and the menu it opens, where actions are items: "More actions" by default. Its tooltip is closed while the menu is open */
export function MessageActionsMenu(props: ActionsMenuProps) {
  const {
    children,
    icon,
    position = 'bottom-end',
    menuProps,
    opened: _,
    onOpenedChange,
    ...button
  } = props;
  const { classNames, className, style, styles, vars, label: __, ...others } = button;
  const ctx = useMessageContext();
  const { unstyled } = ctx;
  const label = props.label ?? ctx.labels.more;
  const [opened, setOpened] = useUncontrolled({
    value: props.opened,
    defaultValue: false,
    onChange: onOpenedChange,
  });

  return (
    <Menu
      position={position}
      unstyled={unstyled}
      withInitialFocusPlaceholder={false}
      {...menuProps}
      opened={opened}
      onChange={(value) => {
        setOpened(value);
        menuProps?.onChange?.(value);
      }}
    >
      <IconTooltip label={label} unstyled={unstyled} disabled={opened}>
        <Menu.Target>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="md"
            unstyled={unstyled}
            aria-label={label}
            {...ctx.getStyles('action', { className, style, classNames, styles })}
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
