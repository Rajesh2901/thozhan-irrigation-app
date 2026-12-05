import {
  Component,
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

type IrrigationMode = 'drip' | 'sprinkler' | 'raingun' | 'solar';

interface ModeMeta {
  id: IrrigationMode;
  label: string;
  tamil: string;
  icon: string;
  waterSaved: string;
  uniformity: string;
  pressure: string;
  crops: string;
  hardware: string;
  subsidy: string;
  caption: string;
}

interface DropParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  radius: number;
  isMist?: boolean;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

@Component({
  selector: 'app-irrigation-hero-canvas',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="hydro-stage" [class.is-reduced]="reducedMotion()">
      <!-- Mode Selector Bar -->
      <div class="mode-switcher" role="tablist" aria-label="Interactive irrigation animation modes">
        @for (m of modes; track m.id) {
          <button
            type="button"
            role="tab"
            class="mode-chip"
            [class.active]="activeMode() === m.id"
            [attr.aria-selected]="activeMode() === m.id"
            (click)="selectMode(m.id)">
            <i [class]="'fa-solid ' + m.icon" aria-hidden="true"></i>
            <span>{{ m.label }}</span>
          </button>
        }
      </div>

      <!-- Live Canvas Field Visualization -->
      <div class="canvas-shell">
        <canvas #heroCanvas class="hydro-canvas" aria-hidden="true"></canvas>

        <!-- Floating Live Telemetry Pills -->
        <div class="telemetry-bar" aria-live="polite">
          <div class="tele-pill">
            <span class="tele-k">Mode</span>
            <span class="tele-v">{{ currentMeta().tamil }}</span>
          </div>
          <div class="tele-pill">
            <span class="tele-k">Water Saved</span>
            <span class="tele-v accent-cyan">{{ currentMeta().waterSaved }}</span>
          </div>
          <div class="tele-pill">
            <span class="tele-k">Uniformity</span>
            <span class="tele-v accent-amber">{{ currentMeta().uniformity }}</span>
          </div>
          <div class="tele-pill">
            <span class="tele-k">Pressure</span>
            <span class="tele-v">{{ currentMeta().pressure }}</span>
          </div>
        </div>
      </div>

      <!-- Service Spec Summary Strip -->
      <div class="service-detail-strip">
        <div class="detail-item">
          <span class="detail-k"><i class="fa-solid fa-seedling" aria-hidden="true"></i> Best Crops</span>
          <span class="detail-v">{{ currentMeta().crops }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-k"><i class="fa-solid fa-gears" aria-hidden="true"></i> System Kit</span>
          <span class="detail-v">{{ currentMeta().hardware }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-k"><i class="fa-solid fa-landmark" aria-hidden="true"></i> Govt. Subsidy</span>
          <span class="detail-v detail-amber">{{ currentMeta().subsidy }}</span>
        </div>
      </div>

      <div class="stage-footer">
        <p class="stage-caption">
          <span class="live-dot" aria-hidden="true"></span>
          <span>{{ currentMeta().caption }}</span>
        </p>
        <a routerLink="/services" class="stage-spec-link">
          Full Specs <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .hydro-stage {
      width: 100%;
      background: linear-gradient(160deg, rgba(15, 23, 42, 0.92) 0%, rgba(10, 22, 40, 0.96) 100%);
      border: 1px solid rgba(56, 189, 248, 0.25);
      border-radius: 20px;
      padding: 1rem;
      box-shadow:
        0 24px 56px rgba(2, 6, 23, 0.55),
        inset 0 1px 0 rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(14px);
    }

    .mode-switcher {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.45rem;
      margin-bottom: 0.85rem;
    }

    .mode-chip {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      padding: 0.52rem 0.6rem;
      border-radius: 10px;
      background: rgba(30, 41, 59, 0.72);
      border: 1px solid rgba(148, 163, 184, 0.18);
      color: #CBD5E1;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .mode-chip:hover {
      color: #F8FAFC;
      border-color: rgba(56, 189, 248, 0.5);
      background: rgba(14, 165, 233, 0.16);
      transform: translateY(-1px);
    }

    .mode-chip.active {
      background: linear-gradient(135deg, #0284C7 0%, #0EA5E9 100%);
      color: #FFFFFF;
      border-color: #7DD3FC;
      box-shadow: 0 4px 16px rgba(14, 165, 233, 0.38);
    }

    .canvas-shell {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 10;
      border-radius: 14px;
      overflow: hidden;
      background: radial-gradient(circle at 50% 25%, #0F2942 0%, #071322 65%, #050C17 100%);
      border: 1px solid rgba(56, 189, 248, 0.16);
    }

    .hydro-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    .telemetry-bar {
      position: absolute;
      left: 0.75rem;
      right: 0.75rem;
      bottom: 0.75rem;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.45rem;
      pointer-events: none;
    }

    .tele-pill {
      background: rgba(9, 15, 28, 0.84);
      backdrop-filter: blur(8px);
      border: 1px solid rgba(148, 163, 184, 0.2);
      border-radius: 10px;
      padding: 0.42rem 0.55rem;
      text-align: left;
    }

    .tele-k {
      display: block;
      font-size: 0.65rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #94A3B8;
    }

    .tele-v {
      display: block;
      font-size: 0.82rem;
      font-weight: 800;
      color: #F8FAFC;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tele-v.accent-cyan { color: #38BDF8; }
    .tele-v.accent-amber { color: #FBBF24; }

    .service-detail-strip {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.5rem;
      margin-top: 0.75rem;
      padding: 0.65rem 0.75rem;
      border-radius: 12px;
      background: rgba(7, 14, 26, 0.78);
      border: 1px solid rgba(56, 189, 248, 0.16);
    }

    .detail-item {
      min-width: 0;
    }

    .detail-k {
      display: flex;
      align-items: center;
      gap: 0.3rem;
      font-size: 0.66rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #38BDF8;
      margin-bottom: 0.15rem;
    }

    .detail-v {
      display: block;
      font-size: 0.75rem;
      font-weight: 600;
      color: #E2E8F0;
      line-height: 1.3;
    }

    .detail-v.detail-amber {
      color: #FBBF24;
      font-weight: 700;
    }

    .stage-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-top: 0.65rem;
    }

    .stage-caption {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.76rem;
      color: #94A3B8;
      margin: 0;
    }

    .stage-spec-link {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      font-size: 0.75rem;
      font-weight: 700;
      color: #38BDF8;
      white-space: nowrap;
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .stage-spec-link:hover {
      color: #FBBF24;
    }

    .live-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #38BDF8;
      box-shadow: 0 0 10px #38BDF8;
      flex-shrink: 0;
      animation: hydroPulse 2s ease-in-out infinite;
    }

    @keyframes hydroPulse {
      0%, 100% { opacity: 0.65; transform: scale(0.92); }
      50%      { opacity: 1; transform: scale(1.22); }
    }

    @media (max-width: 640px) {
      .mode-switcher {
        grid-template-columns: repeat(2, 1fr);
      }
      .telemetry-bar {
        grid-template-columns: repeat(2, 1fr);
      }
      .service-detail-strip {
        grid-template-columns: 1fr;
      }
      .stage-footer {
        flex-direction: column;
        align-items: flex-start;
      }
      .canvas-shell {
        aspect-ratio: 4 / 3;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .live-dot {
        animation: none;
      }
    }
  `]
})
export class IrrigationHeroCanvasComponent implements AfterViewInit, OnDestroy {
  @ViewChild('heroCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private ngZone = inject(NgZone);

  activeMode = signal<IrrigationMode>('drip');
  reducedMotion = signal(false);

  modes: ModeMeta[] = [
    {
      id: 'drip',
      label: 'Drip Grid',
      tamil: 'சொட்டு நீர்',
      icon: 'fa-faucet-drip',
      waterSaved: '60%',
      uniformity: '96%',
      pressure: '1.5 Bar',
      crops: 'Banana, Coconut, Sugarcane & Vegetables',
      hardware: 'HDPE Main, 16mm Inline Drip, Disc Filter, Venturi',
      subsidy: '100% Small Farmer · 75% Others',
      caption: 'Pressurized laterals delivering root-zone drops & liquid NPK.'
    },
    {
      id: 'sprinkler',
      label: 'Sprinkler',
      tamil: 'தெளிப்பு நீர்',
      icon: 'fa-cloud-showers-heavy',
      waterSaved: '45%',
      uniformity: '92%',
      pressure: '2.5 Bar',
      crops: 'Groundnut, Paddy, Onion & Pulses',
      hardware: 'Quick-Coupler HDPE Pipes, Risers & Brass Nozzles',
      subsidy: 'Up to 100% under PMKSY Scheme',
      caption: 'Rotating micro-sprinklers cooling crop canopies uniformly.'
    },
    {
      id: 'raingun',
      label: 'Rain Gun',
      tamil: 'மழைத் துப்பாக்கி',
      icon: 'fa-cloud-showers-water',
      waterSaved: '35%',
      uniformity: '89%',
      pressure: '4.0 Bar',
      crops: 'Sugarcane, Maize, Fodder & Large Fields',
      hardware: '360° Gear-Drive Gun, Tripod Stand & High-Head Line',
      subsidy: '75%–100% Eligible Plot Aid',
      caption: 'High-throw 15–30m water arc covering broad acreage fast.'
    },
    {
      id: 'solar',
      label: 'Solar Pump',
      tamil: 'சூரிய சக்தி',
      icon: 'fa-solar-panel',
      waterSaved: '100% EB Free',
      uniformity: '95%',
      pressure: '2.2 Bar',
      crops: 'All Off-Grid Borewell & Open-Well Farms',
      hardware: '3HP–10HP PV Array, MPPT Inverter & Drip Coupling',
      subsidy: 'NABARD & PM-KUSUM Support',
      caption: 'Solar PV array powering zero-bill daytime drip pressure.'
    }
  ];

  currentMeta = computed(
    () => this.modes.find(m => m.id === this.activeMode()) ?? this.modes[0]
  );

  private ctx: CanvasRenderingContext2D | null = null;
  private width = 640;
  private height = 400;
  private rafId: number | null = null;
  private ioObserver: IntersectionObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private isVisible = true;
  private autoRotateTimer: number | null = null;
  private drops: DropParticle[] = [];
  private ripples: Ripple[] = [];
  private flowOffset = 0;
  private spawnTimer = 0;
  private gunAngle = -0.75;

  ngAfterViewInit(): void {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.reducedMotion.set(Boolean(prefersReduced));

    this.setupCanvas();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.setupCanvas());
      this.resizeObserver.observe(this.canvasRef.nativeElement);
    }

    if (prefersReduced) {
      this.drawFrame(0.016, performance.now(), true);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      if (typeof IntersectionObserver !== 'undefined') {
        this.ioObserver = new IntersectionObserver(
          (entries) => {
            this.isVisible = entries[0]?.isIntersecting ?? true;
            if (this.isVisible) this.startLoop();
            else this.stopLoop();
          },
          { threshold: 0.1 }
        );
        this.ioObserver.observe(this.canvasRef.nativeElement);
      }

      document.addEventListener('visibilitychange', this.onVisibilityChange);
      this.startLoop();

      // Gently cycle showcase mode every 7s until the visitor picks one
      this.autoRotateTimer = window.setInterval(() => {
        if (!this.isVisible || document.hidden) return;
        const idx = this.modes.findIndex(m => m.id === this.activeMode());
        const next = this.modes[(idx + 1) % this.modes.length].id;
        this.ngZone.run(() => this.setModeInternal(next));
      }, 7000);
    });
  }

  selectMode(mode: IrrigationMode): void {
    if (this.autoRotateTimer !== null) {
      clearInterval(this.autoRotateTimer);
      this.autoRotateTimer = null;
    }
    this.setModeInternal(mode);
  }

  private setModeInternal(mode: IrrigationMode): void {
    this.activeMode.set(mode);
    this.drops = [];
    this.ripples = [];
    if (this.reducedMotion()) {
      this.drawFrame(0.016, performance.now(), true);
    }
  }

  private setupCanvas(): void {
    const el = this.canvasRef.nativeElement;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = rect.width;
    this.height = rect.height;
    el.width = Math.round(rect.width * dpr);
    el.height = Math.round(rect.height * dpr);
    this.ctx = el.getContext('2d');
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  private onVisibilityChange = (): void => {
    if (document.hidden) this.stopLoop();
    else if (this.isVisible && !this.reducedMotion()) this.startLoop();
  };

  private startLoop(): void {
    if (this.rafId !== null || this.reducedMotion()) return;
    let last = performance.now();
    const tick = (now: number) => {
      if (!this.isVisible || document.hidden || this.reducedMotion()) {
        this.rafId = null;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      this.drawFrame(dt, now, false);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private drawFrame(dt: number, now: number, isStatic: boolean): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;
    const t = now * 0.001;
    const soilY = h * 0.68;
    const mode = this.activeMode();

    ctx.clearRect(0, 0, w, h);

    // 1. Sky glow & subtle horizon grid
    const skyGrad = ctx.createLinearGradient(0, 0, 0, soilY);
    skyGrad.addColorStop(0, '#07111F');
    skyGrad.addColorStop(1, '#0F253E');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, soilY);

    // Sun / Solar radiance in Solar mode
    if (mode === 'solar') {
      const sunX = w * 0.82;
      const sunY = h * 0.19;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 72);
      sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
      sunGlow.addColorStop(0.35, 'rgba(245, 158, 11, 0.32)');
      sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Rich Soil Cross-Section
    const soilGrad = ctx.createLinearGradient(0, soilY, 0, h);
    soilGrad.addColorStop(0, '#1B2430');
    soilGrad.addColorStop(0.28, '#141B24');
    soilGrad.addColorStop(1, '#0A0E14');
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, soilY, w, h - soilY);

    // Horizon divider line
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, soilY);
    ctx.lineTo(w, soilY);
    ctx.stroke();

    // 3. Crops Row (5 lush plants swaying gently)
    const plantCount = 5;
    const plantXs: number[] = [];
    for (let i = 0; i < plantCount; i++) {
      const px = w * (0.16 + i * 0.17);
      plantXs.push(px);
      this.drawPlant(ctx, px, soilY, isStatic ? 0 : Math.sin(t * 1.6 + i * 0.9) * 2.5);
    }

    // 4. Mode-specific hardware + particle physics
    this.flowOffset = (this.flowOffset + dt * 75) % 28;
    this.spawnTimer += dt;

    if (mode === 'drip' || mode === 'solar') {
      const pipeY = soilY - 12;
      this.drawPipe(ctx, w * 0.06, pipeY, w * 0.88, pipeY, isStatic);

      if (mode === 'solar') {
        this.drawSolarPanelAndPump(ctx, w, soilY, pipeY, t, isStatic);
      }

      // Emitters aligned to plant roots
      plantXs.forEach((px, idx) => {
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(px, pipeY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Root-zone moisture glow inside soil
        const rootGlow = ctx.createRadialGradient(px, soilY + 18, 2, px, soilY + 18, 28);
        rootGlow.addColorStop(0, 'rgba(56, 189, 248, 0.36)');
        rootGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rootGlow;
        ctx.beginPath();
        ctx.arc(px, soilY + 18, 28, 0, Math.PI * 2);
        ctx.fill();

        if (!isStatic && this.spawnTimer > 0.45) {
          this.drops.push({
            x: px + (Math.random() - 0.5) * 1.5,
            y: pipeY + 5,
            vx: 0,
            vy: 42 + idx * 3,
            alpha: 0.95,
            radius: 2.6
          });
        }
      });
      if (this.spawnTimer > 0.45) this.spawnTimer = 0;
    } else if (mode === 'sprinkler') {
      const risers = [w * 0.28, w * 0.72];
      this.drawPipe(ctx, w * 0.08, soilY + 14, w * 0.92, soilY + 14, isStatic);

      risers.forEach((rx) => {
        // Vertical riser
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(rx, soilY + 14);
        ctx.lineTo(rx, soilY - 48);
        ctx.stroke();

        // Rotating nozzle head
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(rx - 6, soilY - 52, 12, 6);

        if (!isStatic && this.spawnTimer > 0.05) {
          for (const dir of [-1, 1]) {
            const spread = (0.35 + Math.random() * 0.55) * dir;
            this.drops.push({
              x: rx + dir * 5,
              y: soilY - 50,
              vx: Math.sin(spread) * (95 + Math.random() * 45),
              vy: -Math.cos(spread) * (90 + Math.random() * 35),
              alpha: 0.9,
              radius: 2.1,
              isMist: true
            });
          }
        }
      });
      if (this.spawnTimer > 0.05) this.spawnTimer = 0;
    } else if (mode === 'raingun') {
      const gunX = w * 0.18;
      const gunTopY = soilY - 66;
      this.drawPipe(ctx, w * 0.04, soilY + 14, gunX, soilY + 14, isStatic);

      // Tripod riser
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(gunX, soilY + 14);
      ctx.lineTo(gunX, gunTopY);
      ctx.stroke();

      // Sweeping gun barrel
      this.gunAngle = isStatic ? -0.45 : -0.48 + Math.sin(t * 1.1) * 0.16;
      ctx.save();
      ctx.translate(gunX, gunTopY);
      ctx.rotate(this.gunAngle);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(0, -4, 24, 8);
      ctx.restore();

      if (!isStatic && this.spawnTimer > 0.025) {
        const speed = 265 + Math.random() * 45;
        this.drops.push({
          x: gunX + Math.cos(this.gunAngle) * 24,
          y: gunTopY + Math.sin(this.gunAngle) * 24,
          vx: Math.cos(this.gunAngle) * speed,
          vy: Math.sin(this.gunAngle) * speed,
          alpha: 0.95,
          radius: 2.4,
          isMist: true
        });
      }
      if (this.spawnTimer > 0.025) this.spawnTimer = 0;
    }

    // 5. Update & Draw Falling Drops + Soil Ripples
    const maxDrops = w < 460 ? 55 : 110;
    if (this.drops.length > maxDrops) {
      this.drops.splice(0, this.drops.length - maxDrops);
    }

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.vy += (d.isMist ? 185 : 120) * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      ctx.fillStyle = d.isMist ? 'rgba(125, 211, 252, 0.85)' : '#38BDF8';
      ctx.globalAlpha = d.alpha;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fill();

      if (d.y >= soilY) {
        this.ripples.push({ x: d.x, y: soilY + 2, r: 2, maxR: d.isMist ? 12 : 18, alpha: 0.75 });
        this.drops.splice(i, 1);
      }
    }

    ctx.globalAlpha = 1;
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += dt * 28;
      rp.alpha -= dt * 1.15;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(56, 189, 248, ${rp.alpha.toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawPipe(
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    isStatic: boolean
  ): void {
    // Outer HDPE pipe casing
    ctx.strokeStyle = '#334155';
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Animated pressurized cyan flow stream inside pipe
    ctx.save();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 16]);
    ctx.lineDashOffset = isStatic ? 0 : -this.flowOffset;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  private drawPlant(ctx: CanvasRenderingContext2D, x: number, soilY: number, sway: number): void {
    ctx.save();
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, soilY);
    ctx.quadraticCurveTo(x + sway * 0.5, soilY - 18, x + sway, soilY - 36);
    ctx.stroke();

    // Left leaf
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.ellipse(x - 9 + sway * 0.6, soilY - 21, 10, 4.5, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Right leaf
    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.ellipse(x + 9 + sway * 0.7, soilY - 26, 10, 4.5, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawSolarPanelAndPump(
    ctx: CanvasRenderingContext2D,
    w: number,
    soilY: number,
    pipeY: number,
    t: number,
    isStatic: boolean
  ): void {
    const px = w * 0.82;
    const py = soilY - 46;

    // Stand
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, soilY);
    ctx.lineTo(px, py + 10);
    ctx.stroke();

    // Angled PV Panel
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.28);
    ctx.fillStyle = '#1E3A8A';
    ctx.strokeStyle = '#93C5FD';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-26, -12, 52, 22);
    ctx.strokeRect(-26, -12, 52, 22);
    ctx.restore();

    // Animated golden energy wire from panel to pump/pipe
    ctx.save();
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.lineDashOffset = isStatic ? 0 : -t * 36;
    ctx.beginPath();
    ctx.moveTo(px - 10, py + 12);
    ctx.lineTo(w * 0.9, pipeY);
    ctx.stroke();
    ctx.restore();
  }

  ngOnDestroy(): void {
    this.stopLoop();
    if (this.autoRotateTimer !== null) clearInterval(this.autoRotateTimer);
    this.ioObserver?.disconnect();
    this.resizeObserver?.disconnect();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
  }
}
