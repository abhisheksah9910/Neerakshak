// Footer.jsx - scenic photo + footer links (same look as the original portals)
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer>
      <div className="footer-scenic-banner">
        <img src="/images/footer.jpg" alt="Flood-affected river basin landscape" className="footer-scenic-img" loading="lazy" />
        <div className="footer-scenic-blend"></div>
      </div>
      <div className="calm-footer">
        <div className="footer-inner">
          <div>
            <strong style={{ fontSize: '14px', color: '#ffffff' }}>NEERAKSHAK – Flood Rescue Resource Optimization Platform</strong>
            <div style={{ fontSize: '11.5px', marginTop: '2px' }}>Rescue requests • Resources • Allocation • Operations</div>
          </div>
          <nav className="footer-links-inline" aria-label="Footer navigation">
            <Link to="/">Dashboard</Link>
            <Link to="/requests">Requests</Link>
            <Link to="/resources">Resources</Link>
            <Link to="/operations">Operations</Link>
            <Link to="/about">About</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
