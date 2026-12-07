import { Textarea } from '@mantine/core';
import React from 'react';
import { isSubmitKey } from '../utils/keys';
import type { ComposerViewProps } from './ComposerView';

interface ComposerInputProps extends Omit<ComposerViewProps, 'onSend' | 'onReplyCancel'> {
  text: string;
  onText: (text: string) => void;
  onFiles: (files: File[]) => void;
  onSend: () => void;
  onReplyCancel: () => void;
}

/** The text box of `Composer`: Enter sends, Escape cancels a reply and pasted files are attached */
export function ComposerInput(props: ComposerInputProps) {
  const { getStyles, labels, unstyled, disabled, textareaProps, withAttachments } = props;

  return (
    <Textarea
      aria-label={labels.input}
      placeholder={props.placeholder ?? labels.input}
      {...textareaProps}
      ref={props.inputRef}
      autosize
      minRows={1}
      maxRows={props.maxRows}
      variant="unstyled"
      unstyled={unstyled}
      disabled={disabled}
      // While Escape cancels the reply, a Modal around the composer leaves it alone, as with Select
      data-mantine-stop-propagation={props.replyTo ? true : undefined}
      value={props.text}
      onChange={(event) => {
        props.onText(event.currentTarget.value);
        textareaProps?.onChange?.(event);
      }}
      onPaste={(event) => {
        const { files } = event.clipboardData;
        // Excel and Word put a picture of the copied text next to the text itself
        if (withAttachments && files.length > 0 && !event.clipboardData.getData('text/plain')) {
          event.preventDefault();
          props.onFiles([...files]);
        }

        textareaProps?.onPaste?.(event);
      }}
      onKeyDown={(event) => {
        if (isSubmitKey(event)) {
          event.preventDefault();
          props.onSend();
        }

        if (event.key === 'Escape' && props.replyTo) {
          // The key ends here: a dialog around the chat stays open
          event.stopPropagation();
          props.onReplyCancel();
        }

        textareaProps?.onKeyDown?.(event);
      }}
      {...getStyles('input', {
        className: textareaProps?.className,
        style: textareaProps?.style,
      })}
    />
  );
}
