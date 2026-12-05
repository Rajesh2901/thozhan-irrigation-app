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
            <i class="fa-solid fa-certificate"></i> Government Authorized
          </span>
          <span class="announcement-text">
            PMKSY & TN Horticulture Micro-Irrigation Subsidy Assistance Partner
          </span>
        </div>
        <div class="announcement-right">
          <a href="tel:9489528432" class="phone-link">
            <i class="fa-solid fa-phone"></i>
            <span>Farmer Hotline: <strong>94895 28432</strong></span>
          </a>
          <span class="divider">|</span>
          <span class="location-text"><i class="fa-solid fa-location-dot"></i> Dindigul, Tamil Nadu</span>
        </div>
      </div>
    </div>

    <!-- ── STICKY MAIN HEADER / TOP NAVIGATION ─────────────── -->
    <header class="main-header" [class.scrolled]="isScrolled()">
      <div class="container-wide header-container">

        <!-- Company Logo -->
        <a routerLink="/" class="brand-logo" (click)="closeMobileMenu()">
          <div class="logo-wrapper">
            <img src="logo.png" alt="Thozhan Irrigation Logo" class="logo-image" />
          </div>
          <div class="brand-text">
            <span class="brand-name">தோழன் இரிகேஷன்</span>
            <span class="brand-tagline">Thozhan Irrigation · Smart Farm Solutions</span>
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
                    <a routerLink="/services" fragment="drip" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-faucet-drip" aria-hidden="true"></i> Drip Irrigation
                    </a>
                    <a routerLink="/services" fragment="sprinkler" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-sprinkler" aria-hidden="true"></i> Sprinkler Systems
                    </a>
                    <a routerLink="/services" fragment="rain-gun" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-cloud-showers-water" aria-hidden="true"></i> Rain Gun
                    </a>
                    <a routerLink="/services" fragment="solar" class="dropdown-item" role="menuitem"
                       (click)="showSolutions.set(false)">
                      <i class="fa-solid fa-solar-panel" aria-hidden="true"></i> Solar Pump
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
            <img src="logo.png" alt="Thozhan Irrigation" class="footer-logo" />
          </div>
          <p class="footer-desc">
            Government-authorized micro-irrigation systems, subsidy processing, professional farm engineering, and reliable after-sales support across Tamil Nadu since 2012.
          </p>
          <div class="footer-badge">
            <i class="fa-solid fa-certificate"></i>
            <span>TN Horticulture & PMKSY Registered</span>
          </div>
          <div class="gstin-tag">GSTIN: 33BSXPJ5723P1ZX</div>
        </div>

        <!-- Column 2: Quick Links -->
        <div class="footer-col">
          <h4 class="footer-title">Navigation</h4>
          <ul class="footer-list">
            <li><a routerLink="/">Home</a></li>
            <li><a routerLink="/about">About Us & Team</a></li>
            <li><a routerLink="/services">Irrigation Solutions</a></li>
            <li><a routerLink="/pricing">Pricing & Subsidy Plans</a></li>
            <li><a routerLink="/blog">Farmer Guides & Blog</a></li>
            <li><a routerLink="/contact">Contact & Site Visit</a></li>
          </ul>
        </div>

        <!-- Column 3: Solutions -->
        <div class="footer-col">
          <h4 class="footer-title">Solutions</h4>
          <ul class="footer-list">
            <li><a routerLink="/services">Drip Irrigation Kits</a></li>
            <li><a routerLink="/services">Micro Sprinkler Systems</a></li>
            <li><a routerLink="/services">High-Throw Rain Guns</a></li>
            <li><a routerLink="/services">Solar Agri Pumping</a></li>
            <li><a routerLink="/pricing">100% Subsidy Small Farmer</a></li>
            <li><a routerLink="/pricing">75% Subsidy Other Farmer</a></li>
          </ul>
        </div>

        <!-- Column 4: Contact & Office -->
        <div class="footer-col contact-col">
          <h4 class="footer-title">Head Office & Support</h4>
          <div class="contact-entry">
            <i class="fa-solid fa-location-dot"></i>
            <span>21-A, Vijaya Nagar, SSI ITI College Road, Seelapadi, Dindigul — 624 004, Tamil Nadu</span>
          </div>
          <div class="contact-entry">
            <i class="fa-solid fa-phone"></i>
            <a href="tel:9489528432">94895 28432</a> / <a href="tel:9443224855">94432 24855</a>
          </div>
          <div class="contact-entry">
            <i class="fa-brands fa-whatsapp"></i>
            <a href="https://wa.me/919489528432" target="_blank" rel="noopener noreferrer">+91 94895 28432</a>
          </div>
          <div class="contact-entry">
            <i class="fa-solid fa-envelope"></i>
            <a href="mailto:thozhanirrigation@gmail.com">thozhanirrigation&#64;gmail.com</a>
          </div>
          <div class="contact-entry">
            <i class="fa-regular fa-clock"></i>
            <span>Mon – Sat: 9:00 AM – 6:00 PM IST</span>
          </div>
        </div>
      </div>

      <!-- Footer Bottom Strip -->
      <div class="footer-bottom">
        <div class="container-wide footer-bottom-inner">
          <p class="copyright">
            © 2026 Thozhan Irrigation. All rights reserved.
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
    flex-wrap: wrap;
  }
  .announcement-left, .announcement-right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  .badge-tag {
    background: rgba(14, 165, 233, 0.16);
    color: #38BDF8;
    border: 1px solid rgba(56, 189, 248, 0.35);
    font-size: 0.7rem;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 0.2rem 0.65rem;
    border-radius: var(--radius-full);
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
  .phone-link {
    color: #F8FAFC;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    transition: color var(--motion-micro) var(--ease-standard);
  }
  .phone-link:hover { color: #38BDF8; }
  .phone-link strong { color: #FBBF24; }
  .divider { color: rgba(148, 163, 184, 0.35); }
  .location-text { font-size: 0.75rem; color: #94A3B8; }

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
    grid-template-columns: 2fr 1fr 1.25fr 2fr;
    gap: 3rem;
    margin-bottom: 3.5rem;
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
    min-width: 210px;
    background: #0F172A;
    border: 1px solid rgba(56, 189, 248, 0.28);
    border-radius: var(--radius-md);
    box-shadow: 0 16px 36px rgba(2, 6, 23, 0.55);
    padding: 0.5rem;
    z-index: 1100;
    animation: fadeIn 0.15s ease;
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
