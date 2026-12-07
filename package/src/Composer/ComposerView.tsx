import { Box, type GetStylesApi } from '@mantine/core';
import { assignRef, useMergedRef } from '@mantine/hooks';
import React, { useRef } from 'react';
import { isSubmitKey } from '../utils/keys';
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
import { useFocusFallback } from './use-focus-fallback';

export interface ComposerViewProps extends Omit<ComposerProps, 'labels'> {
  getStyles: GetStylesApi<ComposerFactory>;
  labels: ComposerLabels;
}

interface SectionProps extends Pick<ComposerViewProps, 'getStyles'> {
  position: 'left' | 'right' | 'bottom' | 'outside' | 'input';
  onSend: () => void;
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
  focusHandlers?: ReturnType<typeof useFocusFallback>;
}

/** A section of `Composer`. Enter on a checkbox, switch or radio in it sends, as it submits the form they are in */
function Section({ position, onSend, children, getStyles, ref, focusHandlers }: SectionProps) {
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
        const choice = (event.target as HTMLElement).matches(
          'input:is([type=checkbox], [type=radio])'
        );

        if (choice && isSubmitKey(event) && !event.defaultPrevented) {
          event.preventDefault();
          onSend();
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
  const composer = useComposer(props);
  const inputRef = useMergedRef(composer.inputRef, props.inputRef);
  const openRef = useRef<() => void>(null);
  const openPicker = () => openRef.current?.();
  assignRef(props.insertRef, composer.insert);
  assignRef(props.openPickerRef, openPicker);
  const context = {
    ...props,
    canSend: composer.canSend,
    send: composer.send,
    stop: composer.stop,
    addFiles: composer.addFiles,
    openPicker,
  };
  const section = { onSend: composer.send, getStyles };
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
          <Section position="input" ref={composer.inputSectionRef} {...section}>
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
