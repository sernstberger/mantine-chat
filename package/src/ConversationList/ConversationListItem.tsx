import {
  Avatar,
  Badge,
  createScopedKeydownHandler,
  GetStylesApi,
  MantineColor,
  Persona,
  Text,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import React from 'react';
import type { ChatConversation } from '../types';
import { formatShort } from '../utils/format';
import type { ConversationListFactory, ConversationListLabels } from './ConversationList';

function MutedIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true">
      <path
        d="M9 17H4l2-3V10a6 6 0 0 1 .8-3M9.5 4.6A6 6 0 0 1 18 10v4l.7 1M14 20a2 2 0 0 1-4 0M3 3l18 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ConversationListItemProps {
  conversation: ChatConversation;
  active: boolean;
  tabStop: boolean;
  onSelect: (id: string) => void;
  getStyles: GetStylesApi<ConversationListFactory>;
  unstyled: boolean | undefined;
  color: MantineColor | undefined;
  labels: ConversationListLabels;
  locale: string | undefined;
  timeZone: string | undefined;
}

type PartProps = Pick<
  ConversationListItemProps,
  'conversation' | 'getStyles' | 'unstyled' | 'labels'
>;

function ItemAvatar({ conversation, getStyles, unstyled, labels }: PartProps) {
  const people = conversation.participants ?? [];

  if (!conversation.avatar && people.length > 1) {
    return (
      <Avatar.Group aria-hidden unstyled={unstyled} {...getStyles('avatar')}>
        {people.slice(0, 2).map((person) => (
          <Avatar
            key={person.id}
            src={person.avatar}
            name={person.name}
            color="initials"
            alt=""
            size={26}
            unstyled={unstyled}
          >
            {person.name.charAt(0)}
          </Avatar>
        ))}
      </Avatar.Group>
    );
  }

  return (
    <Persona
      component="span"
      avatar={{ src: conversation.avatar, name: conversation.title }}
      presence={conversation.presence}
      labels={labels.presence}
      unstyled={unstyled}
      {...getStyles('avatar')}
    />
  );
}

/** One row of `ConversationList` */
export function ConversationListItem(props: ConversationListItemProps) {
  const { conversation, active, tabStop, onSelect, getStyles, unstyled, color, labels } = props;
  const { draft } = conversation;
  const unread = conversation.unreadCount ?? 0;
  const time =
    conversation.lastMessageAt !== undefined && formatShort(conversation.lastMessageAt, props);
  const group = !conversation.avatar && (conversation.participants ?? []).length > 1;

  return (
    <UnstyledButton
      aria-current={active ? 'true' : undefined}
      tabIndex={tabStop ? 0 : -1}
      mod={{ active, group, unread: unread > 0, muted: conversation.muted, draft: !!draft }}
      unstyled={unstyled}
      onClick={() => onSelect(conversation.id)}
      onKeyDown={createScopedKeydownHandler({
        siblingSelector: 'button',
        parentSelector: '[data-conversation-list]',
        orientation: 'vertical',
        loop: false,
        activateOnFocus: false,
      })}
      {...getStyles('item')}
    >
      <ItemAvatar {...props} />
      <span {...getStyles('body')}>
        <Text component="span" truncate unstyled={unstyled} {...getStyles('title')}>
          {conversation.title}
        </Text>
        {time && <span {...getStyles('time')}>{time}</span>}
        <Text component="span" truncate unstyled={unstyled} {...getStyles('preview')}>
          {draft && <span {...getStyles('draft')}>{labels.draft} </span>}
          {draft || conversation.preview}
        </Text>
        {conversation.muted && (
          <span {...getStyles('muted')}>
            <MutedIcon />
            <VisuallyHidden>{labels.muted}</VisuallyHidden>
          </span>
        )}
        {unread > 0 && (
          <>
            <Badge
              size="sm"
              circle={unread < 10}
              color={conversation.muted ? 'gray' : color}
              aria-hidden
              unstyled={unstyled}
              {...getStyles('unread')}
            >
              {unread > 99 ? '99+' : unread}
            </Badge>
            <VisuallyHidden>{labels.unread(unread)}</VisuallyHidden>
          </>
        )}
      </span>
    </UnstyledButton>
  );
}
