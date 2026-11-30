import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Info, Lock, ShoppingBag, ArrowLeft } from 'lucide-react';
import {
  AESTHETIC_BUNDLES,
  BUNDLE_TIERS,
  isValidAesthetic,
  type BundleTierId,
} from '../../shared/catalog';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export function BundleDetailPage() {
  const { aesthetic: paramAesthetic } = useParams<{ aesthetic: string }>();
  const aesthetic = paramAesthetic && isValidAesthetic(paramAesthetic) ? paramAesthetic : null;

  const { customer } = useAuth();
  const [selectedTier, setSelectedTier] = useState<BundleTierId>('small');
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [email, setEmail] = useState(customer?.email || '');
  const [shippingName, setShippingName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!aesthetic) {
    return (
      <div className="container section">
        <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h1>Bundle Not Found</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Choose Y2K, Fairycore, or Alternative from our shop.
          </p>
          <Link to="/shop" className="btn btn-primary">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const bundle = AESTHETIC_BUNDLES[aesthetic];
  const tierConfig = BUNDLE_TIERS.find((t) => t.id === selectedTier) ?? BUNDLE_TIERS[1];
  const activePhoto = bundle.galleryImages[activePhotoIndex] ?? bundle.galleryImages[0];

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = (email || customer?.email || '').trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address for your order confirmation and questionnaire access.');
      return;
    }

    setSubmitting(true);
    try {
      const savedQuizId = sessionStorage.getItem('sss_last_quiz_id');
      const res = await apiFetch<{ checkoutUrl: string }>('/api/checkout/session', {
        method: 'POST',
        body: JSON.stringify({
          aesthetic,
          tier: selectedTier,
          email: trimmedEmail,
          shippingName: shippingName.trim() || undefined,
          linkedQuizResultId: savedQuizId || null,
        }),
      });
      window.location.href = res.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout.');
      setSubmitting(false);
    }
  };

  return (
    <div className="container section">
      <div style={{ marginBottom: '1.25rem' }}>
        <Link to="/shop" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} aria-hidden="true" />
          All Style Bundles
        </Link>
      </div>

      <div className="grid-2" style={{ alignItems: 'start', gap: '2rem' }}>
        {/* Left: Sample Gallery */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="surface-card" style={{ overflow: 'hidden', background: '#fff' }}>
            <div style={{ aspectRatio: '4 / 5', overflow: 'hidden' }}>
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{ padding: '0.85rem 1.15rem', background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              <strong>Illustrative Example:</strong> {activePhoto.caption}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.65rem' }}>
            {bundle.galleryImages.map((img, idx) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                style={{
                  padding: 0,
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: idx === activePhotoIndex ? '3px solid var(--accent-primary)' : '2px solid var(--border-color)',
                  cursor: 'pointer',
                  aspectRatio: '1 / 1',
                  background: '#fff',
                }}
                aria-label={`View sample image ${idx + 1}`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Bundle Configuration & Checkout */}
        <div className="surface-card" style={{ padding: 'clamp(1.4rem, 3vw, 2.2rem)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
              {bundle.substyleHighlights.map((tag) => (
                <span key={tag} className="pill-badge">{tag}</span>
              ))}
            </div>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)' }}>{bundle.name}</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: 0 }}>
              {bundle.description}
            </p>
          </div>

          {/* Tier Selector */}
          <div>
            <div className="field-label" style={{ marginBottom: '0.6rem' }}>
              1. Select Your Bundle Tier
            </div>
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {BUNDLE_TIERS.map((tier) => {
                const active = selectedTier === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTier(tier.id)}
                    aria-pressed={active}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.95rem 1.15rem',
                      borderRadius: '16px',
                      border: active ? '2.5px solid var(--accent-primary)' : '2px solid var(--border-color)',
                      background: active ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.02rem' }}>{tier.name}</div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                        {tier.clothingCount} clothing items + {tier.accessoryCount} accessory
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--accent-primary)' }}>
                        {tier.priceDisplay}
                      </span>
                      {active && <Check size={18} color="var(--accent-primary)" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Disclaimers */}
          <div className="alert-banner" style={{ fontSize: '0.86rem' }}>
            <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start' }}>
              <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>One-of-a-kind curation:</strong> Every bundle is personally curated from thrift,
                vintage, and occasional new stock. Sample photos show style direction, not exact items.
                Right after payment, you’ll complete a personalization questionnaire (top size,
                free-text bottom size, colors, no-gos &amp; substyles). Orders left without a
                questionnaire follow our free-size / XL fallback policy.
              </div>
            </div>
          </div>

          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.4rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            {bundle.curationNotes.map((note) => (
              <li key={note}>✦ {note}</li>
            ))}
          </ul>

          {/* Checkout Form */}
          <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
            <div className="field-group">
              <label htmlFor="checkout-email" className="field-label">
                Email for order confirmation &amp; questionnaire access *
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                className="input-control"
                placeholder="you@example.com"
                value={email || customer?.email || ''}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="checkout-name" className="field-label">
                Recipient Name (optional — Stripe also collects shipping details)
              </label>
              <input
                id="checkout-name"
                type="text"
                className="input-control"
                placeholder="Your name"
                value={shippingName}
                onChange={(e) => setShippingName(e.target.value)}
              />
            </div>

            {error && <div className="alert-banner alert-error">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', paddingBlock: '0.95rem', fontSize: '1rem' }}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              {submitting
                ? 'Starting Secure Checkout…'
                : `Checkout ${bundle.shortName} (${tierConfig.name}) — ${tierConfig.priceDisplay}`}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <Lock size={13} aria-hidden="true" />
              <span>Secure checkout powered by Stripe • Price verified server-side</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
