import type { DropzoneProps, FileRejection, FileWithPath } from '@mantine/dropzone';

export interface FileLimits {
  accept?: DropzoneProps['accept'];
  maxSize?: number;
  maxFiles?: number;
}

/** MIME types and extensions of `accept`, as the `accept` attribute of an input lists them */
export function acceptTokens(accept: FileLimits['accept']) {
  if (!accept) {
    return [];
  }

  return Array.isArray(accept)
    ? accept
    : Object.entries(accept).flatMap(([type, extensions]) => [type, ...extensions]);
}

/** MIME types of `accept` of the `kinds` ('image', 'video'), or all of those kinds without `accept` */
export function mediaTokens(accept: FileLimits['accept'], kinds: string[]) {
  const tokens = acceptTokens(accept);

  return tokens.length === 0
    ? kinds.map((kind) => `${kind}/*`)
    : tokens.filter((token) => kinds.some((kind) => token.startsWith(`${kind}/`)));
}

function matches(file: File, token: string) {
  const want = token.toLowerCase();
  const type = file.type.toLowerCase();

  if (want.startsWith('.')) {
    return file.name.toLowerCase().endsWith(want);
  }

  return want.endsWith('/*') ? type.startsWith(want.slice(0, -1)) : type === want;
}

/** Splits `files` by the limits, with the error codes of react-dropzone; `count` files are attached already */
export function validateFiles(files: File[], { accept, maxSize, maxFiles }: FileLimits, count = 0) {
  const tokens = acceptTokens(accept);
  const accepted: File[] = [];
  const rejections: FileRejection[] = [];

  for (const file of files) {
    const errors: FileRejection['errors'][number][] = [];

    if (tokens.length > 0 && !tokens.some((token) => matches(file, token))) {
      errors.push({ code: 'file-invalid-type', message: `File type must be ${tokens.join(', ')}` });
    }

    if (maxSize !== undefined && file.size > maxSize) {
      errors.push({ code: 'file-too-large', message: `File is larger than ${maxSize} bytes` });
    }

    if (errors.length === 0 && maxFiles !== undefined && count + accepted.length >= maxFiles) {
      errors.push({ code: 'too-many-files', message: 'Too many files' });
    }

    if (errors.length > 0) {
      rejections.push({ file: file as FileWithPath, errors });
    } else {
      accepted.push(file);
    }
  }

  return { accepted, rejections };
}

/** The name of a file as it shows: without the characters that turn text around, with which `invoice\u202Efdp.exe` reads as invoiceexe.pdf */
export const visibleFileName = (name: string) => name.replace(/[\u202A-\u202E\u2066-\u2069]/g, '');

/** A size that can be shown: a number of bytes, not `null` or `NaN` from a server */
export const isFileSize = (size: unknown): size is number =>
  Number.isFinite(size) && (size as number) >= 0;
