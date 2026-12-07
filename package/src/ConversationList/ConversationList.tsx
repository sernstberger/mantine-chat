import {
  Avatar,
  Badge,
  Box,
  BoxProps,
  createScopedKeydownHandler,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  MantineColor,
  MantineRadius,
  StylesApiProps,
  Text,
  UnstyledButton,
  useProps,
  useStyles,
  VisuallyHidden,
} from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import React from 'react';
import type { ChatConversation } from '../types';
import { formatShort } from '../utils/format';
import classes from './ConversationList.module.css';

export type ConversationListStylesNames =
  | 'root'
  | 'search'
  | 'list'
  | 'item'
  | 'avatar'
  | 'body'
  | 'title'
  | 'time'
  | 'preview'
  | 'muted'
  | 'unread'
  | 'empty';

export interface ConversationListLabels {
  /** Accessible name of the list */
  list: string;

  /** Read by screen readers after the row, for example "3 unread" */
  unread: (count: number) => string;

  /** Read by screen readers for a muted conversation */
  muted: string;

  /** Shown when `conversations` is empty */
  empty: string;
}

export interface ConversationListProps
  extends
    BoxProps,
    StylesApiProps<ConversationListFactory>,
    ElementProps<'div', 'onChange' | 'defaultValue'> {
  /** Conversations to show, in this order; filter and sort them yourself */
  conversations: ChatConversation[];

  /** `id` of the open conversation, controlled */
  value?: string | null;

  /** `id` of the open conversation at first, uncontrolled */
  defaultValue?: string | null;

  /** Called with the `id` of the conversation the user opens */
  onChange?: (id: string) => void;

  /** Content above the list, for example a `TextInput` to search with */
  searchSection?: React.ReactNode;

  /** Key of `theme.colors` or any valid CSS color of the open conversation and the unread count @default theme.primaryColor */
  color?: MantineColor;

  /** Key of `theme.radius` or any valid CSS value to set the `border-radius` of rows @default 'md' */
  radius?: MantineRadius;

  /** Locale for times @default 'en' */
  locale?: string;

  /** IANA time zone for times; the runtime's by default */
  timeZone?: string;

  /** Text, for translation */
  labels?: Partial<ConversationListLabels>;
}

export type ConversationListCssVariables = {
  root:
    | '--conversation-list-radius'
    | '--conversation-list-active-bg'
    | '--conversation-list-active-border';
};

export type ConversationListFactory = Factory<{
  props: ConversationListProps;
  ref: HTMLDivElement;
  stylesNames: ConversationListStylesNames;
  vars: ConversationListCssVariables;
}>;

const defaultProps = {
  locale: 'en',
} satisfies Partial<ConversationListProps>;

const defaultLabels: ConversationListLabels = {
  list: 'Conversations',
  unread: (count) => `${count} unread`,
  muted: 'Muted',
  empty: 'No conversations',
};

const varsResolver = createVarsResolver<ConversationListFactory>((theme, { radius, color }) => ({
  root: {
    '--conversation-list-radius': radius === undefined ? undefined : getRadius(radius),
    '--conversation-list-active-bg': color
      ? theme.variantColorResolver({ color, theme, variant: 'light' }).background
      : undefined,
    '--conversation-list-active-border': color
      ? theme.variantColorResolver({ color, theme, variant: 'filled' }).background
      : undefined,
  },
}));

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

/** The list of conversations to pick from */
export const ConversationList = factory<ConversationListFactory>((_props) => {
  const props = useProps('ConversationList', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    ref,
    conversations,
    value,
    defaultValue,
    onChange,
    searchSection,
    color,
    radius,
    locale,
    timeZone,
    labels,
    ...others
  } = props;

  const getStyles = useStyles<ConversationListFactory>({
    name: 'ConversationList',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    attributes,
    varsResolver,
  });

  const [selected, setSelected] = useUncontrolled<string | null>({
    value,
    defaultValue,
    finalValue: null,
    onChange: (id) => onChange?.(id!),
  });
  const allLabels = { ...defaultLabels, ...labels };
  // One tab stop: the open conversation, or the first one
  const tabStop = conversations.some((item) => item.id === selected)
    ? selected
    : conversations[0]?.id;

  const items = conversations.map((conversation) => {
    const active = conversation.id === selected;
    const unread = conversation.unreadCount ?? 0;
    const time =
      conversation.lastMessageAt !== undefined &&
      formatShort(conversation.lastMessageAt, { locale, timeZone });
    const people = conversation.participants ?? [];
    const group = !conversation.avatar && people.length > 1;

    return (
      <UnstyledButton
        key={conversation.id}
        aria-current={active ? 'true' : undefined}
        tabIndex={conversation.id === tabStop ? 0 : -1}
        mod={{ active, group, unread: unread > 0, muted: conversation.muted }}
        unstyled={unstyled}
        onClick={() => setSelected(conversation.id)}
        onKeyDown={createScopedKeydownHandler({
          siblingSelector: 'button',
          parentSelector: '[data-conversation-list]',
          orientation: 'vertical',
          loop: false,
          activateOnFocus: false,
        })}
        {...getStyles('item')}
      >
        {group ? (
          <Avatar.Group aria-hidden unstyled={unstyled} {...getStyles('avatar')}>
            {people.slice(0, 2).map((person) => (
              <Avatar key={person.id} src={person.avatar} alt="" size={24} unstyled={unstyled}>
                {person.name.charAt(0)}
              </Avatar>
            ))}
          </Avatar.Group>
        ) : (
          <Avatar
            src={conversation.avatar}
            name={conversation.title}
            alt=""
            aria-hidden
            unstyled={unstyled}
            {...getStyles('avatar')}
          />
        )}
        <span {...getStyles('body')}>
          <Text component="span" truncate unstyled={unstyled} {...getStyles('title')}>
            {conversation.title}
          </Text>
          {time && <span {...getStyles('time')}>{time}</span>}
          <Text component="span" truncate unstyled={unstyled} {...getStyles('preview')}>
            {conversation.preview}
          </Text>
          {conversation.muted && (
            <span {...getStyles('muted')}>
              <MutedIcon />
              <VisuallyHidden>{allLabels.muted}</VisuallyHidden>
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
              <VisuallyHidden>{allLabels.unread(unread)}</VisuallyHidden>
            </>
          )}
        </span>
      </UnstyledButton>
    );
  });

  return (
    <Box ref={ref} {...getStyles('root')} {...others}>
      {searchSection && <div {...getStyles('search')}>{searchSection}</div>}
      <div role="group" aria-label={allLabels.list} data-conversation-list {...getStyles('list')}>
        {items}
        {conversations.length === 0 && (
          <Text size="sm" unstyled={unstyled} {...getStyles('empty')}>
            {allLabels.empty}
          </Text>
        )}
      </div>
    </Box>
  );
});

ConversationList.displayName = 'ConversationList';
ConversationList.classes = classes;
ConversationList.varsResolver = varsResolver;

export namespace ConversationList {
  export type Props = ConversationListProps;
  export type StylesNames = ConversationListStylesNames;
  export type Factory = ConversationListFactory;
  export type CssVariables = ConversationListCssVariables;
  export type Labels = ConversationListLabels;
}
