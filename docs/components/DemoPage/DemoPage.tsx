import { ActionIcon, Button, Group } from '@mantine/core';
import { ColorSchemeControl } from '@mantinex/mantine-header';
import { IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';
import React from 'react';

/** Header controls of a full-page demo: back to the docs and the color scheme switch; on a phone the way back is an icon */
export function DemoHeaderSection() {
  return (
    <Group gap="xs" wrap="nowrap">
      <Button component={Link} href="/" variant="default" size="xs" visibleFrom="xs">
        Back to docs
      </Button>
      <ActionIcon
        component={Link}
        href="/"
        variant="default"
        size="lg"
        hiddenFrom="xs"
        aria-label="Back to docs"
      >
        <IconArrowLeft size={18} stroke={1.5} />
      </ActionIcon>
      <ColorSchemeControl />
    </Group>
  );
}
