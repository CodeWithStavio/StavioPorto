import { defineConfig } from '@playwright/test'

const searchOrigin = process.env.SEO_CHECK_ORIGIN
const baseURL = searchOrigin || 'http://127.0.0.1:3000'
export default defineConfig({
  testDir: './tests',
  tsconfig: './tests/tsconfig.json',
  // Only the read-only, JavaScript-disabled search suite can target a deployed site.
  ...(searchOrigin && { testMatch: '**/search.spec.ts' }),
  use: {
    baseURL,
    channel: 'chrome',
    reducedMotion: 'reduce',
  },
  webServer: searchOrigin
    ? undefined
    : {
        command: 'npm run start -- --hostname 127.0.0.1',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
      },
})
