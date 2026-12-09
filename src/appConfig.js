// The ONLY file that reads Vite's import.meta.env (Jest swaps it for a mock).
// Change behaviour with .env files, never by editing code.
const env = import.meta.env;

const appConfig = {
  // 'local' -> data lives in this browser (localStorage). 'rest' -> JSON Server mock API.
  dataSource: env.VITE_DATA_SOURCE === 'rest' ? 'rest' : 'local',
  apiUrl: env.VITE_API_URL || 'http://localhost:3001',
  // Local mode pretends to be a network so loading states are visible in a demo.
  simulatedLatencyMs: env.MODE === 'test' ? 0 : 250,
  retry: { retries: 2, delayMs: 400 },
};

export default appConfig;
