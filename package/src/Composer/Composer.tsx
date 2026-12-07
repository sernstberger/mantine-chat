import {
  ActionIcon,
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getRadius,
  MantineColor,
  MantineRadius,
  StylesApiProps,
  Textarea,
  TextareaProps,
  useProps,
  useStyles,
} from '@mantine/core';
import { useMergedRef, useUncontrolled } from '@mantine/hooks';
import React, { useRef } from 'react';
import classes from './Composer.module.css';

export type ComposerStylesNames = 'root' | 'section' | 'input' | 'send';

export interface ComposerLabels {
  /** Accessible label of the text box, and its placeholder unless `placeholder` is set */
  input: string;

  /** Accessible label of the send button */
  send: string;

  /** Accessible label of the stop button, shown while `streaming` */
  stop: string;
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

  /** Called with the trimmed text when the user presses Enter or the send button; the box is emptied */
  onSend?: (text: string) => void;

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
} satisfies Partial<ComposerProps>;

const defaultLabels: ComposerLabels = {
  input: 'Message',
  send: 'Send',
  stop: 'Stop',
};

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

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
    </svg>
  );
}

/** A text box that grows: Enter sends, Shift+Enter starts a new line */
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
  const allLabels = { ...defaultLabels, ...labels };
  const canSend = !disabled && !streaming && text.trim().length > 0;

  const send = () => {
    if (canSend) {
      onSend?.(text.trim());
      setText('');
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
}
