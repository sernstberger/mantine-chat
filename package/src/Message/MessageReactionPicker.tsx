import {
  ActionIcon,
  type BoxProps,
  type CompoundStylesApiProps,
  type ElementProps,
  factory,
  type Factory,
  type GetStylesApi,
  Menu,
  Popover,
  type PopoverProps,
  useProps,
  useStyles,
} from '@mantine/core';
import { type EmojiPickerData, EmojiPickerPopover } from '@mantine/emoji';
import React, { cloneElement, use, useState } from 'react';
import { IconTooltip } from '../utils/IconTooltip';
import { classes } from './Message.classes';
import { useMessageContext, useOptionalMessageContext } from './Message.context';
import { PlusIcon, ReactIcon } from './Message.icons';
import { DEFAULT_MESSAGE_LABELS, type MessageLabels } from './Message.labels';
import type { MessageFactory } from './Message.types';
import { MenuCloseContext, useActionsDisplay } from './MessageAction';

export const DEFAULT_QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export type MessageReactionPickerStylesNames = 'react' | 'quickReactions' | 'quickReaction';

export interface MessageReactionPickerProps
  extends
    BoxProps,
    CompoundStylesApiProps<MessageReactionPickerFactory>,
    ElementProps<'button', 'children'> {
  /** Called with the emoji that is pressed or picked; inside a `Message` it is `onReact` of the message by default */
  onReact?: (emoji: string) => void;

  /** Emoji shown when the button is pressed; `quickReactions` of the `Message` by default */
  quickReactions?: string[];

  /** Data for the emoji picker behind "More emoji"; `emojiData` of the `Message` by default */
  emojiData?: EmojiPickerData;

  /** `react` names the button and `moreEmoji` the button of the emoji picker; `labels` of the `Message` by default */
  labels?: Partial<Pick<MessageLabels, 'react' | 'moreEmoji'>>;

  /** Props passed down to the `Popover` of the quick reactions */
  popoverProps?: Partial<PopoverProps>;

  /** Removes the styles of the package, outside a `Message` */
  unstyled?: boolean;

  /** Your own button that opens the quick reactions, in place of the icon button that the other props go to */
  children?: React.ReactElement<{ onClick?: React.MouseEventHandler }>;
}

export type MessageReactionPickerFactory = Factory<{
  props: MessageReactionPickerProps;
  ref: HTMLButtonElement;
  stylesNames: MessageReactionPickerStylesNames;
  compound: true;
}>;

export interface MessageReactActionProps extends Omit<
  MessageReactionPickerProps,
  'onReact' | 'unstyled' | 'children' | 'labels'
> {
  /** Name of the button; `labels.react` of the `Message` by default */
  label?: string;
}

export type MessageReactActionFactory = Factory<{
  props: MessageReactActionProps;
  ref: HTMLButtonElement;
  stylesNames: MessageReactionPickerStylesNames;
  compound: true;
}>;

interface BaseProps extends MessageReactionPickerProps {
  /** The look of the button: of the action bar, or of the chip that ends the reactions */
  stylesName?: 'react' | 'reactionAdd';
}

interface ViewProps extends BaseProps {
  getStyles: GetStylesApi<MessageFactory>;
  onReact: (emoji: string) => void;
}

/** Each emoji once: a list with the same emoji twice has one button for it */
const unique = (emoji: string[]) => Array.from(new Set(emoji));

/** The quick reactions, and "More emoji" with the emoji picker when there is emoji data */
function PickerButtons(props: ViewProps & { quickReactions: string[]; labels: MessageLabels }) {
  const { getStyles, unstyled, onReact, emojiData, quickReactions, labels } = props;
  const own = { classNames: props.classNames, styles: props.styles };

  return (
    <>
      {unique(quickReactions).map((emoji) => (
        <ActionIcon
          key={emoji}
          variant="subtle"
          color="gray"
          size="lg"
          radius="xl"
          unstyled={unstyled}
          onClick={() => onReact(emoji)}
          // Escape closes the quick reactions only: Mantine's Popover does not mark its dropdown as Menu does
          data-mantine-stop-propagation
          {...getStyles('quickReaction', own)}
        >
          {emoji}
        </ActionIcon>
      ))}
      {emojiData && (
        <EmojiPickerPopover
          data={emojiData}
          onEmojiSelect={({ emoji }) => onReact(emoji)}
          // Inside the quick reactions, so a press in the picker does not close them as a press outside
          popoverProps={{ withinPortal: false }}
        >
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            radius="xl"
            unstyled={unstyled}
            aria-label={labels.moreEmoji}
            data-mantine-stop-propagation
            {...getStyles('quickReaction', own)}
          >
            <PlusIcon />
          </ActionIcon>
        </EmojiPickerPopover>
      )}
    </>
  );
}

function PickerView(props: ViewProps) {
  const { getStyles, unstyled, onReact, children, stylesName = 'react', ...rest } = props;
  const { quickReactions = DEFAULT_QUICK_REACTIONS, emojiData, popoverProps, ...button } = rest;
  const { classNames, className, style, styles, vars, onClick, labels: _, ...others } = button;
  const labels = { ...DEFAULT_MESSAGE_LABELS, ...props.labels };
  const [opened, setOpened] = useState(false);
  const toggle = () => setOpened(!opened);
  const own = { classNames, styles };

  const pick = (emoji: string) => {
    setOpened(false);
    onReact(emoji);
  };

  const target = children ? (
    cloneElement(children, {
      onClick: (event: React.MouseEvent) => {
        children.props.onClick?.(event);
        toggle();
      },
    })
  ) : (
    <ActionIcon
      variant="subtle"
      color="gray"
      size="md"
      radius="xl"
      unstyled={unstyled}
      aria-label={labels.react}
      {...getStyles(stylesName, { className, style, ...own })}
      {...others}
      onClick={(event) => {
        onClick?.(event);
        toggle();
      }}
    >
      <ReactIcon />
    </ActionIcon>
  );

  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="top"
      shadow="md"
      radius="xl"
      trapFocus
      returnFocus
      unstyled={unstyled}
      {...popoverProps}
    >
      <IconTooltip label={labels.react} unstyled={unstyled} disabled={Boolean(children)}>
        <Popover.Target>{target}</Popover.Target>
      </IconTooltip>
      <Popover.Dropdown {...getStyles('quickReactions', own)}>
        <PickerButtons {...props} quickReactions={quickReactions} labels={labels} onReact={pick} />
      </Popover.Dropdown>
    </Popover>
  );
}

/** Outside a `Message`: the classes of `Message`, and what its theme sets for them */
function StandalonePicker(props: Omit<ViewProps, 'getStyles'>) {
  const getStyles = useStyles<MessageFactory>({
    name: 'Message',
    classes,
    props: props as never,
    unstyled: props.unstyled,
  });

  return <PickerView {...props} getStyles={getStyles} />;
}

/** The picker with the look of its button: `Message.ReactionPicker`, and the chip that ends `Message.Reactions` */
export function ReactionPickerBase(props: BaseProps) {
  const ctx = useOptionalMessageContext();
  const onReact = props.onReact ?? (ctx?.onReact && ctx.react);

  if (!onReact) {
    return null;
  }

  if (!ctx) {
    return <StandalonePicker {...props} onReact={onReact} />;
  }

  return (
    <PickerView
      unstyled={ctx.unstyled}
      quickReactions={ctx.quickReactions}
      emojiData={ctx.emojiData}
      {...props}
      labels={{ ...ctx.labels, ...props.labels }}
      onReact={onReact}
      getStyles={ctx.getStyles}
    />
  );
}

/**
 * The button that opens the quick reactions, with the emoji picker behind "More emoji". Inside a
 * `Message` it reacts to that message; outside one, as in a bar of your app, it calls `onReact`
 */
export const MessageReactionPicker = factory<MessageReactionPickerFactory>((_props) => (
  <ReactionPickerBase {...useProps('MessageReactionPicker', null, _props)} />
));

MessageReactionPicker.displayName = 'mantine-chat/MessageReactionPicker';
MessageReactionPicker.classes = classes;

type QuickReactionsProps = Pick<
  MessageReactActionProps,
  'className' | 'style' | 'classNames' | 'styles' | 'quickReactions' | 'emojiData'
>;

/** The quick reactions as a row of items at the top of a menu, with the emoji picker behind "More emoji" */
function MessageQuickReactions(props: QuickReactionsProps) {
  const ctx = useMessageContext();
  const { getStyles, labels, react } = ctx;
  const {
    className,
    style,
    quickReactions = ctx.quickReactions,
    emojiData = ctx.emojiData,
  } = props;
  const own = { classNames: props.classNames, styles: props.styles };
  const closeMenu = use(MenuCloseContext);

  return (
    <div
      role="group"
      aria-label={labels.react}
      {...getStyles('quickReactions', { className, style, ...own })}
    >
      {unique(quickReactions).map((emoji) => (
        <Menu.Item key={emoji} onClick={() => react(emoji)} {...getStyles('quickReaction', own)}>
          {emoji}
        </Menu.Item>
      ))}
      {emojiData && (
        <EmojiPickerPopover
          data={emojiData}
          onEmojiSelect={({ emoji }) => {
            react(emoji);
            // Items of a menu are always inside one
            closeMenu!();
          }}
          // Inside the menu, so a press in the picker does not close it as a press outside; the arrow keys stay in the picker
          popoverProps={{ withinPortal: false }}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <Menu.Item
            closeMenuOnClick={false}
            aria-label={labels.moreEmoji}
            {...getStyles('quickReaction', own)}
          >
            <PlusIcon />
          </Menu.Item>
        </EmojiPickerPopover>
      )}
    </div>
  );
}

/** The button that opens the quick reactions, with `onReact`; the quick reactions themselves in a menu */
export const MessageReactAction = factory<MessageReactActionFactory>((_props) => {
  const { label, ...others } = useProps('MessageReactAction', null, _props);
  const ctx = useMessageContext();
  const inMenu = useActionsDisplay() === 'menu';

  if (!ctx.onReact) {
    return null;
  }

  return inMenu ? (
    <MessageQuickReactions {...others} />
  ) : (
    <ReactionPickerBase {...others} labels={label === undefined ? undefined : { react: label }} />
  );
});

MessageReactAction.displayName = 'mantine-chat/MessageReactAction';
MessageReactAction.classes = classes;
