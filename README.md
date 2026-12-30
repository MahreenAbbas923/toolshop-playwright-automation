# Toolshop Playwright Automation

[![Playwright](https://github.com/MahreenAbbas923/toolshop-playwright-automation/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/MahreenAbbas923/toolshop-playwright-automation/actions/workflows/playwright.yml)

This JavaScript suite tests the live [Toolshop demo store](https://practicesoftwaretesting.com/) and its [REST API](https://api.practicesoftwaretesting.com/api/documentation). It covers the customer journey from registration and product search through cart updates and simulated checkout.

## Quick start

Use Node.js 24, npm and an internet connection. Windows matches the checked-in visual baselines.

```powershell
git clone https://github.com/MahreenAbbas923/toolshop-playwright-automation.git
cd toolshop-playwright-automation
npm ci
npx playwright install chromium firefox webkit
npm run test:smoke
```

The fixtures generate customer credentials at runtime. No personal login is required. Tests create demo accounts, carts, messages and simulated orders. Shared inventory and site availability can affect results.

## Run tests

| Goal | Command |
| --- | --- |
| All projects, headless | `npm test` |
| Visible browsers | `npm run test:headed` |
| Windows demo, one worker and 800 ms slow motion | `npm run test:demo` |
| Functional or regression | `npm run test:functional` or `npm run test:regression` |
| Authentication or shopping workflows | `npm run test:auth` or `npm run test:e2e` |
| API or network interception | `npm run test:api` or `npm run test:network` |
| Responsive or visual | `npm run test:responsive` or `npm run test:visual` |
| One desktop browser | `npm run test:chromium`, `npm run test:firefox` or `npm run test:webkit` |
| Interactive debugging | `npm run test:debug` or `npm run test:ui` |
| Open the latest local HTML report | `npm run report` |

Run one file, select a case by ID, or list tests without executing them.

```powershell
npx playwright test tests/functional/cart.spec.js --project=chromium
npx playwright test -g "TC-045" --project=chromium
npx playwright test --list
```

## Coverage and structure

The suite contains 97 distinct cases across 245 project executions. Chromium runs the full suite, including 16 API cases, network mocks and five visual comparisons. Firefox and WebKit run the browser workflows. Android, iPhone and tablet projects use device emulation for responsive checks. Use `npx playwright test -g TC-079` for the complete shopping journey, `-g @ai` for TC-080 or `-g @codegen` for TC-081.

| Path | Purpose |
| --- | --- |
| [pages/](pages/) | Page objects for navigation, forms, products and checkout |
| [fixtures/](fixtures/) | Reusable page objects, customer setup and in-memory authentication |
| [tests/](tests/) | Authentication, functional, data-driven, API, network, end-to-end, responsive and visual tests |
| [test-data/](test-data/) | JSON inputs for parameterized scenarios |
| [utils/](utils/) | API URLs and generated customer data |
| [playwright.config.js](playwright.config.js) | Projects, timeouts, reporters and demo settings |

Review visual differences before running `npm run update:snapshots` on Windows. This command replaces expected images. The homepage and cart have separate headed references. Playwright retains screenshots and traces on failure. Video is disabled. CI uses two workers and one retry. Local runs have no retries.

## GitHub Actions

The [workflow](.github/workflows/playwright.yml) runs on pushes and pull requests. The integration job runs on Ubuntu and the visual job uses Windows to match the baselines. Each uploads its own HTML report. To start it manually, open [Actions → Playwright](https://github.com/MahreenAbbas923/toolshop-playwright-automation/actions/workflows/playwright.yml) and select **Run workflow**.

Open a run to see its pass/fail status and step logs. Under **Artifacts**, download **playwright-report**, extract the archive and open `index.html`. Reports are retained for seven days, including failed runs. Traces can contain disposable account sessions. Use only test data and restrict access to artifacts.

The default target is the public demo site. If a failure snapshot shows Cloudflare verification, the runner did not reach the application. Repository variables `TOOLSHOP_URL` and `TOOLSHOP_API` can point to an authorized, matching Toolshop deployment. Set both together and review visual compatibility before switching.

Maintained by [Mahreen Abbas](https://github.com/MahreenAbbas923).
