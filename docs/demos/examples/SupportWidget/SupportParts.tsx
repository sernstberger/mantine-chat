import { ActionIcon, Button, Group, Rating, Stack, Text, TextInput } from '@mantine/core';
import { IconArrowRight, IconCircleCheck } from '@tabler/icons-react';
import React, { useState } from 'react';
import { TEXT } from './support-widget.text';
import classes from './SupportWidget.module.css';

interface QuickRepliesProps {
  options: string[];
  onPick: (option: string) => void;
}

/** The answers a bot suggests: picking one sends it as the reader's message */
export function QuickReplies({ options, onPick }: QuickRepliesProps) {
  return (
    <Group
      className={classes.quickReplies}
      gap="xs"
      justify="flex-end"
      role="group"
      aria-label={TEXT.quickReplies}
    >
      {options.map((option) => (
        <Button key={option} size="xs" radius="xl" variant="outline" onClick={() => onPick(option)}>
          {option}
        </Button>
      ))}
    </Group>
  );
}

const EMAIL = /^\S+@\S+\.\S+$/;

interface EmailCaptureProps {
  /** The email once it is saved: the form becomes a note */
  email?: string;
  onSubmit: (email: string) => void;
}

/** A form inside a message that asks for the reader's email */
export function EmailCapture({ email, onSubmit }: EmailCaptureProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();

  if (email) {
    return (
      <Group gap="xs" wrap="nowrap" align="flex-start">
        <IconCircleCheck size={18} className={classes.saved} aria-hidden />
        <Text size="sm" fw={500}>
          {TEXT.emailSaved(email)}
        </Text>
      </Group>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = value.trim();
        const problem = !trimmed
          ? TEXT.emailMissing
          : EMAIL.test(trimmed)
            ? undefined
            : TEXT.emailInvalid;
        setError(problem);

        if (!problem) {
          onSubmit(trimmed);
        }
      }}
    >
      <TextInput
        className={classes.email}
        type="email"
        inputMode="email"
        autoComplete="email"
        label={TEXT.emailLabel}
        placeholder={TEXT.emailPlaceholder}
        value={value}
        onChange={(event) => {
          setValue(event.currentTarget.value);
          setError(undefined);
        }}
        error={error}
        rightSection={
          <ActionIcon type="submit" variant="filled" aria-label={TEXT.emailSubmit}>
            <IconArrowRight size={16} />
          </ActionIcon>
        }
      />
    </form>
  );
}

interface RatingRequestProps {
  /** The rating once it is given: a thank-you note shows, and the stars can still be changed */
  value?: number;
  onRate: (value: number) => void;
}

/** A satisfaction rating inside a message */
export function RatingRequest({ value, onRate }: RatingRequestProps) {
  return (
    <Stack gap={4} align="flex-start">
      <Rating
        size="lg"
        value={value ?? 0}
        onChange={onRate}
        aria-label={TEXT.ratingLabel}
        getSymbolLabel={TEXT.ratingStars}
      />
      {value !== undefined && (
        <Text size="sm" fw={500}>
          {TEXT.ratingThanks}
        </Text>
      )}
    </Stack>
  );
}
