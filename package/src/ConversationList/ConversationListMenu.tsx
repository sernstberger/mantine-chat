import {
  ActionIcon,
  ActionIconProps,
  ElementProps,
  GetStylesApi,
  Menu,
  MenuProps,
} from '@mantine/core';
import React, { useEffect, useRef } from 'react';
import { IconTooltip } from '../utils/IconTooltip';

import type { ConversationListFactory, ConversationListLabels } from './ConversationList';

function DotsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="19" cy="12" r="2" />
    </svg>
  );
}

/** `id` of the row whose menu closed since the list last rendered: a row its menu moved is a new button */
export function useMenuClosed() {
  const menuClosed = useRef<string | null>(null);

  useEffect(() => {
    menuClosed.current = null;
  });

  return menuClosed;
}

interface ConversationListMenuProps {
  /** `id` of the conversation of the row */
  id: string;

  /** `id` of the row whose menu closed since the list last rendered */
  menuClosed: React.RefObject<string | null>;

  /** `id` of the title of the row, which describes the button */
  titleId: string;
  getStyles: GetStylesApi<ConversationListFactory>;
  unstyled?: boolean;
  labels: ConversationListLabels;
  menuProps?: Partial<MenuProps>;
  children: React.ReactNode;
}

interface ControlProps extends ActionIconProps, ElementProps<'button', keyof ActionIconProps> {
  /** `id` of the title of the row */
  titleId: string;
}

/** Described by its row. Tooltip sets `aria-describedby` on its target; here it would only repeat the label */
function Control({ titleId, 'aria-describedby': _tooltipId, ...others }: ControlProps) {
  return (
    <ActionIcon variant="subtle" color="gray" aria-describedby={titleId} {...others}>
      <DotsIcon />
    </ActionIcon>
  );
}

/** The menu button of one row of `ConversationList`: out of the tab order, an arrow key away from its row */
export function ConversationListMenu(props: ConversationListMenuProps) {
  const { id, menuClosed, titleId, getStyles, unstyled, labels, menuProps } = props;
  const control = useRef<HTMLButtonElement>(null);

  // Its menu moved the row, as Pin does to another section: the menu button is new, and focus comes back to it
  useEffect(() => {
    if (menuClosed.current === id && document.activeElement === document.body) {
      control.current!.focus();
    }
  }, [menuClosed, id]);

  return (
    <Menu
      position="bottom-end"
      unstyled={unstyled}
      {...menuProps}
      onClose={() => {
        menuClosed.current = id;
        menuProps?.onClose?.();
      }}
    >
      <IconTooltip label={labels.menu} unstyled={unstyled}>
        <Menu.Target>
          <Control
            ref={control}
            titleId={titleId}
            aria-label={labels.menu}
            data-conversation-list-menu
            tabIndex={-1}
            unstyled={unstyled}
            {...getStyles('menuControl')}
          />
        </Menu.Target>
      </IconTooltip>
      <Menu.Dropdown>{props.children}</Menu.Dropdown>
    </Menu>
  );
}
