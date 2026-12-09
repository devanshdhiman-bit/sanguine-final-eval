import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps routes that need a signed-in (demo) user. Remembers where the visitor was heading
// (`state.from`) so the login page can send them back afterwards.
// NOTE: front-end checks are a convenience, not security - a real server must enforce access.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children || <Outlet />;
}
