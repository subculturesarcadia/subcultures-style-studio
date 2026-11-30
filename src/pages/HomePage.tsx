import { Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, Gamepad2, Wand2, Heart, CheckCircle2 } from 'lucide-react';
import { AESTHETIC_BUNDLES, BUNDLE_TIERS, type AestheticId } from '../../shared/catalog';

const AESTHETIC_ORDER: AestheticId[] = ['y2k', 'alternative', 'fairycore'];

export function HomePage() {
  return (
    <div>
      {/* 1. Main Brand Hero featuring the Three Dolls (consistent across themes) */}
      <section className="section" style={{ paddingTop: '2rem' }}>
        <div className="container">
          <div className="surface-card hero-frame">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>
                <Sparkles size={13} aria-hidden="true" />
                Curated Style Bundles • Free Quiz &amp; Closet Game
              </span>

              <h1 style={{ fontSize: 'clamp(2.1rem, 4.3vw, 3.35rem)' }}>
                Your Subculture Closet, Hand-Curated in Real Life.
              </h1>

              <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', margin: 0 }}>
                Explore <strong>Y2K Glam</strong>, <strong>Alternative</strong>, and{' '}
                <strong>Fairycore / Fairy Grunge</strong> through our free style quiz and
                2000s-inspired virtual dress-up game — or order a one-of-a-kind physical
                fashion bundle sourced personally to fit your exact taste.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.35rem' }}>
                <Link to="/shop" className="btn btn-primary">
                  <ShoppingBag size={18} aria-hidden="true" />
                  Shop Style Bundles
                </Link>
                <Link to="/quiz" className="btn btn-secondary">
                  <Wand2 size={18} aria-hidden="true" />
                  Take Free Style Quiz
                </Link>
                <Link to="/dress-up" className="btn btn-secondary">
                  <Gamepad2 size={18} aria-hidden="true" />
                  Play Dress-Up Game
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  fontSize: '0.84rem',
                  color: 'var(--text-muted)',
                  paddingTop: '0.4rem',
                }}
              >
                <span>✦ Physical bundles from $75</span>
                <span>✦ Quiz &amp; doll game always free</span>
                <span>✦ Blended styles welcome</span>
              </div>
            </div>

            <div className="hero-artwork-card">
              <img
                src="/assets/brand/brand-hero-trio.png"
                alt="Three original fashion dolls representing Y2K Glam, Alternative Goth-Punk, and Fairy Grunge aesthetics"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2 & 3. Brand Statement & Three Aesthetic Portals */}
      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '680px', marginInline: 'auto', marginBottom: '2.25rem' }}>
            <span className="pill-badge">Three Signature Directions</span>
            <h2 style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.45rem)', marginTop: '0.65rem' }}>
              Explore the Three Aesthetics
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.6rem' }}>
              Switch the website theme anytime in the header to try on each atmosphere — your
              product choice and game closet stay open to mixing and blending.
            </p>
          </div>

          <div className="grid-3">
            {AESTHETIC_ORDER.map((id) => {
              const bundle = AESTHETIC_BUNDLES[id];
              return (
                <article
                  key={id}
                  className="surface-card"
                  style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
                >
                  <div style={{ aspectRatio: '4 / 5', overflow: 'hidden', background: '#fff' }}>
                    <img
                      src={bundle.heroImage}
                      alt={`${bundle.name} sample collage`}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.7rem', flex: 1 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {bundle.substyleHighlights.map((sub) => (
                        <span key={sub} className="pill-badge" style={{ fontSize: '0.7rem' }}>
                          {sub}
                        </span>
                      ))}
                    </div>
                    <h3 style={{ fontSize: '1.45rem' }}>{bundle.name}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', margin: 0, flex: 1 }}>
                      {bundle.description}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.6rem', borderTop: '1px solid var(--border-color)' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>
                        From $75 • Mini / Small / Med
                      </span>
                      <Link to={`/shop/${id}`} className="btn btn-primary btn-sm">
                        Explore Bundle
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 & 5. Free Quiz & Free Dress-Up Game Invitations */}
      <section className="section">
        <div className="container grid-2">
          <div className="surface-card-elevated" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>
              100% Free Feature
            </span>
            <h2 style={{ fontSize: '1.9rem' }}>Not Sure Where You Land? Take the Style Quiz</h2>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              Eight visual fashion questions built to recognize blended tastes — whether you’re
              pure McBling, moody Fairy Grunge, or a Y2K × Goth hybrid. Zero paywall, zero email
              required to see your results.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: 'auto' }}>
              <Link to="/quiz" className="btn btn-primary">
                <Wand2 size={17} aria-hidden="true" />
                Start Style Quiz
              </Link>
            </div>
          </div>

          <div className="surface-card-elevated" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>
              100% Free Feature
            </span>
            <h2 style={{ fontSize: '1.9rem' }}>Play in the 2000s Dress-Up Closet</h2>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              Customize skin tone, swap hairstyles, and mix pieces across all three subculture
              closets on our original fashion doll. Save multiple looks with your email and even
              unlock bonus pieces when you purchase a bundle.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: 'auto' }}>
              <Link to="/dress-up" className="btn btn-primary">
                <Gamepad2 size={17} aria-hidden="true" />
                Open Dress-Up Game
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6 & 7. How Custom Bundles Work + Tiers */}
      <section className="section">
        <div className="container">
          <div className="surface-card" style={{ padding: 'clamp(1.5rem, 4vw, 2.75rem)' }}>
            <div style={{ textAlign: 'center', maxWidth: '650px', marginInline: 'auto', marginBottom: '2rem' }}>
              <span className="pill-badge">Personal Shopper Curation</span>
              <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.3rem)', marginTop: '0.6rem' }}>
                How Custom Physical Bundles Work
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                Every box is hand-sourced by the owner from thrift, vintage, and occasional new
                alternative stock — never a cookie-cutter dropship box.
              </p>
            </div>

            <div className="grid-3" style={{ marginBottom: '2.25rem' }}>
              <div className="surface-card-elevated" style={{ padding: '1.35rem' }}>
                <div className="pill-badge" style={{ marginBottom: '0.7rem' }}>Step 1</div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.45rem' }}>Choose Aesthetic &amp; Tier</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Pick Y2K, Fairycore, or Alternative in Mini (2+1), Small (3+1), or Medium (5+1).
                </p>
              </div>
              <div className="surface-card-elevated" style={{ padding: '1.35rem' }}>
                <div className="pill-badge" style={{ marginBottom: '0.7rem' }}>Step 2</div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.45rem' }}>Complete Your Questionnaire</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                  Share your top size, free-text bottom size, favorite colors, no-gos, substyle mix,
                  and optional saved doll look.
                </p>
              </div>
              <div className="surface-card-elevated" style={{ padding: '1.35rem' }}>
                <div className="pill-badge" style={{ marginBottom: '0.7rem' }}>Step 3</div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.45rem' }}>Sourced &amp; Shipped to You</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
                  We hand-curate your one-of-a-kind physical pieces guided by your answers and ship
                  them straight to your door.
                </p>
              </div>
            </div>

            <div className="grid-3">
              {BUNDLE_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="surface-card-elevated"
                  style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <h3 style={{ fontSize: '1.3rem' }}>{tier.name}</h3>
                    <span style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                      {tier.priceDisplay}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
                    {tier.summary}
                  </p>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0.4rem 0 0', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'grid', gap: '0.3rem' }}>
                    <li>
                      <CheckCircle2 size={14} style={{ display: 'inline', marginRight: 6 }} />
                      Available in Y2K, Fairycore &amp; Alternative
                    </li>
                    <li>
                      <CheckCircle2 size={14} style={{ display: 'inline', marginRight: 6 }} />
                      Includes post-purchase questionnaire &amp; bonus closet pieces
                    </li>
                  </ul>
                </div>
              ))}
            </div>

            <p style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '1.5rem', marginBottom: 0 }}>
              Note: Sample collages and modeled outfits show past bundles and style inspiration. Because items are individually thrifted and curated, exact pictured garments are not guaranteed.
            </p>
          </div>
        </div>
      </section>

      {/* 8. Short Brand Story */}
      <section className="section" style={{ paddingTop: '0.5rem' }}>
        <div className="container">
          <div className="surface-card-elevated" style={{ padding: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ maxWidth: '680px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.4rem' }}>
                <Heart size={16} /> Built by an Alternative Store Owner in Florida
              </div>
              <h2 style={{ fontSize: '1.55rem', marginBottom: '0.5rem' }}>
                Real Thrifting, Real Subculture Curation
              </h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                Subcultures Style Studio grew out of sourcing authentic vintage, Y2K, goth, punk,
                and fairy-grunge pieces for customers who want personal curation without digging
                through racks for hours.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/about" className="btn btn-secondary">
                Read Our Story
              </Link>
              <Link to="/order-questionnaire" className="btn btn-ghost">
                Returning Customer?
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
