import { defineConfig } from "@playwright/test";

// Com BASE_URL, os testes usam uma aplicação já em execução, como o contêiner.
const externalUrl = process.env.BASE_URL;
const localPort = "3100";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: externalUrl ?? `http://localhost:${localPort}`,
    channel: "chrome",
    locale: "pt-BR",
    actionTimeout: 10_000,
    timezoneId: "America/Manaus",
    // Sem transições, o contraste é medido nas cores finais.
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
  },
  webServer: externalUrl
    ? undefined
    : {
        command: "pnpm start",
        url: `http://localhost:${localPort}/saude`,
        env: { PORT: localPort },
      },
});
