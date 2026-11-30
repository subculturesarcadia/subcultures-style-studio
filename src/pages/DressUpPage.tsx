import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  Crown,
  Lock,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AESTHETIC_BUNDLES, type AestheticId } from '../../shared/catalog';
import {
  DEFAULT_OUTFIT,
  GAME_ITEMS,
  SKIN_TONES,
  type DollOutfitState,
  type GameCategory,
  type GameItem,
} from '../../shared/gameCatalog';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { DollStage } from '../components/dress-up/DollStage';

type ClosetTab = 'skin' | GameCategory;

const TABS: { id: ClosetTab; label: string }[] = [
  { id: 'skin', label: 'Skin Tone' },
  { id: 'hair', label: 'Hair' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Bottoms' },
  { id: 'dress', label: 'Dresses' },
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'shoes', label: 'Shoes' },
  { id: 'accessory', label: 'Accessories' },
];

interface SavedDollRecord {
  id: string;
  name: string;
  skinTone: string;
  hairId: string;
  items: Record<string, string | null>;
  createdAt: string;
}

function getThumbnailStyle(item: GameItem): React.CSSProperties {
  switch (item.layer) {
    case 'hair':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(1.85)', transformOrigin: '50% 18%' };
    case 'top':
    case 'outerwear':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(2.5)', transformOrigin: '50% 41%' };
    case 'dress':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(2.1)', transformOrigin: '50% 48%' };
    case 'bottom':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(2.2)', transformOrigin: '50% 66%' };
    case 'shoes':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(3.6)', transformOrigin: '50% 96%' };
    case 'accessory_head':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(3.0)', transformOrigin: '50% 15%' };
    case 'accessory_neck':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(3.4)', transformOrigin: '50% 30%' };
    case 'accessory_bag':
      return { width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(3.8)', transformOrigin: '72% 55%' };
  }
}

export function DressUpPage() {
  const [searchParams] = useSearchParams();
  const { authenticated, customer, paidAesthetics, refreshSession } = useAuth();

  const initialCloset = (() => {
    const param = searchParams.get('aesthetic');
    if (param === 'y2k' || param === 'fairycore' || param === 'alternative') {
      return param;
    }
    if (paidAesthetics.length > 0) {
      return paidAesthetics[0];
    }
    return 'all';
  })();

  const [closetFilter, setClosetFilter] = useState<'all' | AestheticId>(initialCloset);
  const [activeTab, setActiveTab] = useState<ClosetTab>('top');
  const [outfit, setOutfit] = useState<DollOutfitState>(DEFAULT_OUTFIT);

  // Save Doll + Email Verification Modal
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [dollName, setDollName] = useState('My Studio Look');
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [otpRequested, setOtpRequested] = useState(false);
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [savedDolls, setSavedDolls] = useState<SavedDollRecord[]>([]);

  const hasPurchased = paidAesthetics.length > 0;

  useEffect(() => {
    const loadId = searchParams.get('load');
    if (!authenticated) {
      setSavedDolls([]);
      return;
    }
    apiFetch<{ dolls: SavedDollRecord[] }>('/api/customer/saved-dolls')
      .then((res) => {
        setSavedDolls(res.dolls);
        if (loadId) {
          const found = res.dolls.find((d) => d.id === loadId);
          if (found) applySavedDoll(found);
        }
      })
      .catch(() => {});
  }, [authenticated, searchParams]);

  const isItemUnlocked = (item: GameItem): boolean => {
    if (item.unlockTier === 'free') return true;
    return hasPurchased;
  };

  const filteredItems = useMemo(() => {
    if (activeTab === 'skin') return [];
    return GAME_ITEMS.filter((item) => {
      if (!item.active || item.category !== activeTab) return false;
      if (closetFilter !== 'all' && item.aesthetic !== closetFilter) return false;
      return true;
    });
  }, [activeTab, closetFilter]);

  const isEquipped = (item: GameItem): boolean => {
    switch (item.layer) {
      case 'hair':
        return outfit.hairId === item.id;
      case 'top':
        return outfit.topId === item.id;
      case 'bottom':
        return outfit.bottomId === item.id;
      case 'dress':
        return outfit.dressId === item.id;
      case 'outerwear':
        return outfit.outerwearId === item.id;
      case 'shoes':
        return outfit.shoesId === item.id;
      case 'accessory_neck':
        return outfit.accessoryNeckId === item.id;
      case 'accessory_bag':
        return outfit.accessoryBagId === item.id;
      case 'accessory_head':
        return outfit.accessoryHeadId === item.id;
    }
  };

  const toggleItem = (item: GameItem) => {
    if (!isItemUnlocked(item)) return;
    setOutfit((prev) => {
      const next = { ...prev };
      switch (item.layer) {
        case 'hair':
          next.hairId = item.id;
          break;
        case 'top':
          next.topId = prev.topId === item.id ? null : item.id;
          if (next.topId) next.dressId = null;
          break;
        case 'bottom':
          next.bottomId = prev.bottomId === item.id ? null : item.id;
          if (next.bottomId) next.dressId = null;
          break;
        case 'dress':
          next.dressId = prev.dressId === item.id ? null : item.id;
          if (next.dressId) {
            next.topId = null;
            next.bottomId = null;
          }
          break;
        case 'outerwear':
          next.outerwearId = prev.outerwearId === item.id ? null : item.id;
          break;
        case 'shoes':
          next.shoesId = prev.shoesId === item.id ? null : item.id;
          break;
        case 'accessory_neck':
          next.accessoryNeckId = prev.accessoryNeckId === item.id ? null : item.id;
          break;
        case 'accessory_bag':
          next.accessoryBagId = prev.accessoryBagId === item.id ? null : item.id;
          break;
        case 'accessory_head':
          next.accessoryHeadId = prev.accessoryHeadId === item.id ? null : item.id;
          break;
      }
      return next;
    });
  };

  const handleReset = () => {
    setOutfit({
      skinTone: outfit.skinTone,
      hairId: outfit.hairId,
      topId: null,
      bottomId: null,
      dressId: null,
      outerwearId: null,
      shoesId: null,
      accessoryNeckId: null,
      accessoryBagId: null,
      accessoryHeadId: null,
    });
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const pool = GAME_ITEMS.filter(isItemUnlocked);
    const hairs = pool.filter((i) => i.layer === 'hair');
    const tops = pool.filter((i) => i.layer === 'top');
    const bottoms = pool.filter((i) => i.layer === 'bottom');
    const dresses = pool.filter((i) => i.layer === 'dress');
    const outers = pool.filter((i) => i.layer === 'outerwear');
    const shoes = pool.filter((i) => i.layer === 'shoes');
    const necks = pool.filter((i) => i.layer === 'accessory_neck');
    const bags = pool.filter((i) => i.layer === 'accessory_bag');
    const heads = pool.filter((i) => i.layer === 'accessory_head');

    const useDress = dresses.length > 0 && Math.random() < 0.3;
    setOutfit({
      skinTone: pick(SKIN_TONES).id,
      hairId: pick(hairs).id,
      topId: useDress ? null : pick(tops).id,
      bottomId: useDress ? null : pick(bottoms).id,
      dressId: useDress ? pick(dresses).id : null,
      outerwearId: Math.random() < 0.45 ? pick(outers).id : null,
      shoesId: pick(shoes).id,
      accessoryNeckId: Math.random() < 0.55 ? pick(necks).id : null,
      accessoryBagId: Math.random() < 0.55 ? pick(bags).id : null,
      accessoryHeadId: Math.random() < 0.55 ? pick(heads).id : null,
    });
  };

  const applySavedDoll = (doll: SavedDollRecord) => {
    setOutfit({
      skinTone: doll.skinTone || 'peach',
      hairId: doll.hairId || DEFAULT_OUTFIT.hairId,
      topId: doll.items.topId ?? null,
      bottomId: doll.items.bottomId ?? null,
      dressId: doll.items.dressId ?? null,
      outerwearId: doll.items.outerwearId ?? null,
      shoesId: doll.items.shoesId ?? null,
      accessoryNeckId: doll.items.accessoryNeckId ?? null,
      accessoryBagId: doll.items.accessoryBagId ?? null,
      accessoryHeadId: doll.items.accessoryHeadId ?? null,
    });
  };

  const persistDollToServer = async () => {
    const saved = await apiFetch<SavedDollRecord>('/api/customer/saved-dolls', {
      method: 'POST',
      body: JSON.stringify({
        name: dollName.trim() || 'My Studio Look',
        skinTone: outfit.skinTone,
        hairId: outfit.hairId,
        items: {
          topId: outfit.topId,
          bottomId: outfit.bottomId,
          dressId: outfit.dressId,
          outerwearId: outfit.outerwearId,
          shoesId: outfit.shoesId,
          accessoryNeckId: outfit.accessoryNeckId,
          accessoryBagId: outfit.accessoryBagId,
          accessoryHeadId: outfit.accessoryHeadId,
        },
      }),
    });
    setSavedDolls((prev) => [saved, ...prev]);
    setSaveMessage(`Saved "${saved.name}" to your closet profile!`);
  };

  const handleSaveAuthenticated = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveMessage(null);
    setBusy(true);
    try {
      await persistDollToServer();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save doll.');
    } finally {
      setBusy(false);
    }
  };

  const handleRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setBusy(true);
    try {
      const res = await apiFetch<{ sent: boolean; devPreviewCode?: string }>(
        '/api/customer/email-access/request',
        {
          method: 'POST',
          body: JSON.stringify({ email: verifyEmail, purpose: 'profile_access' }),
        },
      );
      setOtpRequested(true);
      setDevPreviewCode(res.devPreviewCode ?? null);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not send code.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyAndSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setBusy(true);
    try {
      await apiFetch('/api/customer/email-access/verify', {
        method: 'POST',
        body: JSON.stringify({
          email: verifyEmail,
          code: verifyCode,
          marketingOptIn: marketingOptIn === true,
        }),
      });
      await refreshSession();
      await persistDollToServer();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSaved = async (id: string) => {
    await apiFetch(`/api/customer/saved-dolls/${id}`, { method: 'DELETE' });
    setSavedDolls((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="container section">
      {/* Header Banner */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="pill-badge">
            <Sparkles size={13} aria-hidden="true" />
            {hasPurchased ? 'Post-Purchase Bonus Closet Unlocked' : 'Free Play Mode • Mix All Three Closets'}
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', marginTop: '0.5rem' }}>
            2000s Subculture Dress-Up Closet
          </h1>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleRandomize}>
            <Shuffle size={15} aria-hidden="true" />
            Randomize
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleReset}>
            <RotateCcw size={15} aria-hidden="true" />
            Clear Clothes
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setSaveError(null);
              setSaveMessage(null);
              setSaveModalOpen(true);
            }}
          >
            <Bookmark size={15} aria-hidden="true" />
            Save Doll
          </button>
        </div>
      </div>

      {/* Main Game Stage + Closet Drawer */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(270px, 380px) 1fr',
          gap: '1.75rem',
          alignItems: 'start',
        }}
        className="game-layout-grid"
      >
        <style>{`
          @media (max-width: 860px) {
            .game-layout-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}</style>

        {/* Left: Doll Canvas */}
        <div className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <DollStage outfit={outfit} />
          <p style={{ margin: 0, textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Tap items in the closet to layer outfits. Mix Y2K, Alternative &amp; Fairy Grunge freely.
          </p>
        </div>

        {/* Right: Closet Controls */}
        <div className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {/* Aesthetic Closet Filter */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginRight: '0.25rem' }}>
              Closet:
            </span>
            {(['all', 'y2k', 'alternative', 'fairycore'] as const).map((id) => {
              const active = closetFilter === id;
              const label =
                id === 'all' ? 'All Aesthetics' : AESTHETIC_BUNDLES[id].shortName;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setClosetFilter(id)}
                  className={active ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm'}
                >
                  {label}
                  {id !== 'all' && paidAesthetics.includes(id) && (
                    <Crown size={13} aria-label="Purchased bundle primary closet" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Category Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-pressed={active}
                  style={{
                    padding: '0.48rem 0.85rem',
                    borderRadius: '10px',
                    border: active ? '2px solid var(--accent-primary)' : '1.5px solid var(--border-color)',
                    background: active ? 'var(--bg-surface-elevated)' : 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Skin Tone Swatches */}
          {activeTab === 'skin' ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem' }}>
              {SKIN_TONES.map((tone) => {
                const active = outfit.skinTone === tone.id;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => setOutfit((p) => ({ ...p, skinTone: tone.id }))}
                    className="surface-card-elevated"
                    style={{
                      padding: '0.9rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      borderColor: active ? 'var(--accent-primary)' : 'var(--border-color)',
                      borderWidth: active ? '3px' : '2px',
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: tone.baseHex,
                        border: '2px solid rgba(0,0,0,0.25)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                      {tone.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.85rem' }}>
              {filteredItems.map((item) => {
                const equipped = isEquipped(item);
                const unlocked = isItemUnlocked(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => toggleItem(item)}
                    className="surface-card-elevated"
                    style={{
                      padding: '0.65rem',
                      cursor: unlocked ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      textAlign: 'left',
                      borderColor: equipped ? 'var(--accent-primary)' : 'var(--border-color)',
                      borderWidth: equipped ? '3px' : '2px',
                      opacity: unlocked ? 1 : 0.7,
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        height: '112px',
                        borderRadius: '10px',
                        background: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        position: 'relative',
                      }}
                    >
                      <img
                        src={item.assetPath}
                        alt={item.name}
                        style={getThumbnailStyle(item)}
                      />
                      {!unlocked && (
                        <div
                          style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'rgba(18, 12, 20, 0.55)',
                            color: '#fff',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '0.35rem',
                            textAlign: 'center',
                          }}
                        >
                          <Lock size={16} style={{ marginBottom: 4 }} />
                          Bundle Bonus
                        </div>
                      )}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.25 }}>
                      {item.name}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      <span>{AESTHETIC_BUNDLES[item.aesthetic].shortName.split(' ')[0]}</span>
                      <span>{equipped ? 'Wearing' : unlocked ? 'Tap to wear' : 'Locked'}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {!hasPurchased && (
            <div className="alert-banner" style={{ fontSize: '0.84rem' }}>
              <strong>Bonus Pieces:</strong> Items marked <em>Bundle Bonus</em> unlock automatically
              when you purchase any physical Style Bundle and sign in with your checkout email!{' '}
              <Link to="/shop" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                Explore Bundles
              </Link>
            </div>
          )}

          {/* Saved Dolls Quick Drawer */}
          {authenticated && savedDolls.length > 0 && (
            <div style={{ paddingTop: '0.9rem', borderTop: '1px solid var(--border-color)' }}>
              <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: '0.6rem' }}>
                Your Saved Dolls ({savedDolls.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {savedDolls.map((doll) => (
                  <div
                    key={doll.id}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      padding: '0.35rem 0.65rem',
                      borderRadius: '999px',
                      border: '1.5px solid var(--border-color)',
                      background: 'var(--bg-surface-elevated)',
                      fontSize: '0.82rem',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => applySavedDoll(doll)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-primary)',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {doll.name}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${doll.name}`}
                      onClick={() => handleDeleteSaved(doll.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'inline-flex',
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Save Doll Modal (requires passwordless email verification; marketing opt-in strictly separate) */}
      {saveModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Save doll outfit"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 8, 16, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 100,
          }}
        >
          <div className="surface-card" style={{ width: 'min(480px, 100%)', padding: '1.75rem', display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.4rem' }}>Save Doll Outfit</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSaveModalOpen(false)}>
                Close
              </button>
            </div>

            {saveError && <div className="alert-banner alert-error">{saveError}</div>}
            {saveMessage && <div className="alert-banner alert-success">{saveMessage}</div>}

            {authenticated ? (
              <form onSubmit={handleSaveAuthenticated} style={{ display: 'grid', gap: '0.9rem' }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  Saving to your profile: <strong>{customer?.email}</strong>
                </div>
                <div className="field-group">
                  <label htmlFor="doll-name" className="field-label">Outfit Name</label>
                  <input
                    id="doll-name"
                    type="text"
                    required
                    maxLength={60}
                    className="input-control"
                    value={dollName}
                    onChange={(e) => setDollName(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? 'Saving…' : 'Save Look to My Closet'}
                </button>
              </form>
            ) : !otpRequested ? (
              <form onSubmit={handleRequestOtp} style={{ display: 'grid', gap: '0.9rem' }}>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  No passwords needed — enter your email to verify and save unlimited doll outfits
                  to your profile.
                </p>
                <div className="field-group">
                  <label htmlFor="save-doll-name" className="field-label">Outfit Name</label>
                  <input
                    id="save-doll-name"
                    type="text"
                    required
                    maxLength={60}
                    className="input-control"
                    value={dollName}
                    onChange={(e) => setDollName(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="save-doll-email" className="field-label">Email Address *</label>
                  <input
                    id="save-doll-email"
                    type="email"
                    required
                    className="input-control"
                    placeholder="you@example.com"
                    value={verifyEmail}
                    onChange={(e) => setVerifyEmail(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? 'Sending Code…' : 'Send 6-Digit Verification Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyAndSave} style={{ display: 'grid', gap: '0.9rem' }}>
                <div className="field-group">
                  <label htmlFor="save-doll-code" className="field-label">
                    Enter 6-Digit Code sent to {verifyEmail}
                  </label>
                  <input
                    id="save-doll-code"
                    type="text"
                    required
                    minLength={6}
                    maxLength={6}
                    className="input-control"
                    placeholder="123456"
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value)}
                  />
                  {devPreviewCode && (
                    <span className="field-hint">
                      Local Dev Preview Code: <strong>{devPreviewCode}</strong>
                    </span>
                  )}
                </div>

                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    style={{ marginTop: 3 }}
                  />
                  <span>
                    Optional: Keep me posted on new bundle drops (completely separate from saving
                    your doll — leave unchecked if you prefer not to receive emails).
                  </span>
                </label>

                <button type="submit" className="btn btn-primary" disabled={busy}>
                  {busy ? 'Verifying & Saving…' : 'Verify & Save Doll'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
