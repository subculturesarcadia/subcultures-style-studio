import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Lock, LogOut, Search, ShieldCheck } from 'lucide-react';
import {
  FULFILLMENT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  type FulfillmentStatus,
  type PaymentStatus,
} from '../../shared/catalog';
import { formatSubstyleLabel } from '../../shared/quizScoring';
import { apiFetch } from '../lib/api';
import { DollStage } from '../components/dress-up/DollStage';

interface AdminOrderRow {
  id: string;
  public_reference: string;
  aesthetic: string;
  tier: string;
  price_cents: number;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  shipping_name: string | null;
  created_at: string;
  customer_email: string;
  questionnaire_status: string;
}

interface AdminOrderDetail {
  order: {
    id: string;
    public_reference: string;
    aesthetic: string;
    tier: string;
    price_cents: number;
    payment_status: PaymentStatus;
    fulfillment_status: FulfillmentStatus;
    stripe_session_id: string | null;
    stripe_payment_intent_id: string | null;
    shipping_name: string | null;
    shippingAddress: Record<string, string> | null;
    customer_email: string;
    created_at: string;
  };
  questionnaire: {
    top_size: string;
    top_size_notes: string;
    bottom_size: string;
    favoriteColors: string[];
    dislikes_nogos: string;
    masc_fem_score: number;
    substyles: string[];
    additional_notes: string;
    completion_status: string;
    submitted_at: string | null;
    locked_at: string | null;
  } | null;
  linkedDoll: {
    id: string;
    name: string;
    skin_tone: string;
    hair_id: string;
    items: Record<string, string | null>;
  } | null;
  notes: { id: string; note: string; created_at: string }[];
  auditLog: { id: string; actor: string; action: string; details_json: string | null; created_at: string }[];
}

export function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [searchQ, setSearchQ] = useState('');
  const [filterAesthetic, setFilterAesthetic] = useState('');
  const [filterQuestionnaire, setFilterQuestionnaire] = useState('');
  const [filterFulfillment, setFilterFulfillment] = useState('');

  const [selectedDetail, setSelectedDetail] = useState<AdminOrderDetail | null>(null);
  const [newNote, setNewNote] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const checkAuth = useCallback(async () => {
    try {
      const res = await apiFetch<{ authenticated: boolean }>('/api/admin/me');
      setAuthed(res.authenticated);
    } catch {
      setAuthed(false);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  const loadOrders = useCallback(async () => {
    if (!authed) return;
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (filterAesthetic) params.set('aesthetic', filterAesthetic);
    if (filterQuestionnaire) params.set('questionnaireStatus', filterQuestionnaire);
    if (filterFulfillment) params.set('fulfillmentStatus', filterFulfillment);

    const res = await apiFetch<{ orders: AdminOrderRow[] }>(
      `/api/admin/orders?${params.toString()}`,
    );
    setOrders(res.orders);
  }, [authed, searchQ, filterAesthetic, filterQuestionnaire, filterFulfillment]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const openOrder = async (id: string) => {
    setStatusFeedback(null);
    const detail = await apiFetch<AdminOrderDetail>(`/api/admin/orders/${encodeURIComponent(id)}`);
    setSelectedDetail(detail);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      await apiFetch('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setPassword('');
      setAuthed(true);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  const handleLogout = async () => {
    await apiFetch('/api/admin/logout', { method: 'POST' });
    setAuthed(false);
    setSelectedDetail(null);
  };

  const handleUpdateFulfillment = async (nextStatus: FulfillmentStatus) => {
    if (!selectedDetail) return;
    await apiFetch(`/api/admin/orders/${selectedDetail.order.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ fulfillmentStatus: nextStatus }),
    });
    setStatusFeedback('Fulfillment status updated.');
    await openOrder(selectedDetail.order.id);
    await loadOrders();
  };

  const handleToggleLock = async (lock: boolean) => {
    if (!selectedDetail) return;
    await apiFetch(`/api/admin/orders/${selectedDetail.order.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ lockQuestionnaire: lock }),
    });
    setStatusFeedback(lock ? 'Questionnaire locked for curation.' : 'Questionnaire unlocked.');
    await openOrder(selectedDetail.order.id);
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedDetail || !newNote.trim()) return;
    await apiFetch(`/api/admin/orders/${selectedDetail.order.id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note: newNote }),
    });
    setNewNote('');
    await openOrder(selectedDetail.order.id);
  };

  if (checking) {
    return (
      <div className="container section">
        <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
          Checking owner session…
        </div>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="container section" style={{ maxWidth: '460px' }}>
        <div className="surface-card" style={{ padding: '2rem', display: 'grid', gap: '1rem' }}>
          <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>
            <Lock size={13} aria-hidden="true" />
            Private Owner Area
          </span>
          <h1 style={{ fontSize: '1.75rem' }}>Owner Admin Sign-In</h1>
          {loginError && <div className="alert-banner alert-error">{loginError}</div>}
          <form onSubmit={handleLogin} style={{ display: 'grid', gap: '0.9rem' }}>
            <div className="field-group">
              <label htmlFor="admin-pass" className="field-label">Owner Password</label>
              <input
                id="admin-pass"
                type="password"
                required
                className="input-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span className="field-hint">
                Configured via server <code>ADMIN_PASSWORD</code> environment variable (local dev default: <code>subcultures-dev-admin</code>).
              </span>
            </div>
            <button type="submit" className="btn btn-primary">Sign In</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container section" style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="surface-card" style={{ padding: '1.35rem 1.75rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <ShieldCheck size={22} color="var(--accent-primary)" />
          <div>
            <h1 style={{ fontSize: '1.55rem' }}>Owner Fulfillment &amp; Order Manager</h1>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Review paid bundles, questionnaires, linked dolls, and shipping status
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
          <LogOut size={15} aria-hidden="true" />
          Sign Out
        </button>
      </div>

      {/* Filters */}
      <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 14, color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input-control"
            style={{ paddingLeft: '2.2rem' }}
            placeholder="Search ref or email…"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
        </div>
        <select className="select-control" value={filterAesthetic} onChange={(e) => setFilterAesthetic(e.target.value)} aria-label="Filter by aesthetic">
          <option value="">All Aesthetics</option>
          <option value="y2k">Y2K</option>
          <option value="fairycore">Fairycore</option>
          <option value="alternative">Alternative</option>
        </select>
        <select className="select-control" value={filterQuestionnaire} onChange={(e) => setFilterQuestionnaire(e.target.value)} aria-label="Filter by questionnaire status">
          <option value="">All Questionnaire States</option>
          <option value="not_started">Needs Questionnaire (Not Started)</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select className="select-control" value={filterFulfillment} onChange={(e) => setFilterFulfillment(e.target.value)} aria-label="Filter by fulfillment status">
          <option value="">All Fulfillment States</option>
          {Object.entries(FULFILLMENT_STATUS_LABELS).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </select>
      </div>

      {/* Main Split View: Order List + Order Detail */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.65rem' }}>
          <h2 style={{ fontSize: '1.2rem' }}>Orders ({orders.length})</h2>
          {orders.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No orders match the current filters.</p>
          ) : (
            orders.map((ord) => {
              const active = selectedDetail?.order.id === ord.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => openOrder(ord.id)}
                  className="surface-card-elevated"
                  style={{
                    padding: '0.9rem 1rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: active ? 'var(--accent-primary)' : 'var(--border-color)',
                    borderWidth: active ? '2.5px' : '1.5px',
                    display: 'grid',
                    gap: '0.3rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{ord.public_reference} • {ord.aesthetic.toUpperCase()} ({ord.tier})</strong>
                    <span>${(ord.price_cents / 100).toFixed(0)}</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {ord.customer_email}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', fontSize: '0.75rem' }}>
                    <span className="pill-badge">{PAYMENT_STATUS_LABELS[ord.payment_status]}</span>
                    <span className="pill-badge">{FULFILLMENT_STATUS_LABELS[ord.fulfillment_status]}</span>
                    <span className="pill-badge">Q: {ord.questionnaire_status.replace('_', ' ')}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Order Detail */}
        <div className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '1.15rem' }}>
          {!selectedDetail ? (
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              Select an order from the list to inspect shipping details, questionnaire responses,
              linked doll inspiration, and fulfillment controls.
            </p>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.35rem' }}>{selectedDetail.order.public_reference}</h2>
                <span className="pill-badge">
                  {PAYMENT_STATUS_LABELS[selectedDetail.order.payment_status]}
                </span>
              </div>

              {statusFeedback && <div className="alert-banner alert-success">{statusFeedback}</div>}

              <div className="surface-card-elevated" style={{ padding: '1rem', fontSize: '0.9rem', display: 'grid', gap: '0.35rem' }}>
                <div><strong>Customer Email:</strong> {selectedDetail.order.customer_email}</div>
                <div><strong>Product:</strong> {selectedDetail.order.aesthetic.toUpperCase()} — {selectedDetail.order.tier.toUpperCase()} (${(selectedDetail.order.price_cents / 100).toFixed(2)})</div>
                <div><strong>Shipping Name:</strong> {selectedDetail.order.shipping_name || '—'}</div>
                <div>
                  <strong>Shipping Address:</strong>{' '}
                  {selectedDetail.order.shippingAddress
                    ? `${selectedDetail.order.shippingAddress.line1 || ''}, ${selectedDetail.order.shippingAddress.city || ''}, ${selectedDetail.order.shippingAddress.state || ''} ${selectedDetail.order.shippingAddress.postal_code || ''}`
                    : 'Not captured'}
                </div>
                <div>
                  <strong>Stripe Reference:</strong>{' '}
                  <code>{selectedDetail.order.stripe_payment_intent_id || selectedDetail.order.stripe_session_id || '—'}</code>
                </div>
              </div>

              {/* Fulfillment Controls */}
              <div className="field-group">
                <label htmlFor="admin-fulfill" className="field-label">Update Fulfillment Status</label>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <select
                    id="admin-fulfill"
                    className="select-control"
                    style={{ flex: 1 }}
                    value={selectedDetail.order.fulfillment_status}
                    onChange={(e) => handleUpdateFulfillment(e.target.value as FulfillmentStatus)}
                  >
                    {Object.entries(FULFILLMENT_STATUS_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>{label}</option>
                    ))}
                  </select>
                  {selectedDetail.questionnaire && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleToggleLock(!selectedDetail.questionnaire?.locked_at)}
                    >
                      {selectedDetail.questionnaire.locked_at ? 'Unlock Qnr' : 'Lock Qnr'}
                    </button>
                  )}
                </div>
              </div>

              {/* Questionnaire Answers */}
              <div className="surface-card-elevated" style={{ padding: '1rem', fontSize: '0.9rem', display: 'grid', gap: '0.4rem' }}>
                <div style={{ fontWeight: 800, marginBottom: '0.2rem' }}>
                  Personalization Questionnaire ({selectedDetail.questionnaire?.completion_status || 'not_started'})
                </div>
                {selectedDetail.questionnaire ? (
                  <>
                    <div><strong>Top Size:</strong> {selectedDetail.questionnaire.top_size || '—'} {selectedDetail.questionnaire.top_size_notes ? `(${selectedDetail.questionnaire.top_size_notes})` : ''}</div>
                    <div><strong>Bottom Size:</strong> {selectedDetail.questionnaire.bottom_size || '—'}</div>
                    <div><strong>Favorite Colors:</strong> {selectedDetail.questionnaire.favoriteColors.join(', ') || '—'}</div>
                    <div><strong>Dislikes / No-Gos:</strong> {selectedDetail.questionnaire.dislikes_nogos || 'None listed'}</div>
                    <div><strong>Masc/Fem Score:</strong> {selectedDetail.questionnaire.masc_fem_score}%</div>
                    <div><strong>Substyles:</strong> {selectedDetail.questionnaire.substyles.map(formatSubstyleLabel).join(', ') || '—'}</div>
                    <div><strong>Additional Notes:</strong> {selectedDetail.questionnaire.additional_notes || '—'}</div>
                  </>
                ) : (
                  <div style={{ color: 'var(--text-muted)' }}>No questionnaire record yet.</div>
                )}
              </div>

              {/* Linked Saved Doll */}
              {selectedDetail.linkedDoll && (
                <div className="surface-card-elevated" style={{ padding: '1rem', display: 'grid', gap: '0.65rem' }}>
                  <div style={{ fontWeight: 800 }}>Customer’s Linked Doll: {selectedDetail.linkedDoll.name}</div>
                  <DollStage
                    compact
                    outfit={{
                      skinTone: selectedDetail.linkedDoll.skin_tone,
                      hairId: selectedDetail.linkedDoll.hair_id,
                      topId: selectedDetail.linkedDoll.items.topId ?? null,
                      bottomId: selectedDetail.linkedDoll.items.bottomId ?? null,
                      dressId: selectedDetail.linkedDoll.items.dressId ?? null,
                      outerwearId: selectedDetail.linkedDoll.items.outerwearId ?? null,
                      shoesId: selectedDetail.linkedDoll.items.shoesId ?? null,
                      accessoryNeckId: selectedDetail.linkedDoll.items.accessoryNeckId ?? null,
                      accessoryBagId: selectedDetail.linkedDoll.items.accessoryBagId ?? null,
                      accessoryHeadId: selectedDetail.linkedDoll.items.accessoryHeadId ?? null,
                    }}
                  />
                </div>
              )}

              {/* Internal Private Notes */}
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>Private Owner Notes</div>
                <form onSubmit={handleAddNote} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="Add sourcing note, tracking number, etc."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary btn-sm">Add</button>
                </form>
                {selectedDetail.notes.map((n) => (
                  <div key={n.id} className="surface-card-elevated" style={{ padding: '0.65rem 0.85rem', fontSize: '0.86rem' }}>
                    <div>{n.note}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
