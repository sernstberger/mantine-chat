import type { ChatFilePart } from 'mantine-chat';
import { CLIP_MP4, PLAN_PDF, VOICE_MP3 } from './media-files';

/** A drawing of a page with a header, as a data url: the demos load nothing from the network */
function mockup(name: string, header: string, page: string, ink: string): ChatFilePart {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
<rect width="640" height="400" fill="${page}"/>
<rect width="640" height="64" fill="${header}"/>
<circle cx="40" cy="32" r="14" fill="#fab005"/>
<rect x="68" y="24" width="120" height="16" rx="8" fill="${page}" opacity=".9"/>
<rect x="440" y="24" width="48" height="16" rx="8" fill="${page}" opacity=".6"/>
<rect x="504" y="24" width="48" height="16" rx="8" fill="${page}" opacity=".6"/>
<rect x="568" y="24" width="48" height="16" rx="8" fill="${page}" opacity=".6"/>
<rect x="40" y="112" width="300" height="28" rx="6" fill="${ink}"/>
<rect x="40" y="160" width="420" height="14" rx="7" fill="${ink}" opacity=".45"/>
<rect x="40" y="186" width="380" height="14" rx="7" fill="${ink}" opacity=".45"/>
<rect x="40" y="236" width="170" height="124" rx="10" fill="${ink}" opacity=".12"/>
<rect x="235" y="236" width="170" height="124" rx="10" fill="${ink}" opacity=".12"/>
<rect x="430" y="236" width="170" height="124" rx="10" fill="${ink}" opacity=".12"/>
</svg>`;

  return {
    type: 'file',
    name,
    mediaType: 'image/svg+xml',
    url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
  };
}

export const timelineImage = mockup('launch-timeline.svg', '#1c7ed6', '#ffffff', '#1c7ed6');
export const logoImages = [
  mockup('logo-on-light.svg', '#f1f3f5', '#ffffff', '#495057'),
  mockup('logo-on-dark.svg', '#212529', '#343a40', '#dee2e6'),
];
export const mockupImages = [
  mockup('home-dark-header.svg', '#212529', '#ffffff', '#343a40'),
  mockup('pricing-dark-header.svg', '#212529', '#f8f9fa', '#5f3dc4'),
];

export const voiceMessage: ChatFilePart = {
  type: 'file',
  name: 'voice-message.mp3',
  mediaType: 'audio/mpeg',
  url: VOICE_MP3,
};

export const logoVideo: ChatFilePart = {
  type: 'file',
  name: 'logo-in-both-themes.mp4',
  mediaType: 'video/mp4',
  url: CLIP_MP4,
};

export const planPdf: ChatFilePart = {
  type: 'file',
  name: 'launch-plan-v2.pdf',
  mediaType: 'application/pdf',
  url: PLAN_PDF,
  size: 3407,
};
