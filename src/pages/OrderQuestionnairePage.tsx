import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Lock, Save, Sparkles } from 'lucide-react';
import {
  AESTHETIC_BUNDLES,
  FAVORITE_COLOR_OPTIONS,
  SUBSTYLE_OPTIONS,
  TOP_SIZE_OPTIONS,
  type AestheticId,
} from '../../shared/catalog';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

interface LoadedOrder {
  id: string;
  public_reference: string;
  aesthetic: AestheticId;
  tier: string;
  payment_status: string;
  fulfillment_status: string;
  linked_doll_id: string | null;
}

interface SavedDollSummary {
  id: string;
  name: string;
}

export function OrderQuestionnairePage() {
  const [searchParams] = useSearchParams();
  const initialRef = (searchParams.get('ref') || '').toUpperCase();
  const magicToken = searchParams.get('token') || '';

  const { authenticated, orders, refreshSession } = useAuth();

  // Returning lookup state
  const [lookupRef, setLookupRef] = useState(initialRef);
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupCode, setLookupCode] = useState('');
  const [otpSentMsg, setOtpSentMsg] = useState<string | null>(null);
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  // Active questionnaire state
  const [activeRef, setActiveRef] = useState<string>(initialRef);
  const [order, setOrder] = useState<LoadedOrder | null>(null);
  const [topSize, setTopSize] = useState('');
  const [topSizeNotes, setTopSizeNotes] = useState('');
  const [bottomSize, setBottomSize] = useState('');
  const [favoriteColors, setFavoriteColors] = useState<string[]>([]);
  const [dislikesNogos, setDislikesNogos] = useState('');
  const [mascFemScore, setMascFemScore] = useState(50);
  const [substyles, setSubstyles] = useState<string[]>([]);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [linkedDollId, setLinkedDollId] = useState<string>('');
  const [completionStatus, setCompletionStatus] = useState<string>('not_started');
  const [lockedAt, setLockedAt] = useState<string | null>(null);

  const [savedDolls, setSavedDolls] = useState<SavedDollSummary[]>([]);
  const [loadingForm, setLoadingForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // If magic token in URL, verify immediately
  useEffect(() => {
    if (!magicToken) return;
    apiFetch<{ verified: boolean; orderReference?: string }>(
      '/api/customer/email-access/verify',
      {
        method: 'POST',
        body: JSON.stringify({ token: magicToken }),
      },
    )
      .then(async (res) => {
        await refreshSession();
        if (res.orderReference) setActiveRef(res.orderReference);
      })
      .catch((err) => {
        setLookupError(err instanceof Error ? err.message : 'Invalid or expired link.');
      });
  }, [magicToken, refreshSession]);

  // If customer is signed in and has no activeRef yet, pick their first order needing questionnaire
  useEffect(() => {
    if (!activeRef && authenticated && orders.length > 0) {
      const pending = orders.find((o) => o.questionnaire_status !== 'completed') ?? orders[0];
      setActiveRef(pending.public_reference);
    }
  }, [activeRef, authenticated, orders]);

  const loadQuestionnaire = useCallback(async (ref: string) => {
    if (!ref) return;
    setLoadingForm(true);
    setFormError(null);
    try {
      const data = await apiFetch<{
        order: LoadedOrder;
        questionnaire: {
          topSize: string;
          topSizeNotes: string;
          bottomSize: string;
          favoriteColors: string[];
          dislikesNogos: string;
          mascFemScore: number;
          substyles: string[];
          additionalNotes: string;
          completionStatus: string;
          lockedAt: string | null;
        } | null;
      }>(`/api/orders/${encodeURIComponent(ref)}/questionnaire`);

      setOrder(data.order);
      setLinkedDollId(data.order.linked_doll_id || '');
      if (data.questionnaire) {
        setTopSize(data.questionnaire.topSize);
        setTopSizeNotes(data.questionnaire.topSizeNotes);
        setBottomSize(data.questionnaire.bottomSize);
        setFavoriteColors(data.questionnaire.favoriteColors);
        setDislikesNogos(data.questionnaire.dislikesNogos);
        setMascFemScore(data.questionnaire.mascFemScore);
        setSubstyles(data.questionnaire.substyles);
        setAdditionalNotes(data.questionnaire.additionalNotes);
        setCompletionStatus(data.questionnaire.completionStatus);
        setLockedAt(data.questionnaire.lockedAt);
      }
    } catch {
      setOrder(null);
    } finally {
      setLoadingForm(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated && activeRef) {
      void loadQuestionnaire(activeRef);
      apiFetch<{ dolls: SavedDollSummary[] }>('/api/customer/saved-dolls')
        .then((res) => setSavedDolls(res.dolls))
        .catch(() => {});
    }
  }, [authenticated, activeRef, loadQuestionnaire]);

  const handleRequestLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setOtpSentMsg(null);
    try {
      const res = await apiFetch<{ message: string; devPreviewCode?: string }>(
        '/api/customer/email-access/request',
        {
          method: 'POST',
          body: JSON.stringify({
            email: lookupEmail,
            purpose: 'order_lookup',
            orderReference: lookupRef.trim().toUpperCase(),
          }),
        },
      );
      setOtpSentMsg(res.message);
      setDevPreviewCode(res.devPreviewCode ?? null);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to send code.');
    }
  };

  const handleVerifyLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    try {
      const res = await apiFetch<{ orderReference?: string }>(
        '/api/customer/email-access/verify',
        {
          method: 'POST',
          body: JSON.stringify({
            email: lookupEmail,
            code: lookupCode,
          }),
        },
      );
      await refreshSession();
      const targetRef = (res.orderReference || lookupRef).trim().toUpperCase();
      setActiveRef(targetRef);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Verification failed.');
    }
  };

  const toggleColor = (color: string) => {
    setFavoriteColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color],
    );
  };

  const toggleSubstyle = (id: string) => {
    setSubstyles((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const handleSave = async (action: 'save_draft' | 'submit') => {
    if (!order) return;
    setSaving(true);
    setFeedback(null);
    setFormError(null);
    try {
      const res = await apiFetch<{ completionStatus: string }>(
        `/api/orders/${encodeURIComponent(order.public_reference)}/questionnaire`,
        {
          method: 'PUT',
          body: JSON.stringify({
            action,
            topSize,
            topSizeNotes,
            bottomSize,
            favoriteColors,
            dislikesNogos,
            mascFemScore,
            substyles,
            additionalNotes,
            linkedDollId: linkedDollId || null,
          }),
        },
      );
      setCompletionStatus(res.completionStatus);
      await refreshSession();
      setFeedback(
        action === 'submit'
          ? 'Questionnaire submitted! Your curation profile is marked complete.'
          : 'Draft saved — you can return anytime to finish.',
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save questionnaire.');
    } finally {
      setSaving(false);
    }
  };

  const mascFemLabel = (() => {
    if (mascFemScore <= 25) return 'Strongly Masculine-Leaning';
    if (mascFemScore <= 42) return 'Slightly Masculine-Leaning';
    if (mascFemScore <= 58) return 'Balanced / Mixed Styling';
    if (mascFemScore <= 75) return 'Slightly Feminine-Leaning';
    return 'Strongly Feminine-Leaning';
  })();

  // View 1: Secure Returning Customer Lookup (if not verified or order not accessible yet)
  if (!authenticated || (!loadingForm && !order)) {
    return (
      <div className="container section" style={{ maxWidth: '640px' }}>
        <div className="surface-card" style={{ padding: 'clamp(1.5rem, 4vw, 2.4rem)', display: 'grid', gap: '1.15rem' }}>
          <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>
            <Lock size={13} aria-hidden="true" />
            Protected Order Verification
          </span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.25rem)' }}>
            Access Your Order Questionnaire
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
            To protect your privacy and shipping details, we verify both your{' '}
            <strong>Order Reference</strong> and your <strong>Checkout Email</strong> with a
            one-time code before opening your questionnaire.
          </p>

          {lookupError && <div className="alert-banner alert-error">{lookupError}</div>}
          {otpSentMsg && <div className="alert-banner alert-success">{otpSentMsg}</div>}

          {!otpSentMsg ? (
            <form onSubmit={handleRequestLookup} style={{ display: 'grid', gap: '0.9rem' }}>
              <div className="field-group">
                <label className="field-label" htmlFor="lookup-ref">Order Reference *</label>
                <input
                  id="lookup-ref"
                  type="text"
                  required
                  className="input-control"
                  placeholder="SSS-XXXXXX"
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value.toUpperCase())}
                />
              </div>
              <div className="field-group">
                <label className="field-label" htmlFor="lookup-email">Checkout Email *</label>
                <input
                  id="lookup-email"
                  type="email"
                  required
                  className="input-control"
                  placeholder="you@example.com"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Send Verification Code
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyLookup} style={{ display: 'grid', gap: '0.9rem' }}>
              <div className="field-group">
                <label className="field-label" htmlFor="lookup-code">6-Digit Verification Code *</label>
                <input
                  id="lookup-code"
                  type="text"
                  required
                  minLength={6}
                  maxLength={6}
                  className="input-control"
                  placeholder="123456"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                />
                {devPreviewCode && (
                  <span className="field-hint">
                    Local Dev Preview Code: <strong>{devPreviewCode}</strong>
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Unlock Questionnaire
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setOtpSentMsg(null);
                    setLookupCode('');
                  }}
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (loadingForm || !order) {
    return (
      <div className="container section" style={{ maxWidth: '720px' }}>
        <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
          Loading your personalization questionnaire…
        </div>
      </div>
    );
  }

  const bundle = AESTHETIC_BUNDLES[order.aesthetic];
  const substyleList = SUBSTYLE_OPTIONS[order.aesthetic];
  const isLocked = Boolean(lockedAt);

  return (
    <div className="container section" style={{ maxWidth: '880px' }}>
      {/* Order switcher if customer has multiple orders */}
      {orders.length > 1 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>Your Orders:</span>
          {orders.map((o) => (
            <button
              key={o.public_reference}
              type="button"
              onClick={() => setActiveRef(o.public_reference)}
              className={o.public_reference === order.public_reference ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
            >
              {o.public_reference} ({o.aesthetic})
            </button>
          ))}
        </div>
      )}

      <div className="surface-card" style={{ padding: 'clamp(1.5rem, 4vw, 2.5rem)', display: 'grid', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
          <span className="pill-badge">
            <Sparkles size={13} aria-hidden="true" />
            {bundle.name} • Order {order.public_reference}
          </span>
          <span className="pill-badge">
            Status: {completionStatus.replace('_', ' ')}
          </span>
        </div>

        <div>
          <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.35rem)' }}>
            Post-Purchase Personalization Questionnaire
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: 0 }}>
            These answers guide how our owner hand-curates your physical bundle. Preferences guide
            curation rather than guaranteeing an exact brand, color, or garment.
          </p>
        </div>

        <div className="alert-banner" style={{ fontSize: '0.86rem' }}>
          <strong>Fallback Policy Notice:</strong> Customers who do not submit a completed
          questionnaire will be sent free-size or XL items so the order can still be curated.
        </div>

        {isLocked && (
          <div className="alert-banner alert-error">
            This questionnaire has been locked because curation is underway. Contact support if
            you need an urgent update.
          </div>
        )}

        {formError && <div className="alert-banner alert-error">{formError}</div>}
        {feedback && (
          <div className="alert-banner alert-success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} />
            <span>{feedback}</span>
          </div>
        )}

        {/* 1. Top Size */}
        <div className="field-group">
          <label htmlFor="q-top-size" className="field-label">1. Top Size *</label>
          <select
            id="q-top-size"
            className="select-control"
            disabled={isLocked}
            value={topSize}
            onChange={(e) => setTopSize(e.target.value)}
          >
            <option value="">Select your top size…</option>
            {TOP_SIZE_OPTIONS.map((sz) => (
              <option key={sz} value={sz}>{sz}</option>
            ))}
          </select>
          <input
            type="text"
            className="input-control"
            disabled={isLocked}
            placeholder="Optional fit notes (e.g. prefer cropped vs oversized, long torso, etc.)"
            value={topSizeNotes}
            onChange={(e) => setTopSizeNotes(e.target.value)}
            maxLength={300}
          />
        </div>

        {/* 2. Bottom Size (Free Text) */}
        <div className="field-group">
          <label htmlFor="q-bottom-size" className="field-label">2. Bottom Size (Free Text) *</label>
          <input
            id="q-bottom-size"
            type="text"
            className="input-control"
            disabled={isLocked}
            maxLength={120}
            placeholder="e.g., Women's 6 / 28 waist / M leggings / 30 inseam"
            value={bottomSize}
            onChange={(e) => setBottomSize(e.target.value)}
          />
          <span className="field-hint">
            Enter waist measurement, numeric jeans size, letter size, or fit notes.
          </span>
        </div>

        {/* 3. Favorite Colors (Multi-select) */}
        <div className="field-group">
          <span className="field-label">3. Favorite Colors (Select all that apply) *</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {FAVORITE_COLOR_OPTIONS.map((color) => {
              const selected = favoriteColors.includes(color);
              return (
                <button
                  key={color}
                  type="button"
                  disabled={isLocked}
                  onClick={() => toggleColor(color)}
                  aria-pressed={selected}
                  className={selected ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Dislikes / Absolute No-Gos */}
        <div className="field-group">
          <label htmlFor="q-nogos" className="field-label">4. Dislikes &amp; Absolute No-Gos</label>
          <textarea
            id="q-nogos"
            rows={3}
            disabled={isLocked}
            className="textarea-control"
            maxLength={1000}
            placeholder="List fabrics, cuts, colors, motifs, or items you never want (e.g., no wool, no mini skirts, no neon yellow, no animal print)..."
            value={dislikesNogos}
            onChange={(e) => setDislikesNogos(e.target.value)}
          />
        </div>

        {/* 5. Masculine-to-Feminine Styling Slider */}
        <div className="field-group surface-card-elevated" style={{ padding: '1.15rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <label htmlFor="q-masc-fem" className="field-label">
              5. Masculine-to-Feminine Styling Balance
            </label>
            <span className="pill-badge">{mascFemLabel} ({mascFemScore}%)</span>
          </div>
          <input
            id="q-masc-fem"
            type="range"
            min={0}
            max={100}
            disabled={isLocked}
            value={mascFemScore}
            onChange={(e) => setMascFemScore(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-primary)', marginTop: '0.5rem' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span>0 — More Masculine / Baggy</span>
            <span>50 — Mixed</span>
            <span>100 — More Feminine / Fitted</span>
          </div>
        </div>

        {/* 6. Aesthetic-Specific Substyles */}
        <div className="field-group">
          <span className="field-label">
            6. Preferred {bundle.shortName} Substyles (Pick one or blend several)
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.65rem' }}>
            {substyleList.map((sub) => {
              const selected = substyles.includes(sub.id);
              return (
                <button
                  key={sub.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => toggleSubstyle(sub.id)}
                  aria-pressed={selected}
                  className="surface-card-elevated"
                  style={{
                    padding: '0.9rem 1rem',
                    textAlign: 'left',
                    cursor: isLocked ? 'not-allowed' : 'pointer',
                    borderColor: selected ? 'var(--accent-primary)' : 'var(--border-color)',
                    borderWidth: selected ? '3px' : '2px',
                  }}
                >
                  <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{sub.label}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    {sub.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 7. Optional Saved Doll & Extra Notes */}
        <div className="grid-2">
          <div className="field-group">
            <label htmlFor="q-doll" className="field-label">
              Optional: Attach a Saved Dress-Up Doll Vibe
            </label>
            <select
              id="q-doll"
              className="select-control"
              disabled={isLocked}
              value={linkedDollId}
              onChange={(e) => setLinkedDollId(e.target.value)}
            >
              <option value="">None attached</option>
              {savedDolls.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <Link to={`/dress-up?aesthetic=${order.aesthetic}`} style={{ fontSize: '0.82rem', textDecoration: 'underline', color: 'var(--accent-primary)' }}>
              Open Bonus {bundle.shortName} Dress-Up Closet →
            </Link>
          </div>

          <div className="field-group">
            <label htmlFor="q-notes" className="field-label">
              Additional Styling Notes / Blend Requests
            </label>
            <textarea
              id="q-notes"
              rows={3}
              disabled={isLocked}
              className="textarea-control"
              maxLength={1000}
              placeholder="Any other aesthetics you blend with, favorite eras, jewelry metal preference (silver vs gold)..."
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Actions */}
        {!isLocked && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={saving}
              onClick={() => handleSave('save_draft')}
            >
              <Save size={16} aria-hidden="true" />
              Save Progress
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={saving}
              onClick={() => handleSave('submit')}
            >
              <CheckCircle2 size={17} aria-hidden="true" />
              {saving ? 'Submitting…' : 'Submit Final Questionnaire'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
