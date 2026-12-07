import type { ChatFilePart } from '../types';
import { mediaKind } from './media';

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
