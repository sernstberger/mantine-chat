import { ActionIcon } from '@mantine/core';
import { Dropzone } from '@mantine/dropzone';
import { useMediaQuery } from '@mantine/hooks';
import React, { useRef } from 'react';
import { IconTooltip } from '../utils/IconTooltip';

import { acceptTokens, mediaTokens } from '../utils/files';
import { AttachIcon } from './Composer.icons';
import { ComposerAttachMenu } from './ComposerAttachMenu';
import type { ComposerViewProps } from './ComposerView';

export interface ComposerAttachProps extends ComposerViewProps {
  onFiles: (files: File[]) => void;
}

/** The attach button, a menu with the camera and the photo library on touch screens, and the area that takes files dropped on the window */
export function ComposerAttach(props: ComposerAttachProps) {
  const { onFiles, getStyles, labels, unstyled, disabled, accept, maxFiles, dropzoneProps } = props;
  const openRef = useRef<() => void>(null);
  const openPicker = () => openRef.current?.();
  const touch = useMediaQuery('(pointer: coarse)');
  const media = mediaTokens(accept, ['image', 'video']);
  const withMenu = touch && media.length > 0;

  const button = (
    <ActionIcon
      size="lg"
      variant="subtle"
      color="gray"
      radius="var(--composer-radius, var(--mantine-radius-xl))"
      unstyled={unstyled}
      aria-label={labels.attach}
      disabled={disabled}
      onClick={withMenu ? undefined : openPicker}
      {...getStyles('attach')}
    >
      <AttachIcon />
    </ActionIcon>
  );

  return (
    <>
      {withMenu ? (
        <ComposerAttachMenu {...props} media={media} onOpenPicker={openPicker}>
          {button}
        </ComposerAttachMenu>
      ) : (
        <IconTooltip label={labels.attach} unstyled={unstyled}>
          {button}
        </IconTooltip>
      )}
      <Dropzone.FullScreen
        active={!disabled}
        disabled={disabled}
        activateOnKeyboard={false}
        aria-hidden
        multiple={maxFiles !== 1}
        unstyled={unstyled}
        {...dropzoneProps}
        openRef={openRef}
        inputProps={{
          accept: acceptTokens(accept).join(',') || undefined,
          ...dropzoneProps?.inputProps,
        }}
        onDrop={onFiles}
      >
        <div {...getStyles('dropzone')}>{labels.drop}</div>
      </Dropzone.FullScreen>
    </>
  );
}
