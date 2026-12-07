import { Badge, Card, Group, SimpleGrid, Text } from '@mantine/core';
import Link from 'next/link';
import React from 'react';
import { EXAMPLES } from '../../examples';

interface ExamplesListProps {
  /** Slugs that have a page in `pages/demos`; the others show as coming soon */
  slugs: string[];
}

export function ExamplesList({ slugs }: ExamplesListProps) {
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }} my="md">
      {EXAMPLES.map(({ slug, title, description }) => {
        const ready = slugs.includes(slug);
        const props = { withBorder: true, padding: 'md', radius: 'md' } as const;
        const content = (
          <>
            <Group justify="space-between" wrap="nowrap">
              <Text fw={600} c={ready ? undefined : 'dimmed'}>
                {title}
              </Text>
              {!ready && (
                <Badge variant="default" radius="sm">
                  Coming soon
                </Badge>
              )}
            </Group>
            <Text size="sm" c="dimmed" mt={4}>
              {description}
            </Text>
          </>
        );

        return ready ? (
          <Card key={slug} component={Link} href={`/demos/${slug}`} {...props}>
            {content}
          </Card>
        ) : (
          <Card key={slug} {...props}>
            {content}
          </Card>
        );
      })}
    </SimpleGrid>
  );
}
