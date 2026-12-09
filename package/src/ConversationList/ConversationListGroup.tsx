import { GetStylesApi, UnstyledButton } from '@mantine/core';
import { useId } from '@mantine/hooks';
import React from 'react';
import { createIcon } from '../utils/create-icon';
import type { ChatConversation, ChatConversationGroup } from '../types';
import type { ConversationListFactory, ConversationListProps } from './ConversationList';
import {
  ConversationListItem,
  rowKeyDown,
  useTabStop,
  type ConversationListItemProps,
  type FocusStore,
} from './ConversationListItem';

type Entry = ChatConversation | ChatConversationGroup;

export const isGroup = (item: Entry): item is ChatConversationGroup => 'items' in item;

const isCollapsed = (group: ChatConversationGroup, collapsed: string[]) =>
  !!group.collapsible && collapsed.includes(group.id);

/** The rows of a group that show: all of them, or only the open conversation while it is collapsed */
const shownItems = (group: ChatConversationGroup, selected: string | null, collapsed: string[]) =>
  isCollapsed(group, collapsed) ? group.items.filter((item) => item.id === selected) : group.items;

/** What the heading button of a group is called among the `id`s of the rows, and its `key` */
const headingKey = (group: ChatConversationGroup) => `\0group-${group.id}`;

/** What takes focus in the list, in order: the `id`s of the rows that show and the headings that are buttons */
export const focusKeys = (conversations: Entry[], selected: string | null, collapsed: string[]) =>
  conversations.flatMap((item) => {
    if (!isGroup(item)) {
      return [item.id];
    }

    const rows = shownItems(item, selected, collapsed).map((row) => row.id);
    return item.collapsible && item.items.length > 0 ? [headingKey(item), ...rows] : rows;
  });

const ChevronIcon = createIcon('M6 9l6 6 6-6', { size: 12, strokeWidth: 2.5 });

interface ConversationListGroupProps {
  group: ChatConversationGroup;
  collapsed: boolean;
  onToggle: () => void;

  /** The heading button is the tab stop of the list while nothing in it has focus */
  tabStop: boolean;
  focus: FocusStore;
  onFocus: () => void;
  getStyles: GetStylesApi<ConversationListFactory>;
  unstyled?: boolean;
  children: React.ReactNode;
}

/** Rows of `ConversationList` under a heading, as `Combobox.Group` does for options; a button with `collapsible` */
function ConversationListGroup(props: ConversationListGroupProps) {
  const { group, collapsed, onToggle, onFocus, getStyles, unstyled, children } = props;
  const labelId = useId();
  const isTabStop = useTabStop(props.focus, headingKey(group), props.tabStop);

  return (
    <div role="group" aria-labelledby={labelId} {...getStyles('group')}>
      {group.collapsible ? (
        <UnstyledButton
          id={labelId}
          aria-expanded={!collapsed}
          data-conversation-list-item
          tabIndex={isTabStop ? 0 : -1}
          mod={{ collapsed }}
          unstyled={unstyled}
          onClick={onToggle}
          onFocus={onFocus}
          onKeyDown={rowKeyDown}
          {...getStyles('groupLabel')}
        >
          <ChevronIcon {...getStyles('groupChevron')} />
          {group.group}
        </UnstyledButton>
      ) : (
        <div id={labelId} {...getStyles('groupLabel')}>
          {group.group}
        </div>
      )}
      {children}
    </div>
  );
}

interface ConversationListGroupsProps
  extends
    Omit<ConversationListItemProps, 'conversation' | 'active' | 'tabStop'>,
    Pick<ConversationListProps, 'conversations'> {
  /** `id` of the open conversation */
  selected: string | null;

  /** `id`s of the collapsed groups */
  collapsed: string[];
  onToggleGroup: (id: string) => void;

  /** What is the tab stop while nothing in the list has focus, one of `focusKeys` */
  tabStop: string | undefined;
}

/** The rows of `ConversationList` in the order given, each group under its heading; a group with no rows is left out */
export function ConversationListGroups(props: ConversationListGroupsProps) {
  const { conversations, selected, collapsed, tabStop, getStyles, unstyled } = props;

  const renderRow = (conversation: ChatConversation) => (
    <ConversationListItem
      {...props}
      key={conversation.id}
      conversation={conversation}
      active={conversation.id === selected}
      tabStop={conversation.id === tabStop}
    />
  );

  return conversations.map((item) =>
    isGroup(item)
      ? item.items.length > 0 && (
          <ConversationListGroup
            key={headingKey(item)}
            group={item}
            collapsed={isCollapsed(item, collapsed)}
            onToggle={() => props.onToggleGroup(item.id)}
            tabStop={headingKey(item) === tabStop}
            focus={props.focus}
            onFocus={() => props.onFocus(headingKey(item))}
            getStyles={getStyles}
            unstyled={unstyled}
          >
            {shownItems(item, selected, collapsed).map(renderRow)}
          </ConversationListGroup>
        )
      : renderRow(item)
  );
}
