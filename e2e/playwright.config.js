import { defineConfig } from 'playwright/test';

export default defineConfig({
  testDir: '.',
  fullyParallel: false, // the final "accessibility" test reads what the page tests collected
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4173' },
  // Serve the repo root as-is: the site is plain static files.
  webServer: { command: 'python3 -m http.server 4173 --bind 127.0.0.1 --directory ..', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
});
