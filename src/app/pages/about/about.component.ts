import { Component, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

interface TimelineEvent {
  year: string;
  title: string;
  desc: string;
  isCurrent?: boolean;
}

interface TeamMember {
  name: string;
  role: string;
  icon: string;
  desc: string;
  accentColor: string;
}

interface CoreValue {
  icon: string;
  label: string;
  desc: string;
  colorClass: string;
}

interface Certification {
  label: string;
  sub: string;
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    year: '2023',
    title: 'Thozhan Irrigation Founded in Dindigul',
    desc: 'Founded in 2023 by Proprietor T. Jayachandran at Seelapadi, Dindigul to bring precision drip, sprinkler, and transparent TANHODA / PMKSY subsidy support to farmers.'
  },
  {
    year: '2024',
    title: 'TANHODA & Micro-Irrigation Growth',
    desc: 'Expanded installation & engineering design across Dindigul and surrounding Tamil Nadu districts with BIS-certified drip and sprinkler networks.'
  },
  {
    year: '2026',
    title: 'Thozhan Ventures Founded & Group Integration',
    desc: 'Thozhan Ventures launched in 2026 (Proprietor: Mothilal S) at Sathya Nagar, Dindigul — expanding Thozhan Group into Irrigation Automation, PVC & HDPE Pipes, Solar Pumps, Motors, Plumbing Accessories, and Cars.',
    isCurrent: true
  }
];

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'T. Jayachandran',
    role: 'Proprietor — Thozhan Irrigation (Founded 2023)',
    icon: 'fa-user-tie',
    desc: 'Leads micro-irrigation design, TANHODA / PMKSY subsidy support, landscaping, and farmer consultations from Seelapadi, Dindigul (94895 28432).',
    accentColor: '#1E4620'
  },
  {
    name: 'Mothilal S',
    role: 'Proprietor — Thozhan Ventures (Founded 2026)',
    icon: 'fa-gears',
    desc: 'Leads Automation, PVC & HDPE Pipes, Solar Pumps, Motors & Pumps, Plumbing Accessories & Cars from 29 Sathya Nagar, Collectorate Back Side, Dindigul (+91 94438 80432).',
    accentColor: '#0284C7'
  },
  {
    name: 'Field Installation Team',
    role: '15+ Certified Field Engineers',
    icon: 'fa-hard-hat',
    desc: 'Certified field engineers across districts ensuring installation in 48-72 hours with precision trenching and pressure calibration.',
    accentColor: '#E5A000'
  },
  {
    name: 'Subsidy Documentation Cell',
    role: 'PMKSY Paperwork Specialists',
    icon: 'fa-file-signature',
    desc: 'Dedicated team for PMKSY paperwork, Patta/Chitta verification, and direct liaison with district ADH offices.',
    accentColor: '#0066CC'
  }
];

const CORE_VALUES: CoreValue[] = [
  {
    icon: 'fa-handshake',
    label: 'Integrity',
    desc: 'Transparent subsidy guidance. No hidden charges or false promises to farmers.',
    colorClass: 'value-green'
  },
  {
    icon: 'fa-seedling',
    label: 'Sustainability',
    desc: 'Water-efficient systems protecting Tamil Nadu\'s groundwater for future generations.',
    colorClass: 'value-emerald'
  },
  {
    icon: 'fa-award',
    label: 'Quality',
    desc: 'BIS-certified equipment from authorized manufacturers. UV-resistant and clog-protected.',
    colorClass: 'value-blue'
  },
  {
    icon: 'fa-phone-volume',
    label: 'After-Sales',
    desc: '12-month installation warranty and dedicated support with field technician response within 48 hours.',
    colorClass: 'value-amber'
  }
];

const CERTIFICATIONS: Certification[] = [
  {
    label: 'TN Horticulture Department Authorized Dealer',
    sub: 'Authorized supplier and installer for all state micro-irrigation schemes.'
  },
  {
    label: 'PMKSY (Pradhan Mantri Krishi Sinchayee Yojana) Registered',
    sub: 'Direct beneficiary linkage for 100% and 75% central subsidy grants.'
  },
  {
    label: 'NABARD Empaneled Service Provider',
    sub: 'Empaneled for solar agricultural pumping under NABARD guidelines.'
  },
  {
    label: 'GSTIN: 33BSXPJ5723P1ZX (GST Registered Business)',
    sub: 'Fully compliant billing with verifiable GST records since registration.'
  },
  {
    label: 'ISO 9001 Compliant Installation Process',
    sub: 'Standardized quality management procedures across all field installations.'
  }
];

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink],
  template: `
  <div class="about-wrapper">

    <!-- ── 1. PAGE HERO ───────────────────────────────────────── -->
    <section class="page-hero" aria-labelledby="about-hero-heading">
      <div class="hero-dot-bg" aria-hidden="true"></div>
      <div class="container-narrow hero-content text-center">

        <!-- Breadcrumb -->
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a routerLink="/" class="breadcrumb-link">Home</a>
          <i class="fa-solid fa-chevron-right breadcrumb-sep" aria-hidden="true"></i>
          <span aria-current="page">About Us</span>
        </nav>

        <span class="section-eyebrow eyebrow-dark">
          <i class="fa-solid fa-seedling" aria-hidden="true"></i>
          About Thozhan Group • Tradition + Technology = Prosperity
        </span>
        <h1 class="hero-headline" id="about-hero-heading">
          Grow Together... Building Sustainable Farms Since 2023
        </h1>
        <p class="hero-sub">
          Uniting <strong>Thozhan Irrigation</strong> (Founded 2023 · Proprietor: T. Jayachandran) and <strong>Thozhan Ventures</strong> (Founded 2026 · Proprietor: Mothilal S) — smart irrigation, automation, piping, solar pumps &amp; farm consulting across Tamil Nadu.
        </p>
      </div>
    </section>

    <!-- ── 2. COMPANY STORY ───────────────────────────────────── -->
    <section class="section section-light story-section" aria-labelledby="story-heading">
      <div class="container-wide story-inner">

        <!-- Left: Story Text -->
        <div class="story-text">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-book-open" aria-hidden="true"></i> Our Story
          </span>
          <h2 class="section-title" id="story-heading">Built on Farmer Trust</h2>
          <p>
            Thozhan Irrigation was founded in 2023 in Seelapadi, Dindigul by Proprietor <strong>T. Jayachandran</strong>, helping small and marginal farmers access water-saving micro-irrigation without getting stalled by complex subsidy paperwork.
          </p>
          <p class="mt-4">
            Guided by the motto <em>&ldquo;நீர் சேமிப்பு | விவசாய மேம்பாடு | வளமான எதிர்காலம்&rdquo;</em>, Thozhan Irrigation grew alongside <strong>Thozhan Ventures</strong> (founded in 2026 by Proprietor <strong>Mothilal S</strong>) to form <strong>Thozhan Group</strong> — combining tradition with modern automation, piping, solar pumping, and reliable agricultural hardware under <strong>GSTIN: 33BSXPJ5723P1ZX</strong>.
          </p>
          <p class="mt-4">
            Our mission is simple: every Tamil Nadu farmer — regardless of acreage or technical knowledge — should have access to the best irrigation technology, fully funded by the government schemes they're entitled to.
          </p>
        </div>

        <!-- Right: Fact Cards -->
        <div class="story-facts">
          <div class="fact-card">
            <i class="fa-solid fa-calendar-check fact-icon" aria-hidden="true"></i>
            <div class="fact-num">2023</div>
            <div class="fact-lbl">Year Founded</div>
          </div>
          <div class="fact-card">
            <i class="fa-solid fa-map-marker-alt fact-icon" aria-hidden="true"></i>
            <div class="fact-num">Dindigul</div>
            <div class="fact-lbl">Headquarters</div>
          </div>
          <div class="fact-card">
            <i class="fa-solid fa-map-location-dot fact-icon" aria-hidden="true"></i>
            <div class="fact-num">18+</div>
            <div class="fact-lbl">Districts Served</div>
          </div>
          <div class="fact-card">
            <i class="fa-solid fa-certificate fact-icon" aria-hidden="true"></i>
            <div class="fact-num">PMKSY</div>
            <div class="fact-lbl">TN Horticulture Authorized</div>
          </div>
        </div>

      </div>
    </section>

    <!-- ── 3. MISSION & VISION ────────────────────────────────── -->
    <section class="section section-mint mission-section" aria-labelledby="mission-heading">
      <div class="container-wide">
        <div class="section-header text-center">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-bullseye" aria-hidden="true"></i> Purpose
          </span>
          <h2 class="section-title" id="mission-heading">Mission &amp; Vision</h2>
        </div>

        <div class="mv-grid">
          <div class="mv-card mv-green" role="article" aria-label="Our mission">
            <div class="mv-icon" aria-hidden="true">
              <i class="fa-solid fa-bullseye"></i>
            </div>
            <h3 class="mv-title">Our Mission</h3>
            <p class="mv-text">
              To make modern micro-irrigation technology accessible and affordable for every Tamil Nadu farmer through government subsidy programs and expert field support.
            </p>
          </div>
          <div class="mv-card mv-blue" role="article" aria-label="Our vision">
            <div class="mv-icon mv-icon-blue" aria-hidden="true">
              <i class="fa-solid fa-eye"></i>
            </div>
            <h3 class="mv-title">Our Vision</h3>
            <p class="mv-text">
              <em>Sustainable Agriculture... A Prosperous Future...</em> With our motto &ldquo;Grow Together&rdquo;, we unite traditional farming wisdom and modern automation technology so no crop fails due to water scarcity.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── 4. CORE VALUES ─────────────────────────────────────── -->
    <section class="section section-light values-section" aria-labelledby="values-heading">
      <div class="container-wide">
        <div class="section-header text-center">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-star" aria-hidden="true"></i> Principles
          </span>
          <h2 class="section-title" id="values-heading">Our Core Values</h2>
          <p class="section-subtitle">The principles guiding every installation, every subsidy, every farmer interaction.</p>
        </div>

        <div class="values-grid" role="list">
          @for (value of coreValues; track value.label) {
            <div class="value-card" role="listitem">
              <div class="value-icon-wrap {{ value.colorClass }}" aria-hidden="true">
                <i class="fa-solid {{ value.icon }}"></i>
              </div>
              <h3 class="value-title">{{ value.label }}</h3>
              <p class="value-desc">{{ value.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ── 5. TIMELINE ────────────────────────────────────────── -->
    <section class="section timeline-section" aria-labelledby="timeline-heading">
      <div class="timeline-dot-bg" aria-hidden="true"></div>
      <div class="container-narrow">
        <div class="section-header text-center">
          <span class="section-eyebrow eyebrow-dark">
            <i class="fa-solid fa-timeline" aria-hidden="true"></i> Milestones
          </span>
          <h2 class="section-title timeline-title" id="timeline-heading">
            Our Journey (எங்கள் பயணம்)
          </h2>
          <p class="section-subtitle" style="color: rgba(255,255,255,0.7);">
            Over a decade of committed grassroots service to Tamil Nadu agriculture.
          </p>
        </div>

        <ol class="timeline-list" aria-label="Company milestones">
          @for (event of timelineEvents; track event.year) {
            <li class="timeline-item" [class.timeline-item-current]="event.isCurrent">
              <div class="tl-year" aria-label="Year">{{ event.year }}</div>
              <div class="tl-dot" aria-hidden="true"></div>
              <div class="tl-card">
                @if (event.isCurrent) {
                  <span class="current-badge">Present</span>
                }
                <h3 class="tl-title">{{ event.title }}</h3>
                <p class="tl-desc">{{ event.desc }}</p>
              </div>
            </li>
          }
        </ol>
      </div>
    </section>

    <!-- ── 6. TEAM SECTION ────────────────────────────────────── -->
    <section class="section section-light team-section" aria-labelledby="team-heading">
      <div class="container-wide">
        <div class="section-header text-center">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-users" aria-hidden="true"></i> Our People
          </span>
          <h2 class="section-title" id="team-heading">Our People</h2>
          <p class="section-subtitle">Experienced engineers, certified installers, and dedicated subsidy specialists.</p>
        </div>

        <div class="team-grid" role="list">
          @for (member of teamMembers; track member.name) {
            <article class="team-card" [style.border-top-color]="member.accentColor" role="listitem">
              <div class="team-avatar" [style.background]="member.accentColor + '15'" [style.color]="member.accentColor" aria-hidden="true">
                <i class="fa-solid {{ member.icon }}"></i>
              </div>
              <h3 class="team-name">{{ member.name }}</h3>
              <span class="team-role" [style.color]="member.accentColor">{{ member.role }}</span>
              <p class="team-desc">{{ member.desc }}</p>
            </article>
          }
        </div>
      </div>
    </section>

    <!-- ── 7. CERTIFICATIONS ───────────────────────────────────── -->
    <section class="section section-mint certs-section" aria-labelledby="certs-heading">
      <div class="container-wide">
        <div class="section-header text-center">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-stamp" aria-hidden="true"></i> Official Authorizations
          </span>
          <h2 class="section-title" id="certs-heading">Authorizations &amp; Certifications</h2>
          <p class="section-subtitle">Every certification verified with the relevant Tamil Nadu and central government departments.</p>
        </div>

        <div class="certs-grid" role="list">
          @for (cert of certifications; track cert.label) {
            <div class="cert-item" role="listitem">
              <i class="fa-solid fa-circle-check cert-check" aria-hidden="true"></i>
              <div class="cert-text">
                <strong class="cert-label">{{ cert.label }}</strong>
                <p class="cert-sub">{{ cert.sub }}</p>
              </div>
            </div>
          }
        </div>

        <p class="certs-note" role="note">
          <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
          Certification dates are updated annually. Contact us for verification documents.
        </p>
      </div>
    </section>

    <!-- ── 8. CTA CARD ────────────────────────────────────────── -->
    <section class="about-cta" aria-labelledby="cta-heading">
      <div class="container-narrow cta-inner text-center">
        <i class="fa-solid fa-tractor cta-icon" aria-hidden="true"></i>
        <h2 class="cta-headline" id="cta-heading">
          Partner with Tamil Nadu's Trusted Irrigation Specialist
        </h2>
        <p class="cta-sub">
          Get a free on-farm consultation, subsidy eligibility check, and hydraulic assessment with zero upfront cost.
        </p>
        <a routerLink="/contact" class="btn btn-dark btn-lg cta-btn" aria-label="Contact us for a free consultation">
          <i class="fa-solid fa-calendar-check" aria-hidden="true"></i>
          Contact Us for Free Consultation
        </a>
      </div>
    </section>

  </div>
  `,
  styles: [`
    /* ── Wrapper ─────────────────────────────────────────────── */
    .about-wrapper { overflow-x: hidden; }

    /* ── 1. Page Hero ────────────────────────────────────────── */
    .page-hero {
      position: relative;
      background: linear-gradient(145deg, #070E1A 0%, #0F172A 65%, #0C2340 100%);
      color: #FFFFFF;
      padding: 4.5rem 1.5rem 4rem;
      overflow: hidden;
    }

    .hero-dot-bg {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px);
      background-size: 28px 28px;
      pointer-events: none;
    }

    .hero-content {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.25rem;
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
      color: rgba(255,255,255,0.6);
    }

    .breadcrumb-link {
      color: rgba(255,255,255,0.7);
      text-decoration: none;
      transition: color 0.15s;
    }
    .breadcrumb-link:hover { color: var(--cta-amber); }

    .breadcrumb-sep { font-size: 0.6rem; color: rgba(255,255,255,0.4); }

    .hero-headline {
      font-size: clamp(2.25rem, 4.5vw, 3.5rem);
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.025em;
      color: #FFFFFF;
      margin: 0;
    }

    .hero-sub {
      font-size: 1.0625rem;
      line-height: 1.65;
      color: rgba(255,255,255,0.8);
      max-width: 640px;
      margin: 0;
    }

    /* ── 2. Company Story ────────────────────────────────────── */
    .story-inner {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 3rem;
      align-items: start;
    }

    .story-text p { color: var(--text-secondary); line-height: 1.7; }
    .story-text p strong { color: var(--text-primary); }
    .mt-4 { margin-top: 1rem; }

    .story-facts {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }

    .fact-card {
      background: var(--soft-green);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 1.5rem;
      text-align: center;
      transition: var(--transition-smooth);
    }
    .fact-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }

    .fact-icon {
      font-size: 1.25rem;
      color: var(--brand-main);
      display: block;
      margin-bottom: 0.5rem;
    }

    .fact-num {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--brand-main);
      line-height: 1.1;
    }

    .fact-lbl {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-secondary);
      margin-top: 0.25rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* ── 3. Mission & Vision ─────────────────────────────────── */
    .mv-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
      margin-top: 1rem;
    }

    .mv-card {
      background: var(--white);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-xl);
      padding: 2.25rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
      box-shadow: var(--shadow-sm);
      transition: var(--transition-smooth);
    }
    .mv-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }

    .mv-green { border-left: 5px solid var(--brand-main); }
    .mv-blue  { border-left: 5px solid var(--water-blue); }

    .mv-icon {
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: rgba(30,70,32,0.1);
      color: var(--brand-main);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.375rem;
      flex-shrink: 0;
    }

    .mv-icon-blue {
      background: rgba(0,102,204,0.1);
      color: var(--water-blue);
    }

    .mv-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .mv-text {
      font-size: 0.9375rem;
      line-height: 1.65;
      color: var(--text-secondary);
      margin: 0;
    }

    /* ── 4. Core Values ──────────────────────────────────────── */
    .values-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
      margin-top: 1rem;
    }

    .value-card {
      background: var(--white);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 2rem 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      transition: var(--transition-smooth);
      box-shadow: var(--shadow-sm);
    }
    .value-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-md); }

    .value-icon-wrap {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.375rem;
    }

    .value-green  { background: rgba(30,70,32,0.1);  color: var(--brand-main); }
    .value-emerald{ background: rgba(16,185,129,0.1); color: #059669; }
    .value-blue   { background: rgba(0,102,204,0.1);  color: var(--water-blue); }
    .value-amber  { background: rgba(229,160,0,0.12); color: #B5740D; }

    .value-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .value-desc {
      font-size: 0.8125rem;
      line-height: 1.6;
      color: var(--text-secondary);
      margin: 0;
    }

    /* ── 5. Timeline ─────────────────────────────────────────── */
    .timeline-section {
      background: linear-gradient(145deg, #070E1A 0%, #0F172A 100%);
      color: #FFFFFF;
      position: relative;
      overflow: hidden;
    }

    .timeline-dot-bg {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(circle, rgba(255,255,255,0.05) 1px, transparent 1px);
      background-size: 32px 32px;
      pointer-events: none;
    }

    .timeline-title { color: #FFFFFF; }

    .timeline-list {
      list-style: none;
      margin: 2rem auto 0;
      padding: 0;
      max-width: 760px;
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    /* Vertical spine line */
    .timeline-list::before {
      content: '';
      position: absolute;
      left: 72px;
      top: 10px;
      bottom: 10px;
      width: 2px;
      background: rgba(255,255,255,0.15);
      z-index: 0;
    }

    .timeline-item {
      display: flex;
      align-items: flex-start;
      gap: 1.25rem;
      padding-bottom: 1.75rem;
      position: relative;
      z-index: 1;
    }

    .tl-year {
      width: 60px;
      text-align: right;
      font-size: 0.9375rem;
      font-weight: 800;
      color: var(--cta-amber);
      flex-shrink: 0;
      padding-top: 0.9rem;
    }

    .tl-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: rgba(255,255,255,0.2);
      border: 3px solid rgba(255,255,255,0.5);
      flex-shrink: 0;
      margin-top: 1rem;
      transition: var(--transition-fast);
    }

    .timeline-item-current .tl-dot {
      background: var(--cta-amber);
      border-color: var(--cta-amber);
      box-shadow: 0 0 0 5px rgba(255,204,0,0.25);
    }

    .tl-card {
      flex: 1;
      background: rgba(255,255,255,0.07);
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: var(--radius-lg);
      padding: 1.25rem 1.5rem;
      transition: var(--transition-smooth);
    }

    .timeline-item-current .tl-card {
      background: rgba(255,204,0,0.08);
      border-color: rgba(255,204,0,0.3);
    }

    .current-badge {
      display: inline-block;
      background: var(--cta-amber);
      color: var(--cta-amber-text);
      font-size: 0.6875rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      margin-bottom: 0.5rem;
    }

    .tl-title {
      font-size: 1rem;
      font-weight: 700;
      color: #FFFFFF;
      margin: 0 0 0.375rem;
    }

    .tl-desc {
      font-size: 0.8125rem;
      line-height: 1.55;
      color: rgba(255,255,255,0.65);
      margin: 0;
    }

    /* ── 6. Team Section ─────────────────────────────────────── */
    .team-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-top: 1rem;
    }

    .team-card {
      background: var(--white);
      border: 1px solid var(--border-light);
      border-top: 4px solid var(--brand-main);
      border-radius: var(--radius-lg);
      padding: 2rem 1.75rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 0.75rem;
      transition: var(--transition-smooth);
      box-shadow: var(--shadow-sm);
    }
    .team-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg); }

    .team-avatar {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
      flex-shrink: 0;
    }

    .team-name {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .team-role {
      display: block;
      font-size: 0.8125rem;
      font-weight: 700;
      margin: 0;
    }

    .team-desc {
      font-size: 0.875rem;
      line-height: 1.6;
      color: var(--text-secondary);
      margin: 0;
    }

    /* ── 7. Certifications ───────────────────────────────────── */
    .certs-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      margin-top: 1rem;
    }

    .cert-item {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      background: var(--white);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 1.25rem 1.5rem;
      transition: var(--transition-smooth);
      box-shadow: var(--shadow-sm);
    }
    .cert-item:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }

    .cert-check {
      font-size: 1.25rem;
      color: var(--brand-main);
      flex-shrink: 0;
      margin-top: 0.1rem;
    }

    .cert-label {
      display: block;
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text-primary);
      line-height: 1.4;
    }

    .cert-sub {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin: 0.25rem 0 0;
      line-height: 1.5;
    }

    .certs-note {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-top: 1.5rem;
      font-size: 0.8125rem;
      color: var(--text-secondary);
      font-style: italic;
    }

    /* ── 8. CTA Section ──────────────────────────────────────── */
    .about-cta {
      background: var(--cta-amber);
      padding: 4rem 1.5rem;
    }

    .cta-inner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.25rem;
    }

    .cta-icon {
      font-size: 2.5rem;
      color: var(--cta-amber-text);
      opacity: 0.6;
    }

    .cta-headline {
      font-size: clamp(1.75rem, 3vw, 2.25rem);
      font-weight: 800;
      color: var(--cta-amber-text);
      margin: 0;
      line-height: 1.2;
    }

    .cta-sub {
      font-size: 1.0625rem;
      color: rgba(32,40,32,0.72);
      max-width: 520px;
      margin: 0;
      line-height: 1.6;
    }

    .btn-dark {
      background: var(--forest-dark);
      color: #FFFFFF;
      border: none;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9375rem;
      font-weight: 700;
      padding: 0.875rem 2rem;
      border-radius: var(--radius-md);
      transition: var(--transition-fast);
      cursor: pointer;
      text-decoration: none;
      min-height: 52px;
    }
    .btn-dark:hover { background: #0A1A0C; transform: translateY(-2px); }

    /* ── Utility ─────────────────────────────────────────────── */
    .text-center { text-align: center; }
    .timeline-section .section-header { position: relative; z-index: 1; }

    /* ── Responsive ──────────────────────────────────────────── */
    @media (max-width: 1024px) {
      .story-inner  { grid-template-columns: 1fr; }
      .story-facts  { grid-template-columns: repeat(4, 1fr); }
      .values-grid  { grid-template-columns: repeat(2, 1fr); }
      .team-grid    { grid-template-columns: repeat(2, 1fr); }
      .certs-grid   { grid-template-columns: 1fr; }
    }

    @media (max-width: 768px) {
      .mv-grid      { grid-template-columns: 1fr; }
      .story-facts  { grid-template-columns: repeat(2, 1fr); }
      .team-grid    { grid-template-columns: 1fr; }
    }

    @media (max-width: 640px) {
      .page-hero    { padding: 3rem 1rem 2.5rem; }
      .values-grid  { grid-template-columns: 1fr; }
      .story-facts  { grid-template-columns: repeat(2, 1fr); }
      .timeline-list::before { left: 56px; }
      .tl-year      { width: 48px; font-size: 0.8125rem; }
    }
  `]
})
export class AboutComponent implements OnInit {
  readonly timelineEvents: TimelineEvent[] = TIMELINE_EVENTS;
  readonly teamMembers: TeamMember[]       = TEAM_MEMBERS;
  readonly coreValues: CoreValue[]         = CORE_VALUES;
  readonly certifications: Certification[] = CERTIFICATIONS;

  ngOnInit(): void {
    // Static component — no API calls needed for initial render
  }
}
