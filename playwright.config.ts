import {
  defineConfig,
  devices,
} from "@playwright/test";

const baseURL = "http://localhost:3100";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: true,

  forbidOnly: Boolean(process.env.CI),

  retries: process.env.CI ? 2 : 0,

  reporter: "html",

  timeout: 60_000,

  expect: {
    timeout: 15_000,
  },

  use: {
    baseURL,

    trace: "retain-on-failure",

    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
      },
    },
  ],

  webServer: {
    command: "npm run build && npm run start -- --port 3100",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 240_000,
  },
});