import {
  ActionIcon,
  Box,
  BoxProps,
  CloseButton,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  Input,
  MantineColor,
  MantineRadius,
  StylesApiProps,
  Textarea,
  TextareaProps,
  useProps,
  useStyles,
} from '@mantine/core';
import {
  Dropzone,
  type DropzoneFullScreenProps,
  type DropzoneProps,
  type FileRejection,
} from '@mantine/dropzone';
import { useMergedRef, useUncontrolled } from '@mantine/hooks';
import React, { useRef, useState } from 'react';
import { acceptTokens, validateFiles } from '../utils/files';
import { formatBytes } from '../utils/format';
import { ComposerLabels, defaultLabels } from './Composer.labels';
import classes from './Composer.module.css';

export type { ComposerLabels };

export type ComposerStylesNames =
  | 'root'
  | 'section'
  | 'input'
  | 'send'
  | 'attach'
  | 'files'
  | 'file'
  | 'fileName'
  | 'fileSize'
  | 'fileRemove'
  | 'error'
  | 'dropzone';

/** What `onSend` gets */
export interface ComposerSendPayload {
  /** The trimmed text; empty when only files are sent */
  text: string;

  /** The attached files; empty without `withAttachments` */
  files: File[];
}

export interface ComposerProps
  extends
    BoxProps,
    StylesApiProps<ComposerFactory>,
    ElementProps<'div', 'onChange' | 'defaultValue'> {
  /** Text in the box, controlled */
  value?: string;

  /** Text in the box at first, uncontrolled */
  defaultValue?: string;

  /** Called when the text changes */
  onChange?: (value: string) => void;

  /** Called with the trimmed text and the attached files when the user presses Enter or the send button; both are emptied */
  onSend?: (payload: ComposerSendPayload) => void;

  /** Adds an attach button, and attaches files pasted into the text box or dropped on the window @default false */
  withAttachments?: boolean;

  /** Mime types of the files that can be attached. By default, all file types are accepted. */
  accept?: DropzoneProps['accept'];

  /** Maximum file size in bytes */
  maxSize?: number;

  /** Maximum number of files that can be attached to one message, files over the limit are rejected */
  maxFiles?: number;

  /** Called when picked, pasted or dropped files do not meet file restrictions */
  onReject?: (fileRejections: FileRejection[]) => void;

  /** Props passed down to `Dropzone.FullScreen` */
  dropzoneProps?: Partial<DropzoneFullScreenProps>;

  /** Locale for file sizes @default 'en' */
  locale?: string;

  /** An answer is being written: the send button becomes a stop button */
  streaming?: boolean;

  /** Called when the user presses the stop button */
  onStop?: () => void;

  /** Content before the text box, for example an attach button */
  leftSection?: React.ReactNode;

  /** Content between the text box and the send button */
  rightSection?: React.ReactNode;

  /** Placeholder of the text box; `labels.input` by default */
  placeholder?: string;

  /** Rows the box grows to before it scrolls @default 8 */
  maxRows?: number;

  /** Disables the text box and the send button */
  disabled?: boolean;

  /** Key of `theme.colors` or any valid CSS color of the send button and the focus border @default theme.primaryColor */
  color?: MantineColor;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default 'xl' */
  radius?: MantineRadius;

  /** Ref of the textarea */
  inputRef?: React.Ref<HTMLTextAreaElement>;

  /** Props passed down to the `Textarea` */
  textareaProps?: Omit<TextareaProps, 'value' | 'defaultValue'>;

  /** Text, for translation */
  labels?: Partial<ComposerLabels>;
}

export type ComposerCssVariables = {
  root: '--composer-radius' | '--composer-color';
};

export type ComposerFactory = Factory<{
  props: ComposerProps;
  ref: HTMLDivElement;
  stylesNames: ComposerStylesNames;
  vars: ComposerCssVariables;
}>;

const defaultProps = {
  maxRows: 8,
  locale: 'en',
} satisfies Partial<ComposerProps>;

const varsResolver = createVarsResolver<ComposerFactory>((theme, { radius, color }) => ({
  root: {
    '--composer-radius': radius === undefined ? undefined : getRadius(radius),
    '--composer-color': color
      ? theme.variantColorResolver({ color, theme, variant: 'filled' }).background
      : undefined,
  },
}));

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path
        d="M12 19V5M5 12l7-7 7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AttachIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path
        d="m15 7-6.5 6.5a1.5 1.5 0 0 0 3 3L18 10a3 3 0 0 0-6-6l-6.5 6.5a4.5 4.5 0 0 0 9 9L21 13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
    </svg>
  );
}

/** A text box that grows: Enter sends, Shift+Enter starts a new line, and files can be attached */
export const Composer = factory<ComposerFactory>((_props) => {
  const props = useProps('Composer', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    ref,
    value,
    defaultValue,
    onChange,
    onSend,
    withAttachments,
    accept,
    maxSize,
    maxFiles,
    onReject,
    dropzoneProps,
    locale,
    streaming,
    onStop,
    leftSection,
    rightSection,
    placeholder,
    maxRows,
    disabled,
    color,
    radius,
    inputRef,
    textareaProps,
    labels,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<ComposerFactory>({
    name: 'Composer',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    attributes,
    varsResolver,
  });

  const [text, setText] = useUncontrolled({ value, defaultValue, finalValue: '', onChange });
  const ownInputRef = useRef<HTMLTextAreaElement>(null);
  const mergedInputRef = useMergedRef(ownInputRef, inputRef);
  const [files, setFiles] = useState<File[]>([]);
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const openRef = useRef<() => void>(null);
  const allLabels = { ...defaultLabels, ...labels };
  const canSend = !disabled && !streaming && (text.trim().length > 0 || files.length > 0);

  const addFiles = (added: File[]) => {
    const result = validateFiles(added, { accept, maxSize, maxFiles }, files.length);
    setFiles([...files, ...result.accepted]);
    setRejections(result.rejections);

    if (result.rejections.length > 0) {
      onReject?.(result.rejections);
    }

    // The picker leaves focus on the attach button, where Enter would open it again instead of sending
    ownInputRef.current!.focus();
  };

  const errors = new Set(
    rejections.map(({ file, errors: [{ code }] }) =>
      code === 'file-invalid-type'
        ? allLabels.rejectType(file.name)
        : code === 'file-too-large'
          ? allLabels.rejectSize(file.name, formatBytes(maxSize!, locale))
          : allLabels.rejectCount(maxFiles!)
    )
  );

  const send = () => {
    if (canSend) {
      onSend?.({ text: text.trim(), files });
      setText('');
      setFiles([]);
      setRejections([]);
      // Sending disables the button, which would drop focus; keep it in the box
      ownInputRef.current!.focus();
    }
  };

  const stop = () => {
    onStop?.();
    // Stopping with an empty box disables the button, which would drop focus; move it to the box
    ownInputRef.current!.focus();
  };

  return (
    <Box ref={ref} mod={[{ disabled }, mod]} {...getStyles('root')} {...others}>
      {files.length > 0 && (
        <div role="list" aria-label={allLabels.files} {...getStyles('files')}>
          {files.map((file, index) => (
            <div key={index} role="listitem" {...getStyles('file')}>
              <span {...getStyles('fileName')}>{file.name}</span>
              <span {...getStyles('fileSize')}>{formatBytes(file.size, locale)}</span>
              <CloseButton
                size="xs"
                radius="xl"
                unstyled={unstyled}
                aria-label={allLabels.removeFile(file.name)}
                onClick={() => {
                  setFiles(files.filter((_, item) => item !== index));
                  setRejections([]);
                  ownInputRef.current!.focus();
                }}
                {...getStyles('fileRemove')}
              />
            </div>
          ))}
        </div>
      )}
      {errors.size > 0 && (
        <div role="alert" {...getStyles('error')}>
          {[...errors].map((error) => (
            <Input.Error key={error} unstyled={unstyled}>
              {error}
            </Input.Error>
          ))}
        </div>
      )}
      {withAttachments && (
        <ActionIcon
          size="lg"
          variant="subtle"
          color="gray"
          radius="var(--composer-radius, var(--mantine-radius-xl))"
          unstyled={unstyled}
          aria-label={allLabels.attach}
          disabled={disabled}
          onClick={() => openRef.current?.()}
          {...getStyles('attach')}
        >
          <AttachIcon />
        </ActionIcon>
      )}
      {withAttachments && (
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
          onDrop={addFiles}
        >
          <div {...getStyles('dropzone')}>{allLabels.drop}</div>
        </Dropzone.FullScreen>
      )}
      {leftSection && (
        <div data-position="left" {...getStyles('section')}>
          {leftSection}
        </div>
      )}
      <Textarea
        aria-label={allLabels.input}
        placeholder={placeholder ?? allLabels.input}
        {...textareaProps}
        ref={mergedInputRef}
        autosize
        minRows={1}
        maxRows={maxRows}
        variant="unstyled"
        unstyled={unstyled}
        disabled={disabled}
        value={text}
        onChange={(event) => {
          setText(event.currentTarget.value);
          textareaProps?.onChange?.(event);
        }}
        onPaste={(event) => {
          if (withAttachments && event.clipboardData.files.length > 0) {
            event.preventDefault();
            addFiles([...event.clipboardData.files]);
          }

          textareaProps?.onPaste?.(event);
        }}
        onKeyDown={(event) => {
          // Safari ends a composition before the keydown of its Enter, and marks it only with 229
          const composing = event.nativeEvent.isComposing || event.keyCode === 229;

          if (event.key === 'Enter' && !event.shiftKey && !composing) {
            event.preventDefault();
            send();
          }

          textareaProps?.onKeyDown?.(event);
        }}
        {...getStyles('input', {
          className: textareaProps?.className,
          style: textareaProps?.style,
        })}
      />
      {rightSection && (
        <div data-position="right" {...getStyles('section')}>
          {rightSection}
        </div>
      )}
      <ActionIcon
        size="lg"
        color={color}
        radius="var(--composer-radius, var(--mantine-radius-xl))"
        unstyled={unstyled}
        aria-label={streaming ? allLabels.stop : allLabels.send}
        disabled={!streaming && !canSend}
        onClick={streaming ? stop : send}
        mod={{ streaming }}
        {...getStyles('send')}
      >
        {streaming ? <StopIcon /> : <SendIcon />}
      </ActionIcon>
    </Box>
  );
});

Composer.displayName = 'Composer';
Composer.classes = classes;
Composer.varsResolver = varsResolver;

export namespace Composer {
  export type Props = ComposerProps;
  export type StylesNames = ComposerStylesNames;
  export type Factory = ComposerFactory;
  export type CssVariables = ComposerCssVariables;
  export type Labels = ComposerLabels;
  export type SendPayload = ComposerSendPayload;
}
