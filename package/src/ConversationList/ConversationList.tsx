import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  MantineColor,
  MantineRadius,
  MenuProps,
  StylesApiProps,
  Text,
  useProps,
  useStyles,
  type PersonaPresenceLabels,
} from '@mantine/core';
import { useFocusWithin, useMergedRef, useUncontrolled } from '@mantine/hooks';
import React, { useState } from 'react';
import type { ChatConversation, ChatConversationGroup } from '../types';
import classes from './ConversationList.module.css';
import { ConversationListGroups, focusKeys, isGroup } from './ConversationListGroup';
import { useMenuFocus } from './ConversationListMenu';

export type ConversationListStylesNames =
  | 'root'
  | 'topSection'
  | 'list'
  | 'group'
  | 'groupLabel'
  | 'groupChevron'
  | 'row'
  | 'item'
  | 'menuControl'
  | 'leftSection'
  | 'rightSection'
  | 'avatar'
  | 'body'
  | 'title'
  | 'time'
  | 'preview'
  | 'draft'
  | 'muted'
  | 'unread'
  | 'empty';

export interface ConversationListLabels {
  /** Accessible name of the list */
  list: string;

  /** Read by screen readers after the row, for example "3 unread" */
  unread: (count: number) => string;

  /** Read by screen readers after a row that is `unread` without a count */
  hasUnread: string;

  /** Read by screen readers after a row with a `mentionCount`, for example "2 mentions" */
  mentions: (count: number) => string;

  /** Read by screen readers for a muted conversation */
  muted: string;

  /** Before the unsent text of a conversation with a `draft` */
  draft: string;

  /** Accessible label of the menu button of a row, see `renderMenu`; the title of the conversation is its description */
  menu: string;

  /** Shown when `conversations` is empty */
  empty: string;

  /** Words read by screen readers for `presence` of a conversation, for example `{ available: 'Online' }`; Mantine's `Persona` labels by default */
  presence: PersonaPresenceLabels;
}

export interface ConversationListItemContext {
  /** The conversation is the open one */
  selected: boolean;
}

export interface ConversationListProps
  extends
    BoxProps,
    StylesApiProps<ConversationListFactory>,
    ElementProps<'div', 'onChange' | 'defaultValue'> {
  /** Conversations to show, in this order; filter and sort them yourself. `{ group, items }` puts conversations under a heading, which is a button that hides them with `collapsed` */
  conversations: (ChatConversation | ChatConversationGroup)[];

  /** `id` of the open conversation, controlled */
  value?: string | null;

  /** `id` of the open conversation at first, uncontrolled */
  defaultValue?: string | null;

  /** Called with the `id` of the conversation the user opens */
  onChange?: (id: string) => void;

  /** Content above the list, for example a `TextInput` to search with */
  topSection?: React.ReactNode;

  /** Content of the menu of a row, for example `Menu.Item` components; rows it returns nothing for have no menu button */
  renderMenu?: (conversation: ChatConversation) => React.ReactNode;

  /** Content of a row in place of the avatar, title, preview and status. The list keeps the button of the row, its keyboard, its `data-*` attributes and its menu */
  renderConversation?: (
    conversation: ChatConversation,
    context: ConversationListItemContext
  ) => React.ReactNode;

  /** Avatar in each row; a conversation with a `leftSection` shows that in either case @default true */
  withAvatar?: boolean;

  /** Second line of each row: the preview or draft, and the time. Without it rows are one line with the title, the muted icon and the unread or mention count @default true */
  withPreview?: boolean;

  /** Props passed down to the `Menu` of each row */
  menuProps?: Partial<MenuProps>;

  /** Key of `theme.colors` or any valid CSS color of the open conversation and the unread or mention count @default theme.primaryColor */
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
    | '--conversation-list-active-border'
    | '--conversation-list-dimmed'
    | '--conversation-list-error';
};

export type ConversationListFactory = Factory<{
  props: ConversationListProps;
  ref: HTMLDivElement;
  stylesNames: ConversationListStylesNames;
  vars: ConversationListCssVariables;
}>;

const defaultProps = {
  locale: 'en',
  withAvatar: true,
  withPreview: true,
} satisfies Partial<ConversationListProps>;

const defaultLabels: ConversationListLabels = {
  list: 'Conversations',
  unread: (count) => `${count} unread`,
  hasUnread: 'Unread',
  mentions: (count) => `${count} ${count === 1 ? 'mention' : 'mentions'}`,
  muted: 'Muted',
  draft: 'Draft:',
  menu: 'More actions',
  empty: 'No conversations',
  presence: {},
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
    '--conversation-list-dimmed': undefined,
    '--conversation-list-error': undefined,
  },
}));

type Selection = Pick<
  ConversationListProps,
  'conversations' | 'value' | 'defaultValue' | 'onChange'
>;

/** The open conversation, and the one tab stop: what has focus, else the open row, else the first row or heading button */
function useSelection({ conversations, value, defaultValue, onChange }: Selection) {
  const [selected, setSelected] = useUncontrolled<string | null>({
    value,
    defaultValue,
    finalValue: null,
    onChange: (id) => onChange?.(id!),
  });
  const [focused, setFocused] = useState<string | null>(null);
  const { ref: listRef } = useFocusWithin<HTMLDivElement>({ onBlur: () => setFocused(null) });
  const keys = focusKeys(conversations, selected);
  const tabStop = [focused, selected].find((key) => key !== null && keys.includes(key)) ?? keys[0];

  return { selected, setSelected, listRef, tabStop, setFocused, keys };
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
    topSection,
    renderMenu,
    menuProps,
    renderConversation,
    withAvatar,
    withPreview,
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

  const rows = conversations.flatMap((item) => (isGroup(item) ? item.items : [item]));
  const { selected, setSelected, listRef, tabStop, setFocused, keys } = useSelection(props);
  const { menuFocus, list } = useMenuFocus(keys);
  const allLabels = { ...defaultLabels, ...labels };

  return (
    <Box ref={ref} {...getStyles('root')} {...others}>
      {topSection && <div {...getStyles('topSection')}>{topSection}</div>}
      <div
        ref={useMergedRef(listRef, list)}
        role="group"
        aria-label={allLabels.list}
        data-conversation-list
        {...getStyles('list')}
      >
        <ConversationListGroups
          {...props}
          selected={selected}
          tabStop={tabStop}
          onSelect={setSelected}
          onFocus={(key) => {
            menuFocus.chosen.current = null;
            setFocused(key);
          }}
          menuFocus={menuFocus}
          getStyles={getStyles}
          labels={allLabels}
        />
        {rows.length === 0 && (
          <Text size="sm" unstyled={unstyled} {...getStyles('empty')}>
            {allLabels.empty}
          </Text>
        )}
      </div>
    </Box>
  );
});

ConversationList.displayName = 'mantine-chat/ConversationList';
ConversationList.classes = classes;
ConversationList.varsResolver = varsResolver;

export namespace ConversationList {
  export type Props = ConversationListProps;
  export type StylesNames = ConversationListStylesNames;
  export type Factory = ConversationListFactory;
  export type CssVariables = ConversationListCssVariables;
  export type Labels = ConversationListLabels;
  export type ItemContext = ConversationListItemContext;
}
