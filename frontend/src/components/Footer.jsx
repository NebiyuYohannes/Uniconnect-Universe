import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h4>UniConnect</h4>
          <p>Connecting campus minds, products, and services in a secure peer-to-peer student marketplace.</p>
        </div>
        <div className="footer-section">
          <h4>Platform Links</h4>
          <Link to="/">Service Listings</Link>
          <Link to="/news">Campus Bulletin</Link>
        </div>
        <div className="footer-section">
          <h4>University Project</h4>
          <p>© {new Date().getFullYear()} UniConnect Group Project. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
