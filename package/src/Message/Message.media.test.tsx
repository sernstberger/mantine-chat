import { render, screen, tests } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import React from 'react';
import type { ChatFilePart, ChatFileTrack, ChatMessage } from '../types';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const image: ChatFilePart = {
  type: 'file',
  name: 'chart.png',
  url: '/chart.png',
  mediaType: 'image/png',
};
const audio: ChatFilePart = {
  type: 'file',
  name: 'voice.mp3',
  url: '/voice.mp3',
  mediaType: 'audio/mpeg',
};
const video: ChatFilePart = {
  type: 'file',
  name: 'clip.mp4',
  url: '/clip.mp4',
  mediaType: 'video/mp4',
};
const pdf: ChatFilePart = {
  type: 'file',
  name: 'plan.pdf',
  url: '/plan.pdf',
  mediaType: 'application/pdf',
  size: 2048,
};
const withParts = (...parts: ChatMessage['parts']): ChatMessage => ({
  id: '1',
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts,
});
const props: TestMessageProps = { message: withParts(image), timeZone: 'UTC' };

describe('Message media', () => {
  tests.axe([<TestMessage {...props} />, <TestMessage {...props} onMediaClick={() => {}} />]);

  it('has no accessibility violations with players', async () => {
    const { container } = render(
      <TestMessage {...props} message={withParts(audio, video)} onMediaClick={() => {}} />
    );
    // axe waits for media to load before it checks, and jsdom loads none
    const result = await axe(container, { preload: false, rules: { region: { enabled: false } } });
    expect(result.violations).toEqual([]);
  });

  it('shows an image as a link that opens it in a new tab, without onMediaClick', () => {
    render(<TestMessage {...props} />);
    expect(screen.getByRole('link', { name: 'chart.png' })).toHaveAttribute('href', '/chart.png');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows an image as a labeled button that calls onMediaClick with the part and the message', () => {
    const onMediaClick = jest.fn();
    render(<TestMessage {...props} onMediaClick={onMediaClick} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Open image chart.png' });
    expect(button).toHaveClass('mantine-Message-imageLink');
    expect(button.querySelector('img')).toHaveAttribute('src', '/chart.png');

    fireEvent.click(button);
    expect(onMediaClick).toHaveBeenCalledTimes(1);
    expect(onMediaClick).toHaveBeenCalledWith(props.message, image);
  });

  it('moves focus to the image that was pressed, so a viewer returns focus to it when it closes', () => {
    render(<TestMessage {...props} onMediaClick={() => {}} />);
    const button = screen.getByRole('button');
    // Safari does not focus a button on click; fireEvent does not either
    fireEvent.click(button);
    expect(button).toHaveFocus();
  });

  it('takes the label of the image button from labels', () => {
    render(
      <TestMessage
        {...props}
        onMediaClick={() => {}}
        labels={{ openImage: (name) => `Bild ${name} öffnen` }}
      />
    );
    expect(screen.getByRole('button', { name: 'Bild chart.png öffnen' })).toBeInTheDocument();
  });

  it('keeps other files as links with onMediaClick', () => {
    const file = { type: 'file', name: 'plan.pdf', url: '/plan.pdf' } as const;
    render(<TestMessage {...props} message={withParts(file)} onMediaClick={() => {}} />);
    expect(screen.getByRole('link', { name: 'plan.pdf' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps a PDF file a link without onMediaClick', () => {
    render(<TestMessage {...props} message={withParts(pdf)} />);
    expect(screen.getByRole('link', { name: 'plan.pdf 2 kB' })).toHaveAttribute(
      'href',
      '/plan.pdf'
    );
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows a PDF file as a button that calls onMediaClick and keeps focus, with a download link', async () => {
    const onMediaClick = jest.fn();
    const message = withParts(pdf);
    const { container } = render(
      <TestMessage {...props} message={message} onMediaClick={onMediaClick} />
    );
    const button = screen.getByRole('button', { name: 'Open file plan.pdf 2 kB' });
    expect(button).toHaveClass('mantine-Message-file');
    expect(button.parentElement).toHaveClass('mantine-Message-fileWrapper');

    fireEvent.click(button);
    expect(onMediaClick).toHaveBeenCalledTimes(1);
    expect(onMediaClick).toHaveBeenCalledWith(message, pdf);
    expect(button).toHaveFocus();

    const download = screen.getByRole('link', { name: 'Download plan.pdf' });
    expect(download).toHaveClass('mantine-Message-fileDownload');
    expect(download).toHaveAttribute('href', '/plan.pdf');
    expect(download).toHaveAttribute('download', 'plan.pdf');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect((await axe(container)).violations).toEqual([]);
  });

  it('takes the labels of the file button and its download link from labels', () => {
    render(
      <TestMessage
        {...props}
        message={withParts(pdf)}
        onMediaClick={() => {}}
        labels={{
          openFile: (name) => `${name} öffnen`,
          downloadFile: (name) => `${name} herunterladen`,
        }}
      />
    );
    expect(screen.getByRole('button', { name: 'plan.pdf öffnen 2 kB' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'plan.pdf herunterladen' })).toBeInTheDocument();
  });

  it('lets canOpenMedia decide which files onMediaClick shows', () => {
    const sheet = { ...pdf, name: 'costs.csv', url: '/costs.csv', mediaType: 'text/csv' };
    const onMediaClick = jest.fn();
    const message = withParts(image, video, pdf, sheet);
    render(
      <TestMessage
        {...props}
        message={message}
        onMediaClick={onMediaClick}
        canOpenMedia={(part) => part.mediaType === 'text/csv'}
      />
    );
    expect(screen.getByRole('link', { name: 'chart.png' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'plan.pdf 2 kB' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Open file costs.csv 2 kB' }));
    expect(onMediaClick).toHaveBeenCalledWith(message, sheet);
  });

  it('plays an audio file inline with the native player, labeled with its name', () => {
    const { container } = render(<TestMessage {...props} message={withParts(audio)} />);
    const player = container.querySelector('audio')!;
    expect(player).toHaveClass('mantine-Message-audio');
    expect(player).toHaveAttribute('src', '/voice.mp3');
    expect(player).toHaveAttribute('controls');
    expect(player).toHaveAttribute('preload', 'metadata');
    expect(player).toHaveAccessibleName('Audio: voice.mp3');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('plays a video file inline with the native player, labeled with its name', () => {
    const { container } = render(<TestMessage {...props} message={withParts(video)} />);
    const player = container.querySelector('video')!;
    expect(player).toHaveClass('mantine-Message-video');
    expect(player.parentElement).toHaveClass('mantine-Message-videoWrapper');
    expect(player).toHaveAttribute('src', '/clip.mp4');
    expect(player).toHaveAttribute('controls');
    expect(player).toHaveAttribute('preload', 'metadata');
    expect(player).toHaveAttribute('playsinline');
    expect(player).toHaveAccessibleName('Video: clip.mp4');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('adds a button to a video that pauses it and calls onMediaClick, and keeps focus', () => {
    const pause = jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const onMediaClick = jest.fn();
    const message = withParts(video);
    render(<TestMessage {...props} message={message} onMediaClick={onMediaClick} />);
    const button = screen.getByRole('button', { name: 'Open video clip.mp4' });
    expect(button).toHaveClass('mantine-Message-videoOpen');

    fireEvent.click(button);
    expect(pause).toHaveBeenCalledTimes(1);
    expect(onMediaClick).toHaveBeenCalledWith(message, video);
    expect(button).toHaveFocus();
    pause.mockRestore();
  });

  it('gives the players the text tracks of the file, for example captions', () => {
    const track: ChatFileTrack = {
      src: '/clip.en.vtt',
      kind: 'captions',
      srcLang: 'en',
      label: 'English',
    };
    const { container } = render(
      <TestMessage
        {...props}
        message={withParts({ ...audio, tracks: [track] }, { ...video, tracks: [track] })}
      />
    );

    for (const player of ['audio', 'video']) {
      const element = container.querySelector(`${player} > track`)!;
      expect(element).toHaveAttribute('src', '/clip.en.vtt');
      expect(element).toHaveAttribute('kind', 'captions');
      expect(element).toHaveAttribute('srclang', 'en');
      expect(element).toHaveAttribute('label', 'English');
    }

    expect(container.querySelectorAll('track')).toHaveLength(2);
  });

  it('adds no button to an audio file with onMediaClick', () => {
    render(<TestMessage {...props} message={withParts(audio)} onMediaClick={() => {}} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('takes the labels of the players and of the video button from labels', () => {
    const { container } = render(
      <TestMessage
        {...props}
        message={withParts(audio, video)}
        onMediaClick={() => {}}
        labels={{
          audio: (name) => `Ton: ${name}`,
          video: (name) => `Film: ${name}`,
          openVideo: (name) => `Film ${name} öffnen`,
        }}
      />
    );
    expect(container.querySelector('audio')).toHaveAccessibleName('Ton: voice.mp3');
    expect(container.querySelector('video')).toHaveAccessibleName('Film: clip.mp4');
    expect(screen.getByRole('button', { name: 'Film clip.mp4 öffnen' })).toBeInTheDocument();
  });

  it('lets renderPart swap the player of an audio file', () => {
    const { container } = render(
      <TestMessage
        {...props}
        message={withParts(audio, video)}
        renderPart={({ part }) =>
          part.type === 'file' && part.mediaType?.startsWith('audio/') ? (
            <button type="button">Play {part.name}</button>
          ) : undefined
        }
      />
    );
    expect(screen.getByRole('button', { name: 'Play voice.mp3' })).toBeInTheDocument();
    expect(container.querySelector('audio')).not.toBeInTheDocument();
    expect(container.querySelector('video')).toBeInTheDocument();
  });
});
