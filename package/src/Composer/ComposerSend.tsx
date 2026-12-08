import {
  ActionIcon,
  ActionIconProps,
  ActionIconVariant,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '@mantine/core';
import React from 'react';
import { IconTooltip } from '../utils/IconTooltip';
import classes from './Composer.module.css';
import { useComposerContext } from './Composer.context';
import { SendIcon, StopIcon } from './Composer.icons';

export interface ComposerSendProps
  extends
    Omit<ActionIconProps, 'classNames' | 'styles' | 'vars'>,
    CompoundStylesApiProps<ComposerSendFactory>,
    ElementProps<'button', 'color'> {
  /** Icon of the button; the send icon, or the stop icon while `streaming`, by default */
  children?: React.ReactNode;
}

export type ComposerSendFactory = Factory<{
  props: ComposerSendProps;
  ref: HTMLButtonElement;
  stylesNames: 'send';
  variant: ActionIconVariant;
  compound: true;
}>;

/** The Send button, which is Stop while an answer streams. `Composer` renders it after the text box; with `withSendButton={false}` place it in any section */
export const ComposerSend = factory<ComposerSendFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'ComposerSend',
    null,
    _props
  );
  const ctx = useComposerContext();
  const { labels, streaming, unstyled } = ctx;
  const label = streaming ? labels.stop : labels.send;

  return (
    <IconTooltip label={label} unstyled={unstyled}>
      <ActionIcon
        size="lg"
        color={ctx.color}
        radius="var(--composer-radius, var(--mantine-radius-xl))"
        unstyled={unstyled}
        aria-label={label}
        disabled={!streaming && !ctx.disabled && !ctx.canSend}
        // Not the disabled attribute: focus on the button stays when the composer is disabled
        data-disabled={(!streaming && ctx.disabled) || undefined}
        aria-disabled={(!streaming && ctx.disabled) || undefined}
        onClick={streaming ? ctx.stop : ctx.send}
        mod={{ streaming }}
        {...ctx.getStyles('send', { className, style, classNames, styles })}
        {...others}
      >
        {children ?? (streaming ? <StopIcon /> : <SendIcon />)}
      </ActionIcon>
    </IconTooltip>
  );
});

ComposerSend.displayName = 'mantine-chat/ComposerSend';
ComposerSend.classes = classes;
