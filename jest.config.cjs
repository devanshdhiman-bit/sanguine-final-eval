module.exports = {
  testEnvironment: 'jest-environment-jsdom',
  setupFiles: ['<rootDir>/src/test/polyfills.js'],
  setupFilesAfterEnv: ['<rootDir>/src/test/setupTests.js'],
  moduleNameMapper: {
    // Vite exposes env through import.meta.env, which Jest cannot parse.
    // All env access lives in appConfig.js, so we swap just that file.
    'appConfig(\\.js)?$': '<rootDir>/src/test/appConfigMock.js',
    '\\.(css|svg)$': 'identity-obj-proxy',
  },
  testMatch: ['<rootDir>/src/**/*.test.{js,jsx}'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx', '!src/test/**'],
};
