import { GetStylesApi, Textarea } from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import React from 'react';
import type { ComposerFactory, ComposerProps } from './Composer';
import type { ComposerLabels } from './Composer.labels';
import { ComposerAttach } from './ComposerAttach';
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

  const cancelReply = () => {
    props.onCancelReply?.();
    composer.inputRef.current!.focus();
  };

  return (
    <>
      {props.replyTo && <ComposerReply {...props} replyTo={props.replyTo} onCancel={cancelReply} />}
      <ComposerFiles {...props} {...composer} onRemove={composer.removeFile} />
      {withAttachments && <ComposerAttach {...props} onFiles={composer.addFiles} />}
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
          // Safari ends a composition before the keydown of its Enter, and marks it only with 229
          const composing = event.nativeEvent.isComposing || event.keyCode === 229;

          if (event.key === 'Enter' && !event.shiftKey && !composing) {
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
      <ComposerSend
        {...props}
        canSend={composer.canSend}
        onSend={composer.send}
        onStop={composer.stop}
      />
    </>
  );
}
