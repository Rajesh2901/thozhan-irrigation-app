import { Component, inject, signal, OnInit, OnDestroy, NgZone } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Meta } from '@angular/platform-browser';
import { AuthService } from '../../core/services/auth.service';

const ADMIN_NAV = [
  { path: '/admin/dashboard', label: 'Analytics Hub',     icon: 'fa-gauge-high' },
  { path: '/admin/leads',     label: 'Quote Leads',       icon: 'fa-users-gear' },
  { path: '/admin/products',  label: 'Equipment Catalog', icon: 'fa-boxes-stacked' },
  { path: '/admin/blog',      label: 'Blog & Articles',   icon: 'fa-newspaper' },
];

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  template: `
  <div class="admin-shell" [class.sidebar-collapsed]="sidebarCollapsed()">

    <!-- ── Mobile Backdrop Overlay ── -->
    @if (mobileMenuOpen()) {
      <div class="mobile-backdrop" (click)="closeMobileMenu()"></div>
    }

    <!-- ── Collapsible SaaS Sidebar ── -->
    <aside class="admin-sidebar" [class.mobile-open]="mobileMenuOpen()" aria-label="Admin sidebar">
      <div class="admin-sidebar-top">

        <!-- Brand & Collapse Toggle -->
        <div class="admin-brand-row">
          <div class="admin-brand-card" [title]="sidebarCollapsed() ? 'Thozhan Enterprise Portal' : ''">
            <div class="brand-logo-wrap">
              <img src="logo.png" alt="Thozhan Logo" class="brand-logo-img" />
            </div>
            @if (!sidebarCollapsed()) {
              <div class="brand-meta">
                <span class="brand-title">Thozhan</span>
                <span class="brand-sub">SaaS Command</span>
              </div>
            }
          </div>

          <button
            type="button"
            class="collapse-rail-btn"
            (click)="toggleCollapse()"
            [attr.aria-label]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
            [title]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'">
            <i class="fa-solid" [class.fa-angles-left]="!sidebarCollapsed()" [class.fa-angles-right]="sidebarCollapsed()"></i>
          </button>
        </div>

        <!-- Security Badge Strip -->
        @if (!sidebarCollapsed()) {
          <div class="admin-badge-strip">
            <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
            <span>{{ auth.isSuperuser() ? 'Superadmin Verified' : 'JWT Session Active' }}</span>
          </div>
        }

        <!-- User Info Card -->
        <div class="admin-user-info" [title]="auth.username() || 'Administrator'">
          <div class="user-avatar">
            <i class="fa-solid fa-user-shield" aria-hidden="true"></i>
          </div>
          @if (!sidebarCollapsed()) {
            <div class="user-details">
              <p class="user-name">{{ auth.username() || 'Administrator' }}</p>
              <p class="user-role">
                <span class="role-dot"></span>
                {{ auth.isSuperuser() ? 'Full Superadmin' : 'System Manager' }}
              </p>
            </div>
          }
        </div>

        @if (!sidebarCollapsed()) {
          <div class="nav-section-label">Workspace</div>
        }

        <nav class="admin-nav" aria-label="Admin Navigation">
          @for (item of navItems; track item.path) {
            <a [routerLink]="item.path"
               routerLinkActive="active"
               (click)="closeMobileMenu()"
               [title]="sidebarCollapsed() ? item.label : ''"
               class="admin-nav-item">
              <div class="nav-icon-box">
                <i class="fa-solid {{ item.icon }}" aria-hidden="true"></i>
              </div>
              @if (!sidebarCollapsed()) {
                <span class="nav-label">{{ item.label }}</span>
                <i class="fa-solid fa-chevron-right nav-arrow" aria-hidden="true"></i>
              }
            </a>
          }
        </nav>
      </div>

      <div class="admin-sidebar-bottom">
        <button
          type="button"
          class="admin-nav-item secondary"
          (click)="openPwModal()"
          [title]="sidebarCollapsed() ? 'Change Password' : ''">
          <div class="nav-icon-box">
            <i class="fa-solid fa-key" aria-hidden="true"></i>
          </div>
          @if (!sidebarCollapsed()) {
            <span>Rotate Password</span>
          }
        </button>

        <a routerLink="/" class="admin-nav-item secondary" [title]="sidebarCollapsed() ? 'Public Website' : ''">
          <div class="nav-icon-box">
            <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
          </div>
          @if (!sidebarCollapsed()) {
            <span>Public Website</span>
          }
        </a>

        <button
          type="button"
          class="admin-nav-item logout-btn"
          (click)="logout()"
          [title]="sidebarCollapsed() ? 'Sign Out' : ''">
          <div class="nav-icon-box">
            <i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
          </div>
          @if (!sidebarCollapsed()) {
            <span>End Session</span>
          }
        </button>
      </div>
    </aside>

    <!-- ── Main Administrative Canvas ── -->
    <div class="admin-content">

      <!-- Glassmorphic Topbar -->
      <header class="admin-topbar">
        <div class="topbar-left">
          <button type="button" class="mobile-toggle-btn" (click)="toggleMobileMenu()" aria-label="Toggle navigation menu">
            <i class="fa-solid fa-bars"></i>
          </button>
          <div>
            <div class="topbar-title">Thozhan Intelligence &amp; Operations</div>
            <div class="topbar-sub">Secured Telemetry · Tamil Nadu Micro-Irrigation Suite</div>
          </div>
        </div>

        <div class="topbar-right">
          <div class="sys-health-chip" title="Authenticated JWT Session">
            <span class="pulse-indicator"></span>
            <span>JWT Verified</span>
          </div>

          @if (auth.isSuperuser()) {
            <a href="http://127.0.0.1:8000/admin/" target="_blank" rel="noopener noreferrer" class="django-link-btn" title="Open Django Superuser Database Console">
              <i class="fa-solid fa-users-cog" aria-hidden="true"></i>
              <span>Users &amp; DB</span>
            </a>
          }
        </div>
      </header>

      <!-- Page Content Outlet -->
      <main class="admin-main">
        <router-outlet />
      </main>
    </div>

    <!-- ── Change Password Modal ── -->
    @if (pwModalOpen()) {
      <div class="modal-backdrop" (click)="closePwModal()">
        <div class="pw-modal-card" (click)="$event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="pw-modal-title">
          <div class="pw-modal-header">
            <div>
              <h2 id="pw-modal-title"><i class="fa-solid fa-key" aria-hidden="true"></i> Update Admin Password</h2>
              <p>Rotate credentials for <strong>{{ auth.username() }}</strong></p>
            </div>
            <button type="button" class="pw-close-btn" (click)="closePwModal()" aria-label="Close modal">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>

          <form (ngSubmit)="submitPasswordChange()" class="pw-form">
            <div class="pw-field">
              <label for="cur-pw">Current Password</label>
              <input id="cur-pw" type="password" [(ngModel)]="currentPw" name="currentPw" required autocomplete="current-password" />
            </div>
            <div class="pw-field">
              <label for="new-pw">New Strong Password (min 8 chars)</label>
              <input id="new-pw" type="password" [(ngModel)]="newPw" name="newPw" required minlength="8" autocomplete="new-password" />
            </div>
            <div class="pw-field">
              <label for="conf-pw">Confirm New Password</label>
              <input id="conf-pw" type="password" [(ngModel)]="confirmPw" name="confirmPw" required minlength="8" autocomplete="new-password" />
            </div>

            @if (pwError()) {
              <div class="pw-alert error"><i class="fa-solid fa-circle-xmark"></i> {{ pwError() }}</div>
            }
            @if (pwSuccess()) {
              <div class="pw-alert success"><i class="fa-solid fa-circle-check"></i> {{ pwSuccess() }}</div>
            }

            <div class="pw-actions">
              <button type="button" class="pw-btn-cancel" (click)="closePwModal()">Cancel</button>
              <button type="submit" class="pw-btn-save" [disabled]="pwSaving()">
                {{ pwSaving() ? 'Updating...' : 'Save Password' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  </div>
  `,
  styles: [`
  :host {
    display: block;
    --side-w: 264px;
    --saas-bg: #0F172A;
    --saas-surface: rgba(30, 41, 59, 0.78);
    --saas-border: rgba(255, 255, 255, 0.08);
    --saas-indigo: #6366F1;
    --saas-cyan: #06B6D4;
    --saas-emerald: #10B981;
    --saas-amber: #F59E0B;
    --saas-rose: #F43F5E;
  }

  .admin-shell {
    display: flex;
    min-height: 100vh;
    background:
      radial-gradient(circle at 82% 8%, rgba(99, 102, 241, 0.14) 0%, transparent 42%),
      radial-gradient(circle at 15% 85%, rgba(6, 182, 212, 0.1) 0%, transparent 45%),
      #0F172A;
    color: #F8FAFC;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    position: relative;
  }

  .admin-shell.sidebar-collapsed {
    --side-w: 82px;
  }

  /* ── Sidebar ── */
  .admin-sidebar {
    width: var(--side-w);
    background: rgba(15, 23, 42, 0.92);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border-right: 1px solid var(--saas-border);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: sticky;
    top: 0;
    height: 100vh;
    flex-shrink: 0;
    z-index: 100;
    transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .admin-sidebar-top {
    padding: 1.1rem 0.9rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
    flex: 1;
    overflow-y: auto;
  }

  .admin-sidebar-bottom {
    padding: 0.9rem;
    border-top: 1px solid var(--saas-border);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    background: rgba(10, 16, 30, 0.65);
  }

  .admin-brand-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .admin-brand-card {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.65rem 0.75rem;
    background: var(--saas-surface);
    border: 1px solid var(--saas-border);
    border-radius: 12px;
  }

  .sidebar-collapsed .admin-brand-row {
    flex-direction: column;
  }
  .sidebar-collapsed .admin-brand-card {
    justify-content: center;
    padding: 0.55rem;
  }

  .brand-logo-wrap {
    width: 34px;
    height: 34px;
    background: #FFFFFF;
    border-radius: 8px;
    padding: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .brand-logo-img { max-height: 100%; object-fit: contain; }

  .brand-meta { display: flex; flex-direction: column; min-width: 0; }
  .brand-title { font-size: 0.92rem; font-weight: 800; color: #FFFFFF; line-height: 1.2; }
  .brand-sub { font-size: 0.62rem; color: #38BDF8; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; }

  .collapse-rail-btn {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: rgba(30, 41, 59, 0.9);
    border: 1px solid var(--saas-border);
    color: #94A3B8;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex-shrink: 0;
    transition: all 0.18s ease;
  }
  .collapse-rail-btn:hover {
    color: #FFFFFF;
    border-color: rgba(99, 102, 241, 0.5);
    background: rgba(99, 102, 241, 0.2);
  }

  .admin-badge-strip {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.25);
    color: #34D399;
    font-size: 0.68rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 0.45rem 0.75rem;
    border-radius: 8px;
  }

  .admin-user-info {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    padding: 0.68rem 0.75rem;
    background: var(--saas-surface);
    border: 1px solid var(--saas-border);
    border-radius: 10px;
  }
  .sidebar-collapsed .admin-user-info {
    justify-content: center;
    padding: 0.55rem;
  }

  .user-avatar {
    width: 34px;
    height: 34px;
    background: linear-gradient(135deg, #6366F1, #06B6D4);
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #FFFFFF;
    font-size: 0.85rem;
    flex-shrink: 0;
  }

  .user-details { display: flex; flex-direction: column; min-width: 0; }
  .user-name { font-size: 0.82rem; font-weight: 700; color: #FFFFFF; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .user-role { font-size: 0.68rem; color: #94A3B8; display: flex; align-items: center; gap: 0.35rem; }
  .role-dot { width: 6px; height: 6px; background: #10B981; border-radius: 50%; box-shadow: 0 0 6px #10B981; }

  .nav-section-label {
    font-size: 0.64rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    color: #64748B;
    padding: 0.25rem 0.5rem 0;
  }

  .admin-nav { display: flex; flex-direction: column; gap: 0.3rem; }

  .admin-nav-item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.62rem 0.72rem;
    border-radius: 10px;
    font-size: 0.82rem;
    font-weight: 600;
    color: #94A3B8;
    text-decoration: none;
    transition: transform 0.18s ease, background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
    border: 1px solid transparent;
    background: transparent;
    width: 100%;
    cursor: pointer;
  }
  .sidebar-collapsed .admin-nav-item {
    justify-content: center;
    padding: 0.6rem;
  }

  .nav-icon-box {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    background: rgba(255, 255, 255, 0.04);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    color: #94A3B8;
    flex-shrink: 0;
    transition: all 0.18s ease;
  }

  .nav-arrow {
    margin-left: auto;
    font-size: 0.65rem;
    opacity: 0;
    transform: translateX(-4px);
    transition: all 0.18s ease;
  }

  .admin-nav-item:hover {
    color: #FFFFFF;
    background: rgba(30, 41, 59, 0.9);
    border-color: rgba(255, 255, 255, 0.08);
    transform: translateY(-1px);
  }
  .admin-nav-item:hover .nav-icon-box { color: #38BDF8; background: rgba(6, 182, 212, 0.14); }
  .admin-nav-item:hover .nav-arrow { opacity: 1; transform: translateX(0); }

  .admin-nav-item.active {
    background: linear-gradient(135deg, #6366F1 0%, #06B6D4 100%);
    color: #FFFFFF;
    font-weight: 700;
    box-shadow: 0 6px 20px rgba(99, 102, 241, 0.32);
  }
  .admin-nav-item.active .nav-icon-box { background: rgba(15, 23, 42, 0.28); color: #FFFFFF; }
  .admin-nav-item.active .nav-arrow { opacity: 1; transform: translateX(0); color: #FFFFFF; }

  .admin-nav-item.secondary:hover { color: #38BDF8; background: rgba(6, 182, 212, 0.1); }
  .admin-nav-item.logout-btn { color: #FB7185; }
  .admin-nav-item.logout-btn:hover { background: rgba(244, 63, 94, 0.14); color: #FDA4AF; }

  /* ── Content Canvas ── */
  .admin-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
    position: relative;
  }

  .admin-topbar {
    background: rgba(15, 23, 42, 0.84);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--saas-border);
    padding: 0.85rem 1.75rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 50;
  }

  .topbar-left { display: flex; align-items: center; gap: 1rem; }
  .mobile-toggle-btn {
    display: none;
    width: 38px;
    height: 38px;
    border-radius: 9px;
    background: var(--saas-surface);
    border: 1px solid var(--saas-border);
    color: #E2E8F0;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .topbar-title { color: #FFFFFF; font-size: 0.95rem; font-weight: 800; letter-spacing: -0.01em; }
  .topbar-sub { color: #94A3B8; font-size: 0.72rem; }

  .topbar-right { display: flex; align-items: center; gap: 0.75rem; }

  .sys-health-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.25);
    padding: 0.38rem 0.8rem;
    border-radius: 9999px;
    font-size: 0.72rem;
    color: #34D399;
    font-weight: 700;
  }
  .pulse-indicator {
    width: 7px;
    height: 7px;
    background: #10B981;
    border-radius: 50%;
    box-shadow: 0 0 8px #10B981;
    animation: healthPulse 2s infinite ease-in-out;
  }
  @keyframes healthPulse {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.3); opacity: 0.7; }
  }

  .django-link-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    background: rgba(245, 158, 11, 0.12);
    border: 1px solid rgba(245, 158, 11, 0.28);
    color: #FBBF24;
    font-size: 0.72rem;
    font-weight: 700;
    padding: 0.42rem 0.85rem;
    border-radius: 8px;
    text-decoration: none;
    transition: all 0.18s ease;
  }
  .django-link-btn:hover {
    background: rgba(245, 158, 11, 0.22);
    transform: translateY(-1px);
  }

  .admin-main {
    flex: 1;
    overflow-y: auto;
    padding: 1.5rem 1.75rem 2.5rem;
    max-width: 1600px;
    width: 100%;
    margin: 0 auto;
  }

  /* ── Password Modal ── */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(2, 6, 23, 0.72);
    backdrop-filter: blur(8px);
    display: grid;
    place-items: center;
    z-index: 500;
    padding: 1rem;
  }
  .pw-modal-card {
    width: 100%;
    max-width: 420px;
    background: #1E293B;
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 16px;
    padding: 1.5rem;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.65);
  }
  .pw-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 1.25rem;
  }
  .pw-modal-header h2 { font-size: 1.05rem; font-weight: 800; color: #FFFFFF; display: flex; align-items: center; gap: 0.5rem; }
  .pw-modal-header h2 i { color: #06B6D4; }
  .pw-modal-header p { font-size: 0.78rem; color: #94A3B8; margin-top: 0.2rem; }
  .pw-close-btn {
    background: transparent;
    border: 1px solid var(--saas-border);
    color: #94A3B8;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    cursor: pointer;
  }
  .pw-form { display: flex; flex-direction: column; gap: 0.9rem; }
  .pw-field label { display: block; font-size: 0.78rem; font-weight: 600; color: #CBD5E1; margin-bottom: 0.35rem; }
  .pw-field input {
    width: 100%;
    height: 42px;
    padding: 0 0.85rem;
    border-radius: 9px;
    background: #0F172A;
    border: 1px solid var(--saas-border);
    color: #FFFFFF;
    font-size: 0.88rem;
  }
  .pw-field input:focus { outline: none; border-color: #6366F1; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25); }
  .pw-alert {
    padding: 0.65rem 0.85rem;
    border-radius: 8px;
    font-size: 0.78rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.45rem;
  }
  .pw-alert.error { background: rgba(244, 63, 94, 0.14); border: 1px solid rgba(244, 63, 94, 0.35); color: #FDA4AF; }
  .pw-alert.success { background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.35); color: #6EE7B7; }
  .pw-actions { display: flex; justify-content: flex-end; gap: 0.65rem; margin-top: 0.35rem; }
  .pw-btn-cancel {
    padding: 0.55rem 1rem;
    border-radius: 8px;
    background: transparent;
    border: 1px solid var(--saas-border);
    color: #CBD5E1;
    cursor: pointer;
    font-weight: 600;
  }
  .pw-btn-save {
    padding: 0.55rem 1.1rem;
    border-radius: 8px;
    background: linear-gradient(135deg, #6366F1, #06B6D4);
    border: none;
    color: #FFFFFF;
    cursor: pointer;
    font-weight: 700;
  }

  .mobile-backdrop { display: none; }

  @media (max-width: 900px) {
    .mobile-toggle-btn { display: flex; }
    .collapse-rail-btn { display: none; }
    .admin-shell.sidebar-collapsed { --side-w: 264px; }
    .admin-sidebar {
      position: fixed;
      left: 0; top: 0; bottom: 0;
      transform: translateX(-100%);
      box-shadow: 0 0 40px rgba(0, 0, 0, 0.75);
    }
    .admin-sidebar.mobile-open { transform: translateX(0); }
    .mobile-backdrop {
      display: block;
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.7);
      backdrop-filter: blur(4px);
      z-index: 90;
    }
    .admin-topbar { padding: 0.75rem 1rem; }
    .admin-main { padding: 1.25rem 1rem; }
    .topbar-sub { display: none; }
  }
  `]
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  router = inject(Router);
  private meta = inject(Meta);
  private ngZone = inject(NgZone);

  navItems = ADMIN_NAV;
  mobileMenuOpen = signal(false);
  sidebarCollapsed = signal(false);

  pwModalOpen = signal(false);
  pwSaving = signal(false);
  pwError = signal('');
  pwSuccess = signal('');
  currentPw = '';
  newPw = '';
  confirmPw = '';

  private idleTimer: number | null = null;
  private readonly IDLE_TIMEOUT_MS = 30 * 60 * 1000;

  ngOnInit(): void {
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
    this.auth.verifySession().subscribe({ error: () => {} });
    this.setupIdleGuard();
  }

  toggleCollapse(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  openPwModal(): void {
    this.currentPw = '';
    this.newPw = '';
    this.confirmPw = '';
    this.pwError.set('');
    this.pwSuccess.set('');
    this.pwModalOpen.set(true);
  }

  closePwModal(): void {
    this.pwModalOpen.set(false);
  }

  submitPasswordChange(): void {
    this.pwError.set('');
    this.pwSuccess.set('');

    if (this.newPw.length < 8) {
      this.pwError.set('New password must be at least 8 characters.');
      return;
    }
    if (this.newPw !== this.confirmPw) {
      this.pwError.set('New password and confirmation do not match.');
      return;
    }

    this.pwSaving.set(true);
    this.auth.changePassword(this.currentPw, this.newPw).subscribe({
      next: () => {
        this.pwSaving.set(false);
        this.pwSuccess.set('Password updated cleanly.');
        setTimeout(() => this.closePwModal(), 1200);
      },
      error: (err) => {
        this.pwSaving.set(false);
        this.pwError.set(err?.error?.detail || 'Could not update password.');
      }
    });
  }

  logout(): void {
    this.auth.logout();
  }

  private resetIdleTimer = (): void => {
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      this.ngZone.run(() => this.auth.logout());
    }, this.IDLE_TIMEOUT_MS);
  };

  private setupIdleGuard(): void {
    this.ngZone.runOutsideAngular(() => {
      this.resetIdleTimer();
      window.addEventListener('pointerdown', this.resetIdleTimer, { passive: true });
      window.addEventListener('keydown', this.resetIdleTimer, { passive: true });
    });
  }

  ngOnDestroy(): void {
    this.meta.removeTag("name='robots'");
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerdown', this.resetIdleTimer);
      window.removeEventListener('keydown', this.resetIdleTimer);
    }
  }
}
