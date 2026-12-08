import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { act } from '@testing-library/react';
import React from 'react';
import { formatShortDate } from '../index';
import type { ChatConversation } from '../types';
import { ConversationList, ConversationListProps } from './ConversationList';

const maya: ChatConversation = { id: 'maya', title: 'Maya Chen', preview: 'See you at 10' };
const team: ChatConversation = { id: 'team', title: 'Design team', unread: 3 };
const omar: ChatConversation = { id: 'omar', title: 'Omar Haddad' };
const lounge: ChatConversation = { id: 'lounge', title: 'Lounge', disabled: true };
const row = (name: RegExp) => screen.getByRole('button', { name });
const badge = () => document.querySelector<HTMLElement>('.mantine-ConversationList-unread')!;

describe('ConversationList rows', () => {
  describe('collapsible groups', () => {
    const groups: ConversationListProps['conversations'] = [
      { id: 'pinned', group: 'Pinned', items: [maya], collapsible: true },
      { id: 'direct', group: 'Direct messages', items: [team, omar] },
    ];
    const heading = () => screen.getByRole('button', { name: 'Pinned' });

    tests.axe([
      <ConversationList conversations={groups} />,
      <ConversationList conversations={groups} collapsedGroups={['pinned']} />,
    ]);

    it('makes the heading of a collapsible group a button that says whether the rows show', () => {
      const { container, rerender } = render(<ConversationList conversations={groups} />);
      expect(heading()).toHaveAttribute('aria-expanded', 'true');
      expect(heading()).toHaveClass('mantine-ConversationList-groupLabel');
      expect(heading()).not.toHaveAttribute('data-collapsed');
      expect(container.querySelector('.mantine-ConversationList-groupChevron')).toHaveAttribute(
        'aria-hidden',
        'true'
      );
      expect(screen.getByRole('group', { name: 'Pinned' })).toContainElement(row(/Maya Chen/));
      expect(screen.getByText('Direct messages').closest('button')).toBeNull();

      rerender(<ConversationList conversations={groups} collapsedGroups={['pinned', 'direct']} />);
      expect(heading()).toHaveAttribute('aria-expanded', 'false');
      expect(heading()).toHaveAttribute('data-collapsed', 'true');
      expect(screen.queryByRole('button', { name: /Maya Chen/ })).not.toBeInTheDocument();
      expect(row(/Design team/)).toBeInTheDocument();
    });

    it('calls onCollapsedGroupsChange when the heading is pressed, and keeps the state itself without collapsedGroups', async () => {
      const onCollapsedGroupsChange = jest.fn();
      const { rerender } = render(
        <ConversationList
          conversations={groups}
          collapsedGroups={['other']}
          onCollapsedGroupsChange={onCollapsedGroupsChange}
        />
      );
      await userEvent.click(heading());
      expect(onCollapsedGroupsChange).toHaveBeenLastCalledWith(['other', 'pinned']);
      expect(heading()).toHaveAttribute('aria-expanded', 'true');

      rerender(
        <ConversationList
          conversations={groups}
          collapsedGroups={['other', 'pinned']}
          onCollapsedGroupsChange={onCollapsedGroupsChange}
        />
      );
      act(() => heading().focus());
      await userEvent.keyboard('{Enter}');
      expect(onCollapsedGroupsChange).toHaveBeenLastCalledWith(['other']);

      rerender(
        <ConversationList
          key="uncontrolled"
          conversations={groups}
          defaultCollapsedGroups={['pinned']}
        />
      );
      expect(heading()).toHaveAttribute('aria-expanded', 'false');
      await userEvent.click(heading());
      expect(heading()).toHaveAttribute('aria-expanded', 'true');
      await userEvent.click(heading());
      expect(heading()).toHaveAttribute('aria-expanded', 'false');
    });

    it('keeps the open conversation of a collapsed group in view', () => {
      render(
        <ConversationList
          conversations={[
            { id: 'chats', group: 'Chats', items: [maya, team, omar], collapsible: true },
          ]}
          collapsedGroups={['chats']}
          value="team"
        />
      );
      expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
        'Chats',
        expect.stringContaining('Design team'),
      ]);
    });

    it('has the headings in the one tab stop and the arrow keys of the list', async () => {
      render(<ConversationList conversations={groups} defaultCollapsedGroups={['pinned']} />);
      expect(heading()).toHaveAttribute('tabindex', '0');
      expect(row(/Design team/)).toHaveAttribute('tabindex', '-1');

      await userEvent.tab();
      expect(heading()).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(row(/Design team/)).toHaveFocus();
      expect(row(/Design team/)).toHaveAttribute('tabindex', '0');
      expect(heading()).toHaveAttribute('tabindex', '-1');
      await userEvent.keyboard('{Home}');
      expect(heading()).toHaveFocus();
      expect(heading()).toHaveAttribute('tabindex', '0');
      await userEvent.tab();
      expect(document.body).toHaveFocus();
    });

    it('puts the tab stop on the open conversation rather than on a heading', () => {
      render(<ConversationList conversations={groups} value="omar" />);
      expect(heading()).toHaveAttribute('tabindex', '-1');
      expect(row(/Omar Haddad/)).toHaveAttribute('tabindex', '0');
    });
  });

  describe('disabled rows', () => {
    const rows = [maya, lounge, omar];

    tests.axe([<ConversationList conversations={rows} />]);

    it('renders a disabled row that cannot be opened, controlled or not', async () => {
      const onChange = jest.fn();
      const { rerender } = render(<ConversationList conversations={rows} onChange={onChange} />);
      expect(row(/Lounge/)).toHaveAttribute('aria-disabled', 'true');
      expect(row(/Lounge/)).toHaveAttribute('data-disabled', 'true');
      expect(row(/Maya Chen/)).not.toHaveAttribute('aria-disabled');

      await userEvent.click(row(/Lounge/));
      expect(onChange).not.toHaveBeenCalled();
      expect(row(/Lounge/)).not.toHaveAttribute('aria-current');

      rerender(<ConversationList conversations={rows} value="maya" onChange={onChange} />);
      act(() => row(/Lounge/).focus());
      await userEvent.keyboard('{Enter}');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('stays in the arrow keys of the list', async () => {
      render(<ConversationList conversations={rows} />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(row(/Lounge/)).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      expect(row(/Omar Haddad/)).toHaveFocus();
    });
  });

  it('takes any content as the preview of a row', () => {
    render(
      <ConversationList
        conversations={[{ ...maya, preview: <span data-testid="ticks">Read: See you at 10</span> }]}
      />
    );
    expect(document.querySelector('.mantine-ConversationList-preview')).toContainElement(
      screen.getByTestId('ticks')
    );
  });

  it('shows the rightSection of a conversation at the end of its row, only when set', () => {
    const { container } = render(
      <ConversationList conversations={[{ ...lounge, rightSection: '3 in voice' }, maya]} />
    );
    const sections = container.querySelectorAll('.mantine-ConversationList-rightSection');
    expect(sections).toHaveLength(1);
    expect(row(/Lounge/).lastElementChild).toBe(sections[0]);
    expect(sections[0]).toHaveTextContent('3 in voice');
  });

  describe('unread count', () => {
    it('takes its text color from the contrast color of the primary color', () => {
      render(<ConversationList conversations={[team]} />);
      expect(badge().style.getPropertyValue('--badge-bg')).toBe('var(--mantine-color-blue-8)');
      expect(badge().style.getPropertyValue('--badge-color')).toBe(
        'var(--mantine-primary-color-contrast)'
      );
    });

    it('picks black or white text for a color of its own, and white on the gray of a muted row', () => {
      const { rerender } = render(<ConversationList conversations={[team]} color="yellow.3" />);
      expect(badge().style.getPropertyValue('--badge-bg')).toBe('var(--mantine-color-yellow-3)');
      expect(badge().style.getPropertyValue('--badge-color')).toBe('var(--mantine-color-black)');

      rerender(<ConversationList conversations={[team]} color="grape" />);
      expect(badge().style.getPropertyValue('--badge-bg')).toBe('var(--mantine-color-grape-8)');
      expect(badge().style.getPropertyValue('--badge-color')).toBe('var(--mantine-color-white)');

      rerender(<ConversationList conversations={[{ ...team, muted: true }]} />);
      expect(badge().style.getPropertyValue('--badge-bg')).toBe('var(--mantine-color-gray-7)');
      expect(badge().style.getPropertyValue('--badge-color')).toBe('var(--mantine-color-white)');
    });
  });

  it('exports the short date of the rows, for rows of your own', () => {
    jest.useFakeTimers().setSystemTime(new Date('2025-11-15T12:00:00Z'));
    const settings = { locale: 'en-US', timeZone: 'UTC' };
    expect(formatShortDate('2025-11-15T09:41:00Z', settings)).toBe('9:41 AM');
    expect(formatShortDate('2025-11-12T09:41:00Z', settings)).toBe('Wed');
    expect(formatShortDate('2025-11-03T09:41:00Z', settings)).toBe('Nov 3');
    expect(formatShortDate('nonsense', settings)).toBe('');
    jest.useRealTimers();
  });
});
