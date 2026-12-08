import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Menu,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
  VisuallyHidden,
} from '@mantine/core';
import {
  IconChevronDown,
  IconEdit,
  IconLayoutSidebarLeftExpand,
  IconMessageCircleOff,
} from '@tabler/icons-react';
import React from 'react';
import classes from './ChatAssistant.module.css';
import { type Model, MODELS, TEXT } from './text';

interface ChatHeaderProps {
  title: string;
  sidebarOpened: boolean;
  openSidebarRef: React.Ref<HTMLButtonElement>;
  onToggleSidebar: () => void;
  onNewChat: () => void;
  model: Model;
  onModelChange: (model: Model) => void;
  temporary: boolean;
  onTemporaryChange: (on: boolean) => void;
  headerSection?: React.ReactNode;
}

/** The top bar: sidebar and new chat buttons while the sidebar is closed, the model menu and the temporary chat badge */
export function ChatHeader({
  title,
  sidebarOpened,
  openSidebarRef,
  onToggleSidebar,
  onNewChat,
  model,
  onModelChange,
  temporary,
  onTemporaryChange,
  headerSection,
}: ChatHeaderProps) {
  return (
    <Group h="100%" px="sm" gap={4} wrap="nowrap">
      {!sidebarOpened && (
        <>
          <Tooltip label={TEXT.openSidebar}>
            <ActionIcon
              ref={openSidebarRef}
              variant="subtle"
              color="gray"
              size="lg"
              aria-label={TEXT.openSidebar}
              aria-expanded={false}
              onClick={onToggleSidebar}
            >
              <IconLayoutSidebarLeftExpand size={20} stroke={1.5} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label={TEXT.newChat}>
            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              aria-label={TEXT.newChat}
              onClick={onNewChat}
            >
              <IconEdit size={20} stroke={1.5} />
            </ActionIcon>
          </Tooltip>
        </>
      )}
      <VisuallyHidden>
        <Title order={1}>{title}</Title>
      </VisuallyHidden>
      <Menu withInitialFocusPlaceholder={false} position="bottom-start" width={300}>
        <Menu.Target>
          <Button
            variant="subtle"
            color="gray"
            className={classes.model}
            aria-label={`${TEXT.model}: ${model.name}`}
            rightSection={<IconChevronDown size={16} />}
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
          <Menu.Divider />
          <Menu.CheckboxItem checked={temporary} closeMenuOnClick onChange={onTemporaryChange}>
            <Text size="sm" fw={500}>
              {TEXT.temporary}
            </Text>
            <Text size="xs" c="dimmed">
              {TEXT.temporaryDescription}
            </Text>
          </Menu.CheckboxItem>
        </Menu.Dropdown>
      </Menu>
      {temporary && (
        <>
          <Badge
            variant="default"
            size="lg"
            tt="none"
            fw={500}
            visibleFrom="sm"
            leftSection={<IconMessageCircleOff size={14} />}
          >
            {TEXT.temporary}
          </Badge>
          {/* No room for the words beside the model on a phone */}
          <Tooltip label={TEXT.temporary}>
            <ThemeIcon
              variant="default"
              radius="xl"
              hiddenFrom="sm"
              role="img"
              aria-label={TEXT.temporary}
            >
              <IconMessageCircleOff size={14} />
            </ThemeIcon>
          </Tooltip>
        </>
      )}
      <Box flex={1} />
      {headerSection}
    </Group>
  );
}
