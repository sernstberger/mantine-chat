import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  getRadius,
  MantineColor,
  MantineRadius,
  StylesApiProps,
  TextareaProps,
  useProps,
  useStyles,
} from '@mantine/core';
import type { DropzoneFullScreenProps, DropzoneProps, FileRejection } from '@mantine/dropzone';
import React from 'react';
import type { ChatReply } from '../types';
import type { ComposerContextValue } from './Composer.context';
import { ComposerLabels, DEFAULT_COMPOSER_LABELS } from './Composer.labels';
import classes from './Composer.module.css';
import { ComposerAttach } from './ComposerAttach';
import { ComposerSend } from './ComposerSend';
import { ComposerView } from './ComposerView';
import type { ComposerController } from './use-composer';
import type * as AttachTypes from './ComposerAttach';
import type * as SendTypes from './ComposerSend';

export type { ComposerAttachProps, ComposerAttachFactory } from './ComposerAttach';
export type { ComposerSendProps, ComposerSendFactory } from './ComposerSend';

export type { ComposerLabels };
export type { ComposerContextValue } from './Composer.context';
export type {
  ComposerController,
  ComposerControllerOptions,
  ComposerRegisteredSettings,
} from './use-composer';

export type ComposerStylesNames =
  | 'root'
  | 'field'
  | 'section'
  | 'input'
  | 'send'
  | 'attach'
  | 'reply'
  | 'replyIcon'
  | 'replyBody'
  | 'replyAuthor'
  | 'replyText'
  | 'replyCancel'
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

  /** The message that is answered, from the `replyTo` prop; `null` without one */
  replyTo: ChatReply | null;
}

export type ComposerVariant = 'default' | 'filled';

export interface ComposerProps
  extends
    BoxProps,
    StylesApiProps<ComposerFactory>,
    ElementProps<'div', 'onChange' | 'defaultValue'> {
  /** Controller from `useComposer`, to set the text and files, insert at the caret, open the file picker or focus from anywhere. With it, `value`, `defaultValue`, `onChange`, `files`, `defaultFiles` and `onFilesChange` are ignored: pass them to `useComposer` */
  controller?: ComposerController;

  /** Text in the box, controlled; ignored with `controller` */
  value?: string;

  /** Text in the box at first, uncontrolled; ignored with `controller` */
  defaultValue?: string;

  /** Called when the text changes; ignored with `controller` */
  onChange?: (value: string) => void;

  /** Called with the trimmed text, the attached files and `replyTo` when the user presses Enter or the send button; the text and files are emptied */
  onSend?: (payload: ComposerSendPayload) => void;

  /** The message that is being answered: shows a bar above the text box with its author and first line, and goes to `onSend` */
  replyTo?: ChatReply | null;

  /** Called when the user cancels the reply with the close button or Escape; set `replyTo` to `null` here and after `onSend` */
  onReplyCancel?: () => void;

  /** Attached files, controlled, for example to keep them with a draft; ignored with `controller` */
  files?: File[];

  /** Attached files at first, uncontrolled; ignored with `controller` */
  defaultFiles?: File[];

  /** Called when files are attached or removed, and with an empty array when they are sent; ignored with `controller` */
  onFilesChange?: (files: File[]) => void;

  /** Adds an attach button, and attaches files pasted into the text box or dropped on the window @default false */
  withAttachments?: boolean;

  /** With `withAttachments`, the attach button before the text box; `false` leaves it out, to place `Composer.Attach` in a section @default true */
  withAttachButton?: boolean;

  /** The send button after the text box; `false` leaves it out, to place `Composer.Send` in a section or another button in its place @default true */
  withSendButton?: boolean;

  /** Mime types of the files that can be attached. By default, all file types are accepted. Used with `withAttachments` */
  accept?: DropzoneProps['accept'];

  /** Maximum file size in bytes; used with `withAttachments` */
  maxSize?: number;

  /** Maximum number of files that can be attached to one message, files over the limit are rejected; used with `withAttachments` */
  maxFiles?: number;

  /** Called when picked, pasted or dropped files do not meet file restrictions; used with `withAttachments` */
  onReject?: (fileRejections: FileRejection[]) => void;

  /** Props passed down to `Dropzone.FullScreen`; used only with `withAttachments` */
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

  /** Content in a row under the text box, for example a checkbox that belongs to the message. Enter on a checkbox, switch or radio in a section sends, as it submits a form */
  bottomSection?: React.ReactNode;

  /** Content after the field, outside its border, for example a round `Composer.Send` or microphone button: the field is the box then, and the root a row of the two */
  outsideSection?: React.ReactNode;

  /** Content in place of the text box, for example the timer of a voice recording; the composer keeps its text, files and reply meanwhile */
  inputSection?: React.ReactNode;

  /** Placeholder of the text box; `labels.input` by default. Ignored if `inputSection` is set */
  placeholder?: string;

  /** Rows the box grows to before it scrolls; ignored if `inputSection` is set @default 8 */
  maxRows?: number;

  /** Disables the text box and the buttons; focus stays where it is */
  disabled?: boolean;

  /** Key of `theme.colors` or any valid CSS color of the send button and the focus border @default theme.primaryColor */
  color?: MantineColor;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius` @default 'xl' */
  radius?: MantineRadius;

  /** Ref of the textarea; not set while `inputSection` is set */
  inputRef?: React.Ref<HTMLTextAreaElement>;

  /** Props passed down to the `Textarea`; ignored if `inputSection` is set */
  textareaProps?: Omit<TextareaProps, 'value' | 'defaultValue'> & DataAttributes;

  /** Text, for translation */
  labels?: Partial<ComposerLabels>;
}

export type ComposerCssVariables = {
  root: '--composer-radius' | '--composer-color' | '--composer-dimmed';
};

export type ComposerFactory = Factory<{
  props: ComposerProps;
  ref: HTMLDivElement;
  stylesNames: ComposerStylesNames;
  vars: ComposerCssVariables;
  variant: ComposerVariant;
  staticComponents: {
    Send: typeof ComposerSend;
    Attach: typeof ComposerAttach;
  };
}>;

const defaultProps = {
  maxRows: 8,
  locale: 'en',
  withAttachButton: true,
  withSendButton: true,
} satisfies Partial<ComposerProps>;

const varsResolver = createVarsResolver<ComposerFactory>((theme, { radius, color }) => ({
  root: {
    '--composer-radius': radius === undefined ? undefined : getRadius(radius),
    '--composer-color': color
      ? theme.variantColorResolver({ color, theme, variant: 'filled' }).background
      : undefined,
    '--composer-dimmed': undefined,
  },
}));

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
    controller,
    value,
    defaultValue,
    onChange,
    onSend,
    replyTo,
    onReplyCancel,
    files,
    defaultFiles,
    onFilesChange,
    withAttachments,
    withAttachButton,
    withSendButton,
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
    bottomSection,
    outsideSection,
    inputSection,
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
  const allLabels = { ...DEFAULT_COMPOSER_LABELS, ...labels };

  return (
    <Box
      ref={ref}
      role="group"
      aria-label={allLabels.composer}
      mod={[{ disabled, box: !outsideSection }, mod]}
      {...getStyles('root')}
      {...others}
    >
      <ComposerView {...props} getStyles={getStyles} labels={allLabels} />
    </Box>
  );
});

Composer.displayName = 'mantine-chat/Composer';
Composer.classes = classes;
Composer.varsResolver = varsResolver;
Composer.Send = ComposerSend;
Composer.Attach = ComposerAttach;

export namespace Composer {
  export type Props = ComposerProps;
  export type StylesNames = ComposerStylesNames;
  export type Factory = ComposerFactory;
  export type CssVariables = ComposerCssVariables;
  export type Labels = ComposerLabels;
  export type SendPayload = ComposerSendPayload;
  export type Variant = ComposerVariant;
  export type ContextValue = ComposerContextValue;
  export type Controller = ComposerController;

  export namespace Send {
    export type Props = SendTypes.ComposerSendProps;
    export type Factory = SendTypes.ComposerSendFactory;
  }

  export namespace Attach {
    export type Props = AttachTypes.ComposerAttachProps;
    export type Factory = AttachTypes.ComposerAttachFactory;
  }
}
