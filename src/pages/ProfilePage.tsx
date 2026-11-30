import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LogOut, Mail, Sparkles, Trash2 } from 'lucide-react';
import {
  AESTHETIC_BUNDLES,
  FULFILLMENT_STATUS_LABELS,
  type AestheticId,
  type FulfillmentStatus,
} from '../../shared/catalog';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { DollStage } from '../components/dress-up/DollStage';

interface SavedDoll {
  id: string;
  name: string;
  skinTone: string;
  hairId: string;
  items: Record<string, string | null>;
  createdAt: string;
}

interface SavedQuiz {
  id: string;
  primaryAesthetic: AestheticId;
  result: { blendTitle: string; percentages: Record<AestheticId, number> };
  createdAt: string;
}

export function ProfilePage() {
  const [searchParams] = useSearchParams();
  const magicToken = searchParams.get('token') || '';
  const { authenticated, customer, orders, refreshSession, logout } = useAuth();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [dolls, setDolls] = useState<SavedDoll[]>([]);
  const [quizzes, setQuizzes] = useState<SavedQuiz[]>([]);

  useEffect(() => {
    if (!magicToken) return;
    apiFetch('/api/customer/email-access/verify', {
      method: 'POST',
      body: JSON.stringify({ token: magicToken }),
    })
      .then(() => refreshSession())
      .catch((err) => setError(err instanceof Error ? err.message : 'Invalid link.'));
  }, [magicToken, refreshSession]);

  useEffect(() => {
    if (!authenticated) return;
    apiFetch<{ dolls: SavedDoll[] }>('/api/customer/saved-dolls')
      .then((res) => setDolls(res.dolls))
      .catch(() => {});
    apiFetch<{ results: SavedQuiz[] }>('/api/customer/quiz-results')
      .then((res) => setQuizzes(res.results))
      .catch(() => {});
  }, [authenticated]);

  const handleRequestCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ devPreviewCode?: string }>(
        '/api/customer/email-access/request',
        {
          method: 'POST',
          body: JSON.stringify({ email, purpose: 'profile_access' }),
        },
      );
      setOtpRequested(true);
      setDevPreviewCode(res.devPreviewCode ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send code.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyCode = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await apiFetch('/api/customer/email-access/verify', {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      });
      await refreshSession();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const toggleMarketing = async (checked: boolean) => {
    await apiFetch('/api/customer/marketing-consent', {
      method: 'PATCH',
      body: JSON.stringify({ marketingConsent: checked }),
    });
    await refreshSession();
  };

  const deleteDoll = async (id: string) => {
    await apiFetch(`/api/customer/saved-dolls/${id}`, { method: 'DELETE' });
    setDolls((prev) => prev.filter((d) => d.id !== id));
  };

  if (!authenticated || !customer) {
    return (
      <div className="container section" style={{ maxWidth: '540px' }}>
        <div className="surface-card" style={{ padding: '2.2rem', display: 'grid', gap: '1.1rem' }}>
          <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>
            <Mail size={13} aria-hidden="true" />
            Passwordless Email Access
          </span>
          <h1 style={{ fontSize: '1.9rem' }}>Your Saved Dolls &amp; Orders</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            No usernames or passwords needed. Sign in with a 6-digit email verification code to
            view your saved doll looks, quiz history, and bundle orders.
          </p>

          {error && <div className="alert-banner alert-error">{error}</div>}

          {!otpRequested ? (
            <form onSubmit={handleRequestCode} style={{ display: 'grid', gap: '0.9rem' }}>
              <div className="field-group">
                <label htmlFor="prof-email" className="field-label">Email Address</label>
                <input
                  id="prof-email"
                  type="email"
                  required
                  className="input-control"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Sending Code…' : 'Send Verification Code'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} style={{ display: 'grid', gap: '0.9rem' }}>
              <div className="field-group">
                <label htmlFor="prof-code" className="field-label">
                  Enter 6-Digit Code sent to {email}
                </label>
                <input
                  id="prof-code"
                  type="text"
                  required
                  minLength={6}
                  maxLength={6}
                  className="input-control"
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
                {devPreviewCode && (
                  <span className="field-hint">
                    Local Dev Preview Code: <strong>{devPreviewCode}</strong>
                  </span>
                )}
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Verifying…' : 'Verify & Open Profile'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container section" style={{ display: 'grid', gap: '2rem' }}>
      <div className="surface-card" style={{ padding: '1.75rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <span className="pill-badge">
            <Sparkles size={13} aria-hidden="true" />
            Verified Email Profile
          </span>
          <h1 style={{ fontSize: '1.85rem', marginTop: '0.45rem' }}>{customer.email}</h1>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={logout}>
          <LogOut size={15} aria-hidden="true" />
          Sign Out
        </button>
      </div>

      {/* Saved Dolls */}
      <section className="surface-card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.45rem' }}>Saved Dress-Up Dolls ({dolls.length})</h2>
          <Link to="/dress-up" className="btn btn-primary btn-sm">Create New Look</Link>
        </div>

        {dolls.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            You haven’t saved any doll outfits yet. Open the Dress-Up Closet and tap “Save Doll”!
          </p>
        ) : (
          <div className="grid-3">
            {dolls.map((doll) => (
              <div key={doll.id} className="surface-card-elevated" style={{ padding: '1rem', display: 'grid', gap: '0.75rem' }}>
                <DollStage
                  compact
                  outfit={{
                    skinTone: doll.skinTone,
                    hairId: doll.hairId,
                    topId: doll.items.topId ?? null,
                    bottomId: doll.items.bottomId ?? null,
                    dressId: doll.items.dressId ?? null,
                    outerwearId: doll.items.outerwearId ?? null,
                    shoesId: doll.items.shoesId ?? null,
                    accessoryNeckId: doll.items.accessoryNeckId ?? null,
                    accessoryBagId: doll.items.accessoryBagId ?? null,
                    accessoryHeadId: doll.items.accessoryHeadId ?? null,
                  }}
                />
                <div style={{ fontWeight: 800, textAlign: 'center' }}>{doll.name}</div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                  <Link to={`/dress-up?load=${encodeURIComponent(doll.id)}`} className="btn btn-secondary btn-sm">
                    Load in Closet
                  </Link>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => deleteDoll(doll.id)} aria-label={`Delete ${doll.name}`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Paid Orders */}
      <section className="surface-card" style={{ padding: '1.75rem' }}>
        <h2 style={{ fontSize: '1.45rem', marginBottom: '1rem' }}>Bundle Orders ({orders.length})</h2>
        {orders.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            No paid bundle orders yet.{' '}
            <Link to="/shop" style={{ textDecoration: 'underline', fontWeight: 700 }}>Browse Style Bundles</Link>
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {orders.map((ord) => (
              <div key={ord.public_reference} className="surface-card-elevated" style={{ padding: '1rem 1.25rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem' }}>
                <div>
                  <div style={{ fontWeight: 800 }}>
                    <code>{ord.public_reference}</code> — {AESTHETIC_BUNDLES[ord.aesthetic].name} ({ord.tier.toUpperCase()})
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Fulfillment: {FULFILLMENT_STATUS_LABELS[ord.fulfillment_status as FulfillmentStatus] ?? ord.fulfillment_status} • Questionnaire: <strong>{ord.questionnaire_status.replace('_', ' ')}</strong>
                  </div>
                </div>
                <Link to={`/order-questionnaire?ref=${encodeURIComponent(ord.public_reference)}`} className="btn btn-primary btn-sm">
                  {ord.questionnaire_status === 'completed' ? 'View Questionnaire' : 'Complete Questionnaire'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Quiz Results & Optional Marketing */}
      <div className="grid-2">
        <section className="surface-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '0.85rem' }}>Saved Quiz Results ({quizzes.length})</h2>
          {quizzes.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
              Take the <Link to="/quiz" style={{ textDecoration: 'underline' }}>Style Quiz</Link> while signed in to save results here.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {quizzes.map((q) => (
                <div key={q.id} className="surface-card-elevated" style={{ padding: '0.85rem 1rem' }}>
                  <div style={{ fontWeight: 800 }}>{q.result.blendTitle}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Y2K {q.result.percentages.y2k}% • Alt {q.result.percentages.alternative}% • Fairy {q.result.percentages.fairycore}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '0.85rem' }}>Email Preferences</h2>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', cursor: 'pointer', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={customer.marketingConsent}
              onChange={(e) => toggleMarketing(e.target.checked)}
              style={{ marginTop: 4 }}
            />
            <span>
              Receive optional updates about new bundle drops and studio restocks. (Transactional
              order receipts &amp; verification codes are always delivered regardless of this setting.)
            </span>
          </label>
        </section>
      </div>
    </div>
  );
}
