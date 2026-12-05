import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { DashboardStats, Testimonial, Product } from '../../core/models/interfaces';
import { PortalGatewayComponent } from '../../shared/components/portal-gateway/portal-gateway.component';
import { IrrigationHeroCanvasComponent } from '../../shared/components/irrigation-hero-canvas/irrigation-hero-canvas.component';
import { ScrollRevealDirective } from '../../shared/directives/scroll-reveal.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, DecimalPipe, PortalGatewayComponent, IrrigationHeroCanvasComponent, ScrollRevealDirective],
  template: `
  <div class="home-wrapper">

    <!-- ── 1. HERO SECTION (MIDNIGHT HYDRO + LIVE IRRIGATION CANVAS) ── -->
    <section class="hero-section" aria-label="Hero">
      <div class="hero-dot-overlay" aria-hidden="true"></div>
      <div class="container-wide hero-grid">

        <!-- Left Column: Value Prop, Actions & Key Stats -->
        <div class="hero-inner">
          <!-- Trust Badge Row -->
          <div class="hero-trust-row" role="note" aria-label="Credentials">
            <span class="trust-badge">
              <i class="fa-solid fa-certificate" aria-hidden="true"></i>
              TN Horticulture Authorized
            </span>
            <span class="trust-badge">GSTIN: 33BSXPJ5723P1ZX</span>
            <span class="trust-badge">
              <i class="fa-solid fa-calendar" aria-hidden="true"></i>
              Since 2012
            </span>
          </div>

          <!-- Headline -->
          <h1 class="hero-headline">
            Smart Irrigation,<br>
            <span class="hero-highlight">Government Funded</span>
          </h1>

          <!-- Subheadline -->
          <p class="hero-sub">
            Tamil Nadu's leading PMKSY micro-irrigation partner. Install precision drip, sprinkler, rain gun, or solar pump systems — with up to <strong>100% government subsidy</strong> for small farmers.
          </p>

          <!-- CTA Buttons -->
          <div class="hero-actions" role="group" aria-label="Primary actions">
            <a routerLink="/pricing" class="btn btn-amber btn-lg" aria-label="Check subsidy eligibility">
              <i class="fa-solid fa-calculator" aria-hidden="true"></i>
              Check Subsidy Eligibility →
            </a>
            <a routerLink="/services" class="btn btn-outline-dark btn-lg" aria-label="View equipment">
              <i class="fa-solid fa-faucet-drip" aria-hidden="true"></i>
              View Equipment
            </a>
            <a href="tel:9489528432" class="btn btn-hydro btn-lg" aria-label="Call us">
              <i class="fa-solid fa-phone" aria-hidden="true"></i>
              94895 28432
            </a>
          </div>

          <!-- Stat Counters Strip (guard against 0 values from unseeded API) -->
          <div class="hero-stats-strip" role="list" aria-label="Key statistics">
            <div class="hero-stat" role="listitem">
              <div class="stat-num">{{ stats()?.total_installations || 1200 }}+</div>
              <div class="stat-lbl">Installations</div>
            </div>
            <div class="stat-divider" aria-hidden="true"></div>
            <div class="hero-stat" role="listitem">
              <div class="stat-num">{{ stats()?.total_farmers || 850 }}+</div>
              <div class="stat-lbl">Farmers Served</div>
            </div>
            <div class="stat-divider" aria-hidden="true"></div>
            <div class="hero-stat" role="listitem">
              <div class="stat-num">{{ stats()?.districts_covered || 18 }}</div>
              <div class="stat-lbl">Districts</div>
            </div>
            <div class="stat-divider" aria-hidden="true"></div>
            <div class="hero-stat" role="listitem">
              <div class="stat-num">{{ stats()?.years_experience || 14 }}+</div>
              <div class="stat-lbl">Years Exp.</div>
            </div>
          </div>
        </div>

        <!-- Right Column: Interactive Live Irrigation Field Animation -->
        <div class="hero-visual">
          <app-irrigation-hero-canvas />
        </div>
      </div>
    </section>

    <!-- ── 2. SERVICES GRID ──────────────────────────────────────── -->
    <section class="section section-light services-section" id="services" aria-labelledby="services-heading">
      <div class="container-wide">
        <div class="section-header">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-seedling" aria-hidden="true"></i> What We Offer
          </span>
          <h2 class="section-title" id="services-heading">Complete Irrigation Solutions</h2>
          <p class="section-subtitle">
            End-to-end systems engineered for every crop type, water source, and farm size in Tamil Nadu.
          </p>
        </div>

        <div class="services-grid" role="list">
          <!-- Drip Irrigation -->
          <article class="service-card" role="listitem" appScrollReveal [revealDelay]="0">
            <div class="service-icon-circle service-icon-green" aria-hidden="true">
              <i class="fa-solid fa-faucet-drip"></i>
            </div>
            <h3 class="service-title">Drip Irrigation</h3>
            <p class="service-desc">Precision water delivery direct to roots. 40-60% water saving. Ideal for vegetable, fruit, and plantation crops.</p>
            <a routerLink="/services" class="service-link" aria-label="Learn more about drip irrigation">→ Learn More</a>
          </article>

          <!-- Sprinkler System -->
          <article class="service-card" role="listitem" appScrollReveal [revealDelay]="80">
            <div class="service-icon-circle service-icon-blue" aria-hidden="true">
              <i class="fa-solid fa-cloud-showers-heavy"></i>
            </div>
            <h3 class="service-title">Sprinkler System</h3>
            <p class="service-desc">Uniform overhead irrigation for large fields. Perfect for paddy, groundnut, and open field crops.</p>
            <a routerLink="/services" class="service-link" aria-label="Learn more about sprinkler systems">→ Learn More</a>
          </article>

          <!-- Rain Gun -->
          <article class="service-card" role="listitem" appScrollReveal [revealDelay]="160">
            <div class="service-icon-circle service-icon-cyan" aria-hidden="true">
              <i class="fa-solid fa-cloud-showers-water"></i>
            </div>
            <h3 class="service-title">Rain Gun</h3>
            <p class="service-desc">High-throw 360° rotating gun for 15-30m radius coverage. Sugarcane, maize, and large plots.</p>
            <a routerLink="/services" class="service-link" aria-label="Learn more about rain gun irrigation">→ Learn More</a>
          </article>

          <!-- Solar Pump -->
          <article class="service-card" role="listitem" appScrollReveal [revealDelay]="240">
            <div class="service-icon-circle service-icon-amber" aria-hidden="true">
              <i class="fa-solid fa-solar-panel"></i>
            </div>
            <h3 class="service-title">Solar Pump</h3>
            <p class="service-desc">Zero electricity cost. NABARD-supported solar agri pumping for bore wells and open wells.</p>
            <a routerLink="/services" class="service-link" aria-label="Learn more about solar pump systems">→ Learn More</a>
          </article>
        </div>
      </div>
    </section>

    <!-- ── 2B. SIGNATURE PORTAL GATEWAY (BLACK / GREEN / RED) ────── -->
    <app-portal-gateway [stats]="stats()" />

    <!-- ── 3. STATS STRIP ────────────────────────────────────────── -->
    <section class="stats-strip" aria-label="Key performance indicators">
      <div class="container-wide stats-inner">
        <div class="kpi-tile">
          <i class="fa-solid fa-tractor kpi-icon" aria-hidden="true"></i>
          <div class="kpi-num">{{ stats()?.total_installations || 1200 }}+</div>
          <div class="kpi-lbl">Total Installations</div>
        </div>
        <div class="kpi-tile">
          <i class="fa-solid fa-users kpi-icon" aria-hidden="true"></i>
          <div class="kpi-num">{{ stats()?.total_farmers || 850 }}+</div>
          <div class="kpi-lbl">Farmers Benefited</div>
        </div>
        <div class="kpi-tile">
          <i class="fa-solid fa-map-location-dot kpi-icon" aria-hidden="true"></i>
          <div class="kpi-num">{{ stats()?.districts_covered || 18 }}</div>
          <div class="kpi-lbl">Districts Covered</div>
        </div>
        <div class="kpi-tile">
          <i class="fa-solid fa-award kpi-icon" aria-hidden="true"></i>
          <div class="kpi-num">{{ stats()?.years_experience || 14 }}+</div>
          <div class="kpi-lbl">Years of Excellence</div>
        </div>
      </div>
    </section>

    <!-- ── 4. HOW IT WORKS ───────────────────────────────────────── -->
    <section class="section section-light process-section" aria-labelledby="process-heading">
      <div class="container-wide">
        <div class="section-header">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-route" aria-hidden="true"></i> Simple Process
          </span>
          <h2 class="section-title" id="process-heading">Get Your Irrigation System in 4 Steps</h2>
          <p class="section-subtitle">From your first call to your first crop watering — we handle everything.</p>
        </div>

        <div class="process-steps" role="list">
          <div class="process-step" role="listitem">
            <div class="step-circle" aria-hidden="true">1</div>
            <div class="step-connector" aria-hidden="true"></div>
            <h3 class="step-title">Apply Online / Call Us</h3>
            <p class="step-desc">Share land details, crop type, and location. We respond within 24 hours.</p>
          </div>
          <div class="process-step" role="listitem">
            <div class="step-circle" aria-hidden="true">2</div>
            <div class="step-connector" aria-hidden="true"></div>
            <h3 class="step-title">Free Site Survey</h3>
            <p class="step-desc">Our engineer visits your farm within 2 days for a full hydraulic assessment.</p>
          </div>
          <div class="process-step" role="listitem">
            <div class="step-circle" aria-hidden="true">3</div>
            <div class="step-connector" aria-hidden="true"></div>
            <h3 class="step-title">Subsidy Processing</h3>
            <p class="step-desc">We handle all paperwork with the TN Horticulture Department on your behalf.</p>
          </div>
          <div class="process-step last-step" role="listitem">
            <div class="step-circle" aria-hidden="true">4</div>
            <h3 class="step-title">Installation</h3>
            <p class="step-desc">Professional installation with 1-year service warranty and farmer training.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ── 5. PRODUCTS PREVIEW ───────────────────────────────────── -->
    <section class="section section-mint products-section" aria-labelledby="products-heading">
      <div class="container-wide">
        <div class="section-header">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-box-open" aria-hidden="true"></i> Equipment
          </span>
          <h2 class="section-title" id="products-heading">Subsidy-Eligible Irrigation Equipment</h2>
          <p class="section-subtitle">BIS-certified equipment from PMKSY-approved manufacturers.</p>
        </div>

        @if (products().length > 0) {
          <div class="products-grid" role="list">
            @for (product of products().slice(0, 4); track product.id) {
              <article class="product-card" role="listitem">
                <div class="product-icon-wrap" aria-hidden="true">
                  <i [class]="'fa-solid ' + product.icon_class"></i>
                </div>
                <h3 class="product-title">{{ product.title_en }}</h3>
                <p class="product-title-ta">{{ product.title_ta }}</p>
                <div class="product-price">
                  ₹{{ product.price_numeric | number }}
                  <span class="product-price-unit">/{{ product.price_unit_text }}</span>
                </div>
                @if (product.is_subsidy_eligible) {
                  <span class="subsidy-badge" role="note" aria-label="Subsidy eligible">
                    <i class="fa-solid fa-landmark" aria-hidden="true"></i> Subsidy Eligible
                  </span>
                }
                <a routerLink="/contact" class="btn btn-primary btn-sm w-full" [attr.aria-label]="'Get a quote for ' + product.title_en">
                  Get Quote
                </a>
              </article>
            }
          </div>
        } @else {
          <div class="products-grid" role="list" aria-label="Loading products">
            @for (skeleton of [1,2,3,4]; track skeleton) {
              <div class="product-card skeleton-card" role="listitem" aria-hidden="true">
                <div class="skeleton-icon"></div>
                <div class="skeleton-line skeleton-title"></div>
                <div class="skeleton-line skeleton-sub"></div>
                <div class="skeleton-line skeleton-price"></div>
                <div class="skeleton-line skeleton-btn"></div>
              </div>
            }
          </div>
        }

        <div class="products-footer text-center">
          <a routerLink="/services" class="btn btn-outline-light btn-lg" aria-label="View all equipment">
            View All Equipment →
          </a>
        </div>
      </div>
    </section>

    <!-- ── 6. SUBSIDY INFO BANNER ────────────────────────────────── -->
    <section class="subsidy-banner" aria-labelledby="subsidy-heading">
      <div class="container-wide subsidy-inner">
        <!-- Left Panel -->
        <div class="subsidy-left">
          <span class="section-eyebrow eyebrow-dark">
            <i class="fa-solid fa-landmark" aria-hidden="true"></i> PMKSY Government Scheme
          </span>
          <h2 class="subsidy-headline" id="subsidy-heading">Up to 100% Government Subsidy Available</h2>
          <ul class="subsidy-tiers" aria-label="Subsidy tiers">
            <li>
              <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
              <strong>Small Farmer ≤5 Acres:</strong> 100% free installation
            </li>
            <li>
              <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
              <strong>Other Farmer 5-12 Acres:</strong> 75% covered by government
            </li>
            <li>
              <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
              <strong>Large Farm &gt;12 Acres:</strong> 50% government support
            </li>
          </ul>
          <p class="subsidy-note-text">
            <i class="fa-solid fa-circle-info" aria-hidden="true"></i>
            Eligibility verified as per Patta/Chitta records with TN Horticulture Department.
          </p>
        </div>

        <!-- Right CTA Card -->
        <div class="subsidy-cta-card" aria-label="Subsidy calculator">
          <div class="cta-card-icon" aria-hidden="true">
            <i class="fa-solid fa-calculator"></i>
          </div>
          <h3 class="cta-card-title">Know Your Subsidy Amount</h3>
          <p class="cta-card-desc">Enter your land size and crop type to instantly calculate your government benefit.</p>
          <a routerLink="/pricing" class="btn btn-amber btn-lg w-full" aria-label="Calculate your subsidy">
            Calculate My Subsidy →
          </a>
          <a href="https://wa.me/919489528432?text=I%20want%20to%20check%20subsidy%20eligibility"
             target="_blank"
             rel="noopener noreferrer"
             class="btn btn-whatsapp btn-lg w-full"
             aria-label="Contact via WhatsApp for subsidy help">
            <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Ask on WhatsApp
          </a>
        </div>
      </div>
    </section>

    <!-- ── 7. TESTIMONIALS ───────────────────────────────────────── -->
    <section class="section section-light testimonials-section" aria-labelledby="testimonials-heading">
      <div class="container-wide">
        <div class="section-header">
          <span class="section-eyebrow eyebrow-light">
            <i class="fa-solid fa-comments" aria-hidden="true"></i> Farmer Stories
          </span>
          <h2 class="section-title" id="testimonials-heading">Real Results from Tamil Nadu Farmers</h2>
          <p class="section-subtitle">
            Authentic feedback from agricultural communities across Dindigul, Madurai, Karur, and Trichy.
          </p>
        </div>

        @if (testimonials().length > 0) {
          <!-- Carousel Controls -->
          <div class="testimonial-carousel" aria-label="Farmer testimonials carousel">
            <div class="testimonial-card-wrap">
              @let active = testimonials()[activeTestimonial()];
              <article class="testimonial-card animate-fade" aria-live="polite">
                <div class="stars" [attr.aria-label]="active.rating + ' out of 5 stars'">
                  @for (star of [1,2,3,4,5]; track star) {
                    <i class="fa-solid fa-star" [class.star-dim]="star > active.rating" aria-hidden="true"></i>
                  }
                </div>
                <blockquote class="testimonial-quote">
                  "{{ active.content }}"
                </blockquote>
                <div class="testimonial-author">
                  <div class="author-avatar" aria-hidden="true">
                    <i class="fa-solid fa-user"></i>
                  </div>
                  <div class="author-info">
                    <strong class="author-name">{{ active.name }}</strong>
                    <span class="author-role">{{ active.role }} — {{ active.district }}</span>
                  </div>
                </div>
              </article>
            </div>

            <!-- Navigation -->
            <div class="carousel-nav" role="group" aria-label="Testimonial navigation">
              <button
                class="carousel-btn"
                (click)="prevTestimonial()"
                [disabled]="activeTestimonial() === 0"
                aria-label="Previous testimonial">
                <i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
              </button>
              <div class="carousel-dots" role="tablist">
                @for (t of testimonials(); track t.id; let i = $index) {
                  <button
                    class="dot"
                    [class.dot-active]="i === activeTestimonial()"
                    (click)="activeTestimonial.set(i)"
                    role="tab"
                    [attr.aria-selected]="i === activeTestimonial()"
                    [attr.aria-label]="'Go to testimonial ' + (i + 1)">
                  </button>
                }
              </div>
              <button
                class="carousel-btn"
                (click)="nextTestimonial()"
                [disabled]="activeTestimonial() === testimonials().length - 1"
                aria-label="Next testimonial">
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        } @else {
          <!-- Mock Fallback Testimonials -->
          <div class="testimonials-fallback">
            <span class="mock-label" role="note">Sample Testimonials</span>
            <div class="testimonials-grid-static">
              <article class="testimonial-card">
                <div class="stars" aria-label="5 out of 5 stars">
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                </div>
                <blockquote class="testimonial-quote">
                  "Thozhan handled all my Patta documents and got the 100% subsidy drip system installed in just 10 days. Water usage dropped by half."
                </blockquote>
                <div class="testimonial-author">
                  <div class="author-avatar" aria-hidden="true"><i class="fa-solid fa-user"></i></div>
                  <div class="author-info">
                    <strong class="author-name">Murugesan K.</strong>
                    <span class="author-role">Vegetable Farmer — Dindigul</span>
                  </div>
                </div>
              </article>
              <article class="testimonial-card">
                <div class="stars" aria-label="5 out of 5 stars">
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                  <i class="fa-solid fa-star" aria-hidden="true"></i>
                </div>
                <blockquote class="testimonial-quote">
                  "The rain gun setup for our sugarcane farm was installed on schedule. The 75% subsidy guidance was smooth and well-managed."
                </blockquote>
                <div class="testimonial-author">
                  <div class="author-avatar" aria-hidden="true"><i class="fa-solid fa-user"></i></div>
                  <div class="author-info">
                    <strong class="author-name">Selvam T.</strong>
                    <span class="author-role">Sugarcane Grower — Karur</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        }
      </div>
    </section>

    <!-- ── 8. CTA FOOTER BANNER ──────────────────────────────────── -->
    <section class="cta-banner" aria-labelledby="cta-heading">
      <div class="container-narrow cta-inner text-center">
        <i class="fa-solid fa-tractor cta-icon" aria-hidden="true"></i>
        <h2 class="cta-headline" id="cta-heading">Ready to Transform Your Farm?</h2>
        <p class="cta-sub">
          Get a free site survey and subsidy eligibility check. No paperwork needed to start.
        </p>
        <div class="cta-actions" role="group" aria-label="Contact actions">
          <a routerLink="/contact" class="btn btn-dark btn-lg" aria-label="Get a free farm assessment">
            <i class="fa-solid fa-calendar-check" aria-hidden="true"></i>
            Get Free Assessment
          </a>
          <a href="https://wa.me/919489528432?text=I%20want%20a%20free%20farm%20assessment"
             target="_blank"
             rel="noopener noreferrer"
             class="btn btn-outline-cta btn-lg"
             aria-label="Contact via WhatsApp">
            <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
            WhatsApp Us
          </a>
        </div>
      </div>
    </section>

  </div>
  `,
  styles: [`
    /* ── Wrapper ─────────────────────────────────────────────── */
    .home-wrapper { overflow-x: hidden; }

    /* ── 1. Hero Section (Deep Hydro Midnight Slate + Cyan/Amber) ── */
    .hero-section {
      position: relative;
      background: radial-gradient(circle at 80% 25%, rgba(14, 165, 233, 0.2) 0%, rgba(15, 23, 42, 0.96) 48%, #070E1A 100%);
      background-color: #070E1A;
      color: #FFFFFF;
      padding: clamp(2.75rem, 4.5vw, 4.25rem) 1.5rem 3.5rem;
      overflow: hidden;
    }

    .hero-dot-overlay {
      position: absolute;
      inset: 0;
      background-image: radial-gradient(circle, rgba(56, 189, 248, 0.1) 1px, transparent 1px);
      background-size: 30px 30px;
      pointer-events: none;
      z-index: 0;
    }

    .hero-grid {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      align-items: center;
      gap: clamp(2rem, 4vw, 3.25rem);
    }

    .hero-inner {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
      gap: 1.35rem;
    }

    .hero-visual {
      width: 100%;
    }

    .hero-trust-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      justify-content: flex-start;
      font-size: 0.78rem;
      color: #CBD5E1;
    }

    .trust-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      background: rgba(14, 165, 233, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.28);
      color: #E0F2FE;
      padding: 0.3rem 0.72rem;
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.74rem;
    }

    .hero-headline {
      font-size: clamp(2.35rem, 4.2vw, 3.55rem);
      font-weight: 800;
      line-height: 1.08;
      letter-spacing: -0.025em;
      color: #F8FAFC;
      margin: 0;
    }

    .hero-highlight {
      display: inline-block;
      background: linear-gradient(90deg, #FBBF24 0%, #38BDF8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-sub {
      font-size: 1.04rem;
      line-height: 1.65;
      color: #CBD5E1;
      max-width: 58ch;
      margin: 0;
    }

    .hero-sub strong { color: #FBBF24; }

    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: flex-start;
    }

    .btn-hydro {
      background: linear-gradient(135deg, #0284C7 0%, #0EA5E9 100%);
      color: #FFFFFF;
      border: 1px solid rgba(125, 211, 252, 0.4);
      box-shadow: 0 4px 16px rgba(14, 165, 233, 0.32);
    }
    .btn-hydro:hover {
      background: linear-gradient(135deg, #0369A1 0%, #0284C7 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 22px rgba(14, 165, 233, 0.45);
    }

    /* Stats strip inside hero */
    .hero-stats-strip {
      display: grid;
      grid-template-columns: repeat(4, auto);
      align-items: center;
      background: rgba(15, 23, 42, 0.78);
      border: 1px solid rgba(56, 189, 248, 0.22);
      border-radius: var(--radius-xl);
      padding: 1rem 1.25rem;
      gap: 0.85rem;
      width: 100%;
    }

    .hero-stat { text-align: center; padding: 0 0.5rem; }
    .stat-num {
      font-size: 1.7rem;
      font-weight: 800;
      color: #FBBF24;
      line-height: 1.1;
    }
    .stat-lbl {
      font-size: 0.7rem;
      font-weight: 600;
      color: #94A3B8;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-top: 0.25rem;
    }
    .stat-divider {
      display: none;
    }

    @media (max-width: 1024px) {
      .hero-grid {
        grid-template-columns: 1fr;
      }
      .hero-inner {
        align-items: center;
        text-align: center;
      }
      .hero-trust-row, .hero-actions {
        justify-content: center;
      }
      .hero-stats-strip {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    /* ── 2. Services Section ─────────────────────────────────── */
    .services-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
    }

    .service-card {
      background: var(--white);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 2rem 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.875rem;
      transition: var(--transition-smooth);
      box-shadow: var(--shadow-sm);
    }

    .service-card:hover {
      transform: translateY(-6px);
      box-shadow: var(--shadow-lg);
      border-color: var(--brand-bright);
    }

    .service-icon-circle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      flex-shrink: 0;
    }

    .service-icon-green { background: rgba(30,70,32,0.1); color: var(--brand-main); }
    .service-icon-blue  { background: rgba(0,102,204,0.1); color: var(--water-blue); }
    .service-icon-cyan  { background: rgba(0,188,212,0.1); color: #0097A7; }
    .service-icon-amber { background: rgba(255,204,0,0.15); color: #B5740D; }

    .service-title {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .service-desc {
      font-size: 0.875rem;
      line-height: 1.6;
      color: var(--text-secondary);
      margin: 0;
      flex: 1;
    }

    .service-link {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--brand-main);
      text-decoration: none;
      transition: var(--transition-fast);
    }
    .service-link:hover { color: var(--brand-bright); letter-spacing: 0.01em; }

    /* ── 3. Stats Strip ──────────────────────────────────────── */
    .stats-strip {
      background: var(--forest-dark);
      padding: 2.5rem 1.5rem;
    }

    .stats-inner {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1rem;
    }

    .kpi-tile {
      text-align: center;
      padding: 1.5rem 1rem;
      border-right: 1px solid rgba(255,255,255,0.1);
    }
    .kpi-tile:last-child { border-right: none; }

    .kpi-icon {
      font-size: 1.5rem;
      color: var(--cta-amber);
      display: block;
      margin-bottom: 0.5rem;
    }

    .kpi-num {
      font-size: 2.25rem;
      font-weight: 800;
      color: #FFFFFF;
      line-height: 1.1;
    }

    .kpi-lbl {
      font-size: 0.75rem;
      font-weight: 600;
      color: rgba(255,255,255,0.65);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-top: 0.25rem;
    }

    /* ── 4. Process Section ──────────────────────────────────── */
    .process-steps {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0;
      position: relative;
      margin-top: 1rem;
    }

    .process-step {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 1.5rem 1rem;
      position: relative;
    }

    .step-circle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--brand-main);
      color: #FFFFFF;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.375rem;
      font-weight: 800;
      flex-shrink: 0;
      position: relative;
      z-index: 2;
      box-shadow: 0 4px 14px rgba(30,70,32,0.3);
    }

    .step-connector {
      position: absolute;
      top: calc(1.5rem + 28px);
      left: calc(50% + 28px);
      right: calc(-50% + 28px);
      height: 2px;
      background: var(--border-light);
      z-index: 1;
    }

    .last-step .step-connector { display: none; }

    .step-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 1rem 0 0.5rem;
    }

    .step-desc {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      line-height: 1.55;
      margin: 0;
    }

    /* ── 5. Products Section ─────────────────────────────────── */
    .products-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .product-card {
      background: var(--white);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 1.75rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 0.75rem;
      transition: var(--transition-smooth);
      box-shadow: var(--shadow-sm);
    }

    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-md);
      border-color: var(--brand-bright);
    }

    .product-icon-wrap {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--soft-green);
      color: var(--brand-main);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .product-title {
      font-size: 1rem;
      font-weight: 700;
      color: var(--text-primary);
      margin: 0;
    }

    .product-title-ta {
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin: 0;
    }

    .product-price {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--brand-main);
    }

    .product-price-unit {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text-muted);
    }

    .subsidy-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      background: rgba(30,70,32,0.1);
      color: var(--brand-main);
      border: 1px solid rgba(30,70,32,0.25);
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
    }

    .products-footer { margin-top: 1.5rem; }

    /* Skeleton Loader */
    .skeleton-card { pointer-events: none; }
    .skeleton-line {
      border-radius: 6px;
      background: linear-gradient(90deg, #e0e7e0 25%, #f0f5f0 50%, #e0e7e0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
    }
    .skeleton-icon {
      width: 60px; height: 60px; border-radius: 50%;
      background: linear-gradient(90deg, #e0e7e0 25%, #f0f5f0 50%, #e0e7e0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
      margin: 0 auto;
    }
    .skeleton-title  { width: 70%; height: 18px; }
    .skeleton-sub    { width: 55%; height: 14px; }
    .skeleton-price  { width: 45%; height: 22px; }
    .skeleton-btn    { width: 100%; height: 40px; border-radius: var(--radius-md); margin-top: 0.5rem; }
    @keyframes shimmer { to { background-position: -200% 0; } }

    /* ── 6. Subsidy Banner ───────────────────────────────────── */
    .subsidy-banner {
      background: linear-gradient(135deg, #070E1A 0%, #0F172A 60%, #0C2340 100%);
      padding: 4rem 1.5rem;
      color: #FFFFFF;
    }

    .subsidy-inner {
      display: grid;
      grid-template-columns: 1fr 380px;
      gap: 3rem;
      align-items: center;
    }

    .subsidy-left { display: flex; flex-direction: column; gap: 1.25rem; }

    .subsidy-headline {
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 800;
      color: #FFFFFF;
      line-height: 1.2;
      margin: 0;
    }

    .subsidy-tiers {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.875rem;
      margin: 0;
      padding: 0;
    }

    .subsidy-tiers li {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      font-size: 0.9375rem;
      color: rgba(255,255,255,0.9);
      line-height: 1.5;
    }

    .subsidy-tiers li i {
      color: #4AE07A;
      margin-top: 0.15rem;
      flex-shrink: 0;
    }

    .subsidy-tiers li strong { color: #FFFFFF; }

    .subsidy-note-text {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
      color: rgba(255,255,255,0.55);
      margin: 0;
    }

    .subsidy-cta-card {
      background: rgba(255,255,255,0.08);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: var(--radius-xl);
      padding: 2rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 1rem;
      backdrop-filter: blur(8px);
    }

    .cta-card-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--cta-amber);
      color: var(--cta-amber-text);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
    }

    .cta-card-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: #FFFFFF;
      margin: 0;
    }

    .cta-card-desc {
      font-size: 0.875rem;
      color: rgba(255,255,255,0.72);
      margin: 0;
      line-height: 1.55;
    }

    /* ── 7. Testimonials Section ─────────────────────────────── */
    .testimonial-carousel {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
    }

    .testimonial-card-wrap { width: 100%; max-width: 680px; }

    .testimonial-card {
      background: var(--white);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-xl);
      padding: 2.25rem;
      box-shadow: var(--shadow-md);
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .stars { display: flex; gap: 0.25rem; }
    .stars .fa-star { color: var(--cta-amber); font-size: 1rem; }
    .stars .star-dim { color: var(--border-light); }

    .testimonial-quote {
      font-size: 1.0625rem;
      line-height: 1.65;
      color: var(--text-primary);
      font-style: italic;
      margin: 0;
      padding: 0;
      border: none;
    }

    .testimonial-author {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .author-avatar {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: var(--soft-green);
      color: var(--brand-main);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .author-name {
      display: block;
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    .author-role {
      display: block;
      font-size: 0.8125rem;
      color: var(--text-secondary);
      margin-top: 0.1rem;
    }

    .carousel-nav {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .carousel-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 2px solid var(--border-light);
      background: var(--white);
      color: var(--brand-main);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: var(--transition-fast);
    }
    .carousel-btn:hover:not(:disabled) {
      border-color: var(--brand-main);
      background: var(--soft-green);
    }
    .carousel-btn:disabled { opacity: 0.35; cursor: not-allowed; }

    .carousel-dots { display: flex; gap: 0.5rem; }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--border-light);
      border: none;
      cursor: pointer;
      transition: var(--transition-fast);
      padding: 0;
    }
    .dot-active {
      background: var(--brand-main);
      transform: scale(1.3);
    }

    /* Fallback static layout */
    .testimonials-fallback { display: flex; flex-direction: column; gap: 1rem; }
    .mock-label {
      display: inline-block;
      background: rgba(245,166,35,0.12);
      color: #B5740D;
      border: 1px solid rgba(245,166,35,0.3);
      padding: 0.25rem 0.75rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    .testimonials-grid-static {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
    }

    /* ── 8. CTA Banner ───────────────────────────────────────── */
    .cta-banner {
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
      font-size: clamp(1.75rem, 3vw, 2.5rem);
      font-weight: 800;
      color: var(--cta-amber-text);
      margin: 0;
    }

    .cta-sub {
      font-size: 1.0625rem;
      color: rgba(32,40,32,0.75);
      max-width: 520px;
      margin: 0;
      line-height: 1.6;
    }

    .cta-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
      justify-content: center;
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
      padding: 0.75rem 1.625rem;
      border-radius: var(--radius-md);
      transition: var(--transition-fast);
      cursor: pointer;
      text-decoration: none;
      min-height: 46px;
    }
    .btn-dark:hover { background: #0A1A0C; transform: translateY(-2px); }

    .btn-outline-cta {
      background: transparent;
      color: var(--forest-dark);
      border: 2px solid var(--forest-dark);
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9375rem;
      font-weight: 700;
      padding: 0.75rem 1.625rem;
      border-radius: var(--radius-md);
      transition: var(--transition-fast);
      cursor: pointer;
      text-decoration: none;
      min-height: 46px;
    }
    .btn-outline-cta:hover {
      background: rgba(0,0,0,0.08);
      transform: translateY(-2px);
    }

    /* ── Responsive Breakpoints ──────────────────────────────── */
    @media (max-width: 1024px) {
      .services-grid  { grid-template-columns: repeat(2, 1fr); }
      .products-grid  { grid-template-columns: repeat(2, 1fr); }
      .stats-inner    { grid-template-columns: repeat(2, 1fr); }
      .process-steps  { grid-template-columns: repeat(2, 1fr); gap: 1.5rem; }
      .step-connector { display: none; }
      .subsidy-inner  { grid-template-columns: 1fr; }
      .subsidy-cta-card { max-width: 420px; }
      .testimonials-grid-static { grid-template-columns: 1fr; }
    }

    @media (max-width: 640px) {
      .hero-section   { padding: 3.5rem 1rem 3rem; }
      .hero-stats-strip { padding: 1rem; }
      .hero-stat      { padding: 0 0.75rem; }
      .stat-divider   { height: 24px; }
      .services-grid  { grid-template-columns: 1fr; }
      .products-grid  { grid-template-columns: 1fr; }
      .stats-inner    { grid-template-columns: repeat(2, 1fr); }
      .kpi-tile       { border-right: none; border-bottom: 1px solid rgba(255,255,255,0.1); }
      .kpi-tile:last-child { border-bottom: none; }
      .process-steps  { grid-template-columns: 1fr; }
      .hero-actions   { flex-direction: column; align-items: stretch; }
      .cta-actions    { flex-direction: column; align-items: stretch; }
      .subsidy-inner  { grid-template-columns: 1fr; }
    }

    /* ── Utility ─────────────────────────────────────────────── */
    .w-full { width: 100%; }
    .text-center { text-align: center; }
    .animate-fade {
      animation: fadeIn 0.35s ease forwards;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class HomeComponent implements OnInit {
  private apiService = inject(ApiService);

  stats            = signal<DashboardStats | null>(null);
  testimonials     = signal<Testimonial[]>([]);
  products         = signal<Product[]>([]);
  activeTestimonial = signal(0);
  heroLoaded       = signal(false);

  ngOnInit(): void {
    this.apiService.getDashboardStats().subscribe(data => this.stats.set(data));
    this.apiService.getTestimonials().subscribe(data => this.testimonials.set(data));
    this.apiService.getProducts().subscribe(data => this.products.set(data));

    // Slight delay to trigger hero entrance animation
    requestAnimationFrame(() => this.heroLoaded.set(true));
  }

  prevTestimonial(): void {
    if (this.activeTestimonial() > 0) {
      this.activeTestimonial.update(v => v - 1);
    }
  }

  nextTestimonial(): void {
    if (this.activeTestimonial() < this.testimonials().length - 1) {
      this.activeTestimonial.update(v => v + 1);
    }
  }
}
