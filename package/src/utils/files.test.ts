import { acceptTokens, mediaTokens, validateFiles } from './files';

const file = (name: string, type: string, size = 4) => new File(['x'.repeat(size)], name, { type });

const codes = (result: ReturnType<typeof validateFiles>) =>
  result.rejections.map((rejection) => [
    rejection.file.name,
    ...rejection.errors.map((error) => error.code),
  ]);

describe('validateFiles', () => {
  it('accepts everything without limits', () => {
    const files = [file('a.png', 'image/png'), file('b.pdf', 'application/pdf')];
    expect(validateFiles(files, {})).toEqual({ accepted: files, rejections: [] });
  });

  it('lists the types and extensions of accept, as an array or as an object', () => {
    expect(acceptTokens(undefined)).toEqual([]);
    expect(acceptTokens(['image/*', '.pdf'])).toEqual(['image/*', '.pdf']);
    expect(acceptTokens({ 'image/*': ['.png', '.jpg'], 'text/plain': [] })).toEqual([
      'image/*',
      '.png',
      '.jpg',
      'text/plain',
    ]);
  });

  it('matches a type, a type with a wildcard or an extension in any case', () => {
    const files = [
      file('a.png', 'image/png'),
      file('b.txt', 'text/plain'),
      file('C.PDF', ''),
      file('d.zip', 'application/zip'),
    ];
    const result = validateFiles(files, { accept: ['image/*', 'text/plain', '.pdf'] });
    expect(result.accepted).toEqual(files.slice(0, 3));
    expect(codes(result)).toEqual([['d.zip', 'file-invalid-type']]);
  });

  it('rejects files over maxSize, and reports both errors of one file', () => {
    const files = [file('small.png', 'image/png', 10), file('big.zip', 'application/zip', 11)];
    const result = validateFiles(files, { accept: ['image/png'], maxSize: 10 });
    expect(result.accepted).toEqual([files[0]]);
    expect(codes(result)).toEqual([['big.zip', 'file-invalid-type', 'file-too-large']]);
  });

  it('rejects files past maxFiles, counting the ones attached already and not the rejected ones', () => {
    const files = [
      file('a.png', 'image/png'),
      file('b.zip', 'application/zip'),
      file('c.png', 'image/png'),
      file('d.png', 'image/png'),
    ];
    const result = validateFiles(files, { accept: ['image/png'], maxFiles: 3 }, 1);
    expect(result.accepted).toEqual([files[0], files[2]]);
    expect(codes(result)).toEqual([
      ['b.zip', 'file-invalid-type'],
      ['d.png', 'too-many-files'],
    ]);
  });
});

describe('mediaTokens', () => {
  it('is every image or video type without accept', () => {
    expect(mediaTokens(undefined, ['image'])).toEqual(['image/*']);
    expect(mediaTokens(undefined, ['image', 'video'])).toEqual(['image/*', 'video/*']);
  });

  it('keeps the types of accept of those kinds, and no extensions', () => {
    const accept = { 'image/*': ['.png'], 'video/mp4': [], 'application/pdf': ['.pdf'] };
    expect(mediaTokens(accept, ['image'])).toEqual(['image/*']);
    expect(mediaTokens(accept, ['image', 'video'])).toEqual(['image/*', 'video/mp4']);
    expect(mediaTokens(['application/pdf'], ['image', 'video'])).toEqual([]);
  });
});
