import { render, screen } from '@mantine-tests/core';
import React from 'react';
import type { ChatFilePart, ChatMessage } from '../types';
import { TestMessage } from '../../../test-utils/test-message';

const withFiles = (...parts: ChatFilePart[]): ChatMessage => ({
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts,
});

const spoofed = 'invoice‮fdp.exe';

describe('Message files break-it', () => {
  it('shows the name of a file without the characters that turn it around, so an .exe cannot pass for a .pdf', () => {
    const message = withFiles(
      { type: 'file', name: spoofed, mediaType: 'application/pdf', url: '/a' },
      { type: 'file', name: `photo⁧gnp.exe⁩`, mediaType: 'image/png', url: '/b' }
    );
    const { unmount } = render(<TestMessage message={message} timeZone="UTC" />);
    expect(screen.getByRole('link', { name: 'invoicefdp.exe' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'photognp.exe' })).toBeInTheDocument();
    unmount();

    render(<TestMessage message={message} timeZone="UTC" onMediaClick={jest.fn()} />);
    expect(screen.getByRole('link', { name: 'Download invoicefdp.exe' })).toHaveAttribute(
      'download',
      'invoicefdp.exe'
    );
    expect(screen.getByRole('button', { name: 'Open image photognp.exe' })).toBeInTheDocument();
  });

  it('shows no size for a file whose size from a server is null, not a number or below zero', () => {
    const sizes = [null, Number.NaN, -1, Infinity] as unknown as number[];
    render(
      <TestMessage
        message={withFiles(
          ...sizes.map((size, index) => ({
            type: 'file' as const,
            name: `f${index}.txt`,
            url: `/${index}`,
            size,
          }))
        )}
        timeZone="UTC"
      />
    );
    sizes.forEach((_, index) =>
      expect(screen.getByRole('link', { name: `f${index}.txt` })).toBeInTheDocument()
    );
  });
});
