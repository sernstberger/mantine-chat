import {
  Box,
  BoxProps,
  ElementProps,
  factory,
  Factory,
  Loader,
  StylesApiProps,
  useProps,
  useStyles,
} from '@mantine/core';
import React from 'react';
import type { ChatUser } from '../types';
import classes from './MessageList.module.css';

export type MessageListTypingStylesNames = 'root' | 'dots' | 'label';

export interface MessageListTypingLabels {
  /** Who is typing: for example "Maya is typing…" */
  typing: (users: ChatUser[]) => string;
}

export interface MessageListTypingProps
  extends BoxProps, StylesApiProps<MessageListTypingFactory>, ElementProps<'div'> {
  /** People who are typing now; the line stays, empty, while nobody is */
  typing: ChatUser[];

  /** Text, for translation */
  labels?: Partial<MessageListTypingLabels>;
}

export type MessageListTypingFactory = Factory<{
  props: MessageListTypingProps;
  ref: HTMLDivElement;
  stylesNames: MessageListTypingStylesNames;
}>;

/** "Maya is typing…", "Maya and Omar are typing…" or "Several people are typing…" */
export function defaultTypingLabel(users: ChatUser[]) {
  const [first, second] = users.map((user) => user.name.split(' ')[0]);
  return users.length === 1
    ? `${first} is typing…`
    : users.length === 2
      ? `${first} and ${second} are typing…`
      : 'Several people are typing…';
}

interface TypingContentProps {
  typing: ChatUser[];
  label: (users: ChatUser[]) => string;
  unstyled?: boolean;
  dotsProps: Record<string, any>;
  labelProps: Record<string, any>;
}

/** The dots and the words, while someone is typing */
export function TypingContent(props: TypingContentProps) {
  const { typing, label, unstyled, dotsProps, labelProps } = props;

  return (
    typing.length > 0 && (
      <>
        <Loader type="dots" size="xs" color="gray" aria-hidden unstyled={unstyled} {...dotsProps} />
        <span {...labelProps}>{label(typing)}</span>
      </>
    )
  );
}

const typingClasses = {
  root: classes.typing,
  dots: classes.typingDots,
  label: classes.typingLabel,
};

/**
 * The typing line of `MessageList` on its own, for anywhere in the app, for example under a
 * composer that follows the list. A status that is always there, so the words are announced
 * once when they change
 */
export const MessageListTyping = factory<MessageListTypingFactory>((_props) => {
  const props = useProps('MessageListTyping', null, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    typing,
    labels,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<MessageListTypingFactory>({
    name: 'MessageListTyping',
    classes: typingClasses,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    attributes,
  });

  return (
    <Box
      role="status"
      mod={[{ active: typing.length > 0, position: 'below' }, mod]}
      {...getStyles('root')}
      {...others}
    >
      <TypingContent
        typing={typing}
        label={labels?.typing ?? defaultTypingLabel}
        unstyled={unstyled}
        dotsProps={getStyles('dots')}
        labelProps={getStyles('label')}
      />
    </Box>
  );
});

MessageListTyping.displayName = 'mantine-chat/MessageListTyping';
MessageListTyping.classes = typingClasses;
