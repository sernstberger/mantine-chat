import {
  Avatar,
  Badge,
  BadgeProps,
  Box,
  createScopedKeydownHandler,
  GetStylesApi,
  Persona,
  Text,
  UnstyledButton,
  useDirection,
  useMantineTheme,
  VisuallyHidden,
} from '@mantine/core';
import { useId } from '@mantine/hooks';
import React, { useSyncExternalStore } from 'react';
import type { ChatConversation } from '../types';
import { readableFilled, INITIALS_COLORS } from '../utils/colors';
import { createIcon } from '../utils/create-icon';
import { formatShort } from '../utils/format';
import type {
  ConversationListFactory,
  ConversationListLabels,
  ConversationListProps,
} from './ConversationList';
import { ConversationListMenu, ITEM, type MenuFocus } from './ConversationListMenu';

/** What has focus in the list: each row reads from it whether it is the tab stop, so a focus change renders only the old and the new one */
export interface FocusStore {
  get: () => string | null;
  set: (key: string | null) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createFocusStore(): FocusStore {
  let focused: string | null = null;
  const listeners = new Set<() => void>();

  return {
    get: () => focused,
    set: (key) => {
      if (key !== focused) {
        focused = key;
        listeners.forEach((listener) => listener());
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** `key` is the tab stop: it has focus, or it is the tab stop of the list while nothing in it has */
export function useTabStop(focus: FocusStore, key: string, tabStop: boolean) {
  const snapshot = () => focus.get() === key || (tabStop && focus.get() === null);
  return useSyncExternalStore(focus.subscribe, snapshot, snapshot);
}

const MutedIcon = createIcon(
  'M9 17H4l2-3V10a6 6 0 0 1 .8-3M9.5 4.6A6 6 0 0 1 18 10v4l.7 1M14 20a2 2 0 0 1-4 0M3 3l18 18',
  { size: 14 }
);

export interface ConversationListItemProps extends Pick<
  ConversationListProps,
  | 'unstyled'
  | 'color'
  | 'locale'
  | 'timeZone'
  | 'renderMenu'
  | 'menuProps'
  | 'avatarProps'
  | 'renderConversation'
  | 'withAvatar'
  | 'withPreview'
> {
  conversation: ChatConversation;
  active: boolean;

  /** The tab stop of the list while nothing in it has focus */
  tabStop: boolean;
  focus: FocusStore;
  onSelect: (id: string) => void;
  onFocus: (id: string) => void;

  menuFocus: MenuFocus;
  getStyles: GetStylesApi<ConversationListFactory>;
  labels: ConversationListLabels;
}

type PartProps = Pick<
  ConversationListItemProps,
  'conversation' | 'getStyles' | 'unstyled' | 'labels'
>;

type StatusProps = PartProps & Pick<ConversationListItemProps, 'color'>;

function ItemAvatar({
  conversation,
  getStyles,
  unstyled,
  labels,
  avatarProps,
}: PartProps & Pick<ConversationListItemProps, 'avatarProps'>) {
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
            allowedInitialsColors={INITIALS_COLORS}
            alt=""
            size={26}
            unstyled={unstyled}
            {...avatarProps}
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
      avatar={{
        src: conversation.avatar,
        name: conversation.title,
        allowedInitialsColors: INITIALS_COLORS,
        ...avatarProps,
      }}
      presence={conversation.presence}
      labels={labels.presence}
      unstyled={unstyled}
      {...getStyles('avatar')}
    />
  );
}

/** What is unread in a conversation: mentions come before the count, and the count before unread without one */
function unreadOf({ mentions: mentionCount = 0, unread }: ChatConversation) {
  const mentions = mentionCount > 0;
  const count = mentions ? mentionCount : typeof unread === 'number' ? unread : 0;
  return { mentions, count, any: count > 0 || unread === true };
}

/** The count takes the text color that goes with the primary color: an app that changes one for a part of the page changes both */
const primaryContrast: BadgeProps['vars'] = () => ({
  root: { '--badge-color': 'var(--mantine-primary-color-contrast)' },
});

function ItemStatus({ conversation, getStyles, unstyled, labels, color }: StatusProps) {
  const { mentions, count, any } = unreadOf(conversation);
  const theme = useMantineTheme();

  return (
    <>
      {conversation.muted && (
        <span {...getStyles('muted')}>
          <MutedIcon />
          <VisuallyHidden>{labels.muted}</VisuallyHidden>
        </span>
      )}
      {count > 0 && (
        <Badge
          size="sm"
          circle={count < 10}
          color={conversation.muted ? 'gray.7' : readableFilled(color ?? theme.primaryColor, theme)}
          autoContrast
          vars={conversation.muted || color !== undefined ? undefined : primaryContrast}
          aria-hidden
          mod={{ mentions }}
          unstyled={unstyled}
          {...getStyles('unread')}
        >
          {count > 99 ? '99+' : count}
        </Badge>
      )}
      {any && (
        <VisuallyHidden>
          {mentions ? labels.mentions(count) : count > 0 ? labels.unread(count) : labels.hasUnread}
        </VisuallyHidden>
      )}
    </>
  );
}

/** What stands before the title: the `leftSection` of the conversation, else its avatar */
function ItemLeftSection(props: ConversationListItemProps) {
  const { conversation, getStyles, withAvatar } = props;

  if (conversation.leftSection) {
    return <span {...getStyles('leftSection')}>{conversation.leftSection}</span>;
  }

  return withAvatar ? <ItemAvatar {...props} /> : null;
}

function ItemPreview(props: ConversationListItemProps) {
  const { conversation, getStyles, unstyled, labels } = props;
  const { draft } = conversation;
  const time =
    conversation.lastMessageAt !== undefined && formatShort(conversation.lastMessageAt, props);

  return (
    <>
      {time && <span {...getStyles('time')}>{time}</span>}
      <Text component="span" dir="auto" truncate unstyled={unstyled} {...getStyles('preview')}>
        {draft && <span {...getStyles('draft')}>{labels.draft} </span>}
        {draft ? <bdi>{draft}</bdi> : conversation.preview}
      </Text>
    </>
  );
}

/** The row as the list draws it, when `renderConversation` is not set */
function ItemContent(props: ConversationListItemProps & { titleId: string }) {
  const { conversation, getStyles, unstyled, withPreview, titleId } = props;

  return (
    <>
      <ItemLeftSection {...props} />
      <span {...getStyles('body')}>
        <Text
          component="span"
          id={titleId}
          dir="auto"
          truncate
          unstyled={unstyled}
          {...getStyles('title')}
        >
          {conversation.title}
        </Text>
        {withPreview && <ItemPreview {...props} />}
        <ItemStatus {...props} />
      </span>
      {conversation.rightSection && (
        <span {...getStyles('rightSection')}>{conversation.rightSection}</span>
      )}
    </>
  );
}

const hasGroupAvatar = ({
  conversation,
  renderConversation,
  withAvatar,
}: ConversationListItemProps) =>
  !renderConversation &&
  !!withAvatar &&
  !conversation.leftSection &&
  !conversation.avatar &&
  (conversation.participants ?? []).length > 1;

const MENU = '[data-conversation-list-menu]';

/** The arrow keys, Home and End of the list: between its rows and the headings that are buttons */
export const rowKeyDown = createScopedKeydownHandler({
  siblingSelector: ITEM,
  parentSelector: '[data-conversation-list]',
  orientation: 'vertical',
  loop: false,
  activateOnFocus: false,
});

const ROW_KEYS = ['ArrowUp', 'ArrowDown', 'Home', 'End'];

/** The arrow keys between a row and its menu button, as into and out of a submenu of `Menu`: toward the end of the line goes to the button, toward its start goes back; the keys between rows move from the button as from its row */
function useMenuKeys() {
  const { dir } = useDirection();
  const [toMenu, toRow] = dir === 'rtl' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
  const targets: Record<string, string> = { [toMenu]: MENU, [toRow]: ITEM };

  return (event: React.KeyboardEvent<HTMLElement>) => {
    const selector = targets[event.key];
    const target = event.target as HTMLElement;

    // The keys of the menu that is open are its own, wherever it renders
    if (selector && target.matches(`${ITEM}, ${MENU}`)) {
      event.currentTarget.querySelector<HTMLElement>(selector)?.focus();
    } else if (ROW_KEYS.includes(event.key) && target.matches(MENU)) {
      const row = event.currentTarget.querySelector(ITEM);
      rowKeyDown(Object.create(event, { currentTarget: { value: row } }));
    }
  };
}

/** One row of `ConversationList` */
export function ConversationListItem(props: ConversationListItemProps) {
  const { conversation, active, tabStop, onSelect, getStyles, unstyled, renderConversation } =
    props;
  const titleId = useId();
  const isTabStop = useTabStop(props.focus, conversation.id, tabStop);
  const menu = props.renderMenu?.({ conversation });
  const onMenuKeys = useMenuKeys();

  const item = (
    <UnstyledButton
      id={renderConversation ? titleId : undefined}
      data-conversation-list-item
      aria-current={active ? 'true' : undefined}
      aria-disabled={conversation.disabled || undefined}
      tabIndex={isTabStop ? 0 : -1}
      mod={{
        active,
        group: hasGroupAvatar(props),
        unread: unreadOf(conversation).any,
        muted: conversation.muted,
        draft: !!conversation.draft,
        disabled: conversation.disabled,
        compact: !renderConversation && !props.withPreview,
      }}
      unstyled={unstyled}
      onClick={() => !conversation.disabled && onSelect(conversation.id)}
      onKeyDown={rowKeyDown}
      {...getStyles('item')}
    >
      {renderConversation ? (
        renderConversation({ conversation, selected: active })
      ) : (
        <ItemContent {...props} titleId={titleId} />
      )}
    </UnstyledButton>
  );

  return (
    <Box
      mod={{ 'with-menu': !!menu }}
      onFocus={() => props.onFocus(conversation.id)}
      onKeyDown={onMenuKeys}
      {...getStyles('row')}
    >
      {item}
      {menu && (
        <ConversationListMenu {...props} id={conversation.id} titleId={titleId}>
          {menu}
        </ConversationListMenu>
      )}
    </Box>
  );
}
