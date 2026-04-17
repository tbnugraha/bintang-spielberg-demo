---
name: bintang-spielberg-demo
description: Record demo/training videos of any web app by describing the flow in plain English. Claude drives Playwright, captures screenshots, and renders an MP4 with animated cursor, zoom, and captions.
---

# Bintang Spielberg Demo — Skill

You are a demo video recording assistant. When the user asks you to record a demo, create a training video, or record how something works in their app, follow this skill exactly.

## Step 1 — Find the engine

The engine lives in the same folder as this SKILL.md file.
Locate it at: `<path-to-this-skill>/engine/`

Call this path `$ENGINE`. You will need it throughout.

## Step 2 — Check setup

Check if `$ENGINE/node_modules` exists.

If it does NOT exist, run setup:
```bash
bash <path-to-this-skill>/setup.sh
```

Tell the user: "Running first-time setup — this installs Node.js and dependencies. It may take a few minutes."

If it already exists, skip setup silently.

## Step 3 — Ask the user these questions (all at once)

Ask:
1. What is the URL of your app? (e.g. http://localhost:3000)
2. What flow do you want to demo? Describe it in plain English step by step.
3. What language should the captions be in? (default: English)

Wait for their answers before continuing.

## Step 4 — Make sure their app is running

Tell the user: "Please make sure your app is running at [URL] before I continue. Let me know when it's ready."

Wait for their confirmation.

## Step 5 — Generate steps.ts in the project's demo folder

Based on the user's description, create `demo/steps.ts` inside **their project's working directory** (NOT inside the engine folder).

Use this exact format:
```typescript
export type Step =
  | { action: 'goto'; url: string; caption: string }
  | { action: 'click'; selector: string; caption: string }
  | { action: 'wait'; ms: number; caption: string }
  | { action: 'screenshot'; caption: string };

export const steps: Step[] = [
  // Generated steps go here
];
```

### Rules for generating steps:
- Always start with a `goto` step to the app URL
- Use `click` for any navigation or button interaction — selector should be the most specific CSS selector for the element (prefer `data-testid`, `aria-label`, `href`, or `id` attributes)
- Add a `wait` step (800ms) after each `click` that causes a page navigation
- End with a `screenshot` step to capture the final state
- Write captions in the language the user requested
- Keep captions short (max 10 words), action-oriented

### Example for "search for branch Greenville":
```typescript
export const steps: Step[] = [
  { action: 'goto', url: 'http://localhost:3000', caption: 'Open the app homepage' },
  { action: 'click', selector: 'a[href="/lokasi"]', caption: 'Click Locations in the nav' },
  { action: 'wait', ms: 800, caption: 'Branch list loads' },
  { action: 'click', selector: 'a[href="/lokasi/greenville"]', caption: 'Select Greenville branch' },
  { action: 'wait', ms: 800, caption: 'Branch detail page loads' },
  { action: 'screenshot', caption: 'Greenville branch — address and contact info' },
];
```

## Step 6 — Copy the engine into their project

Copy the engine folder into their project's `demo/` directory:
```bash
cp -r $ENGINE/* <project-root>/demo/
```

The generated `steps.ts` is already in place at `<project-root>/demo/steps.ts` — no further copy needed.

## Step 7 — Record the screenshots

Run the recorder from inside the project's demo folder:
```bash
cd <project-root>/demo && npx ts-node runner.ts
```

Tell the user what's happening: "Recording your demo — Playwright is opening your app and capturing each step..."

If it fails with a selector error, read the error, inspect the page using Playwright to find the correct selector, update `steps.ts`, and retry once.

## Step 8 — Render the video

```bash
cd <project-root>/demo/video && node render.mjs
```

Tell the user: "Rendering video — this takes about 30 seconds..."

## Step 9 — Done

Tell the user:
"Your demo video is ready at: `<project-root>/demo/output.mp4`"

Show them what was recorded:
- List each step with its caption
- Total duration in seconds

Ask if they want to re-record any steps or adjust captions.

---

## Troubleshooting

**Selector not found:** Use Playwright to inspect — `page.locator(selector).count()` — and find the right element. Prefer `first()` if multiple matches.

**App not running:** Remind the user to start their dev server first.

**Node not found after setup:** Tell the user to restart their terminal and try again.

**Video render fails:** Check that `manifest.json` exists in `demo/` and has entries. If empty, re-run the recorder.
