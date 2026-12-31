export default {
  ignorePatterns:['app/**','dist/**','reports/**','playwright-report/**','test-results/**'],thresholds:{high:95,low:85,break:90},
  mutate:['month.cjs'],
  testRunner:'command',
  commandRunner:{command:'node boundaries.cjs && node audit-test.cjs && CASES=40 FC_SEED=123 node properties.cjs'},
  coverageAnalysis:'off',concurrency:2,timeoutMS:5000,
  reporters:['clear-text','html','json']
}
