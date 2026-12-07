import { ActionIcon, GetStylesApi, Menu, MenuProps } from '@mantine/core';
import React from 'react';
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

interface ConversationListMenuProps {
  /** `id` of the title of the row, which describes the button */
  titleId: string;
  tabStop: boolean;
  getStyles: GetStylesApi<ConversationListFactory>;
  unstyled?: boolean;
  labels: ConversationListLabels;
  menuProps?: Partial<MenuProps>;
  children: React.ReactNode;
}

/** The menu button of one row of `ConversationList`, a tab stop after its row */
export function ConversationListMenu(props: ConversationListMenuProps) {
  const { titleId, tabStop, getStyles, unstyled, labels, menuProps, children } = props;

  return (
    <Menu position="bottom-end" unstyled={unstyled} {...menuProps}>
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          color="gray"
          aria-label={labels.menu}
          aria-describedby={titleId}
          tabIndex={tabStop ? 0 : -1}
          unstyled={unstyled}
          {...getStyles('menuControl')}
        >
          <DotsIcon />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>{children}</Menu.Dropdown>
    </Menu>
  );
}
