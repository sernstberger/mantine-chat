import { Dropzone, type FileRejection } from '@mantine/dropzone';
import React from 'react';
import { acceptTokens } from '../utils/files';
import type { ComposerViewProps } from './ComposerView';

interface ComposerDropzoneProps extends ComposerViewProps {
  /** Gets the function that opens the file picker */
  openRef: React.Ref<() => void>;
  onFiles: (files: File[], rejected: FileRejection[]) => void;
}

/** The file picker of the attach button, and the area that takes files dropped on the window */
export function ComposerDropzone(props: ComposerDropzoneProps) {
  const { openRef, onFiles, getStyles, labels, unstyled, disabled, dropzoneProps } = props;

  return (
    <Dropzone.FullScreen
      active={!disabled}
      disabled={disabled}
      activateOnKeyboard={false}
      aria-hidden
      multiple={props.maxFiles !== 1}
      unstyled={unstyled}
      {...dropzoneProps}
      openRef={openRef}
      inputProps={{
        accept: acceptTokens(props.accept).join(',') || undefined,
        ...dropzoneProps?.inputProps,
      }}
      onDrop={() => {}}
      onDropAny={onFiles}
    >
      <div {...getStyles('dropzone')}>{labels.drop}</div>
    </Dropzone.FullScreen>
  );
}
