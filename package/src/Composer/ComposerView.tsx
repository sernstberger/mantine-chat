import { Box, type GetStylesApi } from '@mantine/core';
import { assignRef, useMergedRef } from '@mantine/hooks';
import React, { useRef } from 'react';
import { isSubmitKey } from '../utils/keys';
import type {
  ComposerFactory,
  ComposerProps,
  ComposerSection,
  ComposerSectionState,
} from './Composer';
import { ComposerProvider } from './Composer.context';
import type { ComposerLabels } from './Composer.labels';
import { ComposerAttach } from './ComposerAttach';
import { ComposerDropzone } from './ComposerDropzone';
import { ComposerFiles } from './ComposerFiles';
import { ComposerInput } from './ComposerInput';
import { ComposerReply } from './ComposerReply';
import { ComposerSend } from './ComposerSend';
import { useComposer } from './use-composer';

export interface ComposerViewProps extends Omit<ComposerProps, 'labels'> {
  getStyles: GetStylesApi<ComposerFactory>;
  labels: ComposerLabels;
}

interface SectionProps extends Pick<ComposerViewProps, 'getStyles'> {
  position: 'left' | 'right' | 'bottom' | 'outside' | 'input';
  onSend: () => void;
  state: ComposerSectionState;
  children: ComposerSection;
}

/** A section of `Composer`. Enter on a checkbox, switch or radio in it sends, as it submits the form they are in */
function Section({ position, onSend, state, children, getStyles }: SectionProps) {
  return (
    <div
      // The keys of the controls pass through: the section is no control itself
      role="presentation"
      data-position={position}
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
      {typeof children === 'function' ? children(state) : children}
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
  const section = { onSend: composer.send, state: { canSend: composer.canSend }, getStyles };

  const cancelReply = () => {
    props.onCancelReply?.();
    composer.inputRef.current?.focus();
  };

  return (
    <ComposerProvider value={context}>
      <Box
        mod={{ box: !!outsideSection, disabled, variant: props.variant }}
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
          <Section position="input" {...section}>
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
            onCancelReply={cancelReply}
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
        <Section position="outside" {...section}>
          {outsideSection}
        </Section>
      )}
    </ComposerProvider>
  );
}
