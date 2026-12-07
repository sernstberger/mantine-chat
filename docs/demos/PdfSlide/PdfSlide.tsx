import { ActionIcon, Center, Group, Loader, Text } from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import type { LightboxSlideData } from '@mantine/lightbox';
import { IconDownload, IconFileTypePdf, IconZoomIn, IconZoomOut } from '@tabler/icons-react';
import type { ChatFilePart } from 'mantine-chat';
import React, { lazy, Suspense, useState } from 'react';
import classes from './PdfSlide.module.css';

// pdf.js needs the browser: the pages load when the first PDF file is opened, never on the server
const PdfPages = lazy(() => import('./PdfPages'));

const ZOOMS = [0.5, 0.75, 1, 1.5, 2, 3];
const FIT = ZOOMS.indexOf(1);

interface PdfSlideProps {
  part: ChatFilePart;

  /** The slide is the one shown: the file loads then */
  active: boolean;
}

/** A PDF file in the Lightbox: its pages one under the other at the width of the slide, zoom and a download link */
export function PdfSlide({ part, active }: PdfSlideProps) {
  const { ref, width } = useElementSize();
  const [pages, setPages] = useState<number>();
  const [zoom, setZoom] = useState(FIT);
  const loader = (
    <Center p="xl">
      <Loader color="white" aria-label={`Loading ${part.name}`} />
    </Center>
  );

  return (
    <div className={classes.root}>
      <Group gap="xs" wrap="nowrap" pb="xs">
        <Text size="sm" fw={500} truncate flex={1}>
          {part.name}
        </Text>
        {pages !== undefined && (
          <Text size="sm" className={classes.count}>
            {pages === 1 ? '1 page' : `${pages} pages`}
          </Text>
        )}
        <ActionIcon.Group>
          <ZoomButton label="Zoom out" zoom={zoom - 1} onZoom={setZoom}>
            <IconZoomOut size={20} />
          </ZoomButton>
          <ZoomButton label="Zoom in" zoom={zoom + 1} onZoom={setZoom}>
            <IconZoomIn size={20} />
          </ZoomButton>
        </ActionIcon.Group>
        <Text size="sm" className={classes.count} aria-live="polite">
          {ZOOMS[zoom] * 100}%
        </Text>
        <ActionIcon
          {...control}
          component="a"
          href={part.url}
          download={part.name}
          aria-label={`Download ${part.name}`}
        >
          <IconDownload size={20} />
        </ActionIcon>
      </Group>

      <div
        className={classes.pages}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll area takes focus so the arrow and page keys scroll it
        tabIndex={0}
        role="group"
        aria-label={`Pages of ${part.name}`}
        // Lightbox closes on a swipe down, which here scrolls back up the pages
        onTouchStart={(event) => event.stopPropagation()}
      >
        <div ref={ref} className={classes.fit}>
          {active && width > 0 && (
            <Suspense fallback={loader}>
              <PdfPages
                url={part.url}
                width={width * ZOOMS[zoom]}
                loading={loader}
                error={<Text p="xl">This file cannot be shown here. Download it instead.</Text>}
                onLoad={setPages}
              />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

const control = {
  variant: 'subtle',
  color: 'gray',
  size: 'xl',
  className: classes.control,
} as const;

interface ZoomButtonProps {
  label: string;

  /** The zoom a press goes to, an index of `ZOOMS` */
  zoom: number;
  onZoom: (zoom: number) => void;
  children: React.ReactNode;
}

/** At the end of the range it is dimmed but keeps focus: a disabled button would drop it to the page */
function ZoomButton({ label, zoom, onZoom, children }: ZoomButtonProps) {
  const out = zoom < 0 || zoom >= ZOOMS.length;

  return (
    <ActionIcon
      {...control}
      aria-label={label}
      data-disabled={out || undefined}
      aria-disabled={out || undefined}
      onClick={() => !out && onZoom(zoom)}
    >
      {children}
    </ActionIcon>
  );
}

/** A PDF file as a custom slide of `Lightbox` */
export const pdfSlide = (part: ChatFilePart): LightboxSlideData => ({
  type: 'custom',
  render: ({ active }) => <PdfSlide part={part} active={active} />,
  renderThumb: () => (
    <Center h="100%">
      <IconFileTypePdf aria-hidden />
    </Center>
  ),
});
