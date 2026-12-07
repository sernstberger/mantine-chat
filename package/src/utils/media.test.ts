import type { ChatFilePart } from '../types';
import { isViewableFile, mediaKind } from './media';

const file = (mediaType?: string): ChatFilePart => ({
  type: 'file',
  name: 'file',
  url: '/file',
  mediaType,
});

describe('mediaKind', () => {
  it('reads image, audio or video from the media type', () => {
    expect(mediaKind(file('image/png'))).toBe('image');
    expect(mediaKind(file('image/svg+xml'))).toBe('image');
    expect(mediaKind(file('audio/mpeg'))).toBe('audio');
    expect(mediaKind(file('video/mp4'))).toBe('video');
  });

  it('is undefined for other files, and for a file without a media type', () => {
    expect(mediaKind(file('application/pdf'))).toBeUndefined();
    expect(mediaKind(file('imagery/png'))).toBeUndefined();
    expect(mediaKind(file('constructor/x'))).toBeUndefined();
    expect(mediaKind(file())).toBeUndefined();
  });
});

describe('isViewableFile', () => {
  it('takes images, videos and PDF files', () => {
    expect(['image/png', 'video/mp4', 'application/pdf'].map(file).map(isViewableFile)).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('leaves audio, other files and files without a media type', () => {
    expect(
      ['audio/mpeg', 'application/pdfx', 'x-application/pdf', 'text/plain', undefined]
        .map(file)
        .some(isViewableFile)
    ).toBe(false);
  });
});
