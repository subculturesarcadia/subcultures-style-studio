import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <div className="container section" style={{ maxWidth: '880px' }}>
      <div className="surface-card" style={{ padding: 'clamp(1.5rem, 4vw, 2.75rem)', display: 'grid', gap: '1.25rem' }}>
        <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>About the Studio</span>
        <h1 style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.7rem)' }}>
          Personal Subculture Curation Meets 2000s Closet Nostalgia
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Subcultures Style Studio is an independent fashion curation project rooted in real
          thrifting, vintage sourcing, and our owner’s alternative boutique in Florida. We built
          this site to feel like the interactive 2000s fashion websites and dress-up closets we grew
          up loving — not a sterile warehouse catalog.
        </p>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Our free Style Discovery Quiz and 2D Dress-Up Game are always free for anyone exploring
          Y2K, Fairy Grunge, or Alternative aesthetics. When you’re ready for a physical wardrobe
          refresh, you can purchase a one-of-a-kind curated bundle and fill out your
          personalization questionnaire so every item fits your sizes, palette, and boundaries.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/shop" className="btn btn-primary">Explore Bundles</Link>
          <Link to="/quiz" className="btn btn-secondary">Take the Free Quiz</Link>
          <Link to="/dress-up" className="btn btn-secondary">Play Dress-Up</Link>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const items = [
    {
      q: 'Are the Style Quiz and Dress-Up Game really free?',
      a: 'Yes — 100% free with no purchase required. You can take the quiz, view blended style results, and dress up our fashion doll across all three aesthetic closets anytime.',
    },
    {
      q: 'What comes in a physical Style Bundle?',
      a: 'Mini ($75) includes 2 clothing items + 1 accessory; Small ($95) includes 3 clothing items + 1 accessory; Medium ($175) includes 5 clothing items + 1 accessory. All three aesthetics share the same tiers and pricing.',
    },
    {
      q: 'Will I receive the exact clothes shown in the sample collages?',
      a: 'No. Every bundle is one-of-a-kind and hand-sourced primarily from thrift and vintage finds (plus occasional new inventory). Photos show past examples and mood direction — your questionnaire guides curation rather than guaranteeing a specific item.',
    },
    {
      q: 'How does the post-purchase personalization questionnaire work?',
      a: 'Right after checkout, you’ll be directed to your order questionnaire where you enter your top size, free-text bottom size, favorite colors, absolute no-gos, masculine-to-feminine balance, and substyle preferences. You can save progress and return anytime via your order reference + email verification.',
    },
    {
      q: 'What happens if I don’t complete the questionnaire?',
      a: 'Per our current operational intention, orders left without a completed questionnaire default to free-size or XL items so your bundle can still be fulfilled. Please check back here before final launch for finalized deadline and reminder timing.',
    },
    {
      q: 'Can I blend aesthetics instead of picking just one?',
      a: 'Yes! Style is fluid. Even when you choose Y2K, Fairycore, or Alternative as your main bundle direction, you can use the questionnaire’s color, substyle, and no-go fields to express blended tastes.',
    },
  ];

  return (
    <div className="container section" style={{ maxWidth: '880px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="pill-badge">Help &amp; Sizing</span>
        <h1 style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.7rem)', marginTop: '0.6rem' }}>
          Frequently Asked Questions
        </h1>
      </div>
      <div style={{ display: 'grid', gap: '1rem' }}>
        {items.map((item) => (
          <div key={item.q} className="surface-card" style={{ padding: '1.35rem 1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.45rem' }}>{item.q}</h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem' }}>{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container section" style={{ maxWidth: '760px' }}>
      <div className="surface-card" style={{ padding: '2.25rem', display: 'grid', gap: '1rem' }}>
        <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>Customer Support</span>
        <h1 style={{ fontSize: '2.1rem' }}>Contact Subcultures Style Studio</h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Questions about an existing bundle order, sizing notes, lost email access, or curation
          requests? Include your order reference (e.g., <code>SSS-XXXXXX</code>) and checkout email
          so we can verify and assist quickly.
        </p>
        <div className="surface-card-elevated" style={{ padding: '1.25rem' }}>
          <div><strong>Support Email:</strong> hello@subculturesstylestudio.com</div>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
            (Owner note: update this address to your live support inbox before launch.)
          </div>
        </div>
        <div>
          <Link to="/order-questionnaire" className="btn btn-primary">
            Look Up an Order Questionnaire
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container section" style={{ maxWidth: '820px' }}>
      <div className="surface-card" style={{ padding: '2.25rem', display: 'grid', gap: '1rem' }}>
        <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>Privacy Notice</span>
        <h1>Privacy &amp; Data Minimization</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          We collect only the information needed to fulfill your curated fashion bundle or save the
          dolls and quiz results you explicitly request to store.
        </p>
        <ul style={{ color: 'var(--text-secondary)', display: 'grid', gap: '0.5rem', paddingLeft: '1.2rem' }}>
          <li><strong>No card storage:</strong> All payment card processing is handled securely by Stripe.</li>
          <li><strong>Passwordless access:</strong> Order questionnaires and saved dolls are protected behind email verification codes/links — never exposed by order number alone.</li>
          <li><strong>Separate marketing consent:</strong> Saving a doll or taking the free quiz never enrolls you in marketing emails. Marketing opt-in is strictly separate and unchecked by default.</li>
          <li><strong>Minors-aware defaults:</strong> Because our community includes teens 16–17, we avoid collecting unnecessary personal details such as birth dates or precise locations.</li>
        </ul>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0 }}>
          Pre-launch notice: finalize legal business entity and contact details prior to live launch.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container section" style={{ maxWidth: '820px' }}>
      <div className="surface-card" style={{ padding: '2.25rem', display: 'grid', gap: '1rem' }}>
        <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>Draft Policy — Pending Owner Legal Review</span>
        <h1>Terms &amp; Conditions</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Physical fashion bundles sold on Subcultures Style Studio are individually curated,
          one-of-a-kind sets sourced from thrift, vintage, and select new inventory. Sample imagery
          is illustrative only.
        </p>
        <div className="alert-banner">
          <strong>Launch Checklist Item:</strong> Historical terms copy must be reviewed and
          approved by the owner against applicable consumer protection and Stripe merchant
          requirements before accepting live public orders.
        </div>
      </div>
    </div>
  );
}

export function ShippingReturnsPage() {
  return (
    <div className="container section" style={{ maxWidth: '820px' }}>
      <div className="surface-card" style={{ padding: '2.25rem', display: 'grid', gap: '1rem' }}>
        <span className="pill-badge" style={{ alignSelf: 'flex-start' }}>Policy Summary — Confirm Before Launch</span>
        <h1>Shipping, Returns &amp; Exchanges</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          <strong>Shipping:</strong> Bundles are physical products shipped to the address provided at
          Stripe Checkout. Historically, shipping has been included at no extra charge across all
          tiers — please confirm supported shipping regions and current free-shipping status before
          live launch.
        </p>
        <p style={{ color: 'var(--text-secondary)' }}>
          <strong>Returns &amp; Exchanges:</strong> Because each bundle is individually curated for
          your sizing and style questionnaire, prior listings noted that bundles are generally
          non-refundable, with case-by-case exchanges possible if the buyer covers shipping both
          ways. Finalized legal return/exchange terms should be confirmed by the owner before launch.
        </p>
      </div>
    </div>
  );
}
