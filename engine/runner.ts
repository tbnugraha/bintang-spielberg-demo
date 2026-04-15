import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

// steps.ts must exist in the same directory as this runner
// Claude will generate it based on the user's demo description
const { steps } = require('./steps');

const SCREENSHOTS_DIR = path.join(__dirname, 'screenshots');
const MANIFEST_PATH = path.join(__dirname, 'manifest.json');

type ClickEntry = {
  step: number;
  type: 'click';
  caption: string;
  screenshotBefore: string;
  screenshotAfter: string;
  clickX: number;
  clickY: number;
};

type StaticEntry = {
  step: number;
  type: 'static';
  caption: string;
  screenshot: string;
};

type ManifestEntry = ClickEntry | StaticEntry;

async function run() {
  if (fs.existsSync(SCREENSHOTS_DIR)) {
    fs.rmSync(SCREENSHOTS_DIR, { recursive: true });
  }
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });

  const manifest: ManifestEntry[] = [];
  let stepIndex = 0;

  for (const step of steps) {
    console.log(`[${stepIndex}] ${step.caption}`);

    if (step.action === 'goto') {
      await page.goto(step.url, { waitUntil: 'networkidle' });
      const screenshotFile = `step_${String(stepIndex).padStart(3, '0')}.png`;
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, screenshotFile) });
      manifest.push({
        step: stepIndex,
        type: 'static',
        caption: step.caption,
        screenshot: `screenshots/${screenshotFile}`,
      });

    } else if (step.action === 'click') {
      const beforeFile = `step_${String(stepIndex).padStart(3, '0')}_before.png`;
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, beforeFile) });

      await page.waitForSelector(step.selector, { state: 'visible', timeout: 10000 });
      const box = await page.locator(step.selector).first().boundingBox();
      const clickX = box ? Math.round(box.x + box.width / 2) : 640;
      const clickY = box ? Math.round(box.y + box.height / 2) : 400;

      await page.locator(step.selector).first().click();
      await page.waitForLoadState('networkidle');

      const afterFile = `step_${String(stepIndex).padStart(3, '0')}_after.png`;
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, afterFile) });

      manifest.push({
        step: stepIndex,
        type: 'click',
        caption: step.caption,
        screenshotBefore: `screenshots/${beforeFile}`,
        screenshotAfter: `screenshots/${afterFile}`,
        clickX,
        clickY,
      });

    } else if (step.action === 'wait') {
      await page.waitForTimeout(step.ms);

    } else if (step.action === 'screenshot') {
      const screenshotFile = `step_${String(stepIndex).padStart(3, '0')}.png`;
      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, screenshotFile) });
      manifest.push({
        step: stepIndex,
        type: 'static',
        caption: step.caption,
        screenshot: `screenshots/${screenshotFile}`,
      });
    }

    stepIndex++;
  }

  await browser.close();

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
  console.log(`\nDone! Manifest written with ${manifest.length} entries.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
