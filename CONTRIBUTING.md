# Contributing / Участие

We welcome English and Russian issues and pull requests. Start with a fictional example, the expected numbers and the steps that produced a different result. Search existing [issues](https://github.com/baroleynikov-mir/arenda-control-open/issues) before opening one.

## Run locally

Use Node.js 24 and Python 3. From a clean checkout run `python3 -m http.server 4173 --bind 127.0.0.1` and open http://127.0.0.1:4173/?lang=en. Stop the server before Playwright starts its own. Use a separate browser profile with invented records.

## Change one rule at a time

- Edit the demo in overview.js. The inspection uses month.cjs. Amounts are integer kopecks, meter readings are thousandths. Each allocation needs a stable ID.
- Edit the lease rules in portfolio.js, browser history in local-store.js and forms in owner.js. calculator.js handles the independent split calculation.
- For translation changes edit the Russian source and english.txt. Run `python3 build.py` and commit the regenerated *.en.* files and audit-browser.js. CI compares them with the sources.
- Keep remote scripts and customer data out of examples. Include a regression test with every calculation change. For UI work check both languages, mobile widths and keyboard navigation.

## Before opening a pull request

```sh
npm ci --ignore-scripts
npm test
npm run security
npm run mutation
npx --no-install playwright install --with-deps chromium webkit firefox
npm run browser
```

Describe the user impact, tests and any storage changes. Include only synthetic screenshots. A first contribution could add a fixture for an unusual lease or improve a label in both languages.

По-русски можно описать задачу, шаги, ожидаемый и фактический результат. Используйте вымышленные суммы. Для ошибок расчёта добавьте тест с ручным примером.

## Offline changes

Update the explicit asset list and bump the cache version in sw.js when changing the application shell. Keep personal records out of caches. Run the Chromium offline test on localhost. Use an isolated browser profile, test both languages, then verify the hosted site. The charts use Portfolio.summary directly. Demo samples remain isolated from IndexedDB.
