import { ActionIcon, Button, Menu, Tooltip } from '@mantine/core';
import {
  IconMicrophone,
  IconPaperclip,
  IconPhoto,
  IconPlayerStopFilled,
  IconPlus,
  IconTelescope,
  IconWaveSine,
  IconWorld,
  IconX,
} from '@tabler/icons-react';
import { Composer, type ComposerProps, useComposerContext } from 'mantine-chat';
import React, { useRef, useState } from 'react';
import classes from './ChatAssistant.module.css';
import { TEXT, type ToolId, TOOLS } from './text';
import { useDictation } from './use-dictation';

const TOOL_ICONS: Record<ToolId, typeof IconPhoto> = {
  image: IconPhoto,
  search: IconWorld,
  research: IconTelescope,
};

export interface ChatComposerProps extends ComposerProps {
  value: string;
  files: File[];
  onFilesChange: (files: File[]) => void;

  /** The tools the next prompt is sent with: chips under the text */
  tools: ToolId[];
  onToolsChange: (tools: ToolId[]) => void;
  onVoice: () => void;
}

interface AddMenuProps extends Pick<ChatComposerProps, 'tools' | 'onToolsChange'> {
  /** Opens the file picker of the composer */
  onAddFiles: () => void;
}

/** "+": a menu that adds files and turns tools on and off */
function AddMenu({ tools, onToolsChange, onAddFiles }: AddMenuProps) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Menu
        withInitialFocusPlaceholder={false}
        position="top-start"
        withinPortal
        opened={opened}
        onChange={setOpened}
      >
        <Tooltip label={TEXT.add} disabled={opened}>
          <Menu.Target>
            <ActionIcon variant="subtle" color="gray" size="lg" radius="xl" aria-label={TEXT.add}>
              <IconPlus size={20} />
            </ActionIcon>
          </Menu.Target>
        </Tooltip>
        <Menu.Dropdown>
          <Menu.Item leftSection={<IconPaperclip size={16} />} onClick={onAddFiles}>
            {TEXT.addFiles}
          </Menu.Item>
          <Menu.Divider />
          <Menu.CheckboxGroup value={tools} onChange={(next) => onToolsChange(next as ToolId[])}>
            {TOOLS.map(({ id, name }) => {
              const Icon = TOOL_ICONS[id];
              return (
                <Menu.CheckboxItem key={id} value={id} closeMenuOnClick>
                  <span className={classes.toolItem}>
                    <Icon size={16} />
                    {name}
                  </span>
                </Menu.CheckboxItem>
              );
            })}
          </Menu.CheckboxGroup>
        </Menu.Dropdown>
      </Menu>
    </>
  );
}

/** Send or Stop, or the voice button while there is nothing to send */
function SendOrVoice({ onVoice }: Pick<ChatComposerProps, 'onVoice'>) {
  const { canSend, streaming } = useComposerContext();

  return canSend || streaming ? (
    <Composer.Send />
  ) : (
    <Tooltip label={TEXT.voice}>
      <ActionIcon size="lg" radius="xl" aria-label={TEXT.voice} onClick={onVoice}>
        <IconWaveSine size={20} />
      </ActionIcon>
    </Tooltip>
  );
}

/** The prompt box, a large pill: "+" before the text, the microphone and Send after it, the chosen tools under it */
export function ChatComposer(props: ChatComposerProps) {
  const { tools, onToolsChange, onVoice, ...composer } = props;
  const insert = useRef<(text: string) => void>(null);
  const dictation = useDictation((text) => insert.current?.(`${text} `));
  const openPicker = useRef<() => void>(null);
  const dictate = dictation.listening ? TEXT.stopDictation : TEXT.dictate;

  return (
    <Composer
      withAttachments
      withAttachButton={false}
      withSendButton={false}
      placeholder={TEXT.placeholder}
      labels={{ composer: TEXT.composer, input: TEXT.input }}
      insertRef={insert}
      openPickerRef={openPicker}
      leftSection={
        <AddMenu
          tools={tools}
          onToolsChange={onToolsChange}
          onAddFiles={() => openPicker.current?.()}
        />
      }
      rightSection={
        <>
          {dictation.supported && (
            <Tooltip label={dictate}>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="lg"
                radius="xl"
                aria-label={dictate}
                aria-pressed={dictation.listening}
                className={classes.dictate}
                onClick={dictation.toggle}
              >
                {dictation.listening ? (
                  <IconPlayerStopFilled size={18} />
                ) : (
                  <IconMicrophone size={20} />
                )}
              </ActionIcon>
            </Tooltip>
          )}
          <SendOrVoice onVoice={onVoice} />
        </>
      }
      bottomSection={
        tools.length > 0 &&
        TOOLS.filter(({ id }) => tools.includes(id)).map(({ id, name, chip }) => {
          const Icon = TOOL_ICONS[id];
          return (
            <Button
              key={id}
              variant="light"
              size="compact-sm"
              radius="xl"
              leftSection={<Icon size={14} />}
              rightSection={<IconX size={12} />}
              aria-label={TEXT.removeTool(name)}
              onClick={() => onToolsChange(tools.filter((tool) => tool !== id))}
            >
              {chip}
            </Button>
          );
        })
      }
      {...composer}
    />
  );
}
