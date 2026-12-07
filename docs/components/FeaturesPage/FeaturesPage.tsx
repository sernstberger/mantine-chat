import { Anchor, Badge, Container, Group, Table, Text } from '@mantine/core';
import {
  IconCheck,
  IconCircleDashed,
  IconCircleHalf2,
  IconProgress,
  IconX,
} from '@tabler/icons-react';
import React from 'react';
import { PACKAGE_DATA } from '../../data';
import {
  FEATURE_AREAS,
  Feature,
  FeatureStatus,
  FeatureSupport,
  USES_MANTINE,
} from '../../features';
import { ReviewItem, SUGGESTED_ADDITIONS, SUGGESTED_REMOVALS } from '../../features-review';
import { MdxTitle } from '../MdxElements';
import { PageHeader } from '../PageHeader';
import { Shell } from '../Shell';
import { TableOfContents } from '../TableOfContents';
import classes from './FeaturesPage.module.css';

const STATUS: Record<FeatureStatus, { label: string; color: string; icon: React.ReactNode }> = {
  built: { label: 'Built', color: 'green', icon: <IconCheck size={12} stroke={2.5} /> },
  progress: { label: 'In progress', color: 'blue', icon: <IconProgress size={12} stroke={2.5} /> },
  none: { label: 'Not yet', color: 'gray', icon: <IconCircleDashed size={12} stroke={2.5} /> },
};

const SUPPORT: Record<FeatureSupport, { label: string; icon: React.ReactNode }> = {
  yes: { label: 'Yes', icon: <IconCheck size={14} stroke={2} /> },
  partly: { label: 'Partly', icon: <IconCircleHalf2 size={14} stroke={2} /> },
  no: { label: 'No', icon: <IconX size={14} stroke={2} /> },
};

const SIZE = { small: 'Small', medium: 'Medium', large: 'Large' };

const ALL_FEATURES = FEATURE_AREAS.flatMap((area) => area.features);

const slug = (title: string) => title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-');

function StatusBadge({ status, count }: { status: FeatureStatus; count?: number }) {
  const { label, color, icon } = STATUS[status];

  return (
    <Badge variant="light" color={color} leftSection={icon} tt="none" fw={500}>
      {count === undefined ? label : `${label}: ${count}`}
    </Badge>
  );
}

function Support({ value }: { value: FeatureSupport }) {
  return (
    <span className={classes.support} data-support={value}>
      {SUPPORT[value].icon}
      {SUPPORT[value].label}
    </span>
  );
}

function FeatureRow({ feature }: { feature: Feature }) {
  return (
    <Table.Tr>
      <Table.Td>
        <Text fz="sm" fw={500} c="bright">
          {feature.name}
        </Text>
        <Text fz="sm" c="dimmed">
          {feature.description}
        </Text>
        {USES_MANTINE[feature.name] && (
          <Text fz="xs" mt={4}>
            Uses Mantine: {USES_MANTINE[feature.name]}
          </Text>
        )}
      </Table.Td>
      <Table.Td>
        <StatusBadge status={feature.status} />
      </Table.Td>
      <Table.Td>
        <Support value={feature.mui} />
      </Table.Td>
      <Table.Td>
        <Support value={feature.messages} />
      </Table.Td>
      <Table.Td>
        <Text fz="sm">{feature.size && SIZE[feature.size]}</Text>
      </Table.Td>
    </Table.Tr>
  );
}

function ReviewTable({ items }: { items: ReviewItem[] }) {
  return (
    <Table.ScrollContainer minWidth={560}>
      <Table layout="fixed" verticalSpacing="sm">
        <Table.Thead>
          <Table.Tr>
            <Table.Th w="40%">Feature</Table.Th>
            <Table.Th>Why</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {items.map((item) => (
            <Table.Tr key={item.name}>
              <Table.Td>
                <Text fz="sm" fw={500} c="bright">
                  {item.name}
                </Text>
              </Table.Td>
              <Table.Td>
                <Text fz="sm">{item.reason}</Text>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

export function FeaturesPage() {
  return (
    <Shell>
      <PageHeader
        data={PACKAGE_DATA}
        title="Features"
        description="What chat software does, what mantine-chat has today and what it could get next"
      />
      <Container size="lg">
        <div className={classes.content}>
          <div className={classes.main} id="mdx">
            <MdxTitle id="how-to-read-this">How to read this</MdxTitle>
            <p className={classes.paragraph}>
              A list to pick from, in no order. It has {ALL_FEATURES.length} features in{' '}
              {FEATURE_AREAS.length} areas.
            </p>
            <Group gap="xs" mb="md">
              {(Object.keys(STATUS) as FeatureStatus[]).map((status) => (
                <StatusBadge
                  key={status}
                  status={status}
                  count={ALL_FEATURES.filter((item) => item.status === status).length}
                />
              ))}
            </Group>
            <p className={classes.paragraph}>
              <b>MUI X Chat</b> says whether{' '}
              <Anchor href="https://mui.com/x/react-chat/" inherit>
                MUI X Chat
              </Anchor>{' '}
              has the feature, as its docs describe it. <b>mantine-messages</b> says whether our
              earlier package had it, so the code can be copied. Partly means there is a slot, a
              callback or a recipe, and the app builds the rest. <b>Size</b> is a rough guess at the
              work, given only where it is obvious.
            </p>

            {FEATURE_AREAS.map((area) => (
              <React.Fragment key={area.title}>
                <MdxTitle id={slug(area.title)}>{area.title}</MdxTitle>
                <Table.ScrollContainer minWidth={720}>
                  <Table layout="fixed" verticalSpacing="sm">
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th>Feature</Table.Th>
                        <Table.Th w={120}>Status</Table.Th>
                        <Table.Th w={100}>MUI X Chat</Table.Th>
                        <Table.Th w={170}>mantine-messages</Table.Th>
                        <Table.Th w={80}>Size</Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {area.features.map((feature) => (
                        <FeatureRow key={feature.name} feature={feature} />
                      ))}
                    </Table.Tbody>
                  </Table>
                </Table.ScrollContainer>
              </React.Fragment>
            ))}

            <MdxTitle id="suggested-to-remove">Suggested to remove</MdxTitle>
            <p className={classes.paragraph}>
              Rows above that look like app decisions rather than chat components. Nothing is
              removed until Steve decides.
            </p>
            <ReviewTable items={SUGGESTED_REMOVALS} />

            {SUGGESTED_ADDITIONS.length > 0 && (
              <>
                <MdxTitle id="suggested-to-add">Suggested to add</MdxTitle>
                <p className={classes.paragraph}>Features the list above is missing.</p>
                <ReviewTable items={SUGGESTED_ADDITIONS} />
              </>
            )}
          </div>

          <div className={classes.tableOfContents}>
            <TableOfContents withTabs={false} />
          </div>
        </div>
      </Container>
    </Shell>
  );
}
