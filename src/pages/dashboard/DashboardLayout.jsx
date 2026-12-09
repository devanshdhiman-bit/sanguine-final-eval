import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { firstName } from '../../utils/formatters';

// Parent of the nested dashboard routes. <Outlet /> is where the active child page renders.
export default function DashboardLayout() {
  useDocumentTitle('Dashboard');
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Logged out.', 'success');
    navigate('/');
  };

  return (
    <>
      <section className="page-hero">
        <div className="container dash-toolbar">
          <div>
            <span className="eyebrow">Dashboard</span>
            <h1 className="mb-0">Hi, {firstName(user.name)}</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>Log out</Button>
        </div>
        <nav className="container sub-nav" aria-label="Dashboard sections">
          <NavLink to="/dashboard" end>Overview</NavLink>
          <NavLink to="/dashboard/profile">My donor profile</NavLink>
        </nav>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Outlet />
        </div>
      </section>
    </>
  );
}
