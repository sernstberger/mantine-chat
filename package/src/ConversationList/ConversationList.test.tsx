import { render, screen, tests, userEvent } from '@mantine-tests/core';
import {
  ActionIcon,
  Avatar,
  AvatarGroup,
  Badge,
  DirectionProvider,
  Menu,
  Persona,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { waitFor } from '@testing-library/react';
import React from 'react';
import type { ChatConversation } from '../types';
import {
  ConversationList,
  ConversationListProps,
  ConversationListRenderMenuPayload,
  ConversationListStylesNames,
} from './ConversationList';
import { itHasStaticVarsResolver } from '../../../test-utils/it-has-static-vars-resolver';
import { itSupportsAttributes } from '../../../test-utils/it-supports-attributes';

const conversations: ChatConversation[] = [
  {
    id: 'maya',
    title: 'Maya Chen',
    preview: 'See you at 10',
    lastMessageAt: '2025-11-13T09:48:00Z',
  },
  {
    id: 'team',
    title: 'Design team',
    preview: 'New mockups',
    unread: 3,
    participants: [
      { id: 'omar', name: 'Omar Haddad' },
      { id: 'priya', name: 'Priya Nair' },
    ],
  },
  { id: 'omar', title: 'Omar Haddad', unread: 120, muted: true },
];
const defaultProps: ConversationListProps = {
  conversations,
  timeZone: 'UTC',
  topSection: <input aria-label="Search" />,
};
const row = (name: RegExp) => screen.getByRole('button', { name });
const renderMenu = ({ conversation }: ConversationListRenderMenuPayload) => (
  <Menu.Item>Mute {conversation.title}</Menu.Item>
);
const menuOf = (title: string) =>
  screen.getByRole('button', { name: 'More actions', description: title });

describe('ConversationList', () => {
  tests.axe([
    <ConversationList {...defaultProps} defaultValue="maya" />,
    <ConversationList conversations={[]} />,
    <ConversationList {...defaultProps} renderMenu={renderMenu} />,
  ]);

  tests.itSupportsSystemProps<ConversationListProps, ConversationListStylesNames>({
    component: ConversationList,
    props: { ...defaultProps, renderMenu },
    styleProps: true,
    mod: true,
    withProps: true,
    id: true,
    extend: true,
    variant: true,
    size: true,
    classes: true,
    refType: HTMLDivElement,
    displayName: 'mantine-chat/ConversationList',
    stylesApiSelectors: [
      'root',
      'topSection',
      'list',
      'row',
      'item',
      'menuControl',
      'avatar',
      'body',
      'title',
      'time',
      'preview',
      'muted',
      'unread',
    ],
  });

  itSupportsAttributes({
    component: ConversationList,
    props: defaultProps,
    name: 'ConversationList',
    selector: 'item',
  });

  itHasStaticVarsResolver({ component: ConversationList });

  it('shows the title, preview, time, unread count and muted state of each row', () => {
    render(<ConversationList {...defaultProps} />);
    expect(row(/Maya Chen/)).toHaveTextContent('Maya ChenNov 13See you at 10');
    expect(row(/Design team/)).toHaveAccessibleName(expect.stringContaining('3 unread'));
    expect(row(/Design team/)).toHaveAttribute('data-unread', 'true');
    expect(row(/Omar Haddad/)).toHaveAttribute('data-muted', 'true');
    expect(row(/Omar Haddad/)).toHaveAccessibleName(expect.stringMatching(/Muted.*120 unread/));
    expect(row(/Omar Haddad/)).toHaveTextContent('99+');
    expect(screen.getByRole('group', { name: 'Conversations' })).toBeInTheDocument();
  });

  it('marks a conversation with unread and no count: no badge, and words for screen readers', () => {
    const { container } = render(
      <ConversationList conversations={[{ id: 'general', title: 'general', unread: true }]} />
    );
    expect(row(/general/)).toHaveAttribute('data-unread', 'true');
    expect(row(/general/)).toHaveAccessibleName('general Unread');
    expect(container.querySelector('.mantine-ConversationList-unread')).toBeNull();
  });

  it('shows mentions on the badge in place of the unread count, and says it in words', () => {
    const { container } = render(
      <ConversationList
        conversations={[
          { id: 'general', title: 'general', unread: true, mentions: 2 },
          { id: 'launch', title: 'launch', unread: 12, mentions: 1 },
          { id: 'random', title: 'random', unread: 4, mentions: 0 },
        ]}
        labels={{ hasUnread: 'Neu' }}
      />
    );
    const badges = container.querySelectorAll('.mantine-ConversationList-unread');
    expect(row(/general/)).toHaveAccessibleName('general 2 mentions');
    expect(row(/general/)).toHaveAttribute('data-unread', 'true');
    expect(badges[0]).toHaveTextContent(/^2$/);
    expect(badges[0]).toHaveAttribute('data-mentions', 'true');
    expect(row(/launch/)).toHaveAccessibleName('launch 1 mention');
    expect(badges[1]).toHaveTextContent(/^1$/);
    expect(row(/random/)).toHaveAccessibleName('random 4 unread');
    expect(badges[2]).not.toHaveAttribute('data-mentions');
  });

  it('takes the words for unread without a count and for mentions from labels', () => {
    render(
      <ConversationList
        conversations={[
          { id: 'general', title: 'general', unread: true },
          { id: 'launch', title: 'launch', mentions: 3 },
          { id: 'random', title: 'random', unread: false },
          { id: 'design', title: 'design', unread: 0 },
        ]}
        labels={{ hasUnread: 'Neu', mentions: (count) => `${count} Erwähnungen` }}
      />
    );
    expect(row(/general/)).toHaveAccessibleName('general Neu');
    expect(row(/launch/)).toHaveAccessibleName('launch 3 Erwähnungen');
    expect(row(/launch/)).toHaveAttribute('data-unread', 'true');
    expect(row(/random/)).toHaveAccessibleName('random');
    expect(row(/random/)).not.toHaveAttribute('data-unread');
    expect(row(/design/)).not.toHaveAttribute('data-unread');
  });

  it('names a row by its title, not by the initials in its avatar', () => {
    render(<ConversationList {...defaultProps} />);
    expect(row(/Maya Chen/)).toHaveAccessibleName(expect.stringMatching(/^Maya Chen/));

    const participants = ['Omar Haddad', 'Priya Nair'].map((name) => ({ id: name, name }));
    render(
      <ConversationList conversations={[{ id: 'group', title: 'Launch crew', participants }]} />
    );
    expect(row(/Launch crew/)).toHaveAccessibleName('Launch crew');
  });

  it('passes avatarProps to the avatar of each row and to each avatar of a group', () => {
    const participants = ['Omar Haddad', 'Priya Nair'].map((name) => ({ id: name, name }));
    const { container } = render(
      <ConversationList
        conversations={[
          { id: 'maya', title: 'Maya Chen' },
          { id: 'group', title: 'Launch crew', participants },
        ]}
        avatarProps={{ className: 'own-avatar', allowedInitialsColors: ['teal'] }}
      />
    );
    expect(container.querySelectorAll('.own-avatar')).toHaveLength(3);
  });

  it('shows the draft of a conversation instead of its preview, marked with a word', () => {
    const { container, rerender } = render(
      <ConversationList
        conversations={[
          { id: 'maya', title: 'Maya Chen', preview: 'See you at 10', draft: 'Running late' },
          { id: 'omar', title: 'Omar Haddad', preview: 'Thanks!', draft: '' },
        ]}
      />
    );
    expect(row(/Maya Chen/)).toHaveTextContent('Draft: Running late');
    expect(row(/Maya Chen/)).not.toHaveTextContent('See you at 10');
    expect(row(/Maya Chen/)).toHaveAttribute('data-draft', 'true');
    expect(container.querySelector('.mantine-ConversationList-draft')).toHaveTextContent('Draft:');
    expect(row(/Omar Haddad/)).toHaveTextContent('Thanks!');
    expect(row(/Omar Haddad/)).not.toHaveAttribute('data-draft');

    rerender(
      <ConversationList
        conversations={[{ id: 'maya', title: 'Maya Chen', draft: 'Bin spät dran' }]}
        labels={{ draft: 'Entwurf:' }}
      />
    );
    expect(row(/Maya Chen/)).toHaveTextContent('Entwurf: Bin spät dran');
  });

  it('shows the presence of a conversation on its avatar and reads it in words', () => {
    const { container } = render(
      <ConversationList
        conversations={[
          { id: 'maya', title: 'Maya Chen', presence: 'available' },
          { id: 'omar', title: 'Omar Haddad', presence: 'away' },
          { id: 'sam', title: 'Sam Rivera' },
        ]}
        labels={{ presence: { available: 'Online' } }}
      />
    );
    expect(row(/Maya Chen/)).toHaveAccessibleName(expect.stringContaining('Online'));
    expect(row(/Omar Haddad/)).toHaveAccessibleName(expect.stringContaining('Away'));
    expect(container.querySelectorAll('.mantine-Persona-presence')).toHaveLength(2);
  });

  it('shows the first two participants of a group as its avatar, unless it has an image', () => {
    const participants = ['Omar Haddad', 'Priya Nair', 'Lena Vogel'].map((name) => ({
      id: name,
      name,
    }));
    const group: ChatConversation = { id: 'group', title: 'Design team', participants };
    const { container, rerender } = render(<ConversationList conversations={[group]} />);
    const avatar = () => container.querySelector('.mantine-ConversationList-avatar')!;
    expect(avatar()).toHaveClass('mantine-AvatarGroup-group');
    expect(avatar()).toHaveTextContent('OP');
    expect(row(/Design team/)).toHaveAttribute('data-group', 'true');

    rerender(<ConversationList conversations={[{ ...group, avatar: '/team.png' }]} />);
    expect(avatar()).not.toHaveClass('mantine-AvatarGroup-group');

    rerender(
      <ConversationList conversations={[{ ...group, participants: participants.slice(0, 1) }]} />
    );
    expect(avatar()).toHaveTextContent('DT');
    expect(row(/Design team/)).not.toHaveAttribute('data-group');
  });

  it('opens a conversation on click, uncontrolled', async () => {
    const onChange = jest.fn();
    render(<ConversationList {...defaultProps} defaultValue="maya" onChange={onChange} />);
    expect(row(/Maya Chen/)).toHaveAttribute('aria-current', 'true');
    await userEvent.click(row(/Design team/));
    expect(onChange).toHaveBeenCalledWith('team');
    expect(row(/Design team/)).toHaveAttribute('aria-current', 'true');
    expect(row(/Design team/)).toHaveAttribute('data-active', 'true');
    expect(row(/Maya Chen/)).not.toHaveAttribute('aria-current');
  });

  it('is controlled with value, and works without onChange', async () => {
    render(<ConversationList {...defaultProps} value="maya" />);
    await userEvent.click(row(/Design team/));
    expect(row(/Maya Chen/)).toHaveAttribute('aria-current', 'true');
  });

  it('is one tab stop: the open conversation, or the first one', async () => {
    const { rerender } = render(<ConversationList conversations={conversations} />);
    await userEvent.tab();
    expect(row(/Maya Chen/)).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();

    rerender(<ConversationList conversations={conversations} value="team" />);
    await userEvent.tab();
    expect(row(/Design team/)).toHaveFocus();

    await userEvent.tab();
    rerender(<ConversationList conversations={conversations} value="gone" />);
    expect(row(/Maya Chen/)).toHaveAttribute('tabindex', '0');
  });

  it('keeps the tab stop on the row the arrow keys moved to, until focus leaves the list', async () => {
    render(
      <>
        <ConversationList conversations={conversations} />
        <button type="button">After</button>
      </>
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(row(/Design team/)).toHaveAttribute('tabindex', '0');
    expect(row(/Maya Chen/)).toHaveAttribute('tabindex', '-1');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    expect(row(/Maya Chen/)).toHaveAttribute('tabindex', '0');
    await userEvent.tab({ shift: true });
    expect(row(/Maya Chen/)).toHaveFocus();
  });

  it('moves between rows with the arrow keys, Home and End, and opens with Enter', async () => {
    const onChange = jest.fn();
    render(<ConversationList conversations={conversations} onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(row(/Design team/)).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{End}');
    expect(row(/Omar Haddad/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(row(/Omar Haddad/)).toHaveFocus();
    await userEvent.keyboard('{Home}{ArrowUp}');
    expect(row(/Maya Chen/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenCalledWith('team');
  });

  describe('row menu', () => {
    it('has no menu button without renderMenu, or in a row it returns nothing for', () => {
      const { rerender } = render(<ConversationList conversations={conversations} />);
      expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();

      rerender(
        <ConversationList
          conversations={conversations}
          renderMenu={(payload) => payload.conversation.id === 'team' && renderMenu(payload)}
        />
      );
      expect(screen.getAllByRole('button', { name: 'More actions' })).toEqual([
        menuOf('Design team'),
      ]);
      expect(row(/Design team/).parentElement).toHaveAttribute('data-with-menu', 'true');
      expect(row(/Maya Chen/).parentElement).not.toHaveAttribute('data-with-menu');
    });

    it('opens a menu with the items of that conversation, without opening the conversation', async () => {
      const onChange = jest.fn();
      const onMute = jest.fn();
      render(
        <ConversationList
          conversations={conversations}
          onChange={onChange}
          renderMenu={({ conversation }) => (
            <Menu.Item onClick={() => onMute(conversation.id)}>Mute</Menu.Item>
          )}
        />
      );
      expect(menuOf('Design team')).toHaveAttribute('aria-haspopup', 'menu');
      await userEvent.click(menuOf('Design team'));
      expect(menuOf('Design team')).toHaveAttribute('aria-expanded', 'true');
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Mute' }));
      expect(onMute).toHaveBeenCalledWith('team');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('is in the one tab stop of the list: Arrow Right moves from a row to its menu button, Arrow Left back', async () => {
      render(
        <>
          <ConversationList conversations={conversations} renderMenu={renderMenu} />
          <button type="button">After</button>
        </>
      );
      screen
        .getAllByRole('button', { name: 'More actions' })
        .forEach((button) => expect(button).toHaveAttribute('tabindex', '-1'));
      await userEvent.tab();
      expect(row(/Maya Chen/)).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(row(/Design team/)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      expect(menuOf('Design team')).toHaveFocus();
      expect(row(/Design team/)).toHaveAttribute('tabindex', '0');
      await userEvent.keyboard('{ArrowRight}');
      expect(menuOf('Design team')).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(row(/Design team/)).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(row(/Design team/)).toHaveFocus();
      await userEvent.keyboard('{End}');
      expect(row(/Omar Haddad/)).toHaveFocus();
      await userEvent.keyboard('{Home}');
      expect(row(/Maya Chen/)).toHaveFocus();
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
      await userEvent.tab({ shift: true });
      expect(row(/Maya Chen/)).toHaveFocus();
    });

    it('moves from a menu button to the rows around it with Arrow Up, Arrow Down, Home and End', async () => {
      render(<ConversationList conversations={conversations} renderMenu={renderMenu} />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}{ArrowRight}{ArrowDown}');
      expect(row(/Omar Haddad/)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}{ArrowUp}');
      expect(row(/Design team/)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}{Home}');
      expect(row(/Maya Chen/)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}{End}');
      expect(row(/Omar Haddad/)).toHaveFocus();
    });

    it('leaves the list with Tab from a menu button, and Shift+Tab goes back to its row', async () => {
      render(
        <>
          <ConversationList conversations={conversations} renderMenu={renderMenu} />
          <button type="button">After</button>
        </>
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.tab({ shift: true });
      expect(row(/Maya Chen/)).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.tab();
      expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    });

    it('does nothing with Arrow Right on a row without a menu', async () => {
      render(
        <ConversationList
          conversations={conversations}
          renderMenu={({ conversation: { id } }) => id === 'team' && <Menu.Item>Mute</Menu.Item>}
        />
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      expect(row(/Maya Chen/)).toHaveFocus();
    });

    it('swaps the two arrows in a right-to-left page', async () => {
      render(
        <DirectionProvider initialDirection="rtl" detectDirection={false}>
          <ConversationList conversations={conversations} renderMenu={renderMenu} />
        </DirectionProvider>
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      expect(row(/Maya Chen/)).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(menuOf('Maya Chen')).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(menuOf('Maya Chen')).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      expect(row(/Maya Chen/)).toHaveFocus();
    });

    it('leaves the arrows to the menu while it is open', async () => {
      render(<ConversationList conversations={conversations} renderMenu={renderMenu} />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}{Enter}');
      const item = await screen.findByRole('menuitem', { name: 'Mute Maya Chen' });
      await waitFor(() =>
        expect(screen.getByRole('menu')).toContainElement(document.activeElement as HTMLElement)
      );
      await userEvent.keyboard('{ArrowDown}');
      expect(item).toHaveFocus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(item).toHaveFocus();
    });

    it('opens with Enter, and Escape closes it and returns focus to its button', async () => {
      render(<ConversationList conversations={conversations} renderMenu={renderMenu} />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      await userEvent.keyboard('{Enter}');
      expect(await screen.findByRole('menuitem', { name: 'Mute Maya Chen' })).toBeInTheDocument();
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
      expect(menuOf('Maya Chen')).toHaveFocus();
    });

    it('takes its label from labels, and menuProps for the Menu', async () => {
      const onOpen = jest.fn();
      render(
        <ConversationList
          conversations={conversations}
          renderMenu={renderMenu}
          labels={{ menu: 'Mehr' }}
          menuProps={{ onOpen }}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: 'Mehr', description: 'Maya Chen' }));
      expect(onOpen).toHaveBeenCalled();
    });

    it('passes unstyled to the menu button', () => {
      const { container } = render(
        <ConversationList conversations={conversations} renderMenu={renderMenu} unstyled />
      );
      expect(container.querySelector('.mantine-ConversationList-menuControl')).not.toHaveClass(
        ActionIcon.classes.root
      );
    });
  });

  it('renders topSection above the list, only when set', () => {
    const { container, rerender } = render(<ConversationList {...defaultProps} />);
    expect(container.querySelector('.mantine-ConversationList-topSection')).toContainElement(
      screen.getByRole('textbox', { name: 'Search' })
    );
    rerender(<ConversationList conversations={conversations} />);
    expect(container.querySelector('.mantine-ConversationList-topSection')).toBeNull();
  });

  it('says when there are no conversations, and takes labels', () => {
    const { rerender } = render(<ConversationList conversations={[]} />);
    expect(screen.getByText('No conversations')).toBeInTheDocument();
    rerender(
      <ConversationList
        conversations={conversations}
        labels={{ list: 'Chats', muted: 'Silenced', unread: (count) => `${count} new` }}
      />
    );
    expect(screen.getByRole('group', { name: 'Chats' })).toBeInTheDocument();
    expect(row(/Omar Haddad/)).toHaveAccessibleName(expect.stringMatching(/Silenced.*120 new/));
    expect(screen.queryByText('No conversations')).not.toBeInTheDocument();
  });

  it('shows emptyState in place of labels.empty', () => {
    render(<ConversationList conversations={[]} emptyState={<strong>No chats match</strong>} />);
    expect(screen.getByText('No chats match').parentElement).toHaveClass(
      'mantine-ConversationList-empty'
    );
    expect(screen.queryByText('No conversations')).not.toBeInTheDocument();
  });

  it('hands the payload of a conversation to renderConversation and renderMenu, typed', () => {
    const rows: ChatConversation<{ pinned: boolean }>[] = [
      { id: 'maya', title: 'Maya Chen', payload: { pinned: true } },
    ];
    render(
      <ConversationList<{ pinned: boolean }>
        conversations={rows}
        renderConversation={({ conversation }) => `${conversation.payload?.pinned}`}
        renderMenu={({ conversation }) => (
          <Menu.Item>{`${conversation.payload?.pinned}`}</Menu.Item>
        )}
      />
    );
    expect(row(/true/)).toBeInTheDocument();
  });

  it('formats times in the locale and time zone', () => {
    render(<ConversationList conversations={conversations} locale="de" timeZone="UTC" />);
    expect(row(/Maya Chen/)).toHaveTextContent('13. Nov');
  });

  it('shows a conversation whose lastMessageAt is not a date, without a time', () => {
    const { container } = render(
      <ConversationList conversations={[{ ...conversations[0], lastMessageAt: 'not a date' }]} />
    );
    expect(row(/Maya Chen/)).toHaveTextContent('Maya ChenSee you at 10');
    expect(container.querySelector('.mantine-ConversationList-time')).not.toBeInTheDocument();
  });

  it('sets the radius and active color variables', () => {
    const { container, rerender } = render(<ConversationList {...defaultProps} />);
    const root = () => container.querySelector<HTMLElement>('.mantine-ConversationList-root')!;
    expect(root().style.getPropertyValue('--conversation-list-radius')).toBe('');
    expect(root().style.getPropertyValue('--conversation-list-active-bg')).toBe('');
    expect(root().style.getPropertyValue('--conversation-list-active-border')).toBe('');
    rerender(<ConversationList {...defaultProps} radius="xs" color="teal" />);
    expect(root().style.getPropertyValue('--conversation-list-radius')).toBe(
      'var(--mantine-radius-xs)'
    );
    expect(root().style.getPropertyValue('--conversation-list-active-bg')).toBe(
      'var(--mantine-color-teal-light)'
    );
    expect(root().style.getPropertyValue('--conversation-list-active-border')).toBe(
      'var(--mantine-color-teal-filled)'
    );
  });

  it('passes unstyled to its parts', () => {
    const { container } = render(<ConversationList {...defaultProps} unstyled />);
    expect(container.querySelector('.mantine-AvatarGroup-group')).not.toHaveClass(
      AvatarGroup.classes.group
    );
    for (const Component of [UnstyledButton, Avatar, Persona, Text, Badge]) {
      const elements = container.querySelectorAll(
        `.mantine-${Component.displayName!.split('/').pop()}-root`
      );
      expect(elements.length).toBeGreaterThan(0);
      elements.forEach((element) => expect(element).not.toHaveClass(Component.classes.root));
    }
  });

  describe('sections', () => {
    const [maya, team, omar] = conversations;
    const sections: ConversationListProps['conversations'] = [
      { id: 'pinned', group: 'Pinned', items: [maya] },
      { id: 'direct', group: 'Direct messages', items: [team, omar] },
    ];
    const section = (name: string) => screen.getByRole('group', { name });

    tests.axe([<ConversationList conversations={sections} renderMenu={renderMenu} />]);

    it('shows the rows of each group under its heading, in a group named by the heading', () => {
      const { container } = render(<ConversationList conversations={sections} />);
      expect(section('Pinned')).toContainElement(row(/Maya Chen/));
      expect(section('Pinned')).not.toContainElement(row(/Design team/));
      expect(section('Direct messages')).toContainElement(row(/Design team/));
      expect(section('Direct messages')).toContainElement(row(/Omar Haddad/));
      expect(screen.getByRole('group', { name: 'Conversations' })).toContainElement(
        section('Pinned')
      );
      expect(container.querySelectorAll('.mantine-ConversationList-group')).toHaveLength(2);
      expect(container.querySelector('.mantine-ConversationList-groupLabel')).toHaveTextContent(
        'Pinned'
      );
    });

    it('has headings that are not rows: no button, no tab stop', async () => {
      render(<ConversationList conversations={sections} />);
      const heading = screen.getByText('Pinned');
      expect(heading.closest('button')).toBeNull();
      expect(heading).not.toHaveAttribute('tabindex');
      expect(screen.getAllByRole('button')).toHaveLength(3);
    });

    it('is one tab stop, and the arrow keys, Home and End run across groups', async () => {
      render(<ConversationList conversations={sections} defaultValue="team" />);
      await userEvent.tab();
      expect(row(/Design team/)).toHaveFocus();
      await userEvent.keyboard('{ArrowUp}');
      expect(row(/Maya Chen/)).toHaveFocus();
      await userEvent.keyboard('{End}');
      expect(row(/Omar Haddad/)).toHaveFocus();
      await userEvent.keyboard('{Home}{ArrowDown}');
      expect(row(/Design team/)).toHaveFocus();
      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it('opens a row in a group, and puts the first tab stop on the first row of the first group', async () => {
      const onChange = jest.fn();
      render(<ConversationList conversations={sections} onChange={onChange} />);
      expect(row(/Maya Chen/)).toHaveAttribute('tabindex', '0');
      await userEvent.click(row(/Omar Haddad/));
      expect(onChange).toHaveBeenCalledWith('omar');
      expect(row(/Omar Haddad/)).toHaveAttribute('aria-current', 'true');
    });

    it('takes rows and groups together, in the order given', () => {
      render(
        <ConversationList
          conversations={[maya, { id: 'teams', group: 'Teams', items: [team] }, omar]}
        />
      );
      expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
        expect.stringContaining('Maya Chen'),
        expect.stringContaining('Design team'),
        expect.stringContaining('Omar Haddad'),
      ]);
      expect(section('Teams')).not.toContainElement(row(/Maya Chen/));
    });

    it('takes any content as a heading', () => {
      render(
        <ConversationList
          conversations={[{ id: 'starred', group: <em>Starred chats</em>, items: [maya] }]}
        />
      );
      expect(section('Starred chats')).toContainElement(row(/Maya Chen/));
    });

    it('leaves out a group with no rows, and says when no group has any', () => {
      const { rerender } = render(
        <ConversationList
          conversations={[
            { id: 'pinned', group: 'Pinned', items: [] },
            { id: 'direct', group: 'Direct messages', items: [omar] },
          ]}
        />
      );
      expect(screen.queryByText('Pinned')).not.toBeInTheDocument();
      expect(screen.queryByText('No conversations')).not.toBeInTheDocument();

      rerender(<ConversationList conversations={[{ id: 'pinned', group: 'Pinned', items: [] }]} />);
      expect(screen.queryByText('Pinned')).not.toBeInTheDocument();
      expect(screen.getByText('No conversations')).toBeInTheDocument();
    });
  });

  describe('renderConversation', () => {
    const renderConversation: ConversationListProps['renderConversation'] = ({
      conversation,
      selected,
    }) => (
      <span data-testid={conversation.id}>
        # {conversation.title}
        {selected && ' (open)'}
      </span>
    );

    tests.axe([
      <ConversationList
        conversations={conversations}
        renderConversation={renderConversation}
        renderMenu={renderMenu}
        defaultValue="maya"
      />,
    ]);

    it('puts its content in the row in place of the avatar, title, preview and status', () => {
      const { container } = render(
        <ConversationList {...defaultProps} renderConversation={renderConversation} />
      );
      expect(row(/Maya Chen/)).toHaveTextContent(/^# Maya Chen$/);
      expect(row(/Design team/)).toHaveAccessibleName('# Design team');
      expect(container.querySelector('.mantine-ConversationList-avatar')).toBeNull();
      expect(container.querySelector('.mantine-ConversationList-body')).toBeNull();
    });

    it('says which row is open, and the row still opens, moves with the arrow keys and keeps its state attributes', async () => {
      const onChange = jest.fn();
      render(
        <ConversationList
          conversations={conversations}
          renderConversation={renderConversation}
          defaultValue="maya"
          onChange={onChange}
        />
      );
      expect(row(/Maya Chen/)).toHaveTextContent('# Maya Chen (open)');
      expect(row(/Maya Chen/)).toHaveAttribute('aria-current', 'true');
      expect(row(/Design team/)).toHaveAttribute('data-unread', 'true');
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(onChange).toHaveBeenCalledWith('team');
      expect(row(/Design team/)).toHaveTextContent('# Design team (open)');
    });

    it('keeps the row menu, described by the row', async () => {
      render(
        <ConversationList
          conversations={conversations}
          renderConversation={renderConversation}
          renderMenu={renderMenu}
        />
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowRight}');
      expect(
        screen.getByRole('button', { name: 'More actions', description: '# Maya Chen' })
      ).toHaveFocus();
    });
  });

  describe('smaller rows', () => {
    const avatars = (container: HTMLElement) =>
      container.querySelectorAll('.mantine-ConversationList-avatar');
    const draft: ChatConversation = { id: 'lena', title: 'Lena', draft: 'Running late' };

    tests.axe([
      <ConversationList
        conversations={[{ ...conversations[1], leftSection: <span aria-hidden>#</span> }]}
        withAvatar={false}
        withPreview={false}
        renderMenu={renderMenu}
      />,
    ]);

    it('shows no avatars with withAvatar={false}', () => {
      const { container, rerender } = render(<ConversationList {...defaultProps} />);
      expect(avatars(container)).toHaveLength(3);
      rerender(<ConversationList {...defaultProps} withAvatar={false} />);
      expect(avatars(container)).toHaveLength(0);
      expect(row(/Design team/)).not.toHaveAttribute('data-group');
      expect(row(/Maya Chen/)).toHaveTextContent('Maya ChenNov 13See you at 10');
    });

    it('shows the leftSection of a conversation in place of its avatar, with or without avatars', () => {
      const hash = <span data-testid="hash">#</span>;
      const list = [{ ...conversations[1], leftSection: hash }, conversations[0]];
      const { container, rerender } = render(<ConversationList conversations={list} />);
      expect(row(/Design team/)).toContainElement(screen.getByTestId('hash'));
      expect(screen.getByTestId('hash').parentElement).toHaveClass(
        'mantine-ConversationList-leftSection'
      );
      expect(row(/Design team/)).not.toHaveAttribute('data-group');
      expect(avatars(container)).toHaveLength(1);

      rerender(<ConversationList conversations={list} withAvatar={false} />);
      expect(row(/Design team/)).toContainElement(screen.getByTestId('hash'));
      expect(avatars(container)).toHaveLength(0);
    });

    it('shows one-line rows with withPreview={false}: no preview, time or draft, and the status stays', () => {
      const { container } = render(
        <ConversationList
          conversations={[...conversations, draft]}
          withAvatar={false}
          withPreview={false}
        />
      );
      expect(row(/Maya Chen/)).toHaveTextContent(/^Maya Chen$/);
      expect(row(/Lena/)).toHaveTextContent(/^Lena$/);
      expect(container.querySelector('.mantine-ConversationList-preview')).toBeNull();
      expect(container.querySelector('.mantine-ConversationList-time')).toBeNull();
      expect(row(/Omar Haddad/)).toHaveAccessibleName(expect.stringMatching(/Muted.*120 unread/));
      expect(row(/Maya Chen/)).toHaveAttribute('data-compact', 'true');
    });

    it('keeps two-line rows by default', () => {
      render(<ConversationList conversations={conversations} />);
      expect(row(/Maya Chen/)).not.toHaveAttribute('data-compact');
    });
  });
});
