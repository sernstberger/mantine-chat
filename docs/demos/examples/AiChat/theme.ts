import {
  createTheme,
  type CSSVariablesResolver,
  type MantineColorsTuple,
  rem,
} from '@mantine/core';
import { Composer, ConversationList, Message, MessageList } from 'mantine-chat';
import classes from './AiChat.module.css';

/** Warm grays, in place of Mantine's cool ones */
const sand: MantineColorsTuple = [
  '#faf9f5',
  '#f2f0e8',
  '#e8e5da',
  '#d9d5c8',
  '#c2bdae',
  '#a39d8e',
  '#807a6c',
  '#5c574c',
  '#3d3a32',
  '#262420',
];

const dark: MantineColorsTuple = [
  '#d3d0c8',
  '#bdb9af',
  '#8c887e',
  '#6d695f',
  '#47443d',
  '#3c3934',
  '#31302b',
  '#262522',
  '#1f1e1b',
  '#171614',
];

const moss: MantineColorsTuple = [
  '#f1f6ef',
  '#e0eadc',
  '#c1d5ba',
  '#a0be96',
  '#84ab78',
  '#719e64',
  '#62905a',
  '#4d7a46',
  '#3f6a3a',
  '#2f562b',
];

const SERIF =
  "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, 'Times New Roman', serif";

/** The look of the whole app: a warm neutral palette, serif headings from the system and the settings of the chat components */
export const theme = createTheme({
  colors: { gray: sand, dark, moss },
  primaryColor: 'moss',
  // White text reads on both: Mantine's autoContrast looks at the light shade only
  primaryShade: { light: 8, dark: 7 },
  defaultRadius: 'md',
  headings: {
    fontFamily: SERIF,
    fontWeight: '500',
  },
  components: {
    Composer: Composer.extend({
      defaultProps: { radius: rem(20) },
      classNames: { root: classes.composer, section: classes.composerSection },
    }),
    Message: Message.extend({
      defaultProps: { radius: rem(18), withTime: false, actionsDisplay: 'bar' },
      classNames: {
        root: classes.message,
        actions: classes.actions,
        action: classes.action,
        toolTitle: classes.toolTitle,
        reasoning: classes.reasoning,
      },
      vars: () => ({
        root: {
          '--message-own-bg':
            'light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-5))',
          '--message-own-color': 'var(--mantine-color-text)',
          '--message-actions-space': '0rem',
        },
      }),
    }),
    MessageList: MessageList.extend({
      defaultProps: { withDateDividers: false },
      classNames: { list: classes.column, emptySection: classes.empty },
    }),
    ConversationList: ConversationList.extend({
      defaultProps: { withAvatar: false, withPreview: false },
      classNames: { body: classes.historyBody },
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

/** The page is paper, not white; Mantine's dimmed text is below 4.5:1 on it */
export const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-body': 'var(--mantine-color-gray-0)',
    '--mantine-color-text': 'var(--mantine-color-gray-9)',
    '--mantine-color-dimmed': 'var(--mantine-color-gray-7)',
  },
  dark: {
    '--mantine-color-dimmed': 'var(--mantine-color-dark-1)',
  },
});
