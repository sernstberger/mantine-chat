import {
  Avatar,
  Badge,
  DataList,
  Group,
  NavLink,
  Paper,
  Select,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { INITIALS_COLORS } from 'mantine-chat';
import React from 'react';
import { people, personOf, Status, STATUSES, statusOf, Task } from './comments-data';
import { TEXT } from './comments-text';

const assignees = people.map((person) => ({ value: person.id, label: person.name }));
const statuses = STATUSES.map(({ value, label }) => ({ value, label }));

function Person({ id }: { id: string }) {
  const { name } = personOf(id);
  return (
    <Group gap="xs" wrap="nowrap">
      <Avatar
        size={24}
        name={name}
        color="initials"
        allowedInitialsColors={INITIALS_COLORS}
        aria-hidden
      />
      <Text size="sm">{name}</Text>
    </Group>
  );
}

interface TaskDetailsProps {
  task: Task;
  tasks: Task[];
  onStatusChange: (status: Status) => void;
  onAssigneeChange: (id: string) => void;
  onOpen: (id: string) => void;
}

/** The column beside the task: what can be changed, the rest of its fields and the other tasks */
export function TaskDetails({
  task,
  tasks,
  onStatusChange,
  onAssigneeChange,
  onOpen,
}: TaskDetailsProps) {
  return (
    <Stack component="aside" aria-label={TEXT.details} gap="md">
      <Paper withBorder p="md">
        <Stack gap="md">
          <Title order={2} size="h5">
            {TEXT.details}
          </Title>
          <Select
            label={TEXT.status}
            data={statuses}
            value={task.status}
            allowDeselect={false}
            onChange={(value) => value && onStatusChange(value as Status)}
            leftSection={
              <Badge
                component="span"
                size="xs"
                circle
                color={statusOf(task.status).color}
                aria-hidden
              />
            }
          />
          <Select
            label={TEXT.assignee}
            data={assignees}
            value={task.assignee}
            allowDeselect={false}
            onChange={(value) => value && onAssigneeChange(value)}
            leftSection={
              <Avatar
                size={24}
                name={personOf(task.assignee).name}
                color="initials"
                allowedInitialsColors={INITIALS_COLORS}
              />
            }
            renderOption={({ option }) => <Person id={option.value} />}
          />
          <DataList size="sm" orientation="vertical">
            <DataList.Item>
              <DataList.ItemLabel>{TEXT.reporter}</DataList.ItemLabel>
              <DataList.ItemValue>
                <Person id={task.reporter} />
              </DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>{TEXT.priority}</DataList.ItemLabel>
              <DataList.ItemValue>{task.priority}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>{TEXT.due}</DataList.ItemLabel>
              <DataList.ItemValue>{task.due}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>{TEXT.project}</DataList.ItemLabel>
              <DataList.ItemValue>{task.project}</DataList.ItemValue>
            </DataList.Item>
            <DataList.Item>
              <DataList.ItemLabel>{TEXT.labels}</DataList.ItemLabel>
              <DataList.ItemValue>
                <Group gap={6}>
                  {task.labels.map((label) => (
                    <Badge key={label} variant="default" tt="none">
                      {label}
                    </Badge>
                  ))}
                </Group>
              </DataList.ItemValue>
            </DataList.Item>
          </DataList>
        </Stack>
      </Paper>

      <Paper withBorder p="xs" component="nav" aria-label={TEXT.otherTasks}>
        <Text size="xs" fw={600} c="dimmed" tt="uppercase" px="sm" py={6}>
          {TEXT.otherTasks}
        </Text>
        {tasks.map((item) => (
          <NavLink
            key={item.id}
            component="button"
            color="gray"
            active={item.id === task.id}
            aria-current={item.id === task.id ? 'page' : undefined}
            label={item.title}
            description={
              <Text component="span" size="xs" c="dimmed">
                {item.key} · {statusOf(item.status).label}
              </Text>
            }
            onClick={() => onOpen(item.id)}
          />
        ))}
      </Paper>
    </Stack>
  );
}
