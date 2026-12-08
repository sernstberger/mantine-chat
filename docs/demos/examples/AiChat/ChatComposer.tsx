import { Button, Menu, Text } from '@mantine/core';
import { IconChevronDown, IconPlus } from '@tabler/icons-react';
import { Composer, type ComposerProps } from 'mantine-chat';
import React from 'react';
import classes from './AiChat.module.css';
import { type Model, MODELS, TEXT } from './text';

interface ModelProps {
  model: Model;
  onModelChange: (model: Model) => void;
}

/** A menu of made-up models */
function ModelPicker({ model, onModelChange }: ModelProps) {
  return (
    <Menu withInitialFocusPlaceholder={false} position="top-start" withinPortal>
      <Menu.Target>
        <Button
          variant="subtle"
          color="gray"
          size="compact-sm"
          aria-label={`${TEXT.model}: ${model.name}`}
          rightSection={<IconChevronDown size={14} />}
        >
          {model.name}
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{TEXT.model}</Menu.Label>
        <Menu.RadioGroup
          value={model.id}
          onChange={(id) => onModelChange(MODELS.find((item) => item.id === id)!)}
        >
          {MODELS.map((item) => (
            <Menu.RadioItem key={item.id} value={item.id} closeMenuOnClick>
              <Text size="sm" fw={500}>
                {item.name}
              </Text>
              <Text size="xs" c="dimmed">
                {item.description}
              </Text>
            </Menu.RadioItem>
          ))}
        </Menu.RadioGroup>
      </Menu.Dropdown>
    </Menu>
  );
}

/** The prompt box: the text on top, and a row under it with attach and the model on the left and Send on the right */
export function ChatComposer({ model, onModelChange, ...props }: ComposerProps & ModelProps) {
  return (
    <Composer
      withAttachments
      withAttachButton={false}
      withSendButton={false}
      placeholder={TEXT.placeholder}
      labels={{ composer: TEXT.composer, input: TEXT.input, attach: TEXT.attach }}
      bottomSection={
        <>
          <Composer.Attach>
            <IconPlus size={18} />
          </Composer.Attach>
          <ModelPicker model={model} onModelChange={onModelChange} />
          <Composer.Send className={classes.send} />
        </>
      }
      {...props}
    />
  );
}
