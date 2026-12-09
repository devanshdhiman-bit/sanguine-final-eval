// Retry with exponential backoff: waits delay, 2*delay, 4*delay ... between attempts.
// Only retries when `shouldRetry(error)` says so (network failures / 5xx, never 4xx).
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function withRetry(task, { retries = 2, delayMs = 400, shouldRetry = () => true } = {}) {
  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= retries || !shouldRetry(error)) throw error;
      await sleep(delayMs * 2 ** attempt);
      attempt += 1;
    }
  }
}
