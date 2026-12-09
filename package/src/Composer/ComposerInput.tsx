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
  enterSends: boolean;
}

/** The text box of `Composer`: Enter sends, Escape cancels a reply and pasted files are attached */
export function ComposerInput(props: ComposerInputProps) {
  const { getStyles, labels, unstyled, disabled, textareaProps, withAttachments } = props;

  return (
    <Textarea
      aria-label={labels.input}
      placeholder={props.placeholder ?? labels.input}
      {...textareaProps}
      // Text goes the way of its first letters; an empty box keeps the direction of the page, which auto would turn to ltr
      attributes={{
        ...textareaProps?.attributes,
        input: { dir: props.text ? 'auto' : undefined, ...textareaProps?.attributes?.input },
      }}
      ref={props.inputRef}
      autosize
      minRows={1}
      maxRows={props.maxRows}
      variant="unstyled"
      enterKeyHint={props.enterSends ? 'send' : 'enter'}
      unstyled={unstyled}
      // Read-only, not disabled: a disabled box would drop the focus to the page
      readOnly={disabled || textareaProps?.readOnly}
      aria-disabled={disabled || undefined}
      data-disabled={disabled || undefined}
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
        if (
          withAttachments &&
          !disabled &&
          files.length > 0 &&
          !event.clipboardData.getData('text/plain')
        ) {
          event.preventDefault();
          props.onFiles([...files]);
        }

        textareaProps?.onPaste?.(event);
      }}
      onKeyDown={(event) => {
        textareaProps?.onKeyDown?.(event);

        if (event.defaultPrevented) {
          return;
        }

        if (props.enterSends && isSubmitKey(event)) {
          event.preventDefault();
          props.onSend();
        }

        if (event.key === 'Escape' && props.replyTo) {
          // The key ends here: a dialog around the chat stays open
          event.stopPropagation();
          props.onReplyCancel();
        }
      }}
      {...getStyles('input', {
        className: textareaProps?.className,
        style: textareaProps?.style,
      })}
    />
  );
}
