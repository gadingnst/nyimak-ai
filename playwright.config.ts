import { defineConfig } from '@playwright/test';

// The extension must be built first: `bun run test:e2e` builds, then runs this.
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'e2e-artifacts/playwright',
  workers: 1,
  reporter: [['list']],
  retries: 0
});
