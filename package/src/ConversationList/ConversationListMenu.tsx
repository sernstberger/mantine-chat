import {
  ActionIcon,
  ActionIconProps,
  ElementProps,
  GetStylesApi,
  Menu,
  MenuProps,
} from '@mantine/core';
import React from 'react';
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

/** The menu button of one row of `ConversationList`, a tab stop after its row */
export function ConversationListMenu(props: ConversationListMenuProps) {
  const { titleId, tabStop, getStyles, unstyled, labels, menuProps, children } = props;

  return (
    <Menu position="bottom-end" unstyled={unstyled} {...menuProps}>
      <IconTooltip label={labels.menu} unstyled={unstyled}>
        <Menu.Target>
          <Control
            titleId={titleId}
            aria-label={labels.menu}
            tabIndex={tabStop ? 0 : -1}
            unstyled={unstyled}
            {...getStyles('menuControl')}
          />
        </Menu.Target>
      </IconTooltip>
      <Menu.Dropdown>{children}</Menu.Dropdown>
    </Menu>
  );
}
