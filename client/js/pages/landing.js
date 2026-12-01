import { icon } from '../core/ui.js';
import { CONTACT, APP_NAME } from '../core/constants.js';

const CULTURAL_GROUPS = [
  {
    name: 'BatStateU-TNEU Band',
    description: 'An instrumental music ensemble.',
    logo: 'band-logo.png'
  },
  {
    name: 'BatStateU Ad Libitum Chorus',
    description: 'A university choral ensemble.',
    logo: 'ad-libitum-chorus-logo.png'
  },
  {
    name: 'BatStateU-TNEU Dulaang Batangan',
    description: 'A theater arts ensemble.',
    logo: 'dulaang-batangan-logo.png'
  },
  {
    name: 'BatStateU Rondalla',
    description: 'A rondalla music ensemble.',
    logo: 'rondalla-logo.png'
  },
  {
    name: 'Diwayanis Dance Theater',
    description: 'A dance theater ensemble.',
    logo: 'diwayanis-dance-theater-logo.png'
  },
  {
    name: 'BatStateU-TNEU Indak Yaman Dance Varsity',
    description: 'A university dance varsity.',
    logo: 'indak-yaman-dance-varsity-logo.png'
  },
  {
    name: 'Sikha BatStateU-TNEU',
    description: 'A visual arts group.',
    logo: 'sikha-logo.png'
  }
];

export function render() {
  return `
  <div class="public-shell">
    <header class="public-header public-header--overlay">
      <a class="public-brand" href="/" data-link>
        <img class="brand-mark brand-mark--image" src="/assets/images/oca-logo.png" alt="Office of Culture and Arts logo" />
        <span><strong>${APP_NAME}</strong><small>Office of Culture and Arts</small></span>
      </a>
      <nav class="public-nav">
        <a href="#groups" data-link>Groups</a>
        <a href="#features" data-link>Features</a>
        <a href="#workflow" data-link>Workflow</a>
        <a href="/login" data-link>Sign in</a>
        <a class="btn btn--primary btn--sm" href="/register" data-link>Register</a>
      </nav>
    </header>

    <main>
      <section class="hero hero--fullscreen">
        <figure class="hero-photo hero-photo--background">
          <img src="/assets/images/sublian-float.jpg" alt="Office of Culture and Arts Sublian Float" />
          <figcaption>Office of Culture and Arts Sublian Float</figcaption>
        </figure>
        <div class="hero__content">
          <span class="hero__eyebrow">About ArtiFile</span>
          <h1>ARTIFILE: OFFICE OF CULTURE AND ARTS DIGITAL FILING AND RECORD MANAGEMENT SYSTEM</h1>
          <p>The main purpose of ArtiFile: Digital Filing and Records Management System is to provide the Office of Culture and Arts with a centralized web-based platform for managing student applicant information, audition requirements, and performer records.</p>
          <div class="hero__actions">
            <a class="btn btn--primary" href="/register" data-link>Get started ${icon('chevronRight', 16)}</a>
            <a class="btn btn--ghost" href="/login" data-link>Sign in to your account</a>
          </div>
          <div class="hero__note">${icon('shield', 16)} <span>Sign in uses your BSU Google Workspace (GSuite) account only.</span></div>
        </div>
      </section>

      <section class="public-section public-section--tint" id="groups">
        <div class="section-heading">
          <span class="section-kicker">Our cultural groups</span>
          <h2>Find your creative community</h2>
          <p>Explore the cultural groups represented by the Office of Culture and Arts.</p>
        </div>
        <div class="group-grid">
          ${CULTURAL_GROUPS.map((group) => `
            <article class="group-card">
              <img class="group-card__logo" src="/assets/images/${group.logo}" alt="${group.name} logo" loading="lazy" />
              <h3>${group.name}</h3>
              <p>${group.description}</p>
            </article>`).join('')}
        </div>
      </section>

      <section class="public-section" id="features">
        <div class="section-heading">
          <span class="section-kicker">Built for OCA</span>
          <h2>Everything the office needs, in one place</h2>
          <p>From application to audition to membership records — ArtiFile keeps every document accounted for.</p>
        </div>
        <div class="feature-grid">
          <article class="feature-card">${icon('files', 24)}<h3>Two requirement stages</h3><p>Pre-audition documents are open to all applicants. Post-audition uploads unlock only when an application is accepted.</p></article>
          <article class="feature-card">${icon('shield', 24)}<h3>Role-based access</h3><p>Students see only their own records. Only the Administrative Aide VI can review, approve, and manage applications.</p></article>
          <article class="feature-card">${icon('chart', 24)}<h3>Live records and reports</h3><p>Dashboard statistics and charts are calculated directly from the database — never hardcoded.</p></article>
          <article class="feature-card">${icon('bell', 24)}<h3>Notifications and audit trail</h3><p>Students are notified of reviews. Administrators see submissions and every important action is logged.</p></article>
        </div>
      </section>

      <section class="public-section public-section--tint" id="workflow">
        <div class="section-heading"><span class="section-kicker">How it works</span><h2>A clear path from application to acceptance</h2></div>
        <div class="steps">
          <div class="step"><span>1</span><h3>Create account</h3><p>Register with your BSU GSuite email.</p></div>
          <div class="step"><span>2</span><h3>Submit requirements</h3><p>Upload your waiver and parent's ID.</p></div>
          <div class="step"><span>3</span><h3>Office review</h3><p>The Administrative Aide VI reviews each document.</p></div>
          <div class="step"><span>4</span><h3>Audition and beyond</h3><p>Accepted applicants submit their Performer's Profile.</p></div>
        </div>
      </section>

      <section class="public-cta">
        <h2>Ready to submit your requirements?</h2>
        <p>Use your BSU GSuite account to register or sign in.</p>
        <div class="hero__actions">
          <a class="btn btn--light" href="/register" data-link>Register now</a>
          <a class="btn btn--outline-light" href="/login" data-link>I already have an account</a>
        </div>
      </section>
    </main>

    <footer class="public-footer">
      <div><strong>${APP_NAME}</strong><p>${CONTACT.office}</p></div>
      <div>
        <p>${icon('mail', 14)} <a href="mailto:${CONTACT.email}">${CONTACT.email}</a></p>
        <p>${icon('phone', 14)} ${CONTACT.telephone}</p>
        <p>${icon('external', 14)} <a href="${CONTACT.facebook}" target="_blank" rel="noopener">Facebook page</a></p>
      </div>
    </footer>
  </div>`;
}
