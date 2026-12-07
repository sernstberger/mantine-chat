import { ActionIcon } from '@mantine/core';
import { Dropzone } from '@mantine/dropzone';
import React, { useRef } from 'react';
import { acceptTokens } from '../utils/files';
import { AttachIcon } from './Composer.icons';
import type { ComposerViewProps } from './ComposerView';

interface ComposerAttachProps extends ComposerViewProps {
  onFiles: (files: File[]) => void;
}

/** The attach button, and the area that takes files dropped on the window */
export function ComposerAttach(props: ComposerAttachProps) {
  const { onFiles, getStyles, labels, unstyled, disabled, accept, maxFiles, dropzoneProps } = props;
  const openRef = useRef<() => void>(null);

  return (
    <>
      <ActionIcon
        size="lg"
        variant="subtle"
        color="gray"
        radius="var(--composer-radius, var(--mantine-radius-xl))"
        unstyled={unstyled}
        aria-label={labels.attach}
        disabled={disabled}
        onClick={() => openRef.current?.()}
        {...getStyles('attach')}
      >
        <AttachIcon />
      </ActionIcon>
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
