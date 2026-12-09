import { Link } from 'react-router-dom';
import BloodDropMark from './BloodDropMark';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand" style={{ color: '#fff', marginBottom: '0.8rem' }}>
              <BloodDropMark /> Sanguine
            </Link>
            <p style={{ color: 'rgba(255,255,255,0.65)', maxWidth: '32ch' }}>
              Connecting every drop to every life. A demo donor network built to show how emergency blood requests could find an answer faster.
            </p>
          </div>
          <div>
            <h4>Platform</h4>
            <Link to="/donors">Find a Donor</Link>
            <Link to="/requests">Request Blood</Link>
            <Link to="/blood-banks">Blood Banks</Link>
            <Link to="/camps">Donation Camps</Link>
          </div>
          <div>
            <h4>Learn</h4>
            <Link to="/compatibility">Compatibility</Link>
            <Link to="/eligibility">Eligibility</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/gallery">Gallery</Link>
          </div>
          <div>
            <h4>Company</h4>
            <Link to="/about">About Us</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/dashboard">Impact Dashboard</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Sanguine. Built for Front-End Engineering-II.</span>
          <span>Educational demo — not for real medical emergencies (call 112).</span>
        </div>
      </div>
    </footer>
  );
}
