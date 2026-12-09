import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';

const note = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
});

const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;
const list = (props: Partial<TestListProps>) => (
  <TestList messages={[note('a'), note('b')]} withSelection {...props} />
);

describe('MessageList state break-it', () => {
  it('drops a picked message that leaves the list, so a press no longer picks while none is picked', async () => {
    const view = render(list({ defaultSelectedIds: ['b'] }), { wrapper: MantineProvider });
    expect(screen.getByRole('article', { name: /^Selected/ })).toBe(item('b'));

    view.rerender(list({ messages: [note('a')], defaultSelectedIds: ['b'] }));
    await userEvent.click(item('a'));
    expect(screen.queryByRole('article', { name: /^Selected/ })).not.toBeInTheDocument();

    view.rerender(list({ defaultSelectedIds: ['b'] }));
    expect(screen.queryByRole('article', { name: /^Selected/ })).not.toBeInTheDocument();
  });

  it('calls onSelectionChange without the picked messages that leave the list', () => {
    const onSelectionChange = jest.fn();
    const view = render(list({ selectedIds: ['a', 'b'], onSelectionChange }), {
      wrapper: MantineProvider,
    });
    expect(onSelectionChange).not.toHaveBeenCalled();

    view.rerender(list({ messages: [note('a')], selectedIds: ['a', 'b'], onSelectionChange }));
    expect(onSelectionChange).toHaveBeenCalledWith(['a']);
  });
});
