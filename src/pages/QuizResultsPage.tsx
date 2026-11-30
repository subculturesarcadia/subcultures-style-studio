import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, RotateCcw, ShoppingBag, Sparkles, BookmarkCheck } from 'lucide-react';
import { AESTHETIC_BUNDLES, type AestheticId } from '../../shared/catalog';
import { formatSubstyleLabel, scoreQuizAnswers } from '../../shared/quizScoring';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const AESTHETIC_ORDER: AestheticId[] = ['y2k', 'alternative', 'fairycore'];

export function QuizResultsPage() {
  const { authenticated } = useAuth();
  const [attachedMsg, setAttachedMsg] = useState<string | null>(null);

  const answers = useMemo(() => {
    try {
      const raw = sessionStorage.getItem('sss_last_quiz_answers');
      return raw ? (JSON.parse(raw) as Record<string, string>) : null;
    } catch {
      return null;
    }
  }, []);

  if (!answers || Object.keys(answers).length === 0) {
    return (
      <div className="container section" style={{ maxWidth: '720px' }}>
        <div className="surface-card" style={{ padding: '2.5rem', textAlign: 'center', display: 'grid', gap: '1rem' }}>
          <h1>No Quiz Result Yet</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
            Take our free 8-question visual style quiz to discover your aesthetic blend.
          </p>
          <div>
            <Link to="/quiz" className="btn btn-primary">Take the Free Quiz</Link>
          </div>
        </div>
      </div>
    );
  }

  const result = scoreQuizAnswers(answers);
  const primaryBundle = AESTHETIC_BUNDLES[result.primaryAesthetic];
  const secondaryBundle = result.secondaryAesthetic
    ? AESTHETIC_BUNDLES[result.secondaryAesthetic]
    : null;

  const lastQuizId = sessionStorage.getItem('sss_last_quiz_id');

  const handleSaveToProfile = async () => {
    if (!lastQuizId) return;
    try {
      await apiFetch(`/api/quiz-results/${lastQuizId}/attach`, { method: 'POST' });
      setAttachedMsg('Saved to your customer profile!');
    } catch {
      setAttachedMsg('Could not attach result right now.');
    }
  };

  return (
    <div className="container section" style={{ maxWidth: '980px' }}>
      <div className="surface-card" style={{ padding: 'clamp(1.5rem, 4vw, 2.75rem)', display: 'grid', gap: '1.75rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
          <span className="pill-badge">
            <Sparkles size={13} aria-hidden="true" />
            {result.isBlended ? 'Blended Style Profile' : 'Dominant Aesthetic Match'}
          </span>
          <Link to="/quiz" className="btn btn-ghost btn-sm">
            <RotateCcw size={14} aria-hidden="true" />
            Retake Quiz
          </Link>
        </div>

        <div>
          <h1 style={{ fontSize: 'clamp(1.85rem, 3.8vw, 2.85rem)' }}>
            {result.blendTitle}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.03rem', marginTop: '0.65rem' }}>
            {result.explanation}
          </p>
        </div>

        {/* Aesthetic Percentage Bars */}
        <div className="surface-card-elevated" style={{ padding: '1.5rem', display: 'grid', gap: '1rem' }}>
          <h2 style={{ fontSize: '1.15rem' }}>Your Aesthetic Signal Breakdown</h2>
          {AESTHETIC_ORDER.map((id) => {
            const pct = result.percentages[id];
            const info = AESTHETIC_BUNDLES[id];
            return (
              <div key={id} style={{ display: 'grid', gap: '0.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', fontWeight: 700 }}>
                  <span>{info.shortName}</span>
                  <span>{pct}%</span>
                </div>
                <div style={{ height: '12px', borderRadius: '999px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: 'var(--accent-primary)',
                    }}
                  />
                </div>
              </div>
            );
          })}

          {result.topSubstyles.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center', paddingTop: '0.35rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                Top Substyle Signals:
              </span>
              {result.topSubstyles.map((tag) => (
                <span key={tag} className="pill-badge">{formatSubstyleLabel(tag)}</span>
              ))}
            </div>
          )}
        </div>

        {/* Recommended Bundles + Dress-Up CTA */}
        <div className={secondaryBundle ? 'grid-2' : 'grid-2'}>
          <div className="surface-card-elevated" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-primary)' }}>
              Primary Recommendation
            </div>
            <h3 style={{ fontSize: '1.4rem' }}>{primaryBundle.name}</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', flex: 1 }}>
              {primaryBundle.tagline}
            </p>
            <Link to={`/shop/${primaryBundle.id}`} className="btn btn-primary">
              <ShoppingBag size={16} aria-hidden="true" />
              Explore {primaryBundle.shortName} Bundle
            </Link>
          </div>

          {secondaryBundle ? (
            <div className="surface-card-elevated" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-primary)' }}>
                Secondary Blend Match
              </div>
              <h3 style={{ fontSize: '1.4rem' }}>{secondaryBundle.name}</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', flex: 1 }}>
                {secondaryBundle.tagline}
              </p>
              <Link to={`/shop/${secondaryBundle.id}`} className="btn btn-secondary">
                <ShoppingBag size={16} aria-hidden="true" />
                Explore {secondaryBundle.shortName} Bundle
              </Link>
            </div>
          ) : (
            <div className="surface-card-elevated" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-primary)' }}>
                Play Free
              </div>
              <h3 style={{ fontSize: '1.4rem' }}>Style Your Doll Now</h3>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', flex: 1 }}>
                Try mixing pieces from all three closets in the virtual dress-up studio.
              </p>
              <Link to="/dress-up" className="btn btn-secondary">
                <Gamepad2 size={16} aria-hidden="true" />
                Open Dress-Up Closet
              </Link>
            </div>
          )}
        </div>

        {/* Save / Extra Actions */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/dress-up" className="btn btn-secondary btn-sm">
              <Gamepad2 size={15} aria-hidden="true" />
              Mix Outfits in Dress-Up Game
            </Link>
            {authenticated && lastQuizId ? (
              <button type="button" onClick={handleSaveToProfile} className="btn btn-ghost btn-sm">
                <BookmarkCheck size={15} aria-hidden="true" />
                Save to My Profile
              </button>
            ) : (
              <Link to="/profile" className="btn btn-ghost btn-sm">
                Sign in with Email to Save Results
              </Link>
            )}
          </div>
          {attachedMsg && <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--accent-primary)' }}>{attachedMsg}</span>}
        </div>
      </div>
    </div>
  );
}
