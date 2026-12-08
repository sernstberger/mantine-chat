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
import { useMediaQuery } from '@mantine/hooks';
import React from 'react';
import { IconTooltip } from '../utils/IconTooltip';
import { mediaTokens } from '../utils/files';
import classes from './Composer.module.css';
import { useComposerContext } from './Composer.context';
import { AttachIcon } from './Composer.icons';
import { ComposerAttachMenu } from './ComposerAttachMenu';

export interface ComposerAttachProps
  extends
    Omit<ActionIconProps, 'classNames' | 'styles' | 'vars'>,
    CompoundStylesApiProps<ComposerAttachFactory>,
    ElementProps<'button', 'color'> {
  /** Icon of the button; a paper clip by default */
  children?: React.ReactNode;
}

export type ComposerAttachFactory = Factory<{
  props: ComposerAttachProps;
  ref: HTMLButtonElement;
  stylesNames: 'attach';
  variant: ActionIconVariant;
  compound: true;
}>;

/** The attach button, a menu with the camera and the photo library on touch screens. `Composer` renders it before the text box with `withAttachments`; with `withAttachButton={false}` place it in any section */
export const ComposerAttach = factory<ComposerAttachFactory>((_props) => {
  const { classNames, className, style, styles, vars, children, ...others } = useProps(
    'ComposerAttach',
    null,
    _props
  );
  const ctx = useComposerContext();
  const { labels, unstyled } = ctx;
  const touch = useMediaQuery('(pointer: coarse)');
  const media = mediaTokens(ctx.accept, ['image', 'video']);
  const withMenu = touch && media.length > 0;

  const button = (
    <ActionIcon
      size="lg"
      variant="subtle"
      color="gray"
      radius="var(--composer-radius, var(--mantine-radius-xl))"
      unstyled={unstyled}
      aria-label={labels.attach}
      // Not the disabled attribute: focus on the button stays when the composer is disabled
      data-disabled={ctx.disabled || undefined}
      aria-disabled={ctx.disabled || undefined}
      onClick={withMenu || ctx.disabled ? undefined : ctx.controller.openFilePicker}
      {...ctx.getStyles('attach', { className, style, classNames, styles })}
      {...others}
    >
      {children ?? <AttachIcon />}
    </ActionIcon>
  );

  return withMenu ? (
    <ComposerAttachMenu media={media} disabled={ctx.disabled}>
      {button}
    </ComposerAttachMenu>
  ) : (
    <IconTooltip label={labels.attach} unstyled={unstyled}>
      {button}
    </IconTooltip>
  );
});

ComposerAttach.displayName = 'mantine-chat/ComposerAttach';
ComposerAttach.classes = classes;
