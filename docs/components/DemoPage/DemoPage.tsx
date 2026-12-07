import { Button, Group } from '@mantine/core';
import { ColorSchemeControl } from '@mantinex/mantine-header';
import Link from 'next/link';
import React from 'react';

/** Header controls of a full-page demo: back to the docs and the color scheme switch */
export function DemoHeaderSection() {
  return (
    <Group gap="xs" wrap="nowrap">
      <Button component={Link} href="/" variant="default" size="xs">
        Back to docs
      </Button>
      <ColorSchemeControl />
    </Group>
  );
}
