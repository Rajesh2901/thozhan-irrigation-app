import {
  Component,
  Input,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  NgZone,
  inject,
  signal,
  computed
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardStats } from '../../../core/models/interfaces';

type PortalChannelId = 'drip' | 'sprinkler' | 'solar' | 'subsidy';

interface PortalChannel {
  id: PortalChannelId;
  badge: string;
  title: string;
  subtitle: string;
  detailText: string;
  ctaLabel: string;
  route: string;
  icon: string;
  statusLabel: string;
  accentTone: 'cyan' | 'amber' | 'teal';
  specs: { label: string; value: string }[];
}

interface PortalParticle {
  angle: number;
  radiusNorm: number;
  speed: number;
  size: number;
  alpha: number;
  tone: 'cyan' | 'amber' | 'teal';
}

@Component({
  selector: 'app-portal-gateway',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section
      class="portal-section"
      #portalSection
      [class.portal-activated]="portalActivated()"
      [class.portal-hovered]="portalHovered()"
      aria-labelledby="portal-gateway-heading">

      <div class="container-wide portal-layout">
        <!-- Left Column: Service Channels Selector -->
        <div class="portal-content">
          <div class="portal-eyebrow">
            <span class="status-pulse" aria-hidden="true"></span>
            <i class="fa-solid fa-layer-group" aria-hidden="true"></i>
            <span>Interactive Services &amp; Subsidy Gateway</span>
          </div>

          <h2 class="portal-heading" id="portal-gateway-heading">
            Complete <span class="text-cyan">Irrigation Engineering</span> &amp;
            <span class="text-amber">PMKSY Aid</span> in One Hub
          </h2>

          <p class="portal-lead">
            Explore every Thozhan service channel below—see exact crop suitability, system hardware,
            water savings, and government subsidy coverage in real time.
          </p>

          <!-- Accessible Service Channel Tabs -->
          <div class="channel-list" role="tablist" aria-label="Irrigation service channels">
            @for (ch of channels; track ch.id) {
              <button
                type="button"
                role="tab"
                class="channel-card"
                [class.is-active]="activeChannelId() === ch.id"
                [attr.data-tone]="ch.accentTone"
                [attr.aria-selected]="activeChannelId() === ch.id"
                (click)="selectChannel(ch.id)">
                <span class="channel-icon" aria-hidden="true">
                  <i [class]="'fa-solid ' + ch.icon"></i>
                </span>
                <span class="channel-meta">
                  <span class="channel-title">{{ ch.title }}</span>
                  <span class="channel-sub">{{ ch.subtitle }}</span>
                </span>
                <span class="channel-state-pill">
                  <i [class]="activeChannelId() === ch.id ? 'fa-solid fa-circle-check' : 'fa-solid fa-arrow-right'" aria-hidden="true"></i>
                  <span>{{ activeChannelId() === ch.id ? 'Active' : 'Inspect' }}</span>
                </span>
              </button>
            }
          </div>
        </div>

        <!-- Right Column: Vibrant Hydro Cyan / Harvest Amber / Teal Portal Core -->
        <div class="portal-stage-col">
          <div
            class="portal-frame"
            (mouseenter)="onPortalHover(true)"
            (mouseleave)="onPortalHover(false)">

            <!-- Particle Sweep Canvas -->
            <canvas #particleCanvas class="portal-particles" aria-hidden="true"></canvas>

            <!-- Ambient Vibrant Glow & Rotating Energy Rings -->
            <div class="portal-bloom" aria-hidden="true"></div>
            <div class="portal-ring portal-ring-outer" aria-hidden="true"></div>
            <div class="portal-ring portal-ring-rim" aria-hidden="true"></div>
            <div class="portal-sweep" aria-hidden="true"></div>

            <!-- Expanding Pulse Ring on Channel Selection -->
            @if (pulseTick() > 0) {
              <div class="portal-pulse-wave" aria-hidden="true"></div>
            }

            <!-- Interactive Portal Core Surface -->
            <div class="portal-core">
              <div class="core-status-badge" [attr.data-tone]="activeChannel().accentTone">
                <i [class]="'fa-solid ' + activeChannel().icon" aria-hidden="true"></i>
                <span>{{ activeChannel().badge }}</span>
              </div>

              <h3 class="core-title">{{ activeChannel().title }}</h3>
              <p class="core-desc">{{ activeChannel().detailText }}</p>

              <div class="core-metrics" aria-live="polite">
                @for (spec of activeChannel().specs; track spec.label) {
                  <div class="core-metric">
                    <span class="metric-label">{{ spec.label }}</span>
                    <span class="metric-val">{{ spec.value }}</span>
                  </div>
                }
              </div>

              <div class="core-actions">
                <a
                  [routerLink]="activeChannel().route"
                  class="portal-cta-primary"
                  (click)="triggerPulse()">
                  <i [class]="'fa-solid ' + activeChannel().icon" aria-hidden="true"></i>
                  <span>{{ activeChannel().ctaLabel }}</span>
                </a>
                <button
                  type="button"
                  class="portal-cta-secondary"
                  (click)="triggerPulse()"
                  aria-label="Replay portal energy pulse">
                  <i class="fa-solid fa-wave-square" aria-hidden="true"></i>
                  <span>Pulse</span>
                </button>
              </div>

              <p class="core-footnote">
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                <span>{{ activeChannel().statusLabel }}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    /* Vibrant Unified Palette: Midnight Slate + Hydro Cyan + Harvest Amber + Emerald Teal */
    .portal-section {
      background:
        radial-gradient(circle at 75% 48%, rgba(14, 165, 233, 0.14) 0%, rgba(16, 185, 129, 0.06) 36%, #070E1A 74%);
      background-color: #070E1A;
      color: #F8FAFC;
      padding: clamp(3.5rem, 6vw, 5.5rem) 1.5rem;
      border-top: 1px solid rgba(56, 189, 248, 0.18);
      border-bottom: 1px solid rgba(56, 189, 248, 0.18);
      position: relative;
      overflow: hidden;
    }

    .portal-layout {
      display: grid;
      grid-template-columns: 1fr 1fr;
      align-items: center;
      gap: clamp(2rem, 4vw, 4rem);
    }

    /* Left Column */
    .portal-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 0.375rem 0.9rem;
      border-radius: 9999px;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(56, 189, 248, 0.35);
      color: #38BDF8;
      margin-bottom: 1rem;
    }

    .status-pulse {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background-color: #38BDF8;
      box-shadow: 0 0 10px #38BDF8;
      animation: portalDotPulse 2.4s var(--ease-standard) infinite;
    }

    .portal-heading {
      font-size: clamp(1.85rem, 3.1vw, 2.65rem);
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.02em;
      color: #F8FAFC;
      margin-bottom: 1rem;
    }

    .text-cyan { color: #38BDF8; }
    .text-amber { color: #FBBF24; }

    .portal-lead {
      font-size: 1rem;
      line-height: 1.65;
      color: #CBD5E1;
      max-width: 56ch;
      margin-bottom: 1.5rem;
    }

    /* Channel Tabs */
    .channel-list {
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
    }

    .channel-card {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 0.9rem;
      padding: 0.95rem 1.1rem;
      border-radius: 14px;
      background: rgba(15, 23, 42, 0.86);
      border: 1px solid rgba(148, 163, 184, 0.18);
      color: #F8FAFC;
      text-align: left;
      cursor: pointer;
      transition:
        transform var(--motion-micro) var(--ease-spring),
        border-color var(--motion-standard) var(--ease-standard),
        box-shadow var(--motion-standard) var(--ease-standard);
    }

    .channel-card:hover {
      transform: translateX(4px);
      border-color: rgba(56, 189, 248, 0.5);
      box-shadow: 0 10px 26px rgba(2, 6, 23, 0.55);
    }

    .channel-card:focus-visible {
      outline: 2px solid #38BDF8;
      outline-offset: 2px;
    }

    .channel-card.is-active {
      border-color: #38BDF8;
      background: linear-gradient(90deg, rgba(14, 165, 233, 0.22) 0%, rgba(15, 23, 42, 0.95) 100%);
      box-shadow: 0 0 26px rgba(14, 165, 233, 0.18);
    }
    .channel-card.is-active[data-tone="amber"] {
      border-color: #FBBF24;
      background: linear-gradient(90deg, rgba(245, 158, 11, 0.2) 0%, rgba(15, 23, 42, 0.95) 100%);
      box-shadow: 0 0 26px rgba(245, 158, 11, 0.18);
    }
    .channel-card.is-active[data-tone="teal"] {
      border-color: #34D399;
      background: linear-gradient(90deg, rgba(16, 185, 129, 0.2) 0%, rgba(15, 23, 42, 0.95) 100%);
      box-shadow: 0 0 26px rgba(16, 185, 129, 0.18);
    }

    .channel-icon {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: #070E1A;
      border: 1px solid rgba(56, 189, 248, 0.28);
      color: #38BDF8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.05rem;
      flex-shrink: 0;
    }
    .channel-card[data-tone="amber"] .channel-icon {
      border-color: rgba(251, 191, 36, 0.35);
      color: #FBBF24;
    }
    .channel-card[data-tone="teal"] .channel-icon {
      border-color: rgba(52, 211, 153, 0.35);
      color: #34D399;
    }

    .channel-meta {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      flex: 1;
      min-width: 0;
    }

    .channel-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #F8FAFC;
    }

    .channel-sub {
      font-size: 0.8rem;
      color: #94A3B8;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .channel-state-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.72rem;
      font-weight: 700;
      padding: 0.28rem 0.65rem;
      border-radius: 9999px;
      border: 1px solid rgba(148, 163, 184, 0.25);
      color: #CBD5E1;
      background: #070E1A;
      flex-shrink: 0;
    }

    .channel-card.is-active .channel-state-pill {
      border-color: #38BDF8;
      color: #38BDF8;
    }
    .channel-card.is-active[data-tone="amber"] .channel-state-pill {
      border-color: #FBBF24;
      color: #FBBF24;
    }
    .channel-card.is-active[data-tone="teal"] .channel-state-pill {
      border-color: #34D399;
      color: #34D399;
    }

    /* Right Column: Signature Animated Portal */
    .portal-stage-col {
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .portal-frame {
      position: relative;
      width: clamp(320px, 42vw, 480px);
      aspect-ratio: 1 / 1;
      display: grid;
      place-items: center;
      border-radius: 50%;
      opacity: 0;
      transform: scale(0.9);
      transition:
        opacity var(--motion-entrance) var(--ease-standard),
        transform var(--motion-entrance) var(--ease-spring);
    }

    .portal-activated .portal-frame {
      opacity: 1;
      transform: scale(1);
    }

    .portal-particles {
      position: absolute;
      inset: -10%;
      width: 120%;
      height: 120%;
      pointer-events: none;
      z-index: 1;
    }

    .portal-bloom {
      position: absolute;
      inset: -6%;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        rgba(56, 189, 248, 0.25) 0%,
        rgba(16, 185, 129, 0.14) 48%,
        rgba(245, 158, 11, 0.14) 70%,
        transparent 76%
      );
      opacity: 0.8;
      pointer-events: none;
      z-index: 0;
      transition: transform var(--motion-standard) var(--ease-standard), opacity var(--motion-standard) ease;
    }

    .portal-hovered .portal-bloom {
      transform: scale(1.06);
      opacity: 1;
    }

    .portal-ring {
      position: absolute;
      border-radius: 50%;
      pointer-events: none;
      z-index: 2;
    }

    .portal-ring-outer {
      inset: 0;
      border: 2.5px solid transparent;
      border-top-color: #38BDF8;
      border-right-color: rgba(56, 189, 248, 0.35);
      border-bottom-color: #10B981;
      border-left-color: rgba(16, 185, 129, 0.25);
      animation: portalSpinCW 18s linear infinite;
    }

    .portal-ring-rim {
      inset: 4.5%;
      border: 1.5px dashed rgba(251, 191, 36, 0.55);
      border-top-color: #FBBF24;
      border-bottom-color: #38BDF8;
      animation: portalSpinCCW 13s linear infinite;
    }

    .portal-sweep {
      position: absolute;
      inset: 7.5%;
      border-radius: 50%;
      background: conic-gradient(
        from 0deg,
        transparent 0deg 275deg,
        rgba(56, 189, 248, 0.32) 325deg,
        rgba(251, 191, 36, 0.32) 355deg,
        transparent 360deg
      );
      mask: radial-gradient(circle, transparent 68%, #000 70%);
      -webkit-mask: radial-gradient(circle, transparent 68%, #000 70%);
      animation: portalSpinCW 7s linear infinite;
      pointer-events: none;
      z-index: 2;
    }

    .portal-pulse-wave {
      position: absolute;
      inset: 10%;
      border-radius: 50%;
      border: 2px solid #FBBF24;
      opacity: 0;
      pointer-events: none;
      z-index: 2;
      animation: portalExpandPulse 650ms var(--ease-standard) forwards;
    }

    /* Core Interactive Surface */
    .portal-core {
      position: relative;
      z-index: 3;
      width: 82%;
      height: 82%;
      border-radius: 50%;
      background:
        radial-gradient(circle at 50% 20%, rgba(14, 165, 233, 0.2) 0%, #0F172A 62%, #070E1A 100%);
      border: 1px solid rgba(56, 189, 248, 0.28);
      box-shadow:
        inset 0 0 32px rgba(2, 6, 23, 0.9),
        0 20px 44px rgba(2, 6, 23, 0.72);
      padding: 1.4rem 1.3rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      gap: 0.55rem;
    }

    .core-status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.67rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 0.24rem 0.7rem;
      border-radius: 9999px;
      background: rgba(14, 165, 233, 0.16);
      border: 1px solid #38BDF8;
      color: #7DD3FC;
    }
    .core-status-badge[data-tone="amber"] {
      background: rgba(245, 158, 11, 0.16);
      border-color: #FBBF24;
      color: #FDE68A;
    }
    .core-status-badge[data-tone="teal"] {
      background: rgba(16, 185, 129, 0.16);
      border-color: #34D399;
      color: #6EE7B7;
    }

    .core-title {
      font-size: clamp(1.05rem, 1.7vw, 1.25rem);
      font-weight: 800;
      color: #F8FAFC;
      line-height: 1.2;
      max-width: 22ch;
    }

    .core-desc {
      font-size: 0.76rem;
      line-height: 1.45;
      color: #CBD5E1;
      max-width: 30ch;
      margin: 0;
    }

    .core-metrics {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.45rem;
      width: 100%;
      max-width: 268px;
    }

    .core-metric {
      background: rgba(7, 14, 26, 0.88);
      border: 1px solid rgba(56, 189, 248, 0.2);
      border-radius: 8px;
      padding: 0.4rem 0.5rem;
    }

    .metric-label {
      display: block;
      font-size: 0.62rem;
      color: #94A3B8;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .metric-val {
      display: block;
      font-size: 0.8rem;
      font-weight: 800;
      color: #38BDF8;
    }
    .core-metric:nth-child(even) .metric-val {
      color: #FBBF24;
    }

    .core-actions {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 0.15rem;
    }

    .portal-cta-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.42rem;
      padding: 0.55rem 1rem;
      border-radius: 10px;
      background: linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%);
      color: #0F172A;
      font-size: 0.8rem;
      font-weight: 800;
      text-decoration: none;
      transition:
        transform var(--motion-micro) var(--ease-spring),
        box-shadow var(--motion-standard) ease;
    }

    .portal-cta-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 0 22px rgba(251, 191, 36, 0.45);
    }

    .portal-cta-secondary {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.55rem 0.78rem;
      border-radius: 10px;
      background: rgba(14, 165, 233, 0.14);
      border: 1px solid rgba(56, 189, 248, 0.4);
      color: #7DD3FC;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      transition:
        transform var(--motion-micro) var(--ease-spring),
        background-color var(--motion-micro) ease;
    }

    .portal-cta-secondary:hover {
      background: rgba(14, 165, 233, 0.28);
      color: #FFFFFF;
      transform: translateY(-2px);
    }

    .core-footnote {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.69rem;
      color: #94A3B8;
      max-width: 28ch;
      line-height: 1.3;
    }
    .core-footnote i { color: #34D399; }

    /* Keyframes */
    @keyframes portalSpinCW {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }

    @keyframes portalSpinCCW {
      from { transform: rotate(360deg); }
      to   { transform: rotate(0deg); }
    }

    @keyframes portalDotPulse {
      0%, 100% { opacity: 0.65; transform: scale(0.95); }
      50%      { opacity: 1; transform: scale(1.25); }
    }

    @keyframes portalExpandPulse {
      0%   { transform: scale(0.72); opacity: 0.95; }
      100% { transform: scale(1.16); opacity: 0; }
    }

    /* Responsive Breakpoints */
    @media (max-width: 1024px) {
      .portal-layout {
        grid-template-columns: 1fr;
        text-align: center;
      }
      .portal-lead {
        margin-inline: auto;
      }
      .channel-card {
        text-align: left;
      }
    }

    @media (max-width: 520px) {
      .portal-frame {
        width: min(340px, 94vw);
      }
      .portal-core {
        width: 86%;
        height: 86%;
        padding: 1rem 0.85rem;
        gap: 0.42rem;
      }
      .core-desc {
        display: none;
      }
      .channel-sub {
        display: none;
      }
    }

    /* Reduced Motion Respect */
    @media (prefers-reduced-motion: reduce) {
      .portal-frame {
        opacity: 1;
        transform: none;
        transition: none;
      }
      .portal-ring-outer,
      .portal-ring-rim,
      .portal-sweep,
      .status-pulse,
      .portal-pulse-wave {
        animation: none !important;
      }
    }
  `]
})
export class PortalGatewayComponent implements AfterViewInit, OnDestroy {
  @Input() set stats(value: DashboardStats | null) {
    this._stats.set(value);
  }

  @ViewChild('portalSection', { static: true }) portalSection!: ElementRef<HTMLElement>;
  @ViewChild('particleCanvas', { static: true }) particleCanvas!: ElementRef<HTMLCanvasElement>;

  private ngZone = inject(NgZone);
  private _stats = signal<DashboardStats | null>(null);

  portalActivated = signal(false);
  portalHovered = signal(false);
  activeChannelId = signal<PortalChannelId>('drip');
  pulseTick = signal(0);

  private ioObserver: IntersectionObserver | null = null;
  private rafId: number | null = null;
  private particles: PortalParticle[] = [];
  private isVisible = false;
  private reducedMotion = false;
  private ctx: CanvasRenderingContext2D | null = null;
  private size = 400;

  channels: PortalChannel[] = [
    {
      id: 'drip',
      badge: 'Drip & Fertigation',
      title: 'Precision Drip Irrigation',
      subtitle: '16mm inline/online drippers, Venturi NPK dosing & disc filters',
      detailText: 'Delivers water & soluble nutrients directly to crop root zones for banana, sugarcane, vegetables & coconut.',
      ctaLabel: 'Explore Drip Systems',
      route: '/services',
      icon: 'fa-faucet-drip',
      statusLabel: 'BIS ISI certified · 1-year field warranty',
      accentTone: 'cyan',
      specs: [
        { label: 'Water Saved', value: '55–65%' },
        { label: 'Emitter Flow', value: '2–8 LPH' },
        { label: 'Yield Boost', value: '+35%' },
        { label: 'PMKSY Aid', value: 'Up to 100%' }
      ]
    },
    {
      id: 'sprinkler',
      badge: 'Overhead & High-Throw',
      title: 'Sprinklers & Rain Guns',
      subtitle: '15–30m 360° coverage for paddy, groundnut, maize & fodder',
      detailText: 'Uniform canopy micro-climate cooling and deep soil penetration for open field plots and undulating land.',
      ctaLabel: 'View Sprinklers',
      route: '/services',
      icon: 'fa-cloud-showers-water',
      statusLabel: 'Fast coupling HDPE & brass nozzles',
      accentTone: 'teal',
      specs: [
        { label: 'Throw Radius', value: '15–30 m' },
        { label: 'Pressure', value: '2.5–4 Bar' },
        { label: 'Uniformity', value: '92%' },
        { label: 'Govt. Aid', value: '75–100%' }
      ]
    },
    {
      id: 'solar',
      badge: 'Zero Electricity Cost',
      title: 'Solar Agri Pumping',
      subtitle: 'Off-grid 3HP–10HP PV arrays synced directly to drip grids',
      detailText: 'Daylight borewell & open-well pumping under NABARD support with zero diesel or three-phase EB dependency.',
      ctaLabel: 'See Solar Pumps',
      route: '/services',
      icon: 'fa-solar-panel',
      statusLabel: 'High-efficiency MPPT controller included',
      accentTone: 'amber',
      specs: [
        { label: 'Power Bill', value: '₹0 / yr' },
        { label: 'Pump Range', value: '3–10 HP' },
        { label: 'Head Depth', value: 'Up to 120m' },
        { label: 'Panel Life', value: '25 Years' }
      ]
    },
    {
      id: 'subsidy',
      badge: 'TN Horticulture Desk',
      title: '100% Subsidy & Site Survey',
      subtitle: 'Patta, Chitta, Adangal filing & 48-hr engineering survey',
      detailText: 'Our Dindigul engineers inspect your borewell, design the hydraulic layout, and clear Horticulture approvals.',
      ctaLabel: 'Calculate Subsidy',
      route: '/calculator',
      icon: 'fa-calculator',
      statusLabel: 'Serving 18 Tamil Nadu districts since 2012',
      accentTone: 'amber',
      specs: [
        { label: 'Small Farm', value: '100% Free' },
        { label: 'Other Farm', value: '75% Aid' },
        { label: 'Survey SLA', value: '48 Hours' },
        { label: 'Districts', value: '18 Active' }
      ]
    }
  ];

  activeChannel = computed(() => {
    const base = this.channels.find(c => c.id === this.activeChannelId()) ?? this.channels[0];
    const live = this._stats();
    if (base.id === 'subsidy' && live?.total_installations) {
      const updatedSpecs = [...base.specs];
      updatedSpecs[3] = { label: 'Completed', value: `${live.total_installations}+ Farms` };
      return { ...base, specs: updatedSpecs };
    }
    return base;
  });

  ngAfterViewInit(): void {
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (typeof IntersectionObserver === 'undefined') {
      this.portalActivated.set(true);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.setupCanvas();
      this.ioObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.isVisible = entry.isIntersecting;
            if (entry.isIntersecting) {
              this.ngZone.run(() => this.portalActivated.set(true));
              if (!this.reducedMotion) this.startParticles();
            } else {
              this.stopParticles();
            }
          }
        },
        { threshold: 0.15 }
      );
      this.ioObserver.observe(this.portalSection.nativeElement);
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    });
  }

  selectChannel(id: PortalChannelId): void {
    this.activeChannelId.set(id);
    this.triggerPulse();
  }

  onPortalHover(hovered: boolean): void {
    this.portalHovered.set(hovered);
  }

  triggerPulse(): void {
    if (this.reducedMotion) return;
    this.pulseTick.set(0);
    requestAnimationFrame(() => this.pulseTick.update(v => v + 1));
  }

  private setupCanvas(): void {
    const canvasEl = this.particleCanvas.nativeElement;
    const rect = canvasEl.getBoundingClientRect();
    this.size = Math.max(280, Math.round(rect.width || 400));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvasEl.width = this.size * dpr;
    canvasEl.height = this.size * dpr;
    this.ctx = canvasEl.getContext('2d');
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const count = window.innerWidth <= 768 ? 14 : 36;
    const tones: Array<'cyan' | 'amber' | 'teal'> = ['cyan', 'cyan', 'teal', 'amber'];
    this.particles = Array.from({ length: count }, (_, idx) => ({
      angle: Math.random() * Math.PI * 2,
      radiusNorm: 0.41 + Math.random() * 0.08,
      speed: (0.24 + Math.random() * 0.42) * (idx % 3 === 0 ? -1 : 1),
      size: 1.2 + Math.random() * 1.7,
      alpha: 0.4 + Math.random() * 0.55,
      tone: tones[idx % tones.length]
    }));
  }

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      this.stopParticles();
    } else if (this.isVisible && !this.reducedMotion) {
      this.startParticles();
    }
  };

  private startParticles(): void {
    if (this.rafId !== null || !this.ctx || this.reducedMotion) return;
    let last = performance.now();

    const step = (now: number) => {
      if (!this.isVisible || document.hidden || this.reducedMotion || !this.ctx) {
        this.rafId = null;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const c = this.size / 2;
      const hoverBoost = this.portalHovered() ? 1.55 : 1;
      this.ctx.clearRect(0, 0, this.size, this.size);

      for (const p of this.particles) {
        p.angle += p.speed * dt * hoverBoost;
        const r = this.size * p.radiusNorm;
        const x = c + Math.cos(p.angle) * r;
        const y = c + Math.sin(p.angle) * r;

        this.ctx.globalAlpha = p.alpha;
        this.ctx.fillStyle =
          p.tone === 'amber' ? '#FBBF24' : p.tone === 'teal' ? '#34D399' : '#38BDF8';
        this.ctx.beginPath();
        this.ctx.arc(x, y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.rafId = requestAnimationFrame(step);
    };

    this.rafId = requestAnimationFrame(step);
  }

  private stopParticles(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  ngOnDestroy(): void {
    this.stopParticles();
    this.ioObserver?.disconnect();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
  }
}
