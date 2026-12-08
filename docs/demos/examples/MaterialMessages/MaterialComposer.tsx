import data from '@emoji-mart/data';
import { ActionIcon, Button, Menu } from '@mantine/core';
import { emojiMartAdapter, EmojiPickerPopover } from '@mantine/emoji';
import {
  IconCirclePlus,
  IconMapPin,
  IconMicrophone,
  IconMoodSmile,
  IconPhoto,
  IconSend2,
  IconUserCircle,
} from '@tabler/icons-react';
import { Composer, type ComposerProps, useComposer, useComposerContext } from 'mantine-chat';
import React from 'react';
import classes from './MaterialMessages.module.css';
import { text } from './material-messages-text';

const emojiData = emojiMartAdapter(data);

interface MaterialComposerProps extends ComposerProps {
  /** Smart replies to the newest message: pressing one sends it */
  suggestions?: string[];

  /** Sends a text at once, without the text box */
  onSendText: (text: string) => void;

  /** The text box, which gets the focus back from the emoji picker */
  input: React.RefObject<HTMLTextAreaElement | null>;
}

/** Send, or the microphone while there is nothing to send */
function SendOrMic() {
  return useComposerContext().canSend ? (
    <Composer.Send size={48}>
      <IconSend2 size={24} />
    </Composer.Send>
  ) : (
    <span className={classes.send} data-mic aria-hidden>
      <IconMicrophone size={24} />
    </span>
  );
}

/** Smart replies, then a row: "+", the pill with the emoji and attach buttons, and Send or the microphone */
export function MaterialComposer({
  suggestions,
  onSendText,
  input,
  value,
  onChange,
  files,
  onFilesChange,
  ...others
}: MaterialComposerProps) {
  const composer = useComposer({ value, onChange, files, onFilesChange });

  return (
    <div className={classes.composerArea}>
      {suggestions && (
        <div className={classes.suggestions} role="group" aria-label={text.suggestions}>
          {suggestions.map((suggestion) => (
            <Button
              key={suggestion}
              variant="default"
              size="sm"
              className={classes.suggestion}
              onClick={() => {
                onSendText(suggestion);
                // The replies go once yours is sent, with the button that had focus
                input.current?.focus();
              }}
            >
              {suggestion}
            </Button>
          ))}
        </div>
      )}
      <div className={classes.composerRow}>
        <Menu withInitialFocusPlaceholder={false} position="top-start">
          <Menu.Target>
            <ActionIcon
              variant="subtle"
              color="gray"
              size={48}
              aria-label={text.moreOptions}
              className={classes.barButton}
            >
              <IconCirclePlus size={26} />
            </ActionIcon>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item
              leftSection={<IconMapPin size={18} />}
              onClick={() => onSendText(text.location)}
            >
              {text.shareLocation}
            </Menu.Item>
            <Menu.Item
              leftSection={<IconUserCircle size={18} />}
              onClick={() => onSendText(text.contact)}
            >
              {text.shareContact}
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
        <Composer
          inputRef={input}
          controller={composer}
          withAttachments
          withAttachButton={false}
          withSendButton={false}
          leftSection={
            <EmojiPickerPopover
              data={emojiData}
              onEmojiSelect={({ emoji }) => composer.insert(emoji)}
              popoverProps={{
                position: 'top-start',
                onExitTransitionEnd: () => input.current?.focus(),
              }}
            >
              <ActionIcon
                variant="subtle"
                color="gray"
                size={40}
                aria-label={text.emoji}
                className={classes.fieldButton}
              >
                <IconMoodSmile size={24} />
              </ActionIcon>
            </EmojiPickerPopover>
          }
          rightSection={
            <Composer.Attach size={40} variant="subtle" color="gray">
              <IconPhoto size={24} />
            </Composer.Attach>
          }
          // After the pill: Send, or the microphone while there is nothing to send
          outsideSection={<SendOrMic />}
          {...others}
        />
      </div>
    </div>
  );
}
