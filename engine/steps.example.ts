// This is an example steps.ts file.
// Claude will generate the real one for you based on your app and flow.
// You don't need to edit this manually.

export type Step =
  | { action: 'goto'; url: string; caption: string }
  | { action: 'click'; selector: string; caption: string }
  | { action: 'wait'; ms: number; caption: string }
  | { action: 'screenshot'; caption: string };

export const steps: Step[] = [
  {
    action: 'goto',
    url: 'http://localhost:3000',
    caption: 'Open the app',
  },
  {
    action: 'click',
    selector: 'a[href="/dashboard"]',
    caption: 'Navigate to Dashboard',
  },
  {
    action: 'wait',
    ms: 800,
    caption: 'Dashboard loads',
  },
  {
    action: 'screenshot',
    caption: 'Dashboard overview',
  },
];
