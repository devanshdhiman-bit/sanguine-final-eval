import '@testing-library/jest-dom';

// Every test starts with empty browser storage, so seed data is re-created fresh.
beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  document.body.className = '';
  window.scrollTo = jest.fn(); // not implemented in jsdom
});
