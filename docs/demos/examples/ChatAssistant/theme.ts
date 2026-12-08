import {
  createTheme,
  type CSSVariablesResolver,
  defaultVariantColorsResolver,
  type MantineColorsTuple,
  rem,
  type VariantColorsResolver,
} from '@mantine/core';
import {
  Composer,
  ConversationList,
  Message,
  MessageActions,
  MessageList,
  MessageParts,
} from 'mantine-chat';
import classes from './ChatAssistant.module.css';

/** Neutral grays with no tint, from paper to ink */
const gray: MantineColorsTuple = [
  '#f9f9f9',
  '#f3f3f3',
  '#ececec',
  '#e3e3e3',
  '#cdcdcd',
  '#b4b4b4',
  '#8f8f8f',
  '#5d5d5d',
  '#303030',
  '#0d0d0d',
];

const dark: MantineColorsTuple = [
  '#ececec',
  '#cdcdcd',
  '#b4b4b4',
  '#8f8f8f',
  '#424242',
  '#303030',
  '#2a2a2a',
  '#212121',
  '#181818',
  '#0d0d0d',
];

const INK = 'light-dark(var(--mantine-color-gray-9), var(--mantine-color-white))';
const INK_HOVER = 'light-dark(var(--mantine-color-gray-8), var(--mantine-color-gray-4))';
const TINT = 'rgba(255, 255, 255, 0.08)';
const TINT_HOVER = 'rgba(255, 255, 255, 0.13)';
const PAPER = 'light-dark(var(--mantine-color-white), var(--mantine-color-gray-9))';

/** The one filled color is ink: black on a light page and white on a dark one, as Send is */
const variantColorResolver: VariantColorsResolver = (input) => {
  const resolved = defaultVariantColorsResolver(input);
  const ink = input.variant === 'filled' && input.color === input.theme.primaryColor;
  return ink ? { ...resolved, background: INK, hover: INK_HOVER, color: PAPER } : resolved;
};

/** The look of the whole app: neutral grays, ink for the one filled color, and the settings of the chat components */
export const theme = createTheme({
  colors: { gray, dark },
  primaryColor: 'gray',
  primaryShade: { light: 9, dark: 0 },
  defaultRadius: 'md',
  variantColorResolver,
  components: {
    Composer: Composer.extend({
      defaultProps: { radius: rem(28) },
      classNames: { root: classes.composer, section: classes.composerSection },
    }),
    Message: Message.extend({
      defaultProps: {
        radius: rem(22),
        timeDisplay: 'never',
      },
      classNames: {
        root: classes.message,
        markdown: classes.markdown,
        tool: classes.tool,
        reasoning: classes.reasoning,
      },
      vars: () => ({
        root: {
          '--message-own-bg':
            'light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-5))',
          '--message-own-color': 'var(--mantine-color-text)',
        },
      }),
    }),
    MessageActions: MessageActions.extend({ defaultProps: { display: 'bar' } }),
    // A step of a tool is a line of the answer
    MessageParts: MessageParts.extend({ defaultProps: { toolVariant: 'plain' } }),
    MessageList: MessageList.extend({
      defaultProps: { dividers: 'none' },
      classNames: { list: classes.column, emptyState: classes.empty },
    }),
    ConversationList: ConversationList.extend({
      defaultProps: { withAvatar: false, withPreview: false },
      vars: () => ({
        root: {
          '--conversation-list-active-bg':
            'light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-5))',
          '--conversation-list-active-border':
            'light-dark(var(--mantine-color-gray-7), var(--mantine-color-dark-1))',
        },
      }),
    }),
  },
});

/** Mantine's dimmed text is below 4.5:1 on these grays, and the focus ring follows the ink */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-text': 'var(--mantine-color-gray-9)',
    '--mantine-color-dimmed': 'var(--mantine-color-gray-7)',
    '--mantine-color-anchor': 'var(--mantine-color-gray-9)',
  },
  // With white as the filled shade Mantine derives a black tint for the light and subtle variants
  dark: {
    '--mantine-color-dimmed': 'var(--mantine-color-dark-2)',
    '--mantine-color-anchor': 'var(--mantine-color-dark-0)',
    '--mantine-color-gray-light': TINT,
    '--mantine-color-gray-light-hover': TINT_HOVER,
    '--mantine-primary-color-light': TINT,
    '--mantine-primary-color-light-hover': TINT_HOVER,
  },
});
