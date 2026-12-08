import { FileButton, Menu } from '@mantine/core';
import React, { useRef } from 'react';
import { mediaTokens } from '../utils/files';
import { AttachIcon, CameraIcon, PhotoIcon } from './Composer.icons';
import { useComposerContext } from './Composer.context';

interface PickerProps {
  ref: React.Ref<HTMLInputElement>;
  accept: string[];
  capture?: 'environment';
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}

/** The file input of the camera or the photo library. It is outside the dropdown: unmounted with it, it would never report the files */
function Picker({ ref, accept, capture, multiple, onFiles }: PickerProps) {
  const resetRef = useRef<() => void>(null);

  return (
    <FileButton
      ref={ref}
      accept={accept.join(',')}
      capture={capture}
      multiple={multiple}
      resetRef={resetRef}
      onChange={(picked) => {
        onFiles(picked ? [picked].flat() : []);
        // An input that keeps its value does not report the same file a second time
        resetRef.current!();
      }}
    >
      {() => null}
    </FileButton>
  );
}

interface ComposerAttachMenuProps {
  /** Image and video types that `accept` allows */
  media: string[];
  disabled?: boolean;
  children: React.ReactNode;
}

/** The menu of the attach button on touch screens: the camera, the photo library and the file picker */
export function ComposerAttachMenu({ media, disabled, children }: ComposerAttachMenuProps) {
  const {
    addFiles: onFiles,
    controller,
    labels,
    unstyled,
    accept,
    maxFiles,
  } = useComposerContext();
  const images = mediaTokens(accept, ['image']);

  const camera = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);

  return (
    <>
      {images.length > 0 && (
        <Picker ref={camera} accept={images} capture="environment" onFiles={onFiles} />
      )}
      <Picker ref={library} accept={media} multiple={maxFiles !== 1} onFiles={onFiles} />
      <Menu
        position="top-start"
        unstyled={unstyled}
        disabled={disabled}
        withInitialFocusPlaceholder={false}
      >
        <Menu.Target>{children}</Menu.Target>
        <Menu.Dropdown>
          {images.length > 0 && (
            <Menu.Item leftSection={<CameraIcon />} onClick={() => camera.current!.click()}>
              {labels.takePhoto}
            </Menu.Item>
          )}
          <Menu.Item leftSection={<PhotoIcon />} onClick={() => library.current!.click()}>
            {labels.photoLibrary}
          </Menu.Item>
          <Menu.Item leftSection={<AttachIcon />} onClick={controller.openFilePicker}>
            {labels.chooseFiles}
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </>
  );
}
