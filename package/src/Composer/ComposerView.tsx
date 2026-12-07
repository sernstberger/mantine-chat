import type { GetStylesApi } from '@mantine/core';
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

export interface ComposerViewProps extends Omit<ComposerProps, 'labels'> {
  getStyles: GetStylesApi<ComposerFactory>;
  labels: ComposerLabels;
}

interface SectionProps extends Pick<ComposerViewProps, 'getStyles'> {
  position: 'left' | 'right' | 'bottom';
  onSend: () => void;
  children: React.ReactNode;
}

/** A section of `Composer`. Enter on a checkbox, switch or radio in it sends, as it submits the form they are in */
function Section({ position, onSend, children, getStyles }: SectionProps) {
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
      {children}
    </div>
  );
}

/** What is inside the root of `Composer`: the files, the text box and the buttons */
export function ComposerView(props: ComposerViewProps) {
  const { getStyles, withAttachments } = props;
  const composer = useComposer(props);
  const inputRef = useMergedRef(composer.inputRef, props.inputRef);
  const openRef = useRef<() => void>(null);
  assignRef(props.insertRef, composer.insert);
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
        <Section position="left" onSend={composer.send} getStyles={getStyles}>
          {props.leftSection}
        </Section>
      )}
      <ComposerInput
        {...props}
        inputRef={inputRef}
        text={composer.text}
        onText={composer.setText}
        onFiles={composer.addFiles}
        onSend={composer.send}
        onCancelReply={cancelReply}
      />
      {props.rightSection && (
        <Section position="right" onSend={composer.send} getStyles={getStyles}>
          {props.rightSection}
        </Section>
      )}
      {props.withSendButton && <ComposerSend />}
      {props.bottomSection && (
        <Section position="bottom" onSend={composer.send} getStyles={getStyles}>
          {props.bottomSection}
        </Section>
      )}
    </ComposerProvider>
  );
}
