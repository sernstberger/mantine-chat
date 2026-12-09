import { Box, type GetStylesApi } from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import React, { useRef } from 'react';
import { useController } from '../utils/use-controller';
import { isSubmitKey } from '../utils/keys';
import { useEnterSends } from '../utils/use-enter-sends';
import type { ComposerFactory, ComposerProps } from './Composer';
import { ComposerProvider } from './Composer.context';
import type { ComposerLabels } from './Composer.labels';
import { ComposerAttach } from './ComposerAttach';
import { ComposerDropzone } from './ComposerDropzone';
import { ComposerFiles } from './ComposerFiles';
import { ComposerInput } from './ComposerInput';
import { ComposerReply } from './ComposerReply';
import { ComposerSend } from './ComposerSend';
import { useComposer } from './use-composer';
import { useComposerState } from './use-composer-state';
import { useFocusFallback } from './use-focus-fallback';

export interface ComposerViewProps extends Omit<ComposerProps, 'labels'> {
  getStyles: GetStylesApi<ComposerFactory>;
  labels: ComposerLabels;
}

interface SectionProps extends Pick<ComposerViewProps, 'getStyles'> {
  position: 'left' | 'right' | 'bottom' | 'outside' | 'input';
  onSend: () => void;
  onReplyCancel?: () => void;
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
  focusHandlers?: ReturnType<typeof useFocusFallback>;
  enterSends: boolean;
}

/**
 * A section of `Composer`. Enter on a checkbox, switch or radio in it sends, as it submits the form
 * they are in. In place of the text box, Enter in a text box of it sends and Escape cancels the reply,
 * unless a control in it used the key, as a list of suggestions does
 */
function Section(props: SectionProps) {
  const { position, onSend, onReplyCancel, children, getStyles, ref, focusHandlers, enterSends } =
    props;

  return (
    <div
      ref={ref}
      // The keys of the controls pass through: the section is no control itself
      role="presentation"
      // In place of the text box, the section takes focus from code when nothing in it does
      tabIndex={position === 'input' ? -1 : undefined}
      data-position={position}
      {...focusHandlers}
      onKeyDown={(event) => {
        const target = event.target as HTMLElement;
        const choice = target.matches('input:is([type=checkbox], [type=radio])');
        const text = enterSends && position === 'input' && target.matches('textarea');

        if (event.defaultPrevented) {
          return;
        }

        if ((choice || text) && isSubmitKey(event)) {
          event.preventDefault();
          onSend();
        }

        if (event.key === 'Escape' && onReplyCancel) {
          // The key ends here: a dialog around the chat stays open
          event.stopPropagation();
          onReplyCancel();
        }
      }}
      {...getStyles('section')}
    >
      {children}
    </div>
  );
}

/** What is inside the root of `Composer`: the field with the files, the text box and the buttons, and what stands after it */
export function ComposerView(props: ComposerViewProps) {
  const { getStyles, withAttachments, outsideSection, disabled } = props;
  const controller = useController(useComposer, props.controller, props);
  const composer = useComposerState(controller, props);
  const inputRef = useMergedRef(composer.inputRef, props.inputRef);
  const openRef = useRef<() => void>(null);
  const openFilePicker = () => openRef.current?.();
  const { registerComposer } = controller;

  useIsomorphicEffect(
    () =>
      registerComposer({
        getInput: () => composer.inputRef.current,
        focus: composer.focusInput,
        openFilePicker,
        clearErrors: composer.clearErrors,
      }),
    [registerComposer]
  );

  const context = {
    ...props,
    controller,
    canSend: composer.canSend,
    send: composer.send,
    stop: composer.stop,
    addFiles: composer.addFiles,
  };
  const enterSends = useEnterSends();
  const section = { onSend: composer.send, getStyles, enterSends };
  const focusHandlers = useFocusFallback(composer.focusInput);

  const cancelReply = () => {
    props.onReplyCancel?.();
    composer.focusInput();
  };

  return (
    <ComposerProvider value={context}>
      <Box
        mod={{ box: !!outsideSection, disabled, variant: props.variant }}
        {...focusHandlers}
        {...getStyles('field')}
      >
        {props.replyTo && (
          <ComposerReply {...props} replyTo={props.replyTo} onCancel={cancelReply} />
        )}
        <ComposerFiles {...props} {...composer} onRemove={composer.removeFile} />
        {withAttachments && (
          <ComposerDropzone {...props} openRef={openRef} onFiles={composer.addFiles} />
        )}
        {withAttachments && props.withAttachButton && <ComposerAttach />}
        {props.leftSection && (
          <Section position="left" {...section}>
            {props.leftSection}
          </Section>
        )}
        {props.inputSection ? (
          <Section
            position="input"
            ref={composer.inputSectionRef}
            onReplyCancel={props.replyTo ? cancelReply : undefined}
            {...section}
          >
            {props.inputSection}
          </Section>
        ) : (
          <ComposerInput
            {...props}
            inputRef={inputRef}
            text={composer.text}
            onText={composer.setText}
            onFiles={composer.addFiles}
            onSend={composer.send}
            onReplyCancel={cancelReply}
            enterSends={enterSends}
          />
        )}
        {props.rightSection && (
          <Section position="right" {...section}>
            {props.rightSection}
          </Section>
        )}
        {props.withSendButton && <ComposerSend />}
        {props.bottomSection && (
          <Section position="bottom" {...section}>
            {props.bottomSection}
          </Section>
        )}
      </Box>
      {outsideSection && (
        <Section position="outside" focusHandlers={focusHandlers} {...section}>
          {outsideSection}
        </Section>
      )}
    </ComposerProvider>
  );
}
