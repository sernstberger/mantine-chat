import { GetStylesApi, UnstyledButton } from '@mantine/core';
import { useId } from '@mantine/hooks';
import React from 'react';
import type { ChatConversation, ChatConversationGroup } from '../types';
import type { ConversationListFactory, ConversationListProps } from './ConversationList';
import {
  ConversationListItem,
  rowKeyDown,
  type ConversationListItemProps,
} from './ConversationListItem';

type Entry = ChatConversation | ChatConversationGroup;

export const isGroup = (item: Entry): item is ChatConversationGroup => 'items' in item;

/** The heading of the group is a button that hides and shows its rows */
const isCollapsible = (group: ChatConversationGroup) => group.collapsed !== undefined;

/** The rows of a group that show: all of them, or only the open conversation while it is collapsed */
const shownItems = (group: ChatConversationGroup, selected: string | null) =>
  group.collapsed ? group.items.filter((item) => item.id === selected) : group.items;

/** What the heading button of a group is called among the `id`s of the rows, and its `key`: its place among the groups, so rows added or removed around the groups keep them mounted */
const headingKey = (conversations: Entry[], item: ChatConversationGroup) =>
  `\0group-${conversations.filter(isGroup).indexOf(item)}`;

/** What takes focus in the list, in order: the `id`s of the rows that show and the headings that are buttons */
export const focusKeys = (conversations: Entry[], selected: string | null) =>
  conversations.flatMap((item) => {
    if (!isGroup(item)) {
      return [item.id];
    }

    const rows = shownItems(item, selected).map((row) => row.id);
    return isCollapsible(item) && item.items.length > 0
      ? [headingKey(conversations, item), ...rows]
      : rows;
  });

function ChevronIcon(props: React.ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" aria-hidden="true" {...props}>
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ConversationListGroupProps {
  group: ChatConversationGroup;

  /** The heading button is the tab stop of the list */
  tabStop: boolean;
  onFocus: () => void;
  getStyles: GetStylesApi<ConversationListFactory>;
  unstyled?: boolean;
  children: React.ReactNode;
}

/** Rows of `ConversationList` under a heading, as `Combobox.Group` does for options; a button with `collapsed` */
function ConversationListGroup(props: ConversationListGroupProps) {
  const { group, tabStop, onFocus, getStyles, unstyled, children } = props;
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} {...getStyles('group')}>
      {isCollapsible(group) ? (
        <UnstyledButton
          id={labelId}
          aria-expanded={!group.collapsed}
          data-conversation-list-item
          tabIndex={tabStop ? 0 : -1}
          mod={{ collapsed: group.collapsed }}
          unstyled={unstyled}
          onClick={() => group.onCollapsedChange?.(!group.collapsed)}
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

  /** What is the tab stop, one of `focusKeys` */
  tabStop: string | undefined;
}

/** The rows of `ConversationList` in the order given, each group under its heading; a group with no rows is left out */
export function ConversationListGroups(props: ConversationListGroupsProps) {
  const { conversations, selected, tabStop, getStyles, unstyled } = props;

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
            key={headingKey(conversations, item)}
            group={item}
            tabStop={headingKey(conversations, item) === tabStop}
            onFocus={() => props.onFocus(headingKey(conversations, item))}
            getStyles={getStyles}
            unstyled={unstyled}
          >
            {shownItems(item, selected).map(renderRow)}
          </ConversationListGroup>
        )
      : renderRow(item)
  );
}
