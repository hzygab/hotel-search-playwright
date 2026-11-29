# Hotel Search Automation (Playwright + TypeScript)

Automated tests for the **hotel search** flow on ghadiscovery.com.

## 1. Setup

**Prerequisites**
- Node.js [version, e.g. 18 or newer]
- npm [version]
- Git

**Install**
```bash
git clone [repo URL]
cd [repo folder]
npm install
npx playwright install
```

**Run the tests**
```bash
npx playwright test                              # all tests
npx playwright test tests/hotel-search.spec.ts   # this spec only
npx playwright test --headed                     # watch the browser
npx playwright test -g "TC02"                    # a single test
npx playwright show-report                       # open the HTML report
```

## 2. Chosen flow, scenarios and structure

**Flow:** Option 1, hotel search.
**Framework:** Playwright with TypeScript, using the Page Object Model (POM).

| ID | Scenario |
|---|---|
| TC01 | Search a destination with valid dates and open results for those dates |
| TC02 | Sort by price low to high and verify member prices ascend |
| TC03 | Filter by the Midscale hotel collection and verify results update |
| TC04 | Unknown destination shows a no-hotels-found message |
| TC05 | Days before the chosen check-in are disabled in the calendar |

**Structure**
```
pages/        HomePage, ResultsPage (locators and actions)
tests/        hotel-search.spec.ts (test steps and assertions only)
test-data/    search.data.ts (all inputs and expected values)
utils/        dates.ts (date helpers)
playwright.config.ts
```

**Why this design:** Page Object Model keeps locators and actions in one place so UI changes mean one edit, test data lives in its own folder so the spec has no hardcoded values, and regex matching handles dynamic URLs and apostrophe variants in messages.

## 3. Test data and configuration

- All test inputs live in `test-data/search.data.ts`: destination, check-in/check-out dates, the filter (Midscale), and the negative-scenario data.
- The dates are currently set to Jan 1-5, 2027. They can be changed in the same file.
- No credentials are required, because the hotel search flow is publicly accessible.
- Base URL and general Playwright settings are configured in `playwright.config.ts`.

## 4. Observations, limitations and next steps

**Observations**
- The first load of the results page can be slow, so some tests use extended waits (up to 30 seconds).
- The "no hotels found" message may use either a straight or a curly apostrophe, so the test matches it with a regular expression.

**Limitations and incomplete checks**
- The tests run against the live site, so prices and availability can vary between runs.
- The disabled-date check relies on a CSS class (`-disabled`), which could change if the site's markup is updated.
- The filter check compares hotel counts, which could be affected by lazy loading.
- Tests currently configured to run on one browser only - Chromium.

**Next improvements**
- Add more filters, sort options, guests and rooms, and combined filters.
- Add a shared search helper or fixture to remove repeated setup, and tag tests (`@smoke`, `@regression`).
- Add multi-browser and mobile projects, and run the suite in CI (GitHub Actions) with traces and reports.
- Mock network responses for stable price data, and extend coverage to sign-in, sign-up and booking flows.

## 5. AI tools used

- **Tool:** Claude (Anthropic).
- **How it helped:** Claude supported me in writing and polishing the Playwright code and test flow, and in diagnosing and resolving errors I encountered along the way.
- **How I verified it:** I did not rely on the AI output as-is. I executed the tests myself, debugged failures, and re-ran the suite repeatedly to confirm the tests pass consistently without flakiness.