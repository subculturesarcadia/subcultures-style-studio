import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, User, ClipboardCheck } from 'lucide-react';
import { ThemeSwitcher } from '../theme/ThemeSwitcher';
import { useAuth } from '../../context/AuthContext';

export function SiteLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { authenticated, customer } = useAuth();

  const closeMobile = () => setMobileOpen(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-lockup" onClick={closeMobile}>
            <img
              src="/assets/brand/brand-logo-trio.png"
              alt="Subcultures Style Studio three-doll emblem"
              className="brand-logo-img"
            />
            <div>
              <div className="brand-title">Subcultures Style Studio</div>
              <div className="brand-sub">Y2K • Alternative • Fairy Grunge</div>
            </div>
          </Link>

          <nav className="desktop-nav" aria-label="Main navigation">
            <NavLink to="/" end className="nav-link">
              Home
            </NavLink>
            <NavLink to="/shop" className="nav-link">
              Style Bundles
            </NavLink>
            <NavLink to="/quiz" className="nav-link highlight">
              Style Quiz
            </NavLink>
            <NavLink to="/dress-up" className="nav-link highlight">
              Dress Up
            </NavLink>
            <NavLink to="/order-questionnaire" className="nav-link">
              Order Questionnaire
            </NavLink>
            <NavLink to="/about" className="nav-link">
              About
            </NavLink>
            <NavLink to="/faq" className="nav-link">
              FAQ
            </NavLink>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="desktop-only-theme" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ThemeSwitcher compact />
              <Link
                to="/profile"
                className="btn btn-secondary btn-sm"
                title={authenticated ? `Signed in as ${customer?.email}` : 'Saved Dolls & Orders'}
              >
                <User size={15} aria-hidden="true" />
                <span>{authenticated ? 'My Closet' : 'Profile'}</span>
              </Link>
            </div>

            <button
              type="button"
              className="mobile-menu-btn"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>Menu</span>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                SITE THEME
              </span>
              <ThemeSwitcher />
            </div>
            <NavLink to="/" end className="nav-link" onClick={closeMobile}>
              Home
            </NavLink>
            <NavLink to="/shop" className="nav-link" onClick={closeMobile}>
              Shop Style Bundles
            </NavLink>
            <NavLink to="/quiz" className="nav-link highlight" onClick={closeMobile}>
              Free Style Quiz
            </NavLink>
            <NavLink to="/dress-up" className="nav-link highlight" onClick={closeMobile}>
              Free Dress-Up Game
            </NavLink>
            <NavLink to="/order-questionnaire" className="nav-link" onClick={closeMobile}>
              <ClipboardCheck size={15} style={{ display: 'inline', marginRight: 6 }} />
              Returning Customer Questionnaire
            </NavLink>
            <NavLink to="/profile" className="nav-link" onClick={closeMobile}>
              Saved Dolls &amp; Profile
            </NavLink>
            <NavLink to="/about" className="nav-link" onClick={closeMobile}>
              About
            </NavLink>
            <NavLink to="/faq" className="nav-link" onClick={closeMobile}>
              FAQ
            </NavLink>
            <NavLink to="/contact" className="nav-link" onClick={closeMobile}>
              Contact
            </NavLink>
          </div>
        )}
      </header>

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.75rem' }}>
                <img
                  src="/assets/brand/brand-logo-trio.png"
                  alt="Subcultures Style Studio emblem"
                  className="brand-logo-img"
                />
                <div>
                  <div className="brand-title">Subcultures Style Studio</div>
                  <div className="brand-sub">Curated Physical Fashion Bundles</div>
                </div>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', maxWidth: '34ch', margin: 0 }}>
                Expressive, nostalgic styling across Y2K, Fairy Grunge, and Alternative aesthetics.
                Take the free quiz, dress up the studio doll, or order a one-of-a-kind hand-curated physical bundle.
              </p>
              <div style={{ marginTop: '1rem' }}>
                <ThemeSwitcher />
              </div>
            </div>

            <div className="footer-col">
              <h3>Explore</h3>
              <ul className="footer-links">
                <li><Link to="/shop">Shop All Bundles</Link></li>
                <li><Link to="/shop/y2k">Y2K Style Bundle</Link></li>
                <li><Link to="/shop/fairycore">Fairycore Style Bundle</Link></li>
                <li><Link to="/shop/alternative">Alternative Style Bundle</Link></li>
                <li><Link to="/quiz">Free Style Quiz</Link></li>
                <li><Link to="/dress-up">Free Dress-Up Game</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h3>Customers</h3>
              <ul className="footer-links">
                <li><Link to="/order-questionnaire">Complete Order Questionnaire</Link></li>
                <li><Link to="/profile">Saved Dolls &amp; Orders</Link></li>
                <li><Link to="/about">About Our Curation</Link></li>
                <li><Link to="/faq">FAQ &amp; Sizing Guide</Link></li>
                <li><Link to="/contact">Contact Support</Link></li>
              </ul>
            </div>

            <div className="footer-col">
              <h3>Policies &amp; Studio</h3>
              <ul className="footer-links">
                <li><Link to="/privacy">Privacy Notice</Link></li>
                <li><Link to="/terms">Terms &amp; Conditions</Link></li>
                <li><Link to="/shipping-returns">Shipping &amp; Returns</Link></li>
                <li><Link to="/admin">Owner Admin</Link></li>
              </ul>
            </div>
          </div>

          <div
            style={{
              marginTop: '2rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '0.75rem',
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>
              © {new Date().getFullYear()} Subcultures Style Studio. Physical bundles curated in Florida from thrift, vintage &amp; select new finds.
            </span>
            <span>
              Quiz &amp; dress-up game are 100% free experiences.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
