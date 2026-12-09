import { validateFiles } from './files';

describe('validateFiles break-it', () => {
  it('matches a MIME type of accept in any case, as the file picker and the drop area do', () => {
    const files = [new File(['x'], 'a.png', { type: 'image/png' })];
    expect(validateFiles(files, { accept: ['IMAGE/PNG'] }).accepted).toHaveLength(1);
    expect(validateFiles(files, { accept: ['Image/*'] }).accepted).toHaveLength(1);
  });
});
