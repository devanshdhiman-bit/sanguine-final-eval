import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app/App';
import { routerFuture } from './app/routerFuture';
import AppProviders from './context/AppProviders';
import './styles/style.css';
import './styles/forms.css';
import './styles/dashboard.css';
import './styles/animations.css';
import './styles/components.css';
import './styles/responsive.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter future={routerFuture}>
      <AppProviders>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>
);
