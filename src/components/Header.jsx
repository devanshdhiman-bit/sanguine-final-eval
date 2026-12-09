import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import BloodDropMark from './BloodDropMark';
import Dropdown from './Dropdown';
import Button from './Button';
import { NAV_LINKS, NAV_MORE_LINKS } from '../data/content';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { firstName } from '../utils/formatters';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Close the mobile menu whenever the route changes.
  useEffect(() => setMenuOpen(false), [pathname]);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleLogout = () => {
    logout();
    showToast('Logged out.', 'success');
    navigate('/');
  };

  const renderLink = (l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>;

  return (
    <header className="site-header">
      <div className="nav container">
        <Link to="/" className="brand" aria-label="Sanguine home">
          <BloodDropMark /> Sanguine
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {NAV_LINKS.map(renderLink)}
        </nav>

        <div className="nav-actions">
          <button type="button" className="btn btn-ghost btn-sm" id="darkModeToggle" onClick={toggleTheme} aria-pressed={dark} aria-label="Toggle dark mode" title="Toggle dark mode">
            {dark ? '☀️' : '🌙'}
          </button>

          <span className="nav-auth-desktop">
            {isAuthenticated ? (
              <Dropdown
                label={`Hi, ${firstName(user.name)}`}
                align="right"
                buttonClassName="btn btn-primary btn-sm"
                items={[
                  { key: 'dash', label: 'Dashboard', onSelect: () => navigate('/dashboard') },
                  { key: 'profile', label: 'My donor profile', onSelect: () => navigate('/dashboard/profile') },
                  { key: 'out', label: 'Log out', onSelect: handleLogout },
                ]}
              />
            ) : (
              <>
                <Button to="/login" variant="ghost" size="sm">Log in</Button>
                <Button to="/register-donor" size="sm">Donate Now</Button>
              </>
            )}
          </span>

          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn btn-primary btn-sm nav-login-mobile">
            {isAuthenticated ? 'Dashboard' : 'Login'}
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobileNav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      <div className={`mobile-nav ${menuOpen ? 'open' : ''}`} id="mobileNav">
        <div className="container">
          <nav className="mobile-nav-links" aria-label="Mobile primary navigation" hidden={!menuOpen}>
            {NAV_LINKS.map(renderLink)}
          </nav>
          <div className="mobile-nav-more" hidden={!menuOpen}>
            {NAV_MORE_LINKS.map(renderLink)}
            {!isAuthenticated && <NavLink to="/register-donor">Donate Now</NavLink>}
            <button type="button" onClick={toggleTheme}>{dark ? 'Switch to light mode' : 'Switch to dark mode'}</button>
            {isAuthenticated && <button type="button" onClick={handleLogout}>Log out</button>}
          </div>
          <p className="mobile-nav-copy">&copy; {new Date().getFullYear()} Sanguine</p>
        </div>
      </div>
    </header>
  );
}
