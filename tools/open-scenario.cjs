const { chromium } = require('playwright');

function createFixedPreload(scenarioId) {
  return {
    localStorage: {
      'app:scenario': {
        id: scenarioId,
        name: 'Cenario fixo de desenvolvimento',
        source: 'fixed-local-values'
      },
      'app:user': {
        id: 'USR-001',
        name: 'Usuario Demo',
        role: 'analista'
      },
      'app:featureFlags': {
        novoFluxo: true,
        auditoriaDetalhada: false,
        temaCompacto: true
      },
      'app:api': {
        baseUrl: 'http://localhost:8080',
        mockMode: true
      },
      'app:lastPreloadAt': new Date().toISOString()
    },
    sessionStorage: {
      'app:activeScenarioId': scenarioId
    }
  };
}

async function openScenario({
  appUrl = process.env.APP_URL || 'http://localhost:3000/',
  scenarioId = 'cenario-fixo',
  headless = process.env.HEADLESS === 'true',
  waitForClose = true
} = {}) {
  const fixedPreload = createFixedPreload(scenarioId);
  const browser = await chromium.launch({ headless });
  const context = await browser.newContext();

  await context.addInitScript((preload) => {
    for (const [key, value] of Object.entries(preload.localStorage || {})) {
      localStorage.setItem(
        key,
        typeof value === 'string' ? value : JSON.stringify(value)
      );
    }

    for (const [key, value] of Object.entries(preload.sessionStorage || {})) {
      sessionStorage.setItem(
        key,
        typeof value === 'string' ? value : JSON.stringify(value)
      );
    }

    console.info('[storage-preload] Valores injetados no storage');
    console.info(JSON.stringify(preload, null, 2));
  }, fixedPreload);

  const page = await context.newPage();

  page.on('console', async (message) => {
    const values = await Promise.all(
      message.args().map(async (argument) => {
        try {
          return await argument.jsonValue();
        } catch {
          return argument.toString();
        }
      })
    );

    console.log(`[browser:${message.type()}]`, ...values);
  });

  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });

  console.log(`Scenario "${scenarioId}" opened at ${appUrl}`);
  console.log('Injected values:');
  console.log(JSON.stringify(fixedPreload, null, 2));
  console.log('Close the browser window or press Ctrl+C to finish this process.');

  process.on('SIGINT', async () => {
    await browser.close();
    process.exit(0);
  });

  if (waitForClose) {
    await new Promise((resolve) => {
      page.on('close', resolve);
      browser.on('disconnected', resolve);
    });
  }

  return { browser, context, page, preload: fixedPreload };
}

async function main() {
  await openScenario({
    scenarioId: process.argv[2] || 'cenario-fixo'
  });
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}

module.exports = { createFixedPreload, openScenario };
