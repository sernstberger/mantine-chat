import { test } from '@playwright/test';
import { openStory } from './support/story';

test('shot', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 13, 15, 30));
  await openStory(page, 'apps-privatemessages--private-messages', { theme: 'light', reducedMotion: true });
  await page.screenshot({ path: '/private/tmp/claude-501/s/723621414520/scratchpad/shots/private.png' });
  await page.getByRole('button', { name: 'Record a voice message' }).click();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: '/private/tmp/claude-501/s/723621414520/scratchpad/shots/private-rec.png', clip: { x: 380, y: 780, width: 900, height: 120 } });
});
