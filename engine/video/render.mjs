import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const manifest = require('../manifest.json');

const entryPoint = path.join(__dirname, 'src', 'index.ts');
const outputPath = path.join(__dirname, '..', 'output.mp4');

// Symlink screenshots into video/public so Remotion staticFile() can serve them
const publicDir = path.join(__dirname, 'public');
const screenshotsLink = path.join(publicDir, 'screenshots');
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
if (fs.existsSync(screenshotsLink)) fs.rmSync(screenshotsLink, { recursive: true, force: true });
fs.symlinkSync(path.join(__dirname, '..', 'screenshots'), screenshotsLink);

console.log('Bundling Remotion composition...');
const bundled = await bundle({ entryPoint, webpackOverride: (config) => config });

console.log('Selecting composition...');
const composition = await selectComposition({ serveUrl: bundled, id: 'DemoVideo', inputProps: { manifest } });

console.log(`Rendering ${composition.durationInFrames} frames → ${outputPath}`);
await renderMedia({
  composition,
  serveUrl: bundled,
  codec: 'h264',
  outputLocation: outputPath,
  inputProps: { manifest },
  onProgress: ({ progress }) => {
    process.stdout.write(`\rProgress: ${Math.round(progress * 100)}%`);
  },
});

console.log(`\nDone! Video saved to: ${outputPath}`);
