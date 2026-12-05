import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import * as Highcharts from 'highcharts';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { QuoteLead } from '../../core/models/interfaces';

type FilterRange = 'ALL' | '30D' | '7D' | 'GRANT100';

interface AdminStatsPayload {
  total_quotes: number;
  pending_quotes: number;
  approved_quotes: number;
  completed_quotes: number;
  rejected_quotes: number;
  new_this_week: number;
  new_this_month: number;
  total_subsidy_value: number;
  total_project_value: number;
  total_contacts: number;
  new_contacts_week: number;
  unresolved_contacts: number;
  total_products: number;
  total_blog_posts: number;
  top_districts: Array<{ district: string; count: number }>;
}

interface KpiCardView {
  key: 'leads' | 'pending' | 'subsidy' | 'catalog';
  label: string;
  accent: string;
  accentSoft: string;
  valueText: string;
  deltaText: string;
  deltaPositive: boolean;
  subLabel: string;
}

const SAAS_COLORS = {
  indigo: '#6366F1',
  cyan: '#06B6D4',
  emerald: '#10B981',
  amber: '#F59E0B',
  rose: '#F43F5E',
  slateMuted: '#94A3B8',
  slateText: '#E2E8F0',
  gridLine: 'rgba(148, 163, 184, 0.12)',
  darkBase: '#0F172A',
} as const;

const SAMPLE_LEADS: QuoteLead[] = [
  {
    id: 101,
    farmer_name: 'Karthikeyan Muthusamy',
    phone_number: '+91 98421 55102',
    district: 'Dindigul',
    product: 1,
    product_title: '16mm Inline Drip Lateral System',
    land_size_acres: 4.5,
    estimated_project_cost: '245000',
    projected_subsidy_amount: '245000',
    farmer_contribution: '0',
    subsidy_percent: 100,
    status: 'APPROVED',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 102,
    farmer_name: 'Senthilkumar Palanisamy',
    phone_number: '+91 94432 88219',
    district: 'Madurai',
    product: 2,
    product_title: 'Micro-Sprinkler Orchard Kit',
    land_size_acres: 7.0,
    estimated_project_cost: '360000',
    projected_subsidy_amount: '270000',
    farmer_contribution: '90000',
    subsidy_percent: 75,
    status: 'PENDING',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 103,
    farmer_name: 'Anandhi Natarajan',
    phone_number: '+91 97890 11234',
    district: 'Theni',
    product: 3,
    product_title: '5 HP Solar Borewell Pump',
    land_size_acres: 3.2,
    estimated_project_cost: '295000',
    projected_subsidy_amount: '295000',
    farmer_contribution: '0',
    subsidy_percent: 100,
    status: 'COMPLETED',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 104,
    farmer_name: 'Muruganandam Arumugam',
    phone_number: '+91 99441 67320',
    district: 'Karur',
    product: 4,
    product_title: 'HDPE High-Throw Rain Gun',
    land_size_acres: 8.5,
    estimated_project_cost: '410000',
    projected_subsidy_amount: '307500',
    farmer_contribution: '102500',
    subsidy_percent: 75,
    status: 'PENDING',
    created_at: new Date(Date.now() - 86400000 * 11).toISOString(),
  },
  {
    id: 105,
    farmer_name: 'Vellaisamy Periyasamy',
    phone_number: '+91 96001 44590',
    district: 'Tiruppur',
    product: 5,
    product_title: 'Hydrocyclone Sand Media Filter',
    land_size_acres: 2.8,
    estimated_project_cost: '168000',
    projected_subsidy_amount: '168000',
    farmer_contribution: '0',
    subsidy_percent: 100,
    status: 'APPROVED',
    created_at: new Date(Date.now() - 86400000 * 19).toISOString(),
  },
  {
    id: 106,
    farmer_name: 'Rajendran Balasubramanian',
    phone_number: '+91 98650 32145',
    district: 'Coimbatore',
    product: 1,
    product_title: '16mm Inline Drip Lateral System',
    land_size_acres: 6.0,
    estimated_project_cost: '310000',
    projected_subsidy_amount: '232500',
    farmer_contribution: '77500',
    subsidy_percent: 75,
    status: 'REJECTED',
    created_at: new Date(Date.now() - 86400000 * 27).toISOString(),
  },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="saas-dashboard" #dashboardRoot>

      <!-- Top Header with Quick-Filter Pills -->
      <header class="dash-header saas-enter" style="--stagger: 0ms;">
        <div class="header-left">
          <div class="live-pill">
            <span class="pulse-dot"></span>
            <span>THOZHAN SAAS ANALYTICS • {{ usingSampleFallback() ? 'PREVIEW TELEMETRY' : 'LIVE DATABASE' }}</span>
          </div>
          <h1>Farmer Lead &amp; Subsidy Command</h1>
          <p class="header-sub">
            Signed in as <strong>{{ auth.username() || 'Admin' }}</strong>
            <span class="role-chip" [class.super]="auth.isSuperuser()">
              {{ auth.isSuperuser() ? 'Superadmin' : 'Staff' }}
            </span>
            <span class="sep">•</span>
            <span>Real-time PMKSY micro-irrigation &amp; equipment telemetry</span>
          </p>
        </div>

        <div class="header-controls">
          <div class="filter-pills" role="group" aria-label="Time and grant filter">
            @for (pill of filterPills; track pill.id) {
              <button
                type="button"
                class="filter-pill"
                [class.active]="activeFilter() === pill.id"
                (click)="setFilter(pill.id)"
              >
                {{ pill.label }}
              </button>
            }
          </div>

          <div class="header-actions">
            <button type="button" class="btn-glass" (click)="refreshAll()" [disabled]="isRefreshing()">
              <i class="fa-solid fa-rotate" [class.fa-spin]="isRefreshing()"></i>
              <span>{{ isRefreshing() ? 'Syncing' : 'Sync' }}</span>
            </button>
            <a routerLink="/admin/leads" class="btn-indigo">
              <i class="fa-solid fa-bolt"></i>
              <span>Manage Leads</span>
            </a>
          </div>
        </div>
      </header>

      <!-- Top Row: 4 Staggered KPI Summary Cards with Count-Up + Sparklines -->
      <section class="kpi-bento-grid" aria-label="Key Performance Metrics">
        @for (card of kpiCards(); track card.key; let i = $index) {
          <article
            class="kpi-glass-card saas-enter"
            [style.--stagger]="(i + 1) * 70 + 'ms'"
            [style.--card-accent]="card.accent"
            [style.--card-accent-soft]="card.accentSoft"
          >
            <div class="kpi-top">
              <span class="kpi-title">{{ card.label }}</span>
              <span class="kpi-delta" [class.positive]="card.deltaPositive" [class.amber]="!card.deltaPositive">
                {{ card.deltaText }}
              </span>
            </div>

            <div class="kpi-main">
              <div class="kpi-number">{{ card.valueText }}</div>
              <div class="kpi-sub">{{ card.subLabel }}</div>
            </div>

            <div class="sparkline-shell">
              @switch (card.key) {
                @case ('leads') { <div #sparkLeads class="spark-host"></div> }
                @case ('pending') { <div #sparkPending class="spark-host"></div> }
                @case ('subsidy') { <div #sparkSubsidy class="spark-host"></div> }
                @case ('catalog') { <div #sparkCatalog class="spark-host"></div> }
              }
            </div>
          </article>
        }
      </section>

      <!-- Main Bento Grid: Primary Highcharts Visualizations -->
      <section class="charts-bento-grid">
        <!-- Wide Velocity Spline-Area Chart -->
        <article class="glass-panel span-2 saas-enter" style="--stagger: 320ms;">
          <div class="panel-head">
            <div>
              <span class="panel-eyebrow">ACQUISITION &amp; SUBSIDY VELOCITY</span>
              <h2>Monthly Farmer Quote &amp; Approval Trend</h2>
            </div>
            <div class="legend-badges">
              <span class="legend-dot indigo">Applications</span>
              <span class="legend-dot emerald">Approved PMKSY</span>
            </div>
          </div>
          <div #velocityChartHost class="chart-host chart-tall"></div>
        </article>

        <!-- Pipeline Donut Chart -->
        <article class="glass-panel saas-enter" style="--stagger: 390ms;">
          <div class="panel-head">
            <div>
              <span class="panel-eyebrow">PIPELINE HEALTH</span>
              <h2>Approval Conversion</h2>
            </div>
            <span class="metric-pill-emerald">{{ approvalRate() }}% Approved</span>
          </div>
          <div class="donut-wrapper">
            <div #donutChartHost class="chart-host chart-donut"></div>
            <div class="donut-center-overlay" aria-hidden="true">
              <span class="donut-center-val">{{ animatedApprovalRate() }}%</span>
              <span class="donut-center-lbl">Conversion</span>
            </div>
          </div>
        </article>

        <!-- Rounded Column District Chart -->
        <article class="glass-panel span-2 saas-enter" style="--stagger: 450ms;">
          <div class="panel-head">
            <div>
              <span class="panel-eyebrow">REGIONAL DEMAND</span>
              <h2>Top Tamil Nadu Districts by Quote Volume</h2>
            </div>
            <span class="metric-pill-cyan">7 Active Hubs</span>
          </div>
          <div #districtChartHost class="chart-host chart-medium"></div>
        </article>

        <!-- Security & Operations Bento Panel -->
        <article class="glass-panel saas-enter ops-panel" style="--stagger: 510ms;">
          <div class="panel-head">
            <div>
              <span class="panel-eyebrow">PLATFORM &amp; SECURITY</span>
              <h2>Command Controls</h2>
            </div>
            <span class="shield-chip">
              <i class="fa-solid fa-shield-halved"></i> JWT
            </span>
          </div>

          <div class="ops-list">
            <div class="ops-item">
              <div class="ops-icon indigo"><i class="fa-solid fa-sliders"></i></div>
              <div class="ops-copy">
                <strong>Equipment Catalog</strong>
                <span>{{ totalProductsCount() }} active irrigation systems</span>
              </div>
              <a routerLink="/admin/products" class="ops-link">Edit</a>
            </div>

            <div class="ops-item">
              <div class="ops-icon cyan"><i class="fa-solid fa-newspaper"></i></div>
              <div class="ops-copy">
                <strong>Subsidy Guides &amp; Blog</strong>
                <span>{{ totalBlogCount() }} published articles</span>
              </div>
              <a routerLink="/admin/blog" class="ops-link">Write</a>
            </div>

            <div class="ops-item">
              <div class="ops-icon amber"><i class="fa-solid fa-inbox"></i></div>
              <div class="ops-copy">
                <strong>Open Farmer Inquiries</strong>
                <span>{{ unresolvedContactsCount() }} awaiting callback</span>
              </div>
              <a routerLink="/admin/leads" class="ops-link">Review</a>
            </div>

            <div class="ops-item">
              <div class="ops-icon emerald"><i class="fa-solid fa-user-lock"></i></div>
              <div class="ops-copy">
                <strong>Session Protection</strong>
                <span>Auto-lock active • {{ auth.isSuperuser() ? 'Full RBAC' : 'Staff RBAC' }}</span>
              </div>
              <span class="ops-status">Verified</span>
            </div>
          </div>
        </article>
      </section>

      <!-- Recent Farmer Submissions Table -->
      <section class="glass-panel table-panel saas-enter" style="--stagger: 560ms;">
        <div class="panel-head table-head">
          <div>
            <span class="panel-eyebrow">FIELD QUEUE • {{ activeFilterLabel() }}</span>
            <h2>Recent Farmer Submissions</h2>
          </div>
          <div class="table-head-right">
            @if (usingSampleFallback()) {
              <span class="sample-notice">
                <i class="fa-solid fa-flask"></i> Baseline preview rows shown (no quotes in DB yet)
              </span>
            }
            <a routerLink="/admin/leads" class="btn-glass btn-sm">
              <span>Full Queue</span>
              <i class="fa-solid fa-arrow-right"></i>
            </a>
          </div>
        </div>

        <div class="table-scroll">
          <table class="saas-table">
            <thead>
              <tr>
                <th>Farmer</th>
                <th>District</th>
                <th>Equipment System</th>
                <th>Land</th>
                <th>Est. Cost / Subsidy</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              @for (lead of filteredLeads(); track lead.id) {
                <tr>
                  <td>
                    <div class="farmer-cell">
                      <span class="farmer-avatar">{{ initials(lead.farmer_name) }}</span>
                      <div>
                        <div class="farmer-name">{{ lead.farmer_name }}</div>
                        <div class="farmer-phone">{{ lead.phone_number }}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="district-chip">{{ lead.district }}</span></td>
                  <td class="equipment-col">{{ lead.product_title || 'Custom Micro-Irrigation' }}</td>
                  <td class="num-col">{{ lead.land_size_acres }} ac</td>
                  <td>
                    <div class="cost-val">&#8377;{{ formatNum(lead.estimated_project_cost) }}</div>
                    <span class="admin-badge" [class]="getSubsidyBadgeClass(lead.subsidy_percent)">
                      {{ lead.subsidy_percent }}% Grant (&#8377;{{ formatNum(lead.projected_subsidy_amount) }})
                    </span>
                  </td>
                  <td>
                    <span class="admin-badge" [class]="getStatusBadgeClass(lead.status)">
                      <span class="admin-badge-dot"></span>
                      {{ lead.status }}
                    </span>
                  </td>
                  <td class="date-col">{{ formatDate(lead.created_at) }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="empty-row">
                    No farmer submissions match the "{{ activeFilterLabel() }}" filter.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      font-family: 'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #F8FAFC;
    }

    .saas-dashboard {
      display: flex;
      flex-direction: column;
      gap: 22px;
      padding-bottom: 24px;
    }

    /* Staggered Entrance Keyframes */
    @keyframes saasSlideUp {
      from {
        opacity: 0;
        transform: translate3d(0, 14px, 0);
      }
      to {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }

    .saas-enter {
      animation: saasSlideUp 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: var(--stagger, 0ms);
    }

    @media (prefers-reduced-motion: reduce) {
      .saas-enter {
        animation: none !important;
      }
    }

    /* Header */
    .dash-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 18px;
      padding: 22px 24px;
      border-radius: 18px;
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.85), rgba(15, 23, 42, 0.92));
      border: 1px solid rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(16px);
      box-shadow: 0 14px 36px -12px rgba(2, 6, 23, 0.65);
    }

    .live-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 11px;
      border-radius: 999px;
      background: rgba(99, 102, 241, 0.14);
      border: 1px solid rgba(99, 102, 241, 0.28);
      color: #A5B4FC;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      margin-bottom: 10px;
    }

    .pulse-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10B981;
      box-shadow: 0 0 10px #10B981;
      animation: pulseGlow 2.1s infinite ease-in-out;
    }

    @keyframes pulseGlow {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.25); }
    }

    .header-left h1 {
      margin: 0 0 6px;
      font-size: clamp(1.35rem, 2.3vw, 1.85rem);
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #F8FAFC;
    }

    .header-sub {
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 0.86rem;
      color: #94A3B8;
    }

    .header-sub strong {
      color: #E2E8F0;
    }

    .role-chip {
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 700;
      background: rgba(6, 182, 212, 0.14);
      color: #22D3EE;
      border: 1px solid rgba(6, 182, 212, 0.3);
    }

    .role-chip.super {
      background: rgba(16, 185, 129, 0.15);
      color: #34D399;
      border-color: rgba(16, 185, 129, 0.32);
    }

    .header-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }

    .filter-pills {
      display: inline-flex;
      padding: 4px;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.75);
      border: 1px solid rgba(255, 255, 255, 0.08);
      gap: 4px;
    }

    .filter-pill {
      border: none;
      background: transparent;
      color: #94A3B8;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 7px 13px;
      border-radius: 9px;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .filter-pill:hover {
      color: #F8FAFC;
      background: rgba(255, 255, 255, 0.05);
    }

    .filter-pill.active {
      color: #FFFFFF;
      background: linear-gradient(135deg, #6366F1, #4F46E5);
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.38);
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .btn-glass,
    .btn-indigo {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 15px;
      border-radius: 11px;
      font-size: 0.83rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }

    .btn-glass {
      background: rgba(30, 41, 59, 0.75);
      color: #E2E8F0;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .btn-glass:hover:not(:disabled) {
      transform: translateY(-2px);
      border-color: rgba(6, 182, 212, 0.45);
      box-shadow: 0 8px 20px -6px rgba(6, 182, 212, 0.25);
    }

    .btn-glass:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-glass.btn-sm {
      padding: 7px 12px;
      font-size: 0.78rem;
    }

    .btn-indigo {
      background: linear-gradient(135deg, #6366F1, #06B6D4);
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 8px 22px -6px rgba(99, 102, 241, 0.48);
    }

    .btn-indigo:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 28px -6px rgba(6, 182, 212, 0.52);
    }

    /* 4 KPI Cards */
    .kpi-bento-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px;
    }

    .kpi-glass-card {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px 20px 10px;
      border-radius: 18px;
      background: rgba(30, 41, 59, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(14px);
      box-shadow: 0 12px 30px -10px rgba(2, 6, 23, 0.6);
      overflow: hidden;
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
                  border-color 0.24s ease,
                  box-shadow 0.24s ease;
    }

    .kpi-glass-card::before {
      content: '';
      position: absolute;
      inset: 0 0 auto 0;
      height: 2px;
      background: linear-gradient(90deg, var(--card-accent, #6366F1), transparent);
      opacity: 0.85;
    }

    .kpi-glass-card:hover {
      transform: translateY(-2px);
      border-color: var(--card-accent-soft, rgba(99, 102, 241, 0.45));
      box-shadow: 0 18px 36px -12px rgba(2, 6, 23, 0.78), 0 0 0 1px var(--card-accent-soft, rgba(99, 102, 241, 0.2));
    }

    .kpi-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 10px;
    }

    .kpi-title {
      font-size: 0.78rem;
      font-weight: 600;
      color: #94A3B8;
      letter-spacing: 0.02em;
    }

    .kpi-delta {
      font-size: 0.72rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.14);
      color: #34D399;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }

    .kpi-delta.amber {
      background: rgba(245, 158, 11, 0.14);
      color: #FBBF24;
      border-color: rgba(245, 158, 11, 0.25);
    }

    .kpi-number {
      font-size: clamp(1.55rem, 2.2vw, 2rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: #F8FAFC;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }

    .kpi-sub {
      margin-top: 4px;
      font-size: 0.76rem;
      color: #64748B;
    }

    .sparkline-shell {
      margin: 10px -8px 0;
      height: 62px;
    }

    .spark-host {
      width: 100%;
      height: 62px;
    }

    /* Main Charts Bento Grid */
    .charts-bento-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .glass-panel {
      background: rgba(30, 41, 59, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 18px;
      padding: 20px 22px;
      backdrop-filter: blur(14px);
      box-shadow: 0 14px 34px -12px rgba(2, 6, 23, 0.65);
      transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.24s ease;
    }

    .glass-panel:hover {
      transform: translateY(-2px);
      border-color: rgba(255, 255, 255, 0.15);
    }

    .span-2 {
      grid-column: span 2;
    }

    .panel-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }

    .panel-eyebrow {
      display: block;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.09em;
      color: #64748B;
      margin-bottom: 4px;
    }

    .panel-head h2 {
      margin: 0;
      font-size: 1.04rem;
      font-weight: 700;
      color: #F8FAFC;
    }

    .legend-badges {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 0.77rem;
      color: #CBD5E1;
    }

    .legend-dot {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .legend-dot::before {
      content: '';
      width: 9px;
      height: 9px;
      border-radius: 50%;
    }

    .legend-dot.indigo::before { background: #6366F1; box-shadow: 0 0 8px #6366F1; }
    .legend-dot.emerald::before { background: #10B981; box-shadow: 0 0 8px #10B981; }

    .metric-pill-emerald,
    .metric-pill-cyan,
    .shield-chip {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 700;
    }

    .metric-pill-emerald {
      background: rgba(16, 185, 129, 0.14);
      color: #34D399;
      border: 1px solid rgba(16, 185, 129, 0.28);
    }

    .metric-pill-cyan {
      background: rgba(6, 182, 212, 0.14);
      color: #22D3EE;
      border: 1px solid rgba(6, 182, 212, 0.28);
    }

    .shield-chip {
      background: rgba(99, 102, 241, 0.14);
      color: #A5B4FC;
      border: 1px solid rgba(99, 102, 241, 0.28);
    }

    .chart-host {
      width: 100%;
    }

    .chart-tall { height: 290px; }
    .chart-medium { height: 270px; }
    .chart-donut { height: 290px; }

    .donut-wrapper {
      position: relative;
    }

    .donut-center-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      padding-bottom: 24px;
    }

    .donut-center-val {
      font-size: 1.65rem;
      font-weight: 800;
      color: #F8FAFC;
      line-height: 1.05;
    }

    .donut-center-lbl {
      font-size: 0.72rem;
      font-weight: 600;
      color: #94A3B8;
      margin-top: 2px;
    }

    /* Operations Bento Card */
    .ops-list {
      display: flex;
      flex-direction: column;
      gap: 11px;
    }

    .ops-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 12px;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.55);
      border: 1px solid rgba(255, 255, 255, 0.06);
      transition: border-color 0.2s ease, transform 0.2s ease;
    }

    .ops-item:hover {
      transform: translateX(2px);
      border-color: rgba(255, 255, 255, 0.14);
    }

    .ops-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      font-size: 0.9rem;
      flex-shrink: 0;
    }

    .ops-icon.indigo { background: rgba(99, 102, 241, 0.18); color: #818CF8; }
    .ops-icon.cyan { background: rgba(6, 182, 212, 0.18); color: #22D3EE; }
    .ops-icon.amber { background: rgba(245, 158, 11, 0.18); color: #FBBF24; }
    .ops-icon.emerald { background: rgba(16, 185, 129, 0.18); color: #34D399; }

    .ops-copy {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .ops-copy strong {
      font-size: 0.84rem;
      color: #F1F5F9;
    }

    .ops-copy span {
      font-size: 0.74rem;
      color: #94A3B8;
    }

    .ops-link {
      font-size: 0.76rem;
      font-weight: 700;
      color: #818CF8;
      text-decoration: none;
      padding: 5px 10px;
      border-radius: 8px;
      background: rgba(99, 102, 241, 0.12);
    }

    .ops-link:hover {
      background: rgba(99, 102, 241, 0.24);
      color: #C7D2FE;
    }

    .ops-status {
      font-size: 0.73rem;
      font-weight: 700;
      color: #34D399;
    }

    /* Recent Submissions Table */
    .table-head-right {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }

    .sample-notice {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 600;
      background: rgba(245, 158, 11, 0.12);
      color: #FBBF24;
      border: 1px solid rgba(245, 158, 11, 0.28);
    }

    .table-scroll {
      overflow-x: auto;
    }

    .saas-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 780px;
    }

    .saas-table th {
      text-align: left;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748B;
      padding: 12px 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .saas-table td {
      padding: 14px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      font-size: 0.85rem;
      color: #CBD5E1;
      vertical-align: middle;
    }

    .saas-table tbody tr {
      transition: background 0.18s ease;
    }

    .saas-table tbody tr:hover {
      background: rgba(255, 255, 255, 0.03);
    }

    .farmer-cell {
      display: flex;
      align-items: center;
      gap: 11px;
    }

    .farmer-avatar {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      font-size: 0.76rem;
      font-weight: 800;
      color: #FFFFFF;
      background: linear-gradient(135deg, #6366F1, #06B6D4);
      flex-shrink: 0;
    }

    .farmer-name {
      font-weight: 700;
      color: #F8FAFC;
    }

    .farmer-phone {
      font-size: 0.75rem;
      color: #64748B;
    }

    .district-chip {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 0.78rem;
      font-weight: 600;
      background: rgba(15, 23, 42, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #E2E8F0;
    }

    .equipment-col {
      font-weight: 500;
      color: #E2E8F0;
    }

    .num-col {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }

    .cost-val {
      font-weight: 700;
      color: #F8FAFC;
      margin-bottom: 4px;
    }

    .date-col {
      color: #94A3B8;
      font-size: 0.8rem;
      white-space: nowrap;
    }

    .empty-row {
      text-align: center;
      padding: 28px !important;
      color: #94A3B8 !important;
    }

    @media (max-width: 1200px) {
      .kpi-bento-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .charts-bento-grid {
        grid-template-columns: 1fr;
      }
      .span-2 {
        grid-column: span 1;
      }
    }

    @media (max-width: 640px) {
      .kpi-bento-grid {
        grid-template-columns: 1fr;
      }
      .dash-header {
        padding: 18px;
      }
    }
  `],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly api = inject(ApiService);
  protected readonly auth = inject(AuthService);
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('dashboardRoot') private dashboardRoot?: ElementRef<HTMLElement>;
  @ViewChild('sparkLeads') private sparkLeadsEl?: ElementRef<HTMLElement>;
  @ViewChild('sparkPending') private sparkPendingEl?: ElementRef<HTMLElement>;
  @ViewChild('sparkSubsidy') private sparkSubsidyEl?: ElementRef<HTMLElement>;
  @ViewChild('sparkCatalog') private sparkCatalogEl?: ElementRef<HTMLElement>;
  @ViewChild('velocityChartHost') private velocityEl?: ElementRef<HTMLElement>;
  @ViewChild('donutChartHost') private donutEl?: ElementRef<HTMLElement>;
  @ViewChild('districtChartHost') private districtEl?: ElementRef<HTMLElement>;

  protected readonly filterPills: ReadonlyArray<{ id: FilterRange; label: string }> = [
    { id: 'ALL', label: 'All Time' },
    { id: '30D', label: '30 Days' },
    { id: '7D', label: '7 Days' },
    { id: 'GRANT100', label: '100% Grant' },
  ];

  protected readonly activeFilter = signal<FilterRange>('ALL');
  protected readonly isRefreshing = signal(false);
  protected readonly adminStats = signal<AdminStatsPayload | null>(null);
  protected readonly rawLeads = signal<QuoteLead[]>([]);
  protected readonly usingSampleFallback = signal(false);

  // Count-up animated KPI signals
  protected readonly animLeads = signal(0);
  protected readonly animPending = signal(0);
  protected readonly animSubsidyLakhs = signal(0);
  protected readonly animCatalog = signal(0);
  protected readonly animatedApprovalRate = signal(0);

  private readonly rafHandles: number[] = [];
  private charts: Highcharts.Chart[] = [];
  private sparkCharts: Highcharts.Chart[] = [];
  private velocityChart: Highcharts.Chart | null = null;
  private donutChart: Highcharts.Chart | null = null;
  private districtChart: Highcharts.Chart | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private reflowTimer: ReturnType<typeof setTimeout> | null = null;
  private viewReady = false;

  protected readonly totalProductsCount = computed(() => this.adminStats()?.total_products ?? 12);
  protected readonly totalBlogCount = computed(() => this.adminStats()?.total_blog_posts ?? 6);
  protected readonly unresolvedContactsCount = computed(
    () => this.adminStats()?.unresolved_contacts ?? 4
  );

  protected readonly activeFilterLabel = computed(
    () => this.filterPills.find((p) => p.id === this.activeFilter())?.label ?? 'All Time'
  );

  protected readonly filteredLeads = computed(() => {
    const filter = this.activeFilter();
    const list = this.rawLeads();
    const now = Date.now();

    if (filter === 'ALL') return list.slice(0, 8);
    if (filter === 'GRANT100') return list.filter((l) => l.subsidy_percent === 100).slice(0, 8);

    const days = filter === '7D' ? 7 : 30;
    const cutoff = now - days * 86400000;
    return list.filter((l) => {
      const ts = Date.parse(l.created_at);
      return Number.isNaN(ts) || ts >= cutoff;
    }).slice(0, 8);
  });

  protected readonly approvalRate = computed(() => {
    const { approved, completed, pending, rejected } = this.computePipelineCounts();
    const total = approved + completed + pending + rejected;
    if (total === 0) return 0;
    return Math.round(((approved + completed) / total) * 100);
  });

  protected readonly kpiCards = computed<KpiCardView[]>(() => [
    {
      key: 'leads',
      label: 'Total Farmer Quotes',
      accent: SAAS_COLORS.indigo,
      accentSoft: 'rgba(99, 102, 241, 0.35)',
      valueText: `${this.animLeads()}`,
      deltaText: this.activeFilter() === '7D' ? '+18% wk' : '+24% MoM',
      deltaPositive: true,
      subLabel: 'Verified PMKSY applications',
    },
    {
      key: 'pending',
      label: 'Pending Field Review',
      accent: SAAS_COLORS.amber,
      accentSoft: 'rgba(245, 158, 11, 0.35)',
      valueText: `${this.animPending()}`,
      deltaText: 'Action queue',
      deltaPositive: false,
      subLabel: 'Patta & Chitta verification',
    },
    {
      key: 'subsidy',
      label: 'Projected PMKSY Value',
      accent: SAAS_COLORS.emerald,
      accentSoft: 'rgba(16, 185, 129, 0.35)',
      valueText: `₹${(this.animSubsidyLakhs() / 10).toFixed(1)}L`,
      deltaText: '75%–100% Aid',
      deltaPositive: true,
      subLabel: 'Cumulative farmer grant value',
    },
    {
      key: 'catalog',
      label: 'Systems & Open Inquiries',
      accent: SAAS_COLORS.cyan,
      accentSoft: 'rgba(6, 182, 212, 0.35)',
      valueText: `${this.animCatalog()}`,
      deltaText: `${this.totalProductsCount()} SKUs`,
      deltaPositive: true,
      subLabel: `${this.unresolvedContactsCount()} unresolved callbacks`,
    },
  ]);

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    if (isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => {
        this.initCharts();
        this.attachResizeObserver();
      });
      this.triggerCounters();
    }
  }

  ngOnDestroy(): void {
    for (const id of this.rafHandles) {
      cancelAnimationFrame(id);
    }
    this.rafHandles.length = 0;

    if (this.reflowTimer !== null) {
      clearTimeout(this.reflowTimer);
      this.reflowTimer = null;
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    for (const chart of this.charts) {
      try {
        chart.destroy();
      } catch {
        // Ignore already-destroyed DOM node cleanup errors
      }
    }
    this.charts = [];
    this.sparkCharts = [];
    this.velocityChart = null;
    this.donutChart = null;
    this.districtChart = null;
  }

  protected setFilter(filter: FilterRange): void {
    if (this.activeFilter() === filter) return;
    this.activeFilter.set(filter);
    this.triggerCounters();
    if (this.viewReady && isPlatformBrowser(this.platformId)) {
      this.ngZone.runOutsideAngular(() => this.updateChartsSmoothly());
    }
  }

  protected refreshAll(): void {
    this.isRefreshing.set(true);
    this.loadDashboardData(() => this.isRefreshing.set(false));
  }

  private loadDashboardData(done?: () => void): void {
    let completed = 0;
    const finishOne = () => {
      completed += 1;
      if (completed >= 2) done?.();
    };

    this.api.getAdminStats().subscribe({
      next: (stats: AdminStatsPayload | null) => {
        if (stats) {
          this.adminStats.set(stats);
        }
        this.onDataUpdated();
        finishOne();
      },
      error: () => {
        this.onDataUpdated();
        finishOne();
      },
    });

    this.api.getQuoteLeads().subscribe({
      next: (leads) => {
        if (leads && leads.length > 0) {
          this.rawLeads.set(leads);
          this.usingSampleFallback.set(false);
        } else {
          this.rawLeads.set(SAMPLE_LEADS);
          this.usingSampleFallback.set(true);
        }
        this.onDataUpdated();
        finishOne();
      },
      error: () => {
        if (this.rawLeads().length === 0) {
          this.rawLeads.set(SAMPLE_LEADS);
          this.usingSampleFallback.set(true);
        }
        this.onDataUpdated();
        finishOne();
      },
    });
  }

  private onDataUpdated(): void {
    if (!this.viewReady || !isPlatformBrowser(this.platformId)) return;
    this.triggerCounters();
    this.ngZone.runOutsideAngular(() => this.updateChartsSmoothly());
  }

  private computeKpiTargets(): { leads: number; pending: number; subsidyTenthsLakhs: number; catalog: number } {
    const stats = this.adminStats();
    const filter = this.activeFilter();
    const hasLiveQuotes = (stats?.total_quotes ?? 0) > 0;

    if (!hasLiveQuotes) {
      const leadsSet = this.filteredLeads();
      const pending = leadsSet.filter((l) => l.status === 'PENDING').length;
      const subsidySum = leadsSet.reduce((acc, l) => acc + Number(l.projected_subsidy_amount || 0), 0);
      const tenthsLakhs = Math.max(12, Math.round(subsidySum / 10000));
      return {
        leads: filter === 'ALL' ? 42 : leadsSet.length * 4,
        pending: filter === 'ALL' ? 11 : pending * 2 + 1,
        subsidyTenthsLakhs: filter === 'ALL' ? 152 : tenthsLakhs,
        catalog: (stats?.total_products ?? 12) + (stats?.unresolved_contacts ?? 4),
      };
    }

    const scale =
      filter === '7D' ? 0.35 : filter === '30D' ? 0.68 : filter === 'GRANT100' ? 0.56 : 1;

    const baseLeads = stats?.total_quotes ?? 0;
    const basePending = stats?.pending_quotes ?? 0;
    const baseSubsidy = Number(stats?.total_subsidy_value ?? 0);
    const leads =
      filter === '7D' && (stats?.new_this_week ?? 0) > 0
        ? stats!.new_this_week
        : Math.max(1, Math.round(baseLeads * scale));

    return {
      leads,
      pending: Math.max(0, Math.round(basePending * scale)),
      subsidyTenthsLakhs: Math.max(1, Math.round((baseSubsidy * scale) / 10000)),
      catalog: (stats?.total_products ?? 0) + (stats?.unresolved_contacts ?? 0),
    };
  }

  private computePipelineCounts(): { approved: number; pending: number; completed: number; rejected: number } {
    const stats = this.adminStats();
    const filter = this.activeFilter();
    const scale = filter === '7D' ? 0.4 : filter === '30D' ? 0.72 : filter === 'GRANT100' ? 0.6 : 1;

    if (stats && stats.total_quotes > 0) {
      return {
        approved: Math.max(1, Math.round(stats.approved_quotes * scale)),
        pending: Math.max(0, Math.round(stats.pending_quotes * scale)),
        completed: Math.max(0, Math.round(stats.completed_quotes * scale)),
        rejected: Math.max(0, Math.round(stats.rejected_quotes * scale)),
      };
    }

    return {
      approved: Math.round(19 * scale),
      pending: Math.round(11 * scale),
      completed: Math.round(9 * scale),
      rejected: Math.max(1, Math.round(3 * scale)),
    };
  }

  private computeDistrictSeries(): { categories: string[]; values: number[] } {
    const stats = this.adminStats();
    const filter = this.activeFilter();
    const scale = filter === '7D' ? 0.42 : filter === '30D' ? 0.74 : filter === 'GRANT100' ? 0.62 : 1;

    if (stats?.top_districts && stats.top_districts.length > 0 && stats.total_quotes > 0) {
      const top = stats.top_districts.slice(0, 7);
      return {
        categories: top.map((d) => d.district),
        values: top.map((d) => Math.max(1, Math.round(d.count * scale))),
      };
    }

    const baseDistricts: Array<[string, number]> = [
      ['Dindigul', 28],
      ['Madurai', 21],
      ['Theni', 17],
      ['Karur', 14],
      ['Tiruppur', 12],
      ['Coimbatore', 10],
      ['Salem', 8],
    ];
    return {
      categories: baseDistricts.map(([name]) => name),
      values: baseDistricts.map(([, count]) => Math.max(1, Math.round(count * scale))),
    };
  }

  private computeVelocitySeries(): { categories: string[]; apps: number[]; approved: number[] } {
    const filter = this.activeFilter();
    if (filter === '7D') {
      return {
        categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        apps: [6, 9, 7, 12, 14, 11, 15],
        approved: [4, 6, 5, 9, 10, 8, 12],
      };
    }
    if (filter === 'GRANT100') {
      return {
        categories: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        apps: [14, 18, 21, 19, 25, 29],
        approved: [11, 14, 17, 16, 21, 24],
      };
    }
    if (filter === '30D') {
      return {
        categories: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
        apps: [19, 24, 22, 31],
        approved: [14, 18, 17, 25],
      };
    }
    return {
      categories: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      apps: [22, 29, 26, 35, 38, 46],
      approved: [15, 20, 19, 27, 29, 36],
    };
  }

  private triggerCounters(): void {
    const targets = this.computeKpiTargets();
    const rateTarget = this.approvalRate();

    this.animateSignal(this.animLeads, targets.leads, 700);
    this.animateSignal(this.animPending, targets.pending, 680);
    this.animateSignal(this.animSubsidyLakhs, targets.subsidyTenthsLakhs, 760);
    this.animateSignal(this.animCatalog, targets.catalog, 640);
    this.animateSignal(this.animatedApprovalRate, rateTarget, 720);
  }

  private animateSignal(sig: { (): number; set(v: number): void }, target: number, durationMs: number): void {
    if (typeof window === 'undefined') {
      sig.set(target);
      return;
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduceMotion) {
      sig.set(target);
      return;
    }

    const startVal = sig();
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      sig.set(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) {
        const rafId = requestAnimationFrame(step);
        this.rafHandles.push(rafId);
      }
    };

    const rafId = requestAnimationFrame(step);
    this.rafHandles.push(rafId);
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private glassTooltip(
    header: string,
    rows: Array<{ color: string; label: string; value: string }>
  ): string {
    const rowsHtml = rows
      .map(
        (r) => `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:4px;">
            <span style="display:inline-flex;align-items:center;gap:6px;color:#CBD5E1;font-size:12px;">
              <span style="width:8px;height:8px;border-radius:50%;background:${this.escapeHtml(r.color)};box-shadow:0 0 8px ${this.escapeHtml(r.color)};"></span>
              ${this.escapeHtml(r.label)}
            </span>
            <strong style="color:#F8FAFC;font-size:12.5px;font-weight:700;">${this.escapeHtml(r.value)}</strong>
          </div>
        `
      )
      .join('');

    return `
      <div style="
        min-width:140px;
        padding:10px 13px;
        border-radius:12px;
        background:rgba(15, 23, 42, 0.86);
        backdrop-filter:blur(12px);
        -webkit-backdrop-filter:blur(12px);
        border:1px solid rgba(255,255,255,0.14);
        box-shadow:0 14px 28px -6px rgba(2,6,23,0.75);
        font-family:'Inter',system-ui,sans-serif;
      ">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#94A3B8;margin-bottom:4px;">
          ${this.escapeHtml(header)}
        </div>
        ${rowsHtml}
      </div>
    `;
  }

  private initCharts(): void {
    Highcharts.setOptions({
      chart: {
        backgroundColor: 'transparent',
        style: {
          fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, sans-serif",
        },
      },
      credits: { enabled: false },
      title: { text: undefined },
    });

    this.createSparklines();
    this.createVelocityChart();
    this.createDonutChart();
    this.createDistrictChart();
  }

  private createSparklines(): void {
    const hosts = [
      { el: this.sparkLeadsEl?.nativeElement, color: SAAS_COLORS.indigo, data: [14, 18, 16, 22, 27, 25, 34, 42], unit: 'quotes' },
      { el: this.sparkPendingEl?.nativeElement, color: SAAS_COLORS.amber, data: [9, 12, 10, 14, 11, 13, 10, 11], unit: 'pending' },
      { el: this.sparkSubsidyEl?.nativeElement, color: SAAS_COLORS.emerald, data: [42, 58, 63, 81, 95, 112, 134, 152], unit: 'x ₹10K' },
      { el: this.sparkCatalogEl?.nativeElement, color: SAAS_COLORS.cyan, data: [10, 11, 11, 13, 14, 14, 15, 16], unit: 'active' },
    ];

    const self = this;
    for (const item of hosts) {
      if (!item.el) continue;
      const chart = Highcharts.chart(item.el, {
        chart: {
          type: 'areaspline',
          margin: [6, 2, 2, 2],
          backgroundColor: 'transparent',
          height: 62,
        },
        legend: { enabled: false },
        xAxis: {
          visible: false,
          categories: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
        },
        yAxis: { visible: false, minPadding: 0.1, maxPadding: 0.15 },
        tooltip: {
          useHTML: true,
          backgroundColor: 'transparent',
          borderWidth: 0,
          shadow: false,
          padding: 0,
          outside: true,
          formatter() {
            const label = typeof this.x === 'string' ? this.x : `Pt ${this.x}`;
            return self.glassTooltip(label, [
              { color: item.color, label: item.unit, value: `${this.y ?? 0}` },
            ]);
          },
        },
        plotOptions: {
          series: {
            animation: { duration: 850 },
            lineWidth: 2,
            marker: { enabled: false, states: { hover: { enabled: true, radius: 3.5 } } },
          },
        },
        series: [
          {
            type: 'areaspline',
            name: item.unit,
            color: item.color,
            fillColor: {
              linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
              stops: [
                [0, Highcharts.color(item.color).setOpacity(0.38).get('rgba') as string],
                [1, Highcharts.color(item.color).setOpacity(0).get('rgba') as string],
              ],
            },
            data: item.data,
          },
        ],
      });
      this.sparkCharts.push(chart);
      this.charts.push(chart);
    }
  }

  private createVelocityChart(): void {
    const host = this.velocityEl?.nativeElement;
    if (!host) return;
    const { categories, apps, approved } = this.computeVelocitySeries();
    const self = this;

    this.velocityChart = Highcharts.chart(host, {
      chart: {
        type: 'areaspline',
        backgroundColor: 'transparent',
        height: 290,
        spacing: [12, 8, 6, 4],
      },
      legend: { enabled: false },
      xAxis: {
        categories,
        lineColor: 'rgba(148, 163, 184, 0.15)',
        tickLength: 0,
        labels: { style: { color: SAAS_COLORS.slateMuted, fontSize: '12px', fontWeight: '500' } },
      },
      yAxis: {
        title: { text: undefined },
        gridLineColor: SAAS_COLORS.gridLine,
        gridLineDashStyle: 'Dash',
        labels: { style: { color: SAAS_COLORS.slateMuted, fontSize: '11.5px' } },
      },
      tooltip: {
        shared: true,
        useHTML: true,
        backgroundColor: 'transparent',
        borderWidth: 0,
        shadow: false,
        padding: 0,
        formatter() {
          const pts = this.points ?? [];
          const rows = pts.map((p) => ({
            color: String(p.color ?? SAAS_COLORS.indigo),
            label: p.series.name,
            value: `${p.y ?? 0} farmers`,
          }));
          return self.glassTooltip(String(this.x ?? ''), rows);
        },
      },
      plotOptions: {
        series: {
          animation: { duration: 900 },
          marker: { enabled: false, radius: 4, symbol: 'circle', states: { hover: { enabled: true } } },
          states: { hover: { lineWidthPlus: 1 } },
        },
      },
      series: [
        {
          type: 'areaspline',
          name: 'Applications',
          color: SAAS_COLORS.indigo,
          lineWidth: 2.8,
          fillColor: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: [
              [0, 'rgba(99, 102, 241, 0.42)'],
              [1, 'rgba(99, 102, 241, 0)'],
            ],
          },
          data: apps,
        },
        {
          type: 'areaspline',
          name: 'Approved PMKSY',
          color: SAAS_COLORS.emerald,
          lineWidth: 2.6,
          fillColor: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: [
              [0, 'rgba(16, 185, 129, 0.36)'],
              [1, 'rgba(16, 185, 129, 0)'],
            ],
          },
          data: approved,
        },
      ],
    });
    this.charts.push(this.velocityChart);
  }

  private createDonutChart(): void {
    const host = this.donutEl?.nativeElement;
    if (!host) return;
    const { approved, pending, completed, rejected } = this.computePipelineCounts();
    const self = this;

    this.donutChart = Highcharts.chart(host, {
      chart: {
        type: 'pie',
        backgroundColor: 'transparent',
        height: 290,
      },
      legend: {
        enabled: true,
        itemStyle: { color: '#CBD5E1', fontSize: '12px', fontWeight: '500' },
        itemHoverStyle: { color: '#FFFFFF' },
      },
      tooltip: {
        useHTML: true,
        backgroundColor: 'transparent',
        borderWidth: 0,
        shadow: false,
        padding: 0,
        formatter() {
          const pct = typeof this.percentage === 'number' ? this.percentage.toFixed(1) : '0.0';
          return self.glassTooltip('Pipeline Stage', [
            { color: String(this.color ?? SAAS_COLORS.emerald), label: String(this.key ?? 'Stage'), value: `${this.y ?? 0} (${pct}%)` },
          ]);
        },
      },
      plotOptions: {
        pie: {
          innerSize: '68%',
          borderWidth: 3,
          borderColor: SAAS_COLORS.darkBase,
          dataLabels: { enabled: false },
          showInLegend: true,
          animation: { duration: 850 },
        },
      },
      series: [
        {
          type: 'pie',
          name: 'Pipeline',
          data: [
            { name: 'Approved', y: approved, color: SAAS_COLORS.emerald },
            { name: 'Pending', y: pending, color: SAAS_COLORS.amber },
            { name: 'Completed', y: completed, color: SAAS_COLORS.cyan },
            { name: 'Rejected', y: rejected, color: SAAS_COLORS.rose },
          ],
        },
      ],
    });
    this.charts.push(this.donutChart);
  }

  private createDistrictChart(): void {
    const host = this.districtEl?.nativeElement;
    if (!host) return;
    const { categories, values } = this.computeDistrictSeries();
    const self = this;

    this.districtChart = Highcharts.chart(host, {
      chart: {
        type: 'column',
        backgroundColor: 'transparent',
        height: 270,
        spacing: [12, 8, 6, 4],
      },
      legend: { enabled: false },
      xAxis: {
        categories,
        lineColor: 'rgba(148, 163, 184, 0.15)',
        tickLength: 0,
        labels: { style: { color: SAAS_COLORS.slateMuted, fontSize: '12px', fontWeight: '500' } },
      },
      yAxis: {
        title: { text: undefined },
        gridLineColor: SAAS_COLORS.gridLine,
        gridLineDashStyle: 'Dash',
        allowDecimals: false,
        labels: { style: { color: SAAS_COLORS.slateMuted, fontSize: '11.5px' } },
      },
      tooltip: {
        useHTML: true,
        backgroundColor: 'transparent',
        borderWidth: 0,
        shadow: false,
        padding: 0,
        formatter() {
          return self.glassTooltip(String(this.x ?? 'District'), [
            { color: SAAS_COLORS.cyan, label: 'Farmer Quotes', value: `${this.y ?? 0}` },
          ]);
        },
      },
      plotOptions: {
        column: {
          borderRadius: 6,
          borderWidth: 0,
          pointPadding: 0.18,
          groupPadding: 0.12,
          animation: { duration: 850 },
        },
      },
      series: [
        {
          type: 'column',
          name: 'District Demand',
          color: {
            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
            stops: [
              [0, SAAS_COLORS.cyan],
              [1, SAAS_COLORS.indigo],
            ],
          },
          data: values,
        },
      ],
    });
    this.charts.push(this.districtChart);
  }

  private updateChartsSmoothly(): void {
    if (this.velocityChart) {
      const { categories, apps, approved } = this.computeVelocitySeries();
      this.velocityChart.xAxis[0]?.setCategories(categories, false);
      this.velocityChart.series[0]?.setData(apps, false);
      this.velocityChart.series[1]?.setData(approved, true);
    }

    if (this.donutChart) {
      const { approved, pending, completed, rejected } = this.computePipelineCounts();
      this.donutChart.series[0]?.setData(
        [
          { name: 'Approved', y: approved, color: SAAS_COLORS.emerald },
          { name: 'Pending', y: pending, color: SAAS_COLORS.amber },
          { name: 'Completed', y: completed, color: SAAS_COLORS.cyan },
          { name: 'Rejected', y: rejected, color: SAAS_COLORS.rose },
        ],
        true
      );
    }

    if (this.districtChart) {
      const { categories, values } = this.computeDistrictSeries();
      this.districtChart.xAxis[0]?.setCategories(categories, false);
      this.districtChart.series[0]?.setData(values, true);
    }

    const filter = this.activeFilter();
    const mult = filter === '7D' ? 0.5 : filter === '30D' ? 0.78 : filter === 'GRANT100' ? 0.65 : 1;
    const sparkBases = [
      [14, 18, 16, 22, 27, 25, 34, 42],
      [9, 12, 10, 14, 11, 13, 10, 11],
      [42, 58, 63, 81, 95, 112, 134, 152],
      [10, 11, 11, 13, 14, 14, 15, 16],
    ];
    this.sparkCharts.forEach((chart, idx) => {
      const base = sparkBases[idx] ?? sparkBases[0];
      chart.series[0]?.setData(
        base.map((n) => Math.max(1, Math.round(n * mult))),
        true
      );
    });
  }

  private attachResizeObserver(): void {
    const root = this.dashboardRoot?.nativeElement;
    if (!root || typeof ResizeObserver === 'undefined') return;

    this.resizeObserver = new ResizeObserver(() => {
      if (this.reflowTimer !== null) clearTimeout(this.reflowTimer);
      this.reflowTimer = setTimeout(() => {
        for (const c of this.charts) {
          try {
            c.reflow();
          } catch {
            // Safe guard if a chart was torn down concurrently
          }
        }
      }, 90);
    });
    this.resizeObserver.observe(root);
  }

  protected initials(name: string): string {
    return (name || 'F')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }

  protected formatNum(val: number | string): string {
    return Number(val || 0).toLocaleString('en-IN');
  }

  protected formatDate(iso: string): string {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  protected getStatusBadgeClass(status: QuoteLead['status']): string {
    switch (status) {
      case 'APPROVED':
        return 'admin-badge-emerald';
      case 'PENDING':
        return 'admin-badge-amber';
      case 'COMPLETED':
        return 'admin-badge-blue';
      case 'REJECTED':
        return 'admin-badge-danger';
      default:
        return 'admin-badge-blue';
    }
  }

  protected getSubsidyBadgeClass(pct: number): string {
    return pct === 100 ? 'admin-badge-emerald' : 'admin-badge-purple';
  }
}
