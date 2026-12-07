import {
  ActionIcon,
  Affix,
  Box,
  Button,
  Card,
  Container,
  CSSVariablesResolver,
  FocusTrap,
  Group,
  Indicator,
  MantineProvider,
  Paper,
  Portal,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Text,
  Title,
  Transition,
  useComputedColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useDidUpdate } from '@mantine/hooks';
import { IconChevronDown, IconMessageCircle } from '@tabler/icons-react';
import React, { useMemo, useRef, useState } from 'react';
import { NEW } from './support-widget.data';
import { TEXT } from './support-widget.text';
import { SupportConversation } from './SupportConversation';
import { SupportHome } from './SupportHome';
import classes from './SupportWidget.module.css';
import { useSupportChat } from './use-support-chat';

interface SupportWidgetProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

const ROOT_ID = 'support-widget-demo';
const LAUNCHER = { bottom: 20, right: 20 };
const PANEL = { bottom: 88, right: 20 };

/** Mantine's dimmed and error text are below 4.5:1 on these surfaces: the page uses shades that meet WCAG AA */
const readableText: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-dimmed': 'var(--mantine-color-gray-7)',
    '--mantine-color-error': 'var(--mantine-color-red-9)',
  },
  dark: {
    '--mantine-color-dimmed': 'var(--mantine-color-dark-1)',
    '--mantine-color-error': 'var(--mantine-color-red-4)',
  },
});

/** The launcher and the panel it opens: the home view, or one conversation */
function Widget() {
  const [opened, setOpened] = useState(false);
  // `id` of the open conversation; `null` shows the home view
  const [active, setActive] = useState<string | null>(null);
  const seen = useRef({ opened, active });
  seen.current = { opened, active };
  const chat = useSupportChat((id) => seen.current.opened && seen.current.active === id);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);

  // Not `useFocusReturn`: Safari does not focus a button that is clicked, so there is nothing to return to
  useDidUpdate(() => {
    if (!opened) {
      launcher.current?.focus();
    }
  }, [opened]);

  // Between the views focus follows: to the text box of a conversation, and back to the home view
  useDidUpdate(() => {
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [active]);

  const open = (id: string) => {
    chat.markRead(id);
    setActive(id);
  };

  const toggle = () => {
    if (!opened && active) {
      chat.markRead(active);
    }

    setOpened(!opened);
  };

  return (
    <>
      <Affix position={PANEL} zIndex={201}>
        <Transition mounted={opened} transition="pop-bottom-right" duration={150}>
          {(styles) => (
            <FocusTrap active innerRef={panel}>
              <Paper
                className={classes.panel}
                style={styles}
                shadow="xl"
                role="dialog"
                aria-label={TEXT.panel}
                // As it fades out, a click in it would take focus from the launcher and lose it to the page
                inert={!opened}
                onKeyDown={(event) => {
                  // What the panel opens in a portal, as the emoji picker, closes itself first. Escape on a
                  // control inside a message never gets here: it goes back to the message
                  const inPanel = event.currentTarget.contains(event.target as HTMLElement);

                  if (event.key === 'Escape' && inPanel) {
                    setOpened(false);
                  }
                }}
              >
                {active ? (
                  <SupportConversation
                    key={active}
                    id={active}
                    chat={chat}
                    inputRef={input}
                    onBack={() => setActive(null)}
                    onClose={() => setOpened(false)}
                  />
                ) : (
                  <SupportHome
                    chat={chat}
                    onOpen={open}
                    onStart={() => {
                      chat.start();
                      open(NEW);
                    }}
                    onClose={() => setOpened(false)}
                  />
                )}
              </Paper>
            </FocusTrap>
          )}
        </Transition>
      </Affix>

      <Affix position={LAUNCHER}>
        <Indicator
          label={chat.unreadTotal}
          disabled={opened || chat.unreadTotal === 0}
          color="red.8"
          size={20}
          offset={6}
        >
          <ActionIcon
            ref={launcher}
            className={classes.launcher}
            size={56}
            radius="xl"
            aria-label={opened ? TEXT.closeChat : TEXT.openChat(chat.unreadTotal)}
            aria-expanded={opened}
            aria-haspopup="dialog"
            onClick={toggle}
          >
            {opened ? <IconChevronDown size={28} /> : <IconMessageCircle size={28} />}
          </ActionIcon>
        </Indicator>
      </Affix>
    </>
  );
}

/** A made-up product page with a support widget in its corner */
export function SupportWidget({ headerSection }: SupportWidgetProps) {
  const theme = useMantineTheme();
  const colorScheme = useComputedColorScheme('light');
  const [brand, setBrand] = useState(TEXT.brands[0].value);
  const root = useRef<HTMLDivElement>(null);
  // The brand is the primary color of a theme of its own, for this page only. Its variables are
  // set on the root of the page, and what opens in a portal goes there too
  const brandTheme = useMemo(
    () => ({
      ...theme,
      primaryColor: brand,
      components: {
        ...theme.components,
        Portal: Portal.extend({ defaultProps: { target: `#${ROOT_ID}` } }),
      },
    }),
    [theme, brand]
  );

  return (
    <div className={classes.page}>
      <Group component="header" className={classes.demoHeader} justify="space-between" px="md">
        <Title order={1} size="h4">
          {TEXT.demoTitle}
        </Title>
        {headerSection}
      </Group>

      <MantineProvider
        theme={brandTheme}
        forceColorScheme={colorScheme}
        cssVariablesSelector={`#${ROOT_ID}`}
        getRootElement={() => root.current ?? undefined}
        withGlobalClasses={false}
        cssVariablesResolver={readableText}
      >
        <Box id={ROOT_ID} ref={root} className={classes.site}>
          <Container size="md" py="xl">
            <Group justify="space-between" mb={60}>
              <Text fw={800} size="xl" c="var(--mantine-primary-color-light-color)">
                {TEXT.company}
              </Text>
              <Group gap="lg" visibleFrom="xs">
                {TEXT.nav.map((item) => (
                  <Text key={item} size="sm" fw={500}>
                    {item}
                  </Text>
                ))}
              </Group>
            </Group>

            <Stack gap="lg" maw={620}>
              <Title order={2} className={classes.heroTitle}>
                {TEXT.heroTitle}
              </Title>
              <Text size="lg">{TEXT.heroText}</Text>
              <Group>
                <Button size="md">{TEXT.heroPrimary}</Button>
                <Button size="md" variant="default">
                  {TEXT.heroSecondary}
                </Button>
              </Group>
            </Stack>

            <SimpleGrid cols={{ base: 1, sm: 3 }} mt={60}>
              {TEXT.features.map((feature) => (
                <Card key={feature.title} withBorder radius="md" padding="lg">
                  <Text component="h3" fw={600} mb={4}>
                    {feature.title}
                  </Text>
                  <Text size="sm">{feature.text}</Text>
                </Card>
              ))}
            </SimpleGrid>

            <Card withBorder radius="md" padding="lg" mt="xl" mb={100} maw={620}>
              <Text id="brand-label" fw={600}>
                {TEXT.brandLabel}
              </Text>
              <Text size="sm" mb="sm">
                {TEXT.brandHint}
              </Text>
              <SegmentedControl
                aria-labelledby="brand-label"
                data={TEXT.brands}
                value={brand}
                onChange={setBrand}
              />
            </Card>
          </Container>

          <Widget />
        </Box>
      </MantineProvider>
    </div>
  );
}
