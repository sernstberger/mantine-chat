import { CloseButton, GetStylesApi, Input } from '@mantine/core';
import React from 'react';
import { IconTooltip } from '../utils/IconTooltip';

import { visibleFileName } from '../utils/files';
import { formatBytes } from '../utils/format';
import type { ComposerFactory } from './Composer';
import type { ComposerLabels } from './Composer.labels';

interface ComposerFilesProps {
  files: File[];
  errors: string[];
  onRemove: (index: number) => void;
  getStyles: GetStylesApi<ComposerFactory>;
  labels: ComposerLabels;
  unstyled?: boolean;
  locale?: string;
}

/** The attached files as chips, and why other files were not attached */
export function ComposerFiles(props: ComposerFilesProps) {
  const { files, errors, onRemove, getStyles, labels, unstyled, locale } = props;

  return (
    <>
      {files.length > 0 && (
        <div role="list" aria-label={labels.files} {...getStyles('files')}>
          {files.map((file, index) => (
            <div key={index} role="listitem" {...getStyles('file')}>
              <span {...getStyles('fileName')}>{visibleFileName(file.name)}</span>
              <span {...getStyles('fileSize')}>{formatBytes(file.size, locale)}</span>
              <IconTooltip
                label={labels.removeFile(visibleFileName(file.name))}
                unstyled={unstyled}
              >
                <CloseButton
                  size="sm"
                  radius="xl"
                  unstyled={unstyled}
                  aria-label={labels.removeFile(visibleFileName(file.name))}
                  onClick={() => onRemove(index)}
                  {...getStyles('fileRemove')}
                />
              </IconTooltip>
            </div>
          ))}
        </div>
      )}
      {errors.length > 0 && (
        <div role="alert" {...getStyles('error')}>
          {errors.map((error) => (
            <Input.Error key={error} unstyled={unstyled}>
              {error}
            </Input.Error>
          ))}
        </div>
      )}
    </>
  );
}
