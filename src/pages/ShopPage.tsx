import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles, ArrowRight } from 'lucide-react';
import { AESTHETIC_BUNDLES, BUNDLE_TIERS, type AestheticId } from '../../shared/catalog';

const AESTHETICS: AestheticId[] = ['y2k', 'fairycore', 'alternative'];

export function ShopPage() {
  return (
    <div className="container section">
      <div style={{ textAlign: 'center', maxWidth: '720px', marginInline: 'auto', marginBottom: '2.5rem' }}>
        <span className="pill-badge">
          <ShoppingBag size={13} aria-hidden="true" />
          Curated Physical Fashion Bundles
        </span>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginTop: '0.75rem' }}>
          Shop Style Bundles
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.75rem' }}>
          Choose your primary aesthetic below. All three aesthetics share the same bundle tiers
          and transparent pricing — and your post-purchase questionnaire lets you blend in
          secondary substyles too.
        </p>
      </div>

      {/* Aesthetic Cards */}
      <div className="grid-3" style={{ marginBottom: '3rem' }}>
        {AESTHETICS.map((id) => {
          const item = AESTHETIC_BUNDLES[id];
          return (
            <article key={id} className="surface-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ aspectRatio: '4 / 5', overflow: 'hidden', background: '#fff' }}>
                <img
                  src={item.heroImage}
                  alt={item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {item.substyleHighlights.map((tag) => (
                    <span key={tag} className="pill-badge" style={{ fontSize: '0.72rem' }}>
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 style={{ fontSize: '1.55rem' }}>{item.name}</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem', margin: 0, flex: 1 }}>
                  {item.description}
                </p>
                <Link to={`/shop/${id}`} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
                  <span>Choose Tier &amp; Personalize</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Shared Tier Table */}
      <div className="surface-card-elevated" style={{ padding: '2rem' }}>
        <h2 style={{ fontSize: '1.65rem', marginBottom: '0.5rem' }}>
          Shared Tier Structure (All Aesthetics)
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 0, marginBottom: '1.5rem' }}>
          Whether you pick Y2K, Fairycore, or Alternative, every tier includes hand-sourced
          clothing items, a curated accessory, and access to the post-purchase personalization
          questionnaire + bonus dress-up closet pieces.
        </p>

        <div className="grid-3">
          {BUNDLE_TIERS.map((tier) => (
            <div key={tier.id} className="surface-card" style={{ padding: '1.35rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1.25rem' }}>{tier.name}</h3>
                <strong style={{ fontSize: '1.4rem', color: 'var(--accent-primary)' }}>{tier.priceDisplay}</strong>
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {tier.clothingCount} clothing items + {tier.accessoryCount} accessory
              </p>
            </div>
          ))}
        </div>

        <div className="alert-banner" style={{ marginTop: '1.5rem' }}>
          <strong>Important Curation Note:</strong> Listing collages and photos show examples of
          previous bundles and aesthetic inspiration. Because pieces are individually sourced
          primarily from thrift and vintage inventory (and occasional new stock), pictured items
          are not guaranteed. Need help deciding?{' '}
          <Link to="/quiz" style={{ textDecoration: 'underline', fontWeight: 700 }}>
            Take our free Style Quiz
          </Link>
          .
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <Link to="/order-questionnaire" className="btn btn-secondary">
          <Sparkles size={16} aria-hidden="true" />
          Already ordered? Complete your questionnaire
        </Link>
      </div>
    </div>
  );
}
