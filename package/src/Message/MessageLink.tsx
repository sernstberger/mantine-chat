import {
  Anchor,
  type AnchorProps,
  type CompoundStylesApiProps,
  type ElementProps,
  factory,
  type Factory,
  useProps,
} from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { safeHref } from '../utils/links';
import { useMessageContext } from './Message.context';

export interface MessageLinkProps
  extends
    Omit<AnchorProps, 'classNames' | 'styles' | 'vars' | 'variant'>,
    CompoundStylesApiProps<MessageLinkFactory>,
    ElementProps<'a', 'color'> {}

export type MessageLinkFactory = Factory<{
  props: MessageLinkProps;
  ref: HTMLAnchorElement;
  stylesNames: 'link';
  compound: true;
}>;

/** A link in the text of a message: opens in a new tab and is always underlined, and has no `href` unless it is a web, mail or phone address or one without a scheme. The `a` of markdown by default; use it in a renderer of your own for the links that are not special */
export const MessageLink = factory<MessageLinkFactory>((_props) => {
  const props = useProps('MessageLink', null, _props);
  // react-markdown passes the syntax node to its renderers: it is not an attribute
  const { node: _, ...rest } = props as MessageLinkProps & { node?: unknown };
  const { classNames, className, style, styles, vars, href, ...others } = rest;
  const { getStyles, unstyled } = useMessageContext();

  return (
    <Anchor
      target="_blank"
      rel="noopener noreferrer"
      inherit
      underline="always"
      unstyled={unstyled}
      {...getStyles('link', { className, style, classNames, styles })}
      {...others}
      href={safeHref(href)}
    />
  );
});

MessageLink.displayName = 'mantine-chat/MessageLink';
MessageLink.classes = classes;
