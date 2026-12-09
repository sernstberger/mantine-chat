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
import { createIcon } from '../utils/create-icon';

import type { ConversationListFactory, ConversationListLabels } from './ConversationList';

const DotsIcon = createIcon('M5 12v.01M12 12v.01M19 12v.01', { strokeWidth: 4 });

export const ITEM = '[data-conversation-list-item]';

export interface MenuFocus {
  /** `id` of the row whose menu closed since the list last rendered: a row its menu moved is a new button */
  closed: React.RefObject<string | null>;

  /** `id` of the row whose menu had an item chosen, until focus comes back to the list: a row that item removed gives focus to the row in its place */
  chosen: React.RefObject<string | null>;
}

/** Where focus goes after a menu of the list, or after the row with focus goes away: `keys` are what takes focus in the list, in order, and `focused` the one that has it */
export function useMenuFocus(keys: string[], focused: string | null) {
  const closed = useRef<string | null>(null);
  const chosen = useRef<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const shown = useRef(keys);

  useEffect(() => {
    closed.current = null;
    const lost = chosen.current ?? (document.activeElement === document.body ? focused : null);
    const index = lost === null ? -1 : shown.current.indexOf(lost);
    shown.current = keys;

    if (index !== -1 && !keys.includes(lost!)) {
      chosen.current = null;
      const items = list.current!.querySelectorAll<HTMLElement>(ITEM);
      items[Math.min(index, items.length - 1)]?.focus();
    }
  });

  return { menuFocus: { closed, chosen }, list };
}

interface ConversationListMenuProps {
  /** `id` of the conversation of the row */
  id: string;

  menuFocus: MenuFocus;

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
  const { id, menuFocus, titleId, getStyles, unstyled, labels, menuProps } = props;
  const control = useRef<HTMLButtonElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);

  // Its menu moved the row, as Pin does to another section: the menu button is new, and focus comes back to it
  useEffect(() => {
    if (menuFocus.closed.current === id && document.activeElement === document.body) {
      control.current!.focus();
    }
  }, [menuFocus.closed, id]);

  return (
    <Menu
      position="bottom-end"
      unstyled={unstyled}
      withInitialFocusPlaceholder={false}
      {...menuProps}
      returnFocus={false}
      onClose={() => {
        // Focus is back on the button before an item opens a dialog, which returns focus to what had it
        const active = document.activeElement;
        if (active === document.body || dropdown.current?.contains(active)) {
          control.current!.focus();
        }
        menuFocus.closed.current = id;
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
      <Menu.Dropdown
        ref={dropdown}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('[data-menu-item]')) {
            menuFocus.chosen.current = id;
          }
        }}
      >
        {props.children}
      </Menu.Dropdown>
    </Menu>
  );
}
