import { defineConfig, devices } from '@playwright/test';

// Deux projets :
//  - « stories » : tests/stories.spec.ts, sur Storybook (6006, lancé par le pilote).
//  - « site »    : tests/pages.spec.ts et tests/shots.spec.ts, sur le site construit (out/),
//                  servi par scripts/serve-static.mjs sur le port 4100.
// Le basePath suit next.config.ts : NEXT_PUBLIC_BASE_PATH (ex. /demo-next-js pour GitHub Pages),
// vide en local. Il faut alors avoir construit avec la même variable (npm run build).
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '');
const SITE_PORT = Number(process.env.SITE_PORT ?? 4100);
const siteUrl = `http://127.0.0.1:${SITE_PORT}${basePath}/`;

// Pas de serveur du site quand on ne joue que les stories.
const seulementStories = process.argv.some((a) => a.includes('stories.spec'));

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  reporter: [['list']],
  projects: [
    {
      name: 'stories',
      testMatch: /stories\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:6006' },
    },
    {
      name: 'site',
      testMatch: /(pages|shots)\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], baseURL: siteUrl },
    },
  ],
  ...(seulementStories
    ? {}
    : {
        webServer: {
          command: `node scripts/serve-static.mjs out ${SITE_PORT}`,
          url: siteUrl,
          reuseExistingServer: true,
          timeout: 30_000,
        },
      }),
});
