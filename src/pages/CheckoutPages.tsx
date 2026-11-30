import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, Gamepad2, Lock, XCircle } from 'lucide-react';
import { AESTHETIC_BUNDLES, BUNDLE_TIERS, type AestheticId, type BundleTierId } from '../../shared/catalog';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export function CheckoutTestStripePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id') || '';

  const [shippingName, setShippingName] = useState('Avery Rivera');
  const [line1, setLine1] = useState('742 Magnolia Blvd');
  const [city, setCity] = useState('Orlando');
  const [state, setState] = useState('FL');
  const [postal, setPostal] = useState('32801');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOutcome = async (outcome: 'paid' | 'cancel', e?: FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch<{ status: string; publicReference: string }>(
        '/api/checkout/test-simulate',
        {
          method: 'POST',
          body: JSON.stringify({
            sessionId,
            outcome,
            shippingName,
            shippingAddress: {
              line1,
              city,
              state,
              postal_code: postal,
              country: 'US',
            },
          }),
        },
      );
      if (res.status === 'paid') {
        navigate(`/checkout/success?session_id=${encodeURIComponent(sessionId)}`);
      } else {
        navigate(`/checkout/cancel?ref=${encodeURIComponent(res.publicReference)}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed.');
      setBusy(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: '580px' }}>
      <div className="surface-card" style={{ padding: '2rem', display: 'grid', gap: '1.1rem' }}>
        <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>
          <Lock size={13} aria-hidden="true" />
          Local Stripe Test Mode Simulator
        </span>
        <h1 style={{ fontSize: '1.7rem' }}>Test Checkout Session</h1>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <code>STRIPE_SECRET_KEY</code> is not set in local dev, so this simulator fires the exact
          server-side webhook workflow that real Stripe Checkout triggers after payment.
        </p>

        {error && <div className="alert-banner alert-error">{error}</div>}

        <form onSubmit={(e) => handleOutcome('paid', e)} style={{ display: 'grid', gap: '0.85rem' }}>
          <div className="field-group">
            <label className="field-label" htmlFor="sim-name">Shipping Name</label>
            <input id="sim-name" className="input-control" required value={shippingName} onChange={(e) => setShippingName(e.target.value)} />
          </div>
          <div className="field-group">
            <label className="field-label" htmlFor="sim-line1">Street Address</label>
            <input id="sim-line1" className="input-control" required value={line1} onChange={(e) => setLine1(e.target.value)} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 0.7fr 0.9fr', gap: '0.6rem' }}>
            <div className="field-group">
              <label className="field-label" htmlFor="sim-city">City</label>
              <input id="sim-city" className="input-control" required value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="sim-state">State</label>
              <input id="sim-state" className="input-control" required value={state} onChange={(e) => setState(e.target.value)} />
            </div>
            <div className="field-group">
              <label className="field-label" htmlFor="sim-zip">ZIP</label>
              <input id="sim-zip" className="input-control" required value={postal} onChange={(e) => setPostal(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={busy} style={{ flex: 1 }}>
              {busy ? 'Confirming Webhook…' : 'Simulate Paid Checkout'}
            </button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => handleOutcome('cancel')}>
              Cancel Checkout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CheckoutSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';
  const { refreshSession } = useAuth();

  const [loading, setLoading] = useState(true);
  const [orderInfo, setOrderInfo] = useState<{
    publicReference: string;
    aesthetic: AestheticId;
    tier: BundleTierId;
    priceCents: number;
    paymentStatus: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('Missing checkout session ID.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    let attempts = 0;

    const check = async () => {
      try {
        const data = await apiFetch<{
          publicReference: string;
          aesthetic: AestheticId;
          tier: BundleTierId;
          priceCents: number;
          paymentStatus: string;
        }>(`/api/checkout/status/${encodeURIComponent(sessionId)}`);

        if (cancelled) return;
        setOrderInfo(data);

        if (data.paymentStatus === 'paid') {
          await refreshSession();
          setLoading(false);
          return;
        }
        if (attempts < 5) {
          attempts += 1;
          window.setTimeout(check, 1200);
        } else {
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to verify order.');
          setLoading(false);
        }
      }
    };

    void check();
    return () => {
      cancelled = true;
    };
  }, [sessionId, refreshSession]);

  if (loading) {
    return (
      <div className="container section" style={{ maxWidth: '680px' }}>
        <div className="surface-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <h1>Confirming Your Payment…</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Waiting for server-side Stripe webhook confirmation. Please keep this page open.
          </p>
        </div>
      </div>
    );
  }

  if (error || !orderInfo) {
    return (
      <div className="container section" style={{ maxWidth: '680px' }}>
        <div className="surface-card" style={{ padding: '2.5rem', textAlign: 'center', display: 'grid', gap: '1rem' }}>
          <h1>Could Not Verify Session</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{error || 'Order not found.'}</p>
          <div>
            <Link to="/order-questionnaire" className="btn btn-primary">Look Up Order</Link>
          </div>
        </div>
      </div>
    );
  }

  const bundle = AESTHETIC_BUNDLES[orderInfo.aesthetic];
  const tier = BUNDLE_TIERS.find((t) => t.id === orderInfo.tier);

  return (
    <div className="container section" style={{ maxWidth: '760px' }}>
      <div className="surface-card" style={{ padding: 'clamp(1.5rem, 4vw, 2.75rem)', display: 'grid', gap: '1.35rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#2f9e62', fontWeight: 800 }}>
          <CheckCircle2 size={24} />
          <span>{orderInfo.paymentStatus === 'paid' ? 'Payment Verified!' : 'Order Status: ' + orderInfo.paymentStatus}</span>
        </div>

        <h1 style={{ fontSize: 'clamp(1.85rem, 3.5vw, 2.6rem)' }}>
          Thank You for Your {bundle.shortName} Bundle Order!
        </h1>

        <div className="surface-card-elevated" style={{ padding: '1.25rem', display: 'grid', gap: '0.45rem' }}>
          <div><strong>Order Reference:</strong> <code style={{ fontSize: '1.05rem' }}>{orderInfo.publicReference}</code></div>
          <div><strong>Bundle:</strong> {bundle.name} — {tier?.name} (${(orderInfo.priceCents / 100).toFixed(0)})</div>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            Save your order reference! You can also return anytime via the Order Questionnaire link in the menu.
          </div>
        </div>

        <div className="alert-banner">
          <strong>Next Step — Personalize Your Bundle:</strong> Complete your post-purchase
          questionnaire now so the owner knows your sizes, favorite colors, no-gos, and substyle mix
          before curating your box.
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
          <Link
            to={`/order-questionnaire?ref=${encodeURIComponent(orderInfo.publicReference)}`}
            className="btn btn-primary"
          >
            <ClipboardCheck size={18} aria-hidden="true" />
            Complete Personalization Questionnaire
          </Link>
          <Link
            to={`/dress-up?aesthetic=${orderInfo.aesthetic}`}
            className="btn btn-secondary"
          >
            <Gamepad2 size={18} aria-hidden="true" />
            Explore Bonus {bundle.shortName} Closet
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CheckoutCancelPage() {
  return (
    <div className="container section" style={{ maxWidth: '640px' }}>
      <div className="surface-card" style={{ padding: '2.25rem', textAlign: 'center', display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'inline-flex', justifyContent: 'center', color: 'var(--text-muted)' }}>
          <XCircle size={38} />
        </div>
        <h1>Checkout Canceled</h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          No payment was processed and no paid order was created. You can review the bundle tiers or
          keep exploring the free quiz and dress-up game anytime.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/shop" className="btn btn-primary">Return to Shop</Link>
          <Link to="/dress-up" className="btn btn-secondary">Play Dress-Up Game</Link>
        </div>
      </div>
    </div>
  );
}
