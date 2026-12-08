import type { Factory, ModalProps } from '@mantine/core';
import type React from 'react';
import { canRegenerate } from '../utils/message';
import type { MessageContextValue } from './Message.context';
import type { MessageActionProps, MessageActionStylesNames } from './MessageAction';

/** Props of a built-in action: those of `Message.Action`, all optional; the icon is its own */
export type MessageBuiltInActionProps = Omit<Partial<MessageActionProps>, 'children'>;

export type MessageBuiltInActionFactory<
  Props extends Record<string, any> = MessageBuiltInActionProps,
> = Factory<{
  props: Props;
  ref: HTMLButtonElement;
  stylesNames: MessageActionStylesNames;
  compound: true;
}>;

export interface MessageRegenerateActionProps extends MessageBuiltInActionProps {
  /** Items of a menu that the button opens instead of calling `onRegenerate`, for example `Message.Action` components that ask for the answer again in other ways */
  children?: React.ReactNode;
}

export interface MessageMoreActionProps extends MessageBuiltInActionProps {
  /** Items of the menu, for example `Message.Action` components; `renderMenu` of the store by default */
  children?: React.ReactNode;
}

export interface MessageDeleteActionProps extends MessageBuiltInActionProps {
  /** Props passed down to the `Modal` that asks before deleting */
  confirmProps?: Partial<ModalProps>;
}

/** The handler of the app runs first, then what the action does */
export const after =
  <Event>(handler: ((event: Event) => void) | undefined, action: (event: Event) => void) =>
  (event: Event) => {
    handler?.(event);
    action(event);
  };

/** A message with text, once it is written: an answer that is streaming has no Copy */
export const hasCopy = (ctx: MessageContextValue) =>
  Boolean(ctx.withCopyButton && ctx.text && ctx.message.status !== 'streaming');

/** An answer that is done, with `onRegenerate`, that `canRegenerate` of the store allows */
export const hasRegenerate = (ctx: MessageContextValue) =>
  Boolean(ctx.onRegenerate && canRegenerate(ctx.message) && ctx.canRegenerate(ctx.message));
