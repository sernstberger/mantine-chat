import { GetStylesApi, Textarea } from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import React, { useRef } from 'react';
import { isSubmitKey } from '../utils/keys';
import type { ComposerFactory, ComposerProps } from './Composer';
import { ComposerProvider } from './Composer.context';
import type { ComposerLabels } from './Composer.labels';
import { ComposerAttach } from './ComposerAttach';
import { ComposerDropzone } from './ComposerDropzone';
import { ComposerFiles } from './ComposerFiles';
import { ComposerReply } from './ComposerReply';
import { ComposerSend } from './ComposerSend';
import { useComposer } from './use-composer';

export interface ComposerViewProps extends Omit<ComposerProps, 'labels'> {
  getStyles: GetStylesApi<ComposerFactory>;
  labels: ComposerLabels;
}

/** What is inside the root of `Composer`: the files, the text box and the buttons */
export function ComposerView(props: ComposerViewProps) {
  const { getStyles, labels, unstyled, disabled, textareaProps, withAttachments } = props;
  const composer = useComposer(props);
  const inputRef = useMergedRef(composer.inputRef, props.inputRef);
  const openRef = useRef<() => void>(null);
  const context = {
    ...props,
    canSend: composer.canSend,
    send: composer.send,
    stop: composer.stop,
    addFiles: composer.addFiles,
    openPicker: () => openRef.current?.(),
  };

  const cancelReply = () => {
    props.onCancelReply?.();
    composer.inputRef.current!.focus();
  };

  return (
    <ComposerProvider value={context}>
      {props.replyTo && <ComposerReply {...props} replyTo={props.replyTo} onCancel={cancelReply} />}
      <ComposerFiles {...props} {...composer} onRemove={composer.removeFile} />
      {withAttachments && (
        <ComposerDropzone {...props} openRef={openRef} onFiles={composer.addFiles} />
      )}
      {withAttachments && props.withAttachButton && <ComposerAttach />}
      {props.leftSection && (
        <div data-position="left" {...getStyles('section')}>
          {props.leftSection}
        </div>
      )}
      <Textarea
        aria-label={labels.input}
        placeholder={props.placeholder ?? labels.input}
        {...textareaProps}
        ref={inputRef}
        autosize
        minRows={1}
        maxRows={props.maxRows}
        variant="unstyled"
        unstyled={unstyled}
        disabled={disabled}
        value={composer.text}
        onChange={(event) => {
          composer.setText(event.currentTarget.value);
          textareaProps?.onChange?.(event);
        }}
        onPaste={(event) => {
          if (withAttachments && event.clipboardData.files.length > 0) {
            event.preventDefault();
            composer.addFiles([...event.clipboardData.files]);
          }

          textareaProps?.onPaste?.(event);
        }}
        onKeyDown={(event) => {
          if (isSubmitKey(event)) {
            event.preventDefault();
            composer.send();
          }

          if (event.key === 'Escape' && props.replyTo) {
            cancelReply();
          }

          textareaProps?.onKeyDown?.(event);
        }}
        {...getStyles('input', {
          className: textareaProps?.className,
          style: textareaProps?.style,
        })}
      />
      {props.rightSection && (
        <div data-position="right" {...getStyles('section')}>
          {props.rightSection}
        </div>
      )}
      {props.withSendButton && <ComposerSend />}
      {props.bottomSection && (
        <div data-position="bottom" {...getStyles('section')}>
          {props.bottomSection}
        </div>
      )}
    </ComposerProvider>
  );
}
