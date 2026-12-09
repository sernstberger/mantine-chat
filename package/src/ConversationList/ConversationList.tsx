import {
  AvatarProps,
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  Factory,
  genericFactory,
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
import React, { useEffect, useState } from 'react';
import type { ChatConversation, ChatConversationGroup } from '../types';
import { DEFAULT_CONVERSATION_LIST_LABELS } from './ConversationList.labels';
import classes from './ConversationList.module.css';
import { ConversationListGroups, focusKeys, isGroup } from './ConversationListGroup';
import { createFocusStore } from './ConversationListItem';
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

  /** Read by screen readers after a row that is `unread: true` */
  hasUnread: string;

  /** Read by screen readers after a row with `mentions`, for example "2 mentions" */
  mentions: (count: number) => string;

  /** Read by screen readers for a muted conversation */
  muted: string;

  /** Before the unsent text of a conversation with a `draft` */
  draft: string;

  /** Accessible label of the menu button of a row, see `renderMenu`; the title of the conversation is its description */
  menu: string;

  /** Shown when `conversations` is empty and `emptyState` is not set */
  empty: string;

  /** Words read by screen readers for `presence` of a conversation, for example `{ available: 'Online' }`; Mantine's `Persona` labels by default */
  presence: PersonaPresenceLabels;
}

export interface ConversationListRenderConversationPayload<P = unknown> {
  conversation: ChatConversation<P>;

  /** The conversation is the open one */
  selected: boolean;
}

export interface ConversationListRenderMenuPayload<P = unknown> {
  conversation: ChatConversation<P>;
}

export interface ConversationListProps<P = unknown>
  extends
    BoxProps,
    StylesApiProps<ConversationListFactory>,
    ElementProps<'div', 'onChange' | 'defaultValue'> {
  /** Conversations to show, in this order; filter and sort them yourself. `{ id, group, items }` puts conversations under a heading, which is a button that hides them with `collapsible` */
  conversations: (ChatConversation<P> | ChatConversationGroup<P>)[];

  /** `id` of the open conversation, controlled */
  value?: string | null;

  /** `id` of the open conversation at first, uncontrolled */
  defaultValue?: string | null;

  /** Called with the `id` of the conversation the user opens */
  onChange?: (id: string) => void;

  /** `id`s of the `collapsible` groups that are collapsed, controlled */
  collapsedGroups?: string[];

  /** `id`s of the `collapsible` groups that are collapsed at first, uncontrolled */
  defaultCollapsedGroups?: string[];

  /** Called with the `id`s of the collapsed groups when a heading is pressed */
  onCollapsedGroupsChange?: (ids: string[]) => void;

  /** Content above the list, for example a `TextInput` to search with */
  topSection?: React.ReactNode;

  /** Shown when `conversations` has no rows, for example "No chats match"; `labels.empty` by default */
  emptyState?: React.ReactNode;

  // Method syntax keeps these bivariant, so ConversationListProps<P> fits the factory's ConversationListProps

  /** Content of the menu of a row, for example `Menu.Item` components; rows it returns nothing for have no menu button */
  renderMenu?(payload: ConversationListRenderMenuPayload<P>): React.ReactNode;

  /** Content of a row in place of the avatar, title, preview and status. The list keeps the button of the row, its keyboard, its `data-*` attributes and its menu */
  renderConversation?(payload: ConversationListRenderConversationPayload<P>): React.ReactNode;

  /** Avatar in each row; a conversation with a `leftSection` shows that in either case. Ignored if `renderConversation` is set @default true */
  withAvatar?: boolean;

  /** Second line of each row: the preview or draft, and the time. Without it rows are one line with the title, the muted icon and the unread or mention count. Ignored if `renderConversation` is set @default true */
  withPreview?: boolean;

  /** Props passed down to the `Menu` of each row; used only with `renderMenu` */
  menuProps?: Partial<MenuProps>;

  /** Props passed down to the `Avatar` of each row, and to each avatar of a group conversation, for example `allowedInitialsColors`; used only with `withAvatar` */
  avatarProps?: Partial<AvatarProps>;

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
  signature: <P = unknown>(
    props: ConversationListProps<P> & { ref?: React.Ref<HTMLDivElement> }
  ) => React.JSX.Element;
}>;

const defaultProps = {
  locale: 'en',
  withAvatar: true,
  withPreview: true,
} satisfies Partial<ConversationListProps>;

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
  | 'conversations'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'collapsedGroups'
  | 'defaultCollapsedGroups'
  | 'onCollapsedGroupsChange'
>;

/** The open conversation, the collapsed groups, and the one tab stop: what has focus, else the open row, else the first row or heading button; rows read what has focus from `focus`, so the list does not render when it moves */
function useSelection(props: Selection) {
  const [selected, setSelected] = useUncontrolled<string | null>({
    value: props.value,
    defaultValue: props.defaultValue,
    finalValue: null,
    onChange: (id) => props.onChange?.(id!),
  });
  const [collapsed, setCollapsed] = useUncontrolled<string[]>({
    value: props.collapsedGroups,
    defaultValue: props.defaultCollapsedGroups,
    finalValue: [],
    onChange: props.onCollapsedGroupsChange,
  });
  const [focus] = useState(createFocusStore);
  const { ref: listRef } = useFocusWithin<HTMLDivElement>({ onBlur: () => focus.set(null) });
  const keys = focusKeys(props.conversations, selected, collapsed);
  const tabStop = selected !== null && keys.includes(selected) ? selected : keys[0];
  const toggleGroup = (id: string) =>
    setCollapsed(
      collapsed.includes(id) ? collapsed.filter((item) => item !== id) : [...collapsed, id]
    );

  return {
    selected,
    setSelected,
    collapsed,
    toggleGroup,
    listRef,
    tabStop,
    focus,
    keys,
  };
}

/** The list of conversations to pick from; `<ConversationList<P>>` types the `payload` of conversations in `renderConversation` and `renderMenu` */
export const ConversationList = genericFactory<ConversationListFactory>((_props) => {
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
    collapsedGroups,
    defaultCollapsedGroups,
    onCollapsedGroupsChange,
    topSection,
    emptyState,
    renderMenu,
    menuProps,
    avatarProps,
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
  const selection = useSelection(props);
  const { selected, setSelected, collapsed, toggleGroup, listRef, tabStop, focus, keys } =
    selection;
  const { menuFocus, list } = useMenuFocus(keys, focus.get());
  const allLabels = { ...DEFAULT_CONVERSATION_LIST_LABELS, ...labels };

  useEffect(() => {
    if (!keys.includes(focus.get()!)) {
      focus.set(null);
    }
  });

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
          collapsed={collapsed}
          onToggleGroup={toggleGroup}
          tabStop={tabStop}
          focus={focus}
          onSelect={setSelected}
          onFocus={(key) => {
            menuFocus.chosen.current = null;
            focus.set(key);
          }}
          menuFocus={menuFocus}
          getStyles={getStyles}
          labels={allLabels}
        />
        {rows.length === 0 && (
          <Text component="div" size="sm" unstyled={unstyled} {...getStyles('empty')}>
            {emptyState ?? allLabels.empty}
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
  export type RenderConversationPayload<P = unknown> = ConversationListRenderConversationPayload<P>;
  export type RenderMenuPayload<P = unknown> = ConversationListRenderMenuPayload<P>;
}
