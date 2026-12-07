import { GetStylesApi } from '@mantine/core';
import { useId } from '@mantine/hooks';
import React from 'react';
import type { ChatConversation, ChatConversationGroup } from '../types';
import type { ConversationListFactory, ConversationListProps } from './ConversationList';
import { ConversationListItem, type ConversationListItemProps } from './ConversationListItem';

export const isGroup = (
  item: ChatConversation | ChatConversationGroup
): item is ChatConversationGroup => 'items' in item;

interface ConversationListGroupProps {
  label: React.ReactNode;
  getStyles: GetStylesApi<ConversationListFactory>;
  children: React.ReactNode;
}

/** Rows of `ConversationList` under a heading, as `Combobox.Group` does for options */
function ConversationListGroup({ label, getStyles, children }: ConversationListGroupProps) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId} {...getStyles('group')}>
      <div id={labelId} {...getStyles('groupLabel')}>
        {label}
      </div>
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

  /** `id` of the row that is the tab stop */
  tabStop: string | undefined;
}

/** The rows of `ConversationList` in the order given, each group under its heading; a group with no rows is left out */
export function ConversationListGroups(props: ConversationListGroupsProps) {
  const { conversations, selected, tabStop, getStyles } = props;

  const renderRow = (conversation: ChatConversation) => (
    <ConversationListItem
      {...props}
      key={conversation.id}
      conversation={conversation}
      active={conversation.id === selected}
      tabStop={conversation.id === tabStop}
    />
  );

  return conversations.map((item, index) =>
    isGroup(item)
      ? item.items.length > 0 && (
          <ConversationListGroup key={index} label={item.group} getStyles={getStyles}>
            {item.items.map(renderRow)}
          </ConversationListGroup>
        )
      : renderRow(item)
  );
}
