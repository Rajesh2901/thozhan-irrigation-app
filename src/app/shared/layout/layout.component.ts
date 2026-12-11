import { Component, signal, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  path: string;
  label: string;
  labelTa?: string;
}

const PUBLIC_NAV: NavItem[] = [
  { path: '/',         label: 'Home' },
  { path: '/about',    label: 'About Us' },
  { path: '/services', label: 'Solutions' },
  { path: '/pricing',  label: 'Pricing & Subsidy' },
  { path: '/blog',     label: 'Blog & Guides' },
  { path: '/contact',  label: 'Contact' },
];

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
  <div class="site-wrapper">
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <!-- ── TOP ANNOUNCEMENT STRIP ──────────────────────────── -->
    <div class="top-announcement">
      <div class="container-wide top-announcement-inner">
        <div class="announcement-left">
          <span class="badge-tag">
            <i class="fa-solid fa-certificate"></i> Thozhan Group
          </span>
          <span class="announcement-text">
            Since 2023 · Tradition + Technology = Prosperity
          </span>
        </div>
        <div class="announcement-right">
          <a href="tel:9489528432" class="top-chip">
            <i class="fa-solid fa-phone"></i>
            <span><strong>94895 28432</strong></span>
          </a>
          <a href="mailto:thozhanirrigation@gmail.com" class="top-chip">
            <i class="fa-solid fa-envelope"></i>
            <span>thozhanirrigation&#64;gmail.com</span>
          </a>
          <a href="https://www.instagram.com/thozhanirrigation/" target="_blank" rel="noopener noreferrer" class="top-chip insta-chip" title="Instagram: thozhan irrigation">
            <i class="fa-brands fa-instagram"></i>
            <span>&#64;thozhan irrigation</span>
          </a>
          <span class="top-chip location-chip">
            <i class="fa-solid fa-location-dot"></i>
            <span>Seelapadi, Dindigul</span>
          </span>
        </div>
      </div>
    </div>

    <!-- ── STICKY MAIN HEADER / TOP NAVIGATION ─────────────── -->
    <header class="main-header" [class.scrolled]="isScrolled()">
      <div class="container-wide header-container">

        <!-- Company Logo -->
        <a routerLink="/" class="brand-logo" (click)="closeMobileMenu()">
          <div class="logo-wrapper">
            <img src="logo.png" alt="Thozhan Irrigation & Group Logo" class="logo-image" />
          </div>
          <div class="brand-text">
            <span class="brand-name">தோழன் இரிகேஷன்</span>
            <span class="brand-tagline">Thozhan Group · Irrigation &amp; Ventures</span>
          </div>
        </a>

        <!-- Desktop Navigation Links -->
        <nav class="desktop-nav" aria-label="Main Navigation">
          @for (item of navItems; track item.path) {
            @if (item.label !== 'Solutions') {
              <a [routerLink]="item.path"
                 routerLinkActive="active"
                 [routerLinkActiveOptions]="{ exact: item.path === '/' }"
                 class="nav-link">
                {{ item.label }}
              </a>
            }
            @if (item.label === 'Solutions') {
              <div class="nav-dropdown"
                   (mouseenter)="showSolutions.set(true)"
                   (mouseleave)="showSolutions.set(false)">
                <a [routerLink]="item.path"
                   routerLinkActive="active"
                   [routerLinkActiveOptions]="{ exact: false }"
                   class="nav-link dropdown-toggle"
                   (click)="toggleSolutions()"
                   aria-haspopup="true"
                   [attr.aria-expanded]="showSolutions()">
                  {{ item.label }}
                  <i class="fa-solid fa-chevron-down dropdown-icon" aria-hidden="true"></i>
                </a>
                @if (showSolutions()) {
                  <div class="dropdown-panel" role="menu">
                    <div class="dropdown-group-label">Thozhan Irrigation</div>
                    <a routerLink="/services" fragment="drip" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-faucet-drip" aria-hidden="true"></i> Drip Irrigation Sales &amp; Service
                    </a>
                    <a routerLink="/pricing" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-landmark" aria-hidden="true"></i> Govt Subsidy (TANHODA)
                    </a>
                    <a routerLink="/services" fragment="ventures" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-tree" aria-hidden="true"></i> Landscaping &amp; Designing
                    </a>
                    <div class="dropdown-divider"></div>
                    <div class="dropdown-group-label">Thozhan Ventures</div>
                    <a routerLink="/services" fragment="ventures" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-gears" aria-hidden="true"></i> Automation in Irrigation
                    </a>
                    <a routerLink="/services" fragment="solar" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-solar-panel" aria-hidden="true"></i> Solar Motors &amp; PVC Pipes
                    </a>
                    <a routerLink="/services" fragment="ventures" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-car-side" aria-hidden="true"></i> Cars – Your Journey Partner
                    </a>
                  </div>
                }
              </div>
            }
          }
        </nav>

        <!-- Right Header Actions -->
        <div class="header-actions">
          <!-- WhatsApp Contact Button -->
          <a href="https://wa.me/919489528432?text=Hello%20Thozhan%20Irrigation,%20I%20would%20like%20to%20inquire%20about%20irrigation%20systems%20and%20subsidy."
             target="_blank"
             rel="noopener noreferrer"
             class="btn-nav-whatsapp"
             title="Chat with our agricultural engineer on WhatsApp">
            <i class="fa-brands fa-whatsapp"></i>
            <span class="desktop-only">WhatsApp</span>
          </a>

          <!-- Primary Get Quote CTA -->
          <a routerLink="/contact" class="btn btn-amber btn-sm">
            <i class="fa-solid fa-calculator"></i>
            <span>Get a Quote</span>
          </a>

          <!-- Mobile Hamburger Toggle -->
          <button class="hamburger-btn"
                  (click)="toggleMobileMenu()"
                  [attr.aria-expanded]="mobileMenuOpen()"
                  aria-label="Toggle navigation menu">
            <i class="fa-solid" [class.fa-bars]="!mobileMenuOpen()" [class.fa-xmark]="mobileMenuOpen()"></i>
          </button>
        </div>
      </div>

      <!-- Mobile Navigation Drawer -->
      @if (mobileMenuOpen()) {
        <div class="mobile-drawer animate-fade">
          <nav class="mobile-nav" aria-label="Mobile Navigation">
            @for (item of navItems; track item.path) {
              <a [routerLink]="item.path"
                 routerLinkActive="active"
                 [routerLinkActiveOptions]="{ exact: item.path === '/' }"
                 class="mobile-nav-link"
                 (click)="closeMobileMenu()">
                <span>{{ item.label }}</span>
                <i class="fa-solid fa-chevron-right arrow-icon"></i>
              </a>
            }

            <div class="mobile-drawer-footer">
              <a routerLink="/contact" class="btn btn-amber btn-full mb-3" (click)="closeMobileMenu()">
                <i class="fa-solid fa-calculator"></i> Get a Free Quote
              </a>
              <a href="tel:9489528432" class="btn btn-primary btn-full">
                <i class="fa-solid fa-phone"></i> Call 94895 28432
              </a>
            </div>
          </nav>
        </div>
      }
    </header>

    <!-- ── PAGE CONTENT OUTLET ─────────────────────────────── -->
    <main class="main-body" id="main-content">
      <router-outlet />
    </main>

    <!-- ── PROFESSIONAL ENTERPRISE FOOTER ──────────────────── -->
    <footer class="site-footer">
      <div class="container-wide footer-grid">

        <!-- Column 1: Brand & Purpose -->
        <div class="footer-col brand-col">
          <div class="footer-logo-wrap">
            <img src="logo.png" alt="Thozhan Group & Thozhan Irrigation Logo" class="footer-logo" />
          </div>
          <p class="footer-desc">
            <strong>Thozhan Group</strong> — Innovative solutions for agriculture, automation and a better tomorrow across Tamil Nadu since 2023.
          </p>
          <div class="footer-brands-box">
            <div class="footer-brand-item">
              <strong>Thozhan Irrigation (Est. 2023)</strong>
              <span>– Water for Life · Proprietor: T. Jayachandran</span>
            </div>
            <div class="footer-brand-item">
              <strong>Thozhan Ventures (Est. 2026)</strong>
              <span>– Innovation for Growth · Proprietor: Mothilal S</span>
            </div>
          </div>
          <div class="footer-badge">
            <i class="fa-solid fa-certificate"></i>
            <span>TANHODA &amp; PMKSY Registered</span>
          </div>
          <div class="gstin-tag">GSTIN: 33BSXPJ5723P1ZX</div>
        </div>

        <!-- Column 2: Quick Links -->
        <div class="footer-col">
          <h4 class="footer-title">Navigation</h4>
          <ul class="footer-list">
            <li><a routerLink="/">Home</a></li>
            <li><a routerLink="/about">About Thozhan Group</a></li>
            <li><a routerLink="/services">Thozhan Irrigation</a></li>
            <li><a routerLink="/services" fragment="ventures">Thozhan Ventures</a></li>
            <li><a routerLink="/pricing">TANHODA &amp; PMKSY Subsidy</a></li>
            <li><a routerLink="/blog">Farmer Guides &amp; Blog</a></li>
            <li><a routerLink="/contact">Contact &amp; Site Visit</a></li>
          </ul>
        </div>

        <!-- Column 3: Key Services -->
        <div class="footer-col">
          <h4 class="footer-title">Our Key Services</h4>
          <ul class="footer-list">
            <li><a routerLink="/services" fragment="drip">Drip Irrigation Solutions</a></li>
            <li><a routerLink="/pricing">TANHODA Subsidy Support</a></li>
            <li><a routerLink="/services" fragment="ventures">Landscaping &amp; Plantation</a></li>
            <li><a routerLink="/services" fragment="ventures">Automation &amp; Solar Pumps</a></li>
            <li><a routerLink="/services" fragment="ventures">PVC Pipes &amp; Fittings</a></li>
            <li><a routerLink="/services" fragment="ventures">Cars – Your Journey Partner</a></li>
          </ul>
        </div>

        <!-- Column 4: Consolidated Offices & Support -->
        <div class="footer-col contact-col">
          <h4 class="footer-title">Offices &amp; Support</h4>

          <div class="footer-office-cards">
            <!-- Division 1: Thozhan Irrigation -->
            <div class="footer-office-card office-emerald">
              <div class="office-card-head">
                <strong>Thozhan Irrigation</strong>
                <span class="office-tag tag-emerald">Est. 2023 · T. Jayachandran</span>
              </div>
              <p class="office-addr">
                <i class="fa-solid fa-location-dot"></i>
                21A Vijaya Nagar, SSI ITI College, Seelapadi, Dindigul - 624004
              </p>
              <div class="office-links">
                <a href="tel:9489528432"><i class="fa-solid fa-phone"></i> 94895 28432</a>
                <a href="mailto:thozhanirrigation@gmail.com"><i class="fa-solid fa-envelope"></i> thozhanirrigation&#64;gmail.com</a>
                <a href="https://www.instagram.com/thozhanirrigation/" target="_blank" rel="noopener noreferrer">
                  <i class="fa-brands fa-instagram"></i> Insta: thozhan irrigation
                </a>
              </div>
            </div>

            <!-- Division 2: Thozhan Ventures -->
            <div class="footer-office-card office-blue">
              <div class="office-card-head">
                <strong>Thozhan Ventures</strong>
                <span class="office-tag tag-blue">Est. 2026 · Mothilal S</span>
              </div>
              <p class="office-addr">
                <i class="fa-solid fa-building"></i>
                29 Sathya Nagar, Chettinayakanpatti Road, Collectorate Back Side, Dindigul - 624004
              </p>
              <div class="office-links">
                <a href="tel:9443880432"><i class="fa-solid fa-phone"></i> +91 94438 80432</a>
                <a href="mailto:thozhanventures@gmail.com"><i class="fa-solid fa-envelope"></i> thozhanventures&#64;gmail.com</a>
              </div>
            </div>
          </div>

          <div class="footer-hours-row">
            <span><i class="fa-regular fa-clock"></i> Mon – Sat: 9:00 AM – 6:00 PM IST</span>
            <div class="footer-social-row">
              <a href="https://www.instagram.com/thozhanirrigation/" target="_blank" rel="noopener noreferrer" class="social-pill" aria-label="Instagram: thozhan irrigation">
                <i class="fa-brands fa-instagram"></i>
              </a>
              <a href="https://wa.me/919489528432" target="_blank" rel="noopener noreferrer" class="social-pill" aria-label="WhatsApp">
                <i class="fa-brands fa-whatsapp"></i>
              </a>
              <a href="mailto:thozhanirrigation@gmail.com" class="social-pill" aria-label="Email">
                <i class="fa-solid fa-envelope"></i>
              </a>
              <a href="https://thozhan.in" target="_blank" rel="noopener noreferrer" class="social-pill" aria-label="Website">
                <i class="fa-solid fa-globe"></i>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Bottom Strip -->
      <div class="footer-bottom">
        <div class="container-wide footer-bottom-inner">
          <p class="copyright">
            © 2026 Thozhan Group (Thozhan Irrigation &amp; Thozhan Ventures). Agriculture Today... A Prosperous Tomorrow...
          </p>
          <p class="subsidy-disclaimer">
            *Note: Government subsidies are subject to land verification (Patta/Chitta) and guidelines issued by the Tamil Nadu Horticulture Department & PMKSY scheme.
          </p>
          <div class="footer-meta-links">
            <a routerLink="/about">Privacy</a>
            <span>·</span>
            <a routerLink="/about">Terms</a>
          </div>
        </div>
      </div>
    </footer>

    <!-- ── STICKY MOBILE ACTION BAR ────────────────────────── -->
    <div class="sticky-mobile-bar">
      <a href="tel:9489528432" class="mobile-action-btn phone">
        <i class="fa-solid fa-phone"></i>
        <span>Call</span>
      </a>
      <a href="https://wa.me/919489528432?text=Hello%20Thozhan%20Irrigation,%20I%20would%20like%20subsidy%20and%20quotation%20information."
         target="_blank"
         rel="noopener noreferrer"
         class="mobile-action-btn whatsapp">
        <i class="fa-brands fa-whatsapp"></i>
        <span>WhatsApp</span>
      </a>
      <a routerLink="/pricing" class="mobile-action-btn quote">
        <i class="fa-solid fa-calculator"></i>
        <span>Subsidy Calculator</span>
      </a>
    </div>

  </div>
  `,
  styles: [`
  .site-wrapper {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    background-color: var(--white);
    color: var(--text-primary);
    overflow-x: clip;
  }

  /* ── Top Announcement Strip (Deep Slate & Hydro Cyan / Amber) ── */
  .top-announcement {
    background: linear-gradient(90deg, #060C18 0%, #0F172A 50%, #091326 100%);
    color: #CBD5E1;
    font-size: 0.8125rem;
    padding: 0.45rem 0;
    border-bottom: 1px solid rgba(56, 189, 248, 0.16);
  }
  .top-announcement-inner {
    max-width: 1380px;
    margin: 0 auto;
    padding: 0 clamp(0.75rem, 2vw, 1.5rem);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: nowrap;
  }
  .announcement-left, .announcement-right {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    white-space: nowrap;
  }
  .announcement-text {
    font-size: 0.76rem;
    color: #CBD5E1;
  }
  .badge-tag {
    background: rgba(14, 165, 233, 0.16);
    color: #38BDF8;
    border: 1px solid rgba(56, 189, 248, 0.35);
    font-size: 0.68rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 0.2rem 0.65rem;
    border-radius: var(--radius-full);
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
  .top-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.2rem 0.6rem;
    border-radius: var(--radius-full);
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(148, 163, 184, 0.18);
    color: #E2E8F0;
    font-size: 0.75rem;
    font-weight: 600;
    text-decoration: none;
    transition: all 0.18s ease;
  }
  .top-chip:hover {
    background: rgba(56, 189, 248, 0.14);
    border-color: rgba(56, 189, 248, 0.38);
    color: #38BDF8;
  }
  .top-chip strong { color: #FBBF24; }
  .top-chip i { color: #38BDF8; font-size: 0.74rem; }
  .insta-chip i { color: #F472B6; }
  .location-chip { color: #94A3B8; cursor: default; }
  .location-chip:hover { background: rgba(255, 255, 255, 0.05); border-color: rgba(148, 163, 184, 0.18); color: #94A3B8; }

  /* ── Main Sticky Header (Midnight Slate Glass + Hydro Cyan + Amber) ── */
  .main-header {
    background: linear-gradient(180deg, #0F172A 0%, #131E36 100%);
    border-bottom: 1px solid rgba(56, 189, 248, 0.22);
    position: sticky;
    top: 0;
    z-index: 1000;
    transition: background var(--motion-standard) ease, box-shadow var(--motion-standard) ease;
  }
  .main-header.scrolled {
    background: rgba(11, 18, 34, 0.94);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 10px 30px rgba(2, 6, 23, 0.48);
  }
  .header-container {
    max-width: 1380px;
    width: 100%;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.65rem clamp(0.75rem, 2vw, 1.5rem);
    gap: clamp(0.45rem, 1vw, 1rem);
  }

  /* Logo */
  .brand-logo {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    text-decoration: none;
    flex-shrink: 0;
  }
  .logo-wrapper {
    background: #FFFFFF;
    padding: 3px 7px;
    border-radius: var(--radius-md);
    border: 1px solid rgba(56, 189, 248, 0.35);
    box-shadow: 0 4px 14px rgba(14, 165, 233, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .logo-image {
    height: 40px;
    width: auto;
    object-fit: contain;
  }
  .brand-text {
    display: flex;
    flex-direction: column;
    white-space: nowrap;
  }
  .brand-name {
    font-size: clamp(0.92rem, 1.05vw, 1.05rem);
    font-weight: 800;
    color: #F8FAFC;
    line-height: 1.2;
  }
  .brand-tagline {
    font-size: 0.7rem;
    color: #38BDF8;
    font-weight: 600;
  }

  /* Desktop Nav — Guaranteed Single-Line Responsive Pill Bar */
  .desktop-nav {
    display: flex;
    align-items: center;
    gap: 0.15rem;
    background: rgba(30, 41, 59, 0.55);
    border: 1px solid rgba(148, 163, 184, 0.16);
    padding: 0.25rem 0.4rem;
    border-radius: 999px;
    flex: 0 1 auto;
    min-width: 0;
  }
  .nav-link {
    font-size: clamp(0.78rem, 0.88vw, 0.875rem);
    font-weight: 600;
    color: #E2E8F0;
    padding: 0.42rem clamp(0.45rem, 0.65vw, 0.72rem);
    border-radius: 999px;
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 0.28rem;
    white-space: nowrap;
    transition: color var(--motion-micro) var(--ease-standard), background-color var(--motion-micro) var(--ease-standard);
    text-decoration: none;
  }
  .nav-link::after {
    content: '';
    position: absolute;
    bottom: 3px;
    left: 0.75rem;
    right: 0.75rem;
    height: 2px;
    background: linear-gradient(90deg, #38BDF8, #F59E0B);
    border-radius: 2px;
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform var(--motion-standard) var(--ease-standard);
  }
  .nav-link:hover {
    color: #38BDF8;
    background-color: rgba(56, 189, 248, 0.1);
  }
  .nav-link:hover::after,
  .nav-link.active::after {
    transform: scaleX(1);
  }
  .nav-link.active {
    color: #FFFFFF;
    background: rgba(14, 165, 233, 0.22);
    font-weight: 700;
  }

  /* Right Action Items */
  .header-actions {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-shrink: 0;
  }
  .btn-nav-whatsapp {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.48rem 0.85rem;
    border-radius: var(--radius-md);
    background: rgba(14, 165, 233, 0.14);
    color: #7DD3FC;
    font-size: 0.84rem;
    font-weight: 700;
    border: 1px solid rgba(56, 189, 248, 0.35);
    white-space: nowrap;
    transition: var(--transition-fast);
  }
  .btn-nav-whatsapp:hover {
    background: #0284C7;
    color: #FFFFFF;
    border-color: #38BDF8;
  }
  .hamburger-btn {
    display: none;
    font-size: 1.25rem;
    color: #F8FAFC;
    padding: 0.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid rgba(148, 163, 184, 0.35);
  }

  /* Mobile Drawer */
  .mobile-drawer {
    border-top: 1px solid rgba(56, 189, 248, 0.22);
    background-color: #0F172A;
    padding: 1rem 1.5rem 2rem;
    box-shadow: 0 14px 32px rgba(2, 6, 23, 0.65);
  }
  .mobile-nav {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .mobile-nav-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.875rem 0.5rem;
    font-size: 1.0625rem;
    font-weight: 600;
    color: #E2E8F0;
    border-bottom: 1px solid rgba(148, 163, 184, 0.14);
    text-decoration: none;
  }
  .mobile-nav-link:hover, .mobile-nav-link.active {
    color: #38BDF8;
  }
  .arrow-icon {
    font-size: 0.8125rem;
    color: var(--text-muted);
  }
  .mobile-drawer-footer {
    margin-top: 1.5rem;
    display: flex;
    flex-direction: column;
  }

  /* Main Body */
  .main-body {
    flex: 1;
  }

  /* ── Footer (Matched to Midnight Slate + Hydro Cyan Header Style) ── */
  .site-footer {
    background: linear-gradient(180deg, #0F172A 0%, #131E36 100%);
    border-top: 1px solid rgba(56, 189, 248, 0.22);
    color: #F8FAFC;
    padding-top: 4.5rem;
    margin-top: auto;
  }
  .footer-grid {
    display: grid;
    grid-template-columns: 1.55fr 0.85fr 0.95fr 2.25fr;
    gap: 2.25rem;
    margin-bottom: 3.5rem;
  }
  .footer-office-cards {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
  .footer-office-card {
    background: rgba(15, 23, 42, 0.68);
    border: 1px solid rgba(148, 163, 184, 0.18);
    border-top: 3px solid #10B981;
    border-radius: var(--radius-md);
    padding: 0.85rem 0.95rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }
  .footer-office-card.office-blue {
    border-top-color: #38BDF8;
  }
  .office-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
  .office-card-head strong {
    font-size: 0.88rem;
    font-weight: 800;
    color: #F8FAFC;
  }
  .office-tag {
    font-size: 0.66rem;
    font-weight: 700;
    padding: 0.16rem 0.5rem;
    border-radius: 999px;
  }
  .tag-emerald { background: rgba(16, 185, 129, 0.16); color: #34D399; border: 1px solid rgba(16, 185, 129, 0.3); }
  .tag-blue { background: rgba(56, 189, 248, 0.14); color: #38BDF8; border: 1px solid rgba(56, 189, 248, 0.3); }
  .office-addr {
    margin: 0;
    font-size: 0.78rem;
    line-height: 1.45;
    color: #CBD5E1;
    display: flex;
    align-items: flex-start;
    gap: 0.45rem;
  }
  .office-addr i { color: #38BDF8; margin-top: 0.2rem; flex-shrink: 0; }
  .office-links {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.79rem;
  }
  .office-links a {
    color: #E2E8F0;
    font-weight: 600;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    text-decoration: none;
    word-break: break-word;
  }
  .office-links a i { color: #38BDF8; width: 14px; text-align: center; }
  .office-links a:hover { color: #FBBF24; }
  .footer-hours-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.25rem;
    font-size: 0.8rem;
    color: #94A3B8;
  }
  .footer-hours-row span i { color: #38BDF8; margin-right: 0.35rem; }
  @media (max-width: 1200px) {
    .footer-grid { grid-template-columns: 1.4fr 0.9fr 1fr 1.8fr; gap: 1.75rem; }
    .footer-office-cards { grid-template-columns: 1fr; }
    .location-chip { display: none; }
  }
  .footer-logo-wrap {
    background: #FFFFFF;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 10px;
    border-radius: var(--radius-md);
    border: 1px solid rgba(56, 189, 248, 0.35);
    box-shadow: 0 4px 14px rgba(14, 165, 233, 0.2);
    margin-bottom: 1.25rem;
  }
  .footer-logo {
    height: 44px;
    object-fit: contain;
  }
  .footer-desc {
    color: #CBD5E1;
    font-size: 0.9375rem;
    line-height: 1.65;
    margin-bottom: 1.35rem;
    max-width: 380px;
  }
  .footer-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: rgba(14, 165, 233, 0.16);
    color: #38BDF8;
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 0.03em;
    padding: 0.35rem 0.875rem;
    border-radius: var(--radius-full);
    border: 1px solid rgba(56, 189, 248, 0.35);
    margin-bottom: 0.75rem;
  }
  .gstin-tag {
    font-size: 0.75rem;
    color: #94A3B8;
    font-family: monospace;
  }

  .footer-title {
    font-size: 1.05rem;
    font-weight: 800;
    color: #F8FAFC;
    margin-bottom: 1.25rem;
    letter-spacing: -0.01em;
    position: relative;
    padding-bottom: 0.5rem;
  }
  .footer-title::after {
    content: '';
    position: absolute;
    left: 0;
    bottom: 0;
    width: 28px;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(90deg, #38BDF8, #F59E0B);
  }
  .footer-list {
    list-style: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }
  .footer-list a {
    color: #CBD5E1;
    font-size: 0.9375rem;
    transition: color var(--motion-micro) ease, transform var(--motion-micro) ease;
    display: inline-block;
  }
  .footer-list a:hover {
    color: #38BDF8;
    transform: translateX(3px);
  }

  .contact-col {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }
  .contact-entry {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
    font-size: 0.9375rem;
    color: #CBD5E1;
    line-height: 1.5;
  }
  .contact-entry i {
    color: #38BDF8;
    font-size: 1rem;
    margin-top: 0.25rem;
    width: 18px;
    flex-shrink: 0;
  }
  .contact-entry a {
    color: #F8FAFC;
    font-weight: 600;
  }
  .contact-entry a:hover {
    color: #FBBF24;
  }

  .footer-bottom {
    border-top: 1px solid rgba(56, 189, 248, 0.16);
    padding: 1.5rem 0;
    background: linear-gradient(90deg, #060C18 0%, #0F172A 50%, #091326 100%);
  }
  .footer-bottom-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    flex-wrap: wrap;
    font-size: 0.8125rem;
    color: #CBD5E1;
  }
  .subsidy-disclaimer {
    max-width: 580px;
    font-size: 0.75rem;
    line-height: 1.4;
    color: #94A3B8;
  }
  .footer-meta-links {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
  .footer-meta-links a {
    color: #CBD5E1;
  }
  .footer-meta-links a:hover {
    color: #38BDF8;
  }

  /* ── Sticky Mobile Bottom Action Bar (Matched Dark Header/Footer) ── */
  .sticky-mobile-bar {
    display: none;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: #0F172A;
    border-top: 1px solid rgba(56, 189, 248, 0.22);
    box-shadow: 0 -8px 24px rgba(2, 6, 23, 0.45);
    z-index: 999;
    padding: 0.5rem 0.75rem;
  }
  .mobile-action-btn {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.2rem;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 0.5rem 0.25rem;
    border-radius: var(--radius-sm);
    text-decoration: none;
  }
  .mobile-action-btn i { font-size: 1.1rem; }
  .mobile-action-btn.phone { color: #F8FAFC; }
  .mobile-action-btn.whatsapp { color: #38BDF8; }
  .mobile-action-btn.quote {
    background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
    color: #0F172A;
    border-radius: var(--radius-md);
  }

  /* Nav Dropdown */
  .nav-dropdown {
    position: relative;
  }
  .dropdown-icon {
    font-size: 0.6875rem;
    margin-left: 0.25rem;
    transition: transform 0.2s ease;
  }
  .dropdown-toggle[aria-expanded="true"] .dropdown-icon {
    transform: rotate(180deg);
  }
  .dropdown-panel {
    position: absolute;
    top: calc(100% + 10px);
    left: 50%;
    transform: translateX(-50%);
    min-width: 265px;
    background: #0F172A;
    border: 1px solid rgba(56, 189, 248, 0.28);
    border-radius: var(--radius-md);
    box-shadow: 0 16px 36px rgba(2, 6, 23, 0.55);
    padding: 0.55rem;
    z-index: 1100;
    animation: fadeIn 0.15s ease;
  }
  .dropdown-group-label {
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #38BDF8;
    padding: 0.35rem 0.75rem 0.25rem;
  }
  .dropdown-divider {
    height: 1px;
    background: rgba(148, 163, 184, 0.18);
    margin: 0.35rem 0.5rem;
  }
  .footer-brands-box {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.65rem 0.85rem;
    border-radius: var(--radius-md);
    background: rgba(15, 23, 42, 0.65);
    border: 1px solid rgba(56, 189, 248, 0.18);
    margin-bottom: 1rem;
  }
  .footer-brand-item {
    font-size: 0.82rem;
    color: #CBD5E1;
    display: flex;
    gap: 0.35rem;
    flex-wrap: wrap;
  }
  .footer-brand-item strong {
    color: #38BDF8;
  }
  .footer-social-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-top: 0.25rem;
  }
  .social-pill {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(56, 189, 248, 0.12);
    border: 1px solid rgba(56, 189, 248, 0.28);
    color: #38BDF8;
    transition: all 0.2s ease;
  }
  .social-pill:hover {
    background: #38BDF8;
    color: #0F172A;
    transform: translateY(-2px);
  }
  .dropdown-item {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    padding: 0.625rem 0.875rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: #E2E8F0;
    border-radius: var(--radius-sm);
    transition: background 0.12s ease, color 0.12s ease;
    text-decoration: none;
  }
  .dropdown-item i {
    color: #38BDF8;
    width: 16px;
    text-align: center;
  }
  .dropdown-item:hover {
    background: rgba(56, 189, 248, 0.16);
    color: #FFFFFF;
  }

  /* Responsive Rules */
  @media (max-width: 1360px) {
    .brand-tagline { display: none; }
    .desktop-only { display: none; }
    .btn-nav-whatsapp { padding: 0.48rem 0.65rem; }
  }

  @media (max-width: 1080px) {
    .desktop-nav { display: none; }
    .hamburger-btn { display: block; }
    .footer-grid { grid-template-columns: 1fr 1fr; gap: 2.5rem; }
    .top-announcement { display: none; }
    .brand-name { font-size: 0.95rem; }
  }

  @media (max-width: 480px) {
    .btn-nav-whatsapp { display: none; }
  }

  @media (max-width: 768px) {
    .footer-grid { grid-template-columns: 1fr; gap: 2rem; }
    .sticky-mobile-bar { display: flex; gap: 0.5rem; }
    .site-footer { padding-bottom: 5rem; /* space for mobile bar */ }
  }
  `]
})
export class LayoutComponent {
  navItems = PUBLIC_NAV;
  mobileMenuOpen = signal(false);
  isScrolled = signal(false);
  showSolutions = signal(false);

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled.set(window.scrollY > 20);
    // Close dropdown on scroll
    if (this.showSolutions()) this.showSolutions.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    this.showSolutions.set(false);
    this.mobileMenuOpen.set(false);
  }

  toggleMobileMenu() {
    this.mobileMenuOpen.update(v => !v);
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
    this.showSolutions.set(false);
  }

  toggleSolutions() {
    this.showSolutions.update(v => !v);
  }
}
