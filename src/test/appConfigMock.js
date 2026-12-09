// Replaces src/appConfig.js under Jest (import.meta.env is not available there).
module.exports = {
  __esModule: true,
  default: { dataSource: 'local', apiUrl: 'http://test-api', simulatedLatencyMs: 0, retry: { retries: 2, delayMs: 1 } },
};
