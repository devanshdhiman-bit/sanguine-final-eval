import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AppProviders from '../context/AppProviders';
import App from '../app/App';
import { routerFuture } from '../app/routerFuture';
import { saveSession } from '../features/auth/authService';
import { DEMO_USER } from '../data/seed';

// Render any UI with the router + global providers, starting at `route`.
export function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]} future={routerFuture}>
      <AppProviders>{ui}</AppProviders>
    </MemoryRouter>
  );
}

// Render the whole application at a URL (tests routing + real pages together).
export const renderApp = (route = '/') => renderWithProviders(<App />, { route });

// Pretend the demo user is already logged in (must be called before rendering).
export const loginAsDemo = () => saveSession({ ...DEMO_USER, donorId: null }, true);
