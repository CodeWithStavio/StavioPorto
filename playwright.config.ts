import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:3000'
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: 'chrome',
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
