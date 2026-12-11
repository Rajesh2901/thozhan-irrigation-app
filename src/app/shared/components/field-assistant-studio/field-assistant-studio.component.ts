import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

type DivisionKey = 'irrigation' | 'ventures';

interface GuideServiceItem {
  id: string;
  division: DivisionKey;
  label: string;
  title: string;
  desc: string;
  focus: { x: number; y: number; tag: string };
  telemetry: { flow: string; cov: string; power: string; support: string };
  steps: string[];
  ctaPath: string;
  ctaLabel: string;
}

const GUIDE_SERVICES: GuideServiceItem[] = [
  // ── THOZHAN IRRIGATION (Est. 2023 · T. Jayachandran) ──
  {
    id: 'drip',
    division: 'irrigation',
    label: 'Drip Irrigation',
    title: 'Drip Irrigation Sales & Service',
    desc: 'Root-zone precision laterals & Venturi fertigation saving 40–60% water across horticulture and plantation crops.',
    focus: { x: 0.34, y: 0.72, tag: '16mm Drip Laterals' },
    telemetry: { flow: '4.0 LPH / Emitter', cov: '98% Root Zone', power: '1.5 Bar Low Head', support: 'Up to 100% TANHODA' },
    steps: [
      'Measure total acreage, borewell yield & crop spacing (banana, coconut, vegetables, or orchard).',
      'Design PVC/HDPE sub-mains and 16mm PC drip laterals with Hydrocyclone + Disc filtration.',
      'Submit Patta, Chitta, Adangal & Aadhaar via T. Jayachandran for TANHODA / PMKSY clearance.',
      'Complete 48-hour installation, pressure testing & 1-year field service warranty.'
    ],
    ctaPath: '/pricing',
    ctaLabel: 'Calculate Drip Subsidy'
  },
  {
    id: 'sprinkler',
    division: 'irrigation',
    label: 'Sprinkler Irrigation',
    title: 'Sprinkler & Rain Gun Irrigation',
    desc: 'Overhead misting and 360° high-throw sprinklers engineered for groundnut, pulses, fodder & open crop fields.',
    focus: { x: 0.56, y: 0.53, tag: '360° Overhead Mist' },
    telemetry: { flow: '280 LPH / Nozzle', cov: '94% Uniform Mist', power: '2.5 Bar Pressure', support: '75%–100% Grant' },
    steps: [
      'Check water source flow rate (LPM) and prevailing field wind patterns.',
      'Select quick-coupling HDPE pipes, tripod risers, and uniform rotating micro-sprinkler heads.',
      'Qualify under PMKSY / TANHODA grants (<=5 Acres 100% Small Farmer, 5–12 Acres 75%).',
      'Calibrate nozzle overlap radius and schedule morning/evening cooling cycles.'
    ],
    ctaPath: '/services',
    ctaLabel: 'View Sprinkler Kits'
  },
  {
    id: 'landscaping',
    division: 'irrigation',
    label: 'Landscaping',
    title: 'Landscaping & Plantation Watering',
    desc: 'Turnkey garden estates, automated pop-up turf sprinklers, avenue plantation & farm resort greening.',
    focus: { x: 0.80, y: 0.50, tag: 'Landscaping & Trees' },
    telemetry: { flow: 'Pop-Up Precision', cov: '100% Turf Cover', power: 'Concealed Lines', support: 'Turnkey Design' },
    steps: [
      'Survey garden beds, lawn elevations, shade avenues & ornamental plant watering needs.',
      'Conceal sub-surface pop-up spray heads and individual root bubblers around trees.',
      'Integrate an automated morning timer zone controller for effortless green maintenance.',
      'Receive seasonal nutrition, filter cleaning & emitter expansion assistance.'
    ],
    ctaPath: '/contact',
    ctaLabel: 'Book Landscape Visit'
  },
  {
    id: 'subsidy',
    division: 'irrigation',
    label: 'Govt Subsidy (TANHODA)',
    title: 'Government Subsidy & Assistance',
    desc: 'Dedicated TANHODA & PMKSY paperwork cell securing up to 100% subsidy for Small Farmers & 75% for Other Farmers.',
    focus: { x: 0.25, y: 0.62, tag: 'TANHODA 100% Aid' },
    telemetry: { flow: 'Free Survey', cov: '18 TN Districts', power: 'Patta/Chitta Ready', support: '100% / 75% Grant' },
    steps: [
      'Keep Patta, Chitta, Adangal, Aadhaar, Ration Card, Bank Passbook & 2 photos ready.',
      'Call 94895 28432 — Proprietor T. Jayachandran schedules a 48-hour on-site GPS survey.',
      'We submit your certified hydraulic estimate & documents to the TN Horticulture portal.',
      'Receive work order sanction, system installation, and joint geo-tag verification.'
    ],
    ctaPath: '/calculator',
    ctaLabel: 'Check Exact Subsidy'
  },
  {
    id: 'design',
    division: 'irrigation',
    label: 'Irrigation Design',
    title: 'Irrigation Design Systems',
    desc: 'Scientific CAD & contour hydraulic engineering guaranteeing equal water pressure on slopes and flat beds.',
    focus: { x: 0.44, y: 0.65, tag: 'Hydraulic Blueprint' },
    telemetry: { flow: 'Balanced PSI', cov: 'Zero Slope Loss', power: 'Pump Head Sized', support: '48-hr Survey' },
    steps: [
      'Capture field GPS perimeter, contour slope elevation, soil infiltration & borewell head.',
      'Partition farm blocks using Pressure-Compensating (PC) emitters and air-release valves.',
      'Size exact pump HP plus Hydrocyclone & Disc filters to eliminate sand/algae clogging.',
      'Hand over full pipe-trench layout map with diameter sizing & valve schedule.'
    ],
    ctaPath: '/contact',
    ctaLabel: 'Request Engineering Plan'
  },

  // ── THOZHAN VENTURES (Est. 2026 · Mothilal S) ──
  {
    id: 'automation',
    division: 'ventures',
    label: 'Automation',
    title: 'Smart Irrigation Automation',
    desc: 'Wireless timer & mobile-controlled solenoid valves, pump starters & automated fertigation dosing.',
    focus: { x: 0.21, y: 0.63, tag: 'Smart Valve Sync' },
    telemetry: { flow: 'Zone Sequenced', cov: 'Multi-Block Auto', power: 'Wireless Relay', support: 'Thozhan Ventures' },
    steps: [
      'Pair a smart automation controller box with your existing borewell starter & zone valves.',
      'Configure crop-wise watering & liquid fertilizer schedules via timer or mobile.',
      'Built-in dry-run & phase-fault protection prevents motor burnout during voltage swings.',
      'Cut manual valve switching labor while keeping soil moisture consistently optimal.'
    ],
    ctaPath: '/services',
    ctaLabel: 'Explore Automation'
  },
  {
    id: 'pipes',
    division: 'ventures',
    label: 'PVC & HDPE Pipes',
    title: 'Irrigation Pipes & HDPE Pipes',
    desc: 'ISI-certified rigid PVC mainlines and flexible UV-stabilized HDPE coils engineered for zero leaks.',
    focus: { x: 0.48, y: 0.72, tag: 'PVC + HDPE Lines' },
    telemetry: { flow: '6–10 kgf/cm²', cov: 'UV Stabilized', power: 'Heavy Burst PSI', support: 'ISI Marked' },
    steps: [
      'Choose rigid PVC (63mm–110mm) for buried trenches and flexible HDPE coils for rugged runs.',
      'Assemble leak-proof compression couplers, solvent weld joints & flush end-caps.',
      'Mount sand/screen filtration right at the pump outlet to protect downstream laterals.',
      'Flush pipeline tail ends monthly to maintain >98% hydraulic flow delivery.'
    ],
    ctaPath: '/services',
    ctaLabel: 'View Pipe Range'
  },
  {
    id: 'solar',
    division: 'ventures',
    label: 'Solar Pumps & Motors',
    title: 'Solar Pumps, Pipes & Motors',
    desc: 'Off-grid solar PV pumping arrays with MPPT controllers & high-efficiency AC/DC agri motors.',
    focus: { x: 0.10, y: 0.45, tag: 'Solar + Pump Motor' },
    telemetry: { flow: '12,000+ L/hr', cov: 'Zero Power Bill', power: '3HP–10HP Solar', support: 'Est. 2026 Wing' },
    steps: [
      'Share total borewell depth/head and daily crop water requirement with Mothilal S (+91 94438 80432).',
      'Install south-facing solar PV panels on hot-dip galvanized high-wind tilt frames.',
      'Connect the MPPT inverter directly to the solar submersible or monoblock agri motor.',
      'Run automated sunrise-to-sunset pumping straight into drip headers or balancing tanks.'
    ],
    ctaPath: '/services',
    ctaLabel: 'See Solar Pumping'
  },
  {
    id: 'drone',
    division: 'ventures',
    label: 'Agri Drones',
    title: 'Agricultural Spraying & Survey Drones',
    desc: 'Multi-rotor agricultural drones for rapid foliar spraying, crop health mapping & aerial field surveys.',
    focus: { x: 0.42, y: 0.22, tag: 'Agri Spray Drone' },
    telemetry: { flow: '1 Acre / 7 Min', cov: '360° Crop Scan', power: 'Radar Terrain Hold', support: 'Drone Ops' },
    steps: [
      'Schedule a drone spraying or crop-mapping slot for paddy, sugarcane, maize, or orchards.',
      'Drone reads GPS field perimeter and holds uniform canopy height with terrain radar.',
      'Rotary mist nozzles apply nutrients evenly while saving up to 90% water volume.',
      'Receive immediate post-flight coverage summary & crop vigor recommendations.'
    ],
    ctaPath: '/contact',
    ctaLabel: 'Book Agri Drone'
  },
  {
    id: 'equipment',
    division: 'ventures',
    label: 'Agri Equipment',
    title: 'Agricultural Equipment & Field Machinery',
    desc: 'Modern farm equipment, tractor trenchers, mulch layers & commercial utility support (plus Cars – Your Journey Partner).',
    focus: { x: 0.66, y: 0.56, tag: 'Tractor & Equipment' },
    telemetry: { flow: 'Heavy Duty', cov: 'Trench + Prep', power: '45 HP Tractor', support: 'Turnkey Fleet' },
    steps: [
      'Prepare uniform raised crop beds with tractor subsoilers & laser land leveling.',
      'Cut neat 2.5 ft pipe trenches rapidly with tractor-mounted trencher attachments.',
      'Simultaneously lay drip laterals and protective mulch sheets in one field pass.',
      'Reach +91 94438 80432 for machinery & commercial Cars – Your Journey Partner inquiries.'
    ],
    ctaPath: '/services',
    ctaLabel: 'View Equipment'
  },
  {
    id: 'plumbing',
    division: 'ventures',
    label: 'Plumbing & Fittings',
    title: 'Plumbing, Tanks & Irrigation Accessories',
    desc: 'Balanced water tanks, NRVs, air valves, pressure gauges, Venturi kits & brass/HDPE plumbing fittings.',
    focus: { x: 0.86, y: 0.62, tag: 'Tank & Plumbing' },
    telemetry: { flow: 'Zero Leakage', cov: 'Full Valve Kit', power: 'NRV Surge Safe', support: 'Ready Stock' },
    steps: [
      'Install overhead storage tank + float control and air-release valve at the highest point.',
      'Fit a Non-Return Valve (NRV) above pump discharge to stop backward water hammer.',
      'Mount glycerin pressure gauges before & after disc filters to time backwashing.',
      'Source genuine grommets, joiners, take-offs & elbows directly at Sathya Nagar, Dindigul.'
    ],
    ctaPath: '/services',
    ctaLabel: 'View Accessories'
  }
];

@Component({
  selector: 'app-field-assistant-studio',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="studio-section" aria-labelledby="studio-heading">
      <div class="container-wide studio-wrap">

        <!-- Section Top Header -->
        <div class="studio-header">
          <div>
            <span class="studio-eyebrow">
              <span class="live-pulse"></span>
              INTERACTIVE ONLINE FIELD GUIDE &amp; LIVE ANIMATION STUDIO
            </span>
            <h2 id="studio-heading">Explore Every Irrigation &amp; Ventures System in Action</h2>
            <p>
              Click any service below to watch the live field animation and follow exact step-by-step instructions from our Online Field Guide.
            </p>
          </div>

          <div class="studio-top-controls">
            <button type="button" class="ctrl-btn" [class.active]="autoTour()" (click)="toggleAutoTour()">
              <i class="fa-solid" [class.fa-pause]="autoTour()" [class.fa-play]="!autoTour()"></i>
              <span>{{ autoTour() ? 'Pause Video Tour' : 'Play Video Tour' }}</span>
            </button>
            <button type="button" class="ctrl-btn" [class.active]="voiceEnabled()" (click)="toggleVoice()">
              <i class="fa-solid" [class.fa-volume-high]="voiceEnabled()" [class.fa-volume-xmark]="!voiceEnabled()"></i>
              <span>{{ voiceEnabled() ? 'Voice On' : 'Voice Guide' }}</span>
            </button>
            <button type="button" class="ctrl-btn" (click)="prevService()" aria-label="Previous service">
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button type="button" class="ctrl-btn" (click)="nextService()" aria-label="Next service">
              <i class="fa-solid fa-chevron-right"></i>
            </button>
          </div>
        </div>

        <!-- Dual Division Service Selectors -->
        <div class="division-pills-grid">
          <!-- Left: THOZHAN IRRIGATION -->
          <div class="div-pill-card pill-card-green">
            <div class="div-pill-head">
              <strong><i class="fa-solid fa-seedling"></i> THOZHAN IRRIGATION</strong>
              <span>Est. 2023 · T. Jayachandran</span>
            </div>
            <div class="pills-row">
              @for (item of irrigationServices; track item.id) {
                <button
                  type="button"
                  class="svc-pill"
                  [class.active-green]="activeService().id === item.id"
                  (click)="pickServiceById(item.id)">
                  {{ item.label }}
                </button>
              }
            </div>
          </div>

          <!-- Right: THOZHAN VENTURES -->
          <div class="div-pill-card pill-card-blue">
            <div class="div-pill-head">
              <strong><i class="fa-solid fa-gears"></i> THOZHAN VENTURES</strong>
              <span>Est. 2026 · Mothilal S</span>
            </div>
            <div class="pills-row">
              @for (item of venturesServices; track item.id) {
                <button
                  type="button"
                  class="svc-pill"
                  [class.active-blue]="activeService().id === item.id"
                  (click)="pickServiceById(item.id)">
                  {{ item.label }}
                </button>
              }
            </div>
          </div>
        </div>

        <!-- Main Bento Stage: Left Field Animation Video + Right Full-Body Animated Electronic Assistant -->
        <div class="studio-bento-grid">

          <!-- Live 60fps Farm Canvas Stage -->
          <div class="canvas-panel">
            <div class="canvas-viewport">
              <canvas #studioCanvas class="studio-canvas" aria-label="Interactive animated field preview"></canvas>

              <!-- Floating HUD -->
              <div class="stage-hud">
                <span class="hud-badge" [class.hud-blue]="activeService().division === 'ventures'">
                  {{ activeService().division === 'irrigation' ? 'THOZHAN IRRIGATION · 2023' : 'THOZHAN VENTURES · 2026' }}
                </span>
                <h3>{{ activeService().title }}</h3>
                <p>
                  {{ activeService().division === 'irrigation' ? 'Proprietor: T. Jayachandran · 94895 28432' : 'Proprietor: Mothilal S · +91 94438 80432' }}
                </p>
              </div>

              <!-- Interactive Scene Layers -->
              <div class="layer-bar">
                <button type="button" class="layer-chip" [class.off]="!layers().drip" (click)="toggleLayer('drip')">Drip</button>
                <button type="button" class="layer-chip" [class.off]="!layers().sprinkler" (click)="toggleLayer('sprinkler')">Sprinkler</button>
                <button type="button" class="layer-chip" [class.off]="!layers().drone" (click)="toggleLayer('drone')">Agri Drone</button>
                <button type="button" class="layer-chip" [class.off]="!layers().tractor" (click)="toggleLayer('tractor')">Equipment</button>
                <button type="button" class="layer-chip" [class.off]="!layers().solar" (click)="toggleLayer('solar')">Solar &amp; Auto</button>
              </div>
            </div>

            <!-- Telemetry Metrics Row -->
            <div class="telemetry-strip">
              <div class="tele-box">
                <span>Flow / Discharge</span>
                <strong class="c-cyan">{{ activeService().telemetry.flow }}</strong>
              </div>
              <div class="tele-box">
                <span>Coverage</span>
                <strong class="c-green">{{ activeService().telemetry.cov }}</strong>
              </div>
              <div class="tele-box">
                <span>System Drive</span>
                <strong class="c-amber">{{ activeService().telemetry.power }}</strong>
              </div>
              <div class="tele-box">
                <span>Program</span>
                <strong class="c-indigo">{{ activeService().telemetry.support }}</strong>
              </div>
            </div>
          </div>

          <!-- Right Side: Full-Body Animated Electronic / Online Human Host + Exact Step-by-Step Instructions -->
          <aside class="assistant-panel" [class.is-talking]="isTalking()">
            <div class="video-host-stage">
              <!-- Live Electronic Presenter Top Chrome -->
              <div class="video-chrome">
                <span class="rec-pill">
                  <span class="rec-dot"></span>
                  LIVE ONLINE GUIDE
                </span>
                <div class="eq-bars" aria-hidden="true">
                  <span></span><span></span><span></span><span></span><span></span>
                </div>
                <span class="step-index">{{ activeIndex() + 1 }} / {{ services.length }}</span>
              </div>

              <!-- Full-Body Standing Animated Human Host (Curly hair, beard, wink/blink, white shirt, watch, brown belt, navy trousers, brown shoes, thumbs-up + sapling) -->
              <div class="host-layout">
                <div class="full-human-stage" aria-hidden="true">
                  <div class="holo-grid-floor"></div>
                  <svg viewBox="0 0 210 340" class="full-human-svg">
                    <defs>
                      <linearGradient id="skinTone" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#F7C59A"/>
                        <stop offset="100%" stop-color="#DF9A64"/>
                      </linearGradient>
                      <linearGradient id="whiteShirt" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#FFFFFF"/>
                        <stop offset="100%" stop-color="#DCE4EE"/>
                      </linearGradient>
                      <linearGradient id="darkTrouser" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#1E293B"/>
                        <stop offset="100%" stop-color="#0F172A"/>
                      </linearGradient>
                      <linearGradient id="leafRich" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#4ADE80"/>
                        <stop offset="100%" stop-color="#15803D"/>
                      </linearGradient>
                    </defs>

                    <g class="human-breathe">
                      <!-- Ground Shadow -->
                      <ellipse cx="105" cy="328" rx="44" ry="7" fill="rgba(56, 189, 248, 0.25)"/>

                      <!-- Left & Right Shoes -->
                      <path d="M72 315 C64 316 58 323 64 327 H95 C98 327 97 315 91 315 Z" fill="#5C3218"/>
                      <path d="M119 315 C113 315 112 327 115 327 H146 C152 323 146 316 138 315 Z" fill="#5C3218"/>

                      <!-- Full Trousers (Left & Right Legs) -->
                      <path d="M76 210 L71 316 H94 L102 232 L108 232 L116 316 H139 L134 210 Z" fill="url(#darkTrouser)" stroke="#334155" stroke-width="1.2"/>
                      <!-- Trouser Creases -->
                      <line x1="84" y1="226" x2="82" y2="308" stroke="rgba(148,163,184,0.22)" stroke-width="1.5"/>
                      <line x1="126" y1="226" x2="128" y2="308" stroke="rgba(148,163,184,0.22)" stroke-width="1.5"/>

                      <!-- Brown Leather Belt & Silver Buckle -->
                      <rect x="74" y="200" width="62" height="11" rx="2" fill="#78350F"/>
                      <rect x="98" y="199" width="14" height="13" rx="2.5" fill="#E2E8F0" stroke="#475569" stroke-width="1.5"/>

                      <!-- Left Arm Holding Living Green Sapling -->
                      <g class="arm-sapling">
                        <path d="M135 128 C154 137 166 156 164 176 L151 176 C149 162 142 148 130 142 Z" fill="url(#whiteShirt)" stroke="#94A3B8" stroke-width="1.4"/>
                        <!-- Sapling -->
                        <g class="plant-sway">
                          <path d="M163 166 Q168 138 164 111" stroke="#15803D" stroke-width="4" stroke-linecap="round" fill="none"/>
                          <path d="M164 128 C144 122 140 103 157 105 C163 107 166 118 164 128 Z" fill="url(#leafRich)"/>
                          <path d="M165 118 C184 108 194 121 181 133 C173 139 166 129 165 118 Z" fill="url(#leafRich)"/>
                          <path d="M164 111 C159 92 173 84 178 97 C180 104 171 111 164 111 Z" fill="#22C55E"/>
                          <circle cx="174" cy="116" r="2.5" fill="#38BDF8"/>
                        </g>
                        <ellipse cx="161" cy="166" rx="9" ry="8.5" fill="url(#skinTone)" stroke="#C27D4E" stroke-width="1.2"/>
                      </g>

                      <!-- White Collared Shirt Torso -->
                      <path d="M72 122 C72 110 86 104 105 104 C124 104 138 110 138 122 L136 200 L74 200 Z" fill="url(#whiteShirt)" stroke="#94A3B8" stroke-width="1.5"/>
                      <!-- Collar, Placket & Chest Pocket -->
                      <path d="M90 106 L105 122 L120 106" fill="#F1F5F9" stroke="#94A3B8" stroke-width="1.3"/>
                      <circle cx="105" cy="134" r="2" fill="#64748B"/>
                      <circle cx="105" cy="154" r="2" fill="#64748B"/>
                      <circle cx="105" cy="174" r="2" fill="#64748B"/>
                      <path d="M113 132 H129 V147 C129 151 121 153 113 147 Z" fill="none" stroke="#94A3B8" stroke-width="1.2"/>

                      <!-- Articulated Right Arm (Gestures / Thumbs Up toward Field Stage!) -->
                      <g class="arm-gesture">
                        <path d="M74 124 C51 136 44 156 56 174 L71 170 C64 159 68 147 78 140 Z" fill="url(#whiteShirt)" stroke="#94A3B8" stroke-width="1.4"/>
                        <!-- Wristwatch -->
                        <rect x="52" y="168" width="14" height="5.5" rx="2" fill="#78350F"/>
                        <circle cx="59" cy="170.5" r="4.5" fill="#FFFFFF" stroke="#475569" stroke-width="1.4"/>
                        <!-- Hand + Thumbs-Up -->
                        <ellipse cx="73" cy="162" rx="10" ry="9" fill="url(#skinTone)" stroke="#C27D4E" stroke-width="1.2"/>
                        <path d="M74 155 L76 138" stroke="url(#skinTone)" stroke-width="6.5" stroke-linecap="round"/>
                      </g>

                      <!-- Neck & Face Head -->
                      <rect x="95" y="88" width="20" height="20" rx="7" fill="url(#skinTone)"/>
                      <ellipse cx="74" cy="67" rx="6.5" ry="9" fill="#E6AC7C" stroke="#B7794B" stroke-width="1.1"/>
                      <ellipse cx="136" cy="67" rx="6.5" ry="9" fill="#E6AC7C" stroke="#B7794B" stroke-width="1.1"/>
                      <ellipse cx="105" cy="65" rx="30" ry="32" fill="url(#skinTone)" stroke="#C27D4E" stroke-width="1.3"/>

                      <!-- Full Beard & Animated Talking Smile -->
                      <path d="M76 65 C76 90 89 99 105 99 C121 99 134 90 134 65 C129 73 122 79 105 79 C88 79 81 73 76 65 Z" fill="#2B1810"/>
                      <!-- Mouth (Lip-sync animated while speaking/guiding!) -->
                      <ellipse cx="105" cy="82" rx="11" ry="4.5" fill="#FFFFFF" class="human-mouth"/>

                      <!-- Expressive Eyes (Right Open + Left Winking) -->
                      <ellipse cx="93" cy="61" rx="5" ry="4.6" fill="#FFFFFF"/>
                      <circle cx="94" cy="61" r="2.6" fill="#1E1B18"/>
                      <circle cx="95" cy="60" r="0.9" fill="#FFFFFF"/>
                      <path class="eye-wink" d="M113 62 Q119 57 125 62" stroke="#2B1810" stroke-width="2.8" stroke-linecap="round" fill="none"/>
                      <path d="M87 52 Q93 48 99 52" stroke="#2B1810" stroke-width="2.5" stroke-linecap="round" fill="none"/>
                      <path d="M112 52 Q119 48 125 52" stroke="#2B1810" stroke-width="2.5" stroke-linecap="round" fill="none"/>
                      <path d="M105 61 L103 70 Q106 72 108 70" stroke="#B7794B" stroke-width="1.6" stroke-linecap="round" fill="none"/>

                      <!-- Curly Dark Brown Hair -->
                      <path d="M72 56 C67 41 75 26 87 22 C92 14 105 12 115 18 C126 14 138 24 137 37 C142 44 139 55 133 58 C130 43 120 37 105 38 C90 37 80 43 72 56 Z" fill="#3E2012"/>
                      <circle cx="86" cy="27" r="7.5" fill="#4A2717"/>
                      <circle cx="102" cy="21" r="8.5" fill="#4A2717"/>
                      <circle cx="118" cy="23" r="8.5" fill="#4A2717"/>
                      <circle cx="131" cy="33" r="6.5" fill="#3E2012"/>
                      <circle cx="79" cy="39" r="6.5" fill="#3E2012"/>
                    </g>
                  </svg>
                </div>

                <!-- Speech Guidance Box -->
                <div class="host-dialogue">
                  <div class="dialogue-title">{{ activeService().title }}</div>
                  <p class="dialogue-desc">{{ activeService().desc }}</p>
                  <a [routerLink]="activeService().ctaPath" class="dialogue-cta">
                    <span>{{ activeService().ctaLabel }}</span>
                    <i class="fa-solid fa-arrow-right"></i>
                  </a>
                </div>
              </div>
            </div>

            <!-- Exact Step-by-Step Instructions Card -->
            <div class="steps-card">
              <div class="steps-head">
                <strong><i class="fa-solid fa-list-check"></i> Exact Steps &amp; Instructions</strong>
                <span>Guided Walkthrough</span>
              </div>
              <ol class="guide-steps-list">
                @for (step of activeService().steps; track step; let idx = $index) {
                  <li>
                    <span class="step-num" [class.num-blue]="activeService().division === 'ventures'">{{ idx + 1 }}</span>
                    <span>{{ step }}</span>
                  </li>
                }
              </ol>

              <!-- Division Direct Assistance Footer -->
              <div class="asst-office-bar">
                @if (activeService().division === 'irrigation') {
                  <span>
                    <strong>Thozhan Irrigation · T. Jayachandran</strong><br>
                    21A Vijaya Nagar, Seelapadi, Dindigul - 624004
                  </span>
                  <a href="tel:9489528432" class="call-chip">94895 28432</a>
                } @else {
                  <span>
                    <strong>Thozhan Ventures · Mothilal S</strong><br>
                    29 Sathya Nagar, Collectorate Back Side, Dindigul
                  </span>
                  <a href="tel:9443880432" class="call-chip chip-blue">+91 94438 80432</a>
                }
              </div>
            </div>
          </aside>
        </div>

      </div>
    </section>
  `,
  styles: [`
    .studio-section {
      padding: clamp(2.75rem, 4.5vw, 4rem) 1.5rem;
      background: linear-gradient(180deg, #070E1A 0%, #0F172A 100%);
      color: #F8FAFC;
      border-top: 1px solid rgba(56, 189, 248, 0.16);
      border-bottom: 1px solid rgba(56, 189, 248, 0.16);
    }
    .studio-wrap {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .studio-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
    }
    .studio-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.3rem 0.75rem;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.35);
      color: #34D399;
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.06em;
      margin-bottom: 0.55rem;
    }
    .live-pulse {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10B981;
      box-shadow: 0 0 8px #10B981;
    }
    .studio-header h2 {
      margin: 0 0 0.35rem;
      font-size: clamp(1.45rem, 2.5vw, 2.05rem);
      font-weight: 800;
      color: #F8FAFC;
    }
    .studio-header p {
      margin: 0;
      font-size: 0.92rem;
      color: #94A3B8;
      max-width: 68ch;
    }
    .studio-top-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .ctrl-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.52rem 0.9rem;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(30, 41, 59, 0.75);
      color: #E2E8F0;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .ctrl-btn:hover { border-color: #38BDF8; color: #FFFFFF; }
    .ctrl-btn.active { background: rgba(245, 158, 11, 0.18); border-color: rgba(251, 191, 36, 0.48); color: #FDE68A; }

    /* Dual Service Selectors */
    .division-pills-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
    .div-pill-card {
      background: rgba(30, 41, 59, 0.65);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 0.95rem 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    .pill-card-green { border-color: rgba(16, 185, 129, 0.3); }
    .pill-card-blue { border-color: rgba(56, 189, 248, 0.3); }
    .div-pill-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.5rem;
      font-size: 0.8rem;
    }
    .div-pill-head strong { color: #F8FAFC; letter-spacing: 0.03em; }
    .div-pill-head span { color: #94A3B8; font-weight: 600; font-size: 0.75rem; }
    .pills-row { display: flex; flex-wrap: wrap; gap: 0.45rem; }
    .svc-pill {
      padding: 0.4rem 0.78rem;
      border-radius: 10px;
      border: 1px solid rgba(148, 163, 184, 0.22);
      background: rgba(15, 23, 42, 0.72);
      color: #CBD5E1;
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.18s ease;
    }
    .svc-pill:hover { border-color: #38BDF8; color: #FFFFFF; }
    .svc-pill.active-green { background: #059669; border-color: #10B981; color: #FFFFFF; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.38); }
    .svc-pill.active-blue { background: #0284C7; border-color: #38BDF8; color: #FFFFFF; box-shadow: 0 4px 14px rgba(56, 189, 248, 0.38); }

    /* Bento Grid */
    .studio-bento-grid {
      display: grid;
      grid-template-columns: 1.25fr 0.95fr;
      gap: 1.25rem;
      align-items: stretch;
    }
    .canvas-panel,
    .assistant-panel {
      background: rgba(30, 41, 59, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 18px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .canvas-viewport {
      position: relative;
      height: 410px;
      width: 100%;
    }
    .studio-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .stage-hud {
      position: absolute;
      top: 12px;
      left: 12px;
      max-width: 310px;
      padding: 0.7rem 0.9rem;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.84);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }
    .hud-badge {
      display: inline-block;
      font-size: 0.68rem;
      font-weight: 800;
      color: #34D399;
      letter-spacing: 0.05em;
    }
    .hud-badge.hud-blue { color: #38BDF8; }
    .stage-hud h3 { margin: 0.15rem 0; font-size: 0.96rem; color: #F8FAFC; }
    .stage-hud p { margin: 0; font-size: 0.74rem; color: #94A3B8; }

    .layer-bar {
      position: absolute;
      bottom: 12px;
      left: 12px;
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }
    .layer-chip {
      padding: 0.3rem 0.65rem;
      border-radius: 8px;
      font-size: 0.74rem;
      font-weight: 700;
      background: rgba(15, 23, 42, 0.85);
      color: #E2E8F0;
      border: 1px solid rgba(56, 189, 248, 0.35);
      cursor: pointer;
    }
    .layer-chip.off { opacity: 0.45; }

    .telemetry-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(15, 23, 42, 0.72);
    }
    .tele-box {
      padding: 0.75rem 0.85rem;
      border-right: 1px solid rgba(255, 255, 255, 0.06);
      display: flex;
      flex-direction: column;
      gap: 0.18rem;
    }
    .tele-box:last-child { border-right: none; }
    .tele-box span { font-size: 0.7rem; color: #94A3B8; }
    .tele-box strong { font-size: 0.86rem; font-weight: 800; }
    .c-cyan { color: #38BDF8; }
    .c-green { color: #34D399; }
    .c-amber { color: #FBBF24; }
    .c-indigo { color: #A5B4FC; }

    /* Electronic / Online Full-Body Presenter Card */
    .assistant-panel {
      padding: 1rem;
      gap: 0.9rem;
      justify-content: space-between;
    }
    .video-host-stage {
      position: relative;
      border-radius: 14px;
      padding: 0.85rem;
      background: radial-gradient(circle at 30% 25%, rgba(16, 185, 129, 0.16), rgba(15, 23, 42, 0.92));
      border: 1px solid rgba(56, 189, 248, 0.25);
      overflow: hidden;
    }
    .video-chrome {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      margin-bottom: 0.65rem;
      font-size: 0.7rem;
    }
    .rec-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.18rem 0.55rem;
      border-radius: 999px;
      background: rgba(244, 63, 94, 0.18);
      border: 1px solid rgba(244, 63, 94, 0.42);
      color: #FDA4AF;
      font-weight: 800;
    }
    .rec-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #F43F5E;
      animation: pulseRec 1.4s infinite ease-in-out;
    }
    .eq-bars {
      display: inline-flex;
      align-items: flex-end;
      gap: 2.5px;
      height: 14px;
    }
    .eq-bars span {
      width: 3px;
      height: 5px;
      border-radius: 2px;
      background: #38BDF8;
      animation: eqDance 0.9s infinite ease-in-out alternate;
    }
    .eq-bars span:nth-child(2) { animation-delay: 0.15s; height: 11px; }
    .eq-bars span:nth-child(3) { animation-delay: 0.3s; height: 8px; }
    .eq-bars span:nth-child(4) { animation-delay: 0.45s; height: 13px; }
    .eq-bars span:nth-child(5) { animation-delay: 0.6s; height: 6px; }
    .step-index { color: #94A3B8; font-family: monospace; font-weight: 700; }

    .host-layout {
      display: grid;
      grid-template-columns: 155px 1fr;
      gap: 0.85rem;
      align-items: center;
    }
    .full-human-stage {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: flex-end;
    }
    .full-human-svg {
      width: 146px;
      height: auto;
      filter: drop-shadow(0 12px 20px rgba(2, 6, 23, 0.6));
    }
    .human-breathe { animation: bodyBreathe 3.2s ease-in-out infinite; transform-origin: 105px 310px; }
    .arm-gesture { animation: armWave 2.6s ease-in-out infinite; transform-origin: 73px 132px; }
    .plant-sway { animation: saplingTilt 3s ease-in-out infinite; transform-origin: 163px 166px; }
    .eye-wink { animation: winkAnim 4.5s ease-in-out infinite; transform-origin: 119px 62px; }
    .is-talking .human-mouth { animation: mouthSpeak 0.38s ease-in-out infinite alternate; transform-origin: 105px 82px; }

    .host-dialogue {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .dialogue-title { font-size: 0.98rem; font-weight: 800; color: #F8FAFC; line-height: 1.25; }
    .dialogue-desc { margin: 0; font-size: 0.8rem; color: #CBD5E1; line-height: 1.5; }
    .dialogue-cta {
      align-self: flex-start;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.42rem 0.85rem;
      border-radius: 999px;
      background: linear-gradient(135deg, #F59E0B, #FBBF24);
      color: #0F172A;
      font-size: 0.78rem;
      font-weight: 800;
      text-decoration: none;
    }

    /* Steps List */
    .steps-card {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      flex: 1;
    }
    .steps-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.78rem;
      color: #94A3B8;
    }
    .steps-head strong { color: #E2E8F0; }
    .guide-steps-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }
    .guide-steps-list li {
      display: flex;
      align-items: flex-start;
      gap: 0.55rem;
      padding: 0.48rem 0.65rem;
      border-radius: 10px;
      background: rgba(15, 23, 42, 0.58);
      border: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 0.78rem;
      color: #E2E8F0;
      line-height: 1.4;
    }
    .step-num {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #059669;
      color: #FFFFFF;
      font-size: 0.7rem;
      font-weight: 800;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .step-num.num-blue { background: #0284C7; }

    .asst-office-bar {
      margin-top: auto;
      padding: 0.65rem 0.8rem;
      border-radius: 12px;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(56, 189, 248, 0.22);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.6rem;
      font-size: 0.75rem;
      color: #CBD5E1;
    }
    .call-chip {
      padding: 0.35rem 0.7rem;
      border-radius: 8px;
      background: #059669;
      color: #FFFFFF;
      font-weight: 800;
      text-decoration: none;
      white-space: nowrap;
    }
    .call-chip.chip-blue { background: #0284C7; }

    @keyframes pulseRec { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
    @keyframes eqDance { from { transform: scaleY(0.45); } to { transform: scaleY(1.2); } }
    @keyframes bodyBreathe { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-3px); } }
    @keyframes armWave { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-6deg); } }
    @keyframes saplingTilt { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(4deg); } }
    @keyframes winkAnim { 0%, 44%, 54%, 100% { transform: scaleY(1); } 48%, 50% { transform: scaleY(0.12); } }
    @keyframes mouthSpeak { from { transform: scaleY(0.65); } to { transform: scaleY(1.35); } }

    @media (prefers-reduced-motion: reduce) {
      .human-breathe, .arm-gesture, .plant-sway, .eye-wink, .human-mouth, .eq-bars span {
        animation: none !important;
      }
    }

    @media (max-width: 1080px) {
      .division-pills-grid,
      .studio-bento-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 600px) {
      .host-layout { grid-template-columns: 1fr; text-align: center; }
      .dialogue-cta { align-self: center; }
      .telemetry-strip { grid-template-columns: repeat(2, 1fr); }
    }
  `],
})
export class FieldAssistantStudioComponent implements AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('studioCanvas') private canvasRef?: ElementRef<HTMLCanvasElement>;

  protected readonly services = GUIDE_SERVICES;
  protected readonly irrigationServices = GUIDE_SERVICES.filter((s) => s.division === 'irrigation');
  protected readonly venturesServices = GUIDE_SERVICES.filter((s) => s.division === 'ventures');

  protected readonly activeIndex = signal(0);
  protected readonly activeService = computed(() => this.services[this.activeIndex()] ?? this.services[0]);
  protected readonly autoTour = signal(true);
  protected readonly voiceEnabled = signal(false);
  protected readonly isTalking = signal(true);
  protected readonly layers = signal({
    drip: true,
    sprinkler: true,
    drone: true,
    tractor: true,
    solar: true,
  });

  private rafId: number | null = null;
  private tourInterval: ReturnType<typeof setInterval> | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private t = 0;

  private readonly drops = Array.from({ length: 28 }, (_, i) => ({
    xRatio: 0.14 + (i % 10) * 0.056,
    yOff: (i * 17) % 42,
    spd: 0.65 + (i % 4) * 0.2,
  }));
  private readonly sprinkles = Array.from({ length: 36 }, (_, i) => ({
    origin: i < 18 ? 0.34 : 0.56,
    angle: -Math.PI * 0.85 + (i % 18) * ((Math.PI * 0.7) / 17),
    phase: (i * 0.13) % 1,
  }));
  private readonly pulses = Array.from({ length: 14 }, (_, i) => ({ p: i / 14 }));

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.resizeCanvas();
    this.attachResizeObserver();

    this.ngZone.runOutsideAngular(() => {
      const stepFrame = () => {
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        this.t += reduce ? 0 : 0.018;
        this.drawFrame();
        this.rafId = requestAnimationFrame(stepFrame);
      };
      this.rafId = requestAnimationFrame(stepFrame);

      this.tourInterval = setInterval(() => {
        if (this.autoTour()) {
          this.ngZone.run(() => this.advance(1));
        }
      }, 6000);
    });
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.tourInterval !== null) clearInterval(this.tourInterval);
    this.resizeObserver?.disconnect();
    if (isPlatformBrowser(this.platformId) && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  protected pickServiceById(id: string): void {
    const idx = this.services.findIndex((s) => s.id === id);
    if (idx < 0) return;
    this.autoTour.set(false);
    this.activeIndex.set(idx);
    this.speakCurrentService();
  }

  protected nextService(): void {
    this.autoTour.set(false);
    this.advance(1);
    this.speakCurrentService();
  }

  protected prevService(): void {
    this.autoTour.set(false);
    this.advance(-1);
    this.speakCurrentService();
  }

  protected toggleAutoTour(): void {
    this.autoTour.update((v) => !v);
  }

  protected toggleVoice(): void {
    this.voiceEnabled.update((v) => !v);
    if (this.voiceEnabled()) {
      this.speakCurrentService();
    } else if (isPlatformBrowser(this.platformId) && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  protected toggleLayer(key: keyof ReturnType<typeof this.layers>): void {
    this.layers.update((curr) => ({ ...curr, [key]: !curr[key] }));
  }

  private advance(delta: number): void {
    this.activeIndex.update((i) => (i + delta + this.services.length) % this.services.length);
  }

  private speakCurrentService(): void {
    if (!this.voiceEnabled() || !isPlatformBrowser(this.platformId) || !('speechSynthesis' in window)) return;
    const svc = this.activeService();
    window.speechSynthesis.cancel();
    const msg = new SpeechSynthesisUtterance(`${svc.title}. ${svc.desc} Step 1: ${svc.steps[0]}`);
    msg.rate = 1.0;
    window.speechSynthesis.speak(msg);
  }

  private attachResizeObserver(): void {
    const host = this.canvasRef?.nativeElement.parentElement;
    if (!host || typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
    this.resizeObserver.observe(host);
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    canvas.height = Math.max(260, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private drawFrame(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const svc = this.activeService();
    const layerState = this.layers();

    // Deep Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#061224');
    sky.addColorStop(1, '#0F293B');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Sun Glow
    const sunX = w * 0.56, sunY = h * 0.16;
    const sun = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 55);
    sun.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
    sun.addColorStop(0.5, 'rgba(251, 191, 36, 0.25)');
    sun.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 55, 0, Math.PI * 2);
    ctx.fill();

    // Rolling Green Hills & Orchard Landscaping Trees
    ctx.fillStyle = '#064E3B';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.55);
    ctx.quadraticCurveTo(w * 0.32, h * 0.44, w * 0.62, h * 0.52);
    ctx.quadraticCurveTo(w * 0.85, h * 0.58, w, h * 0.48);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    for (const tx of [0.76, 0.83, 0.91]) {
      const x = w * tx, y = h * 0.54;
      const sway = Math.sin(this.t * 1.8 + tx * 8) * 2;
      ctx.fillStyle = '#78350F';
      ctx.fillRect(x - 2.5, y - 16, 5, 18);
      ctx.fillStyle = svc.id === 'landscaping' ? '#22C55E' : '#15803D';
      ctx.beginPath();
      ctx.arc(x + sway, y - 22, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soil Bed
    const soil = ctx.createLinearGradient(0, h * 0.58, 0, h);
    soil.addColorStop(0, '#065F46');
    soil.addColorStop(0.28, '#2D1E16');
    soil.addColorStop(1, '#17100C');
    ctx.fillStyle = soil;
    ctx.fillRect(0, h * 0.58, w, h * 0.42);

    // Hydraulic Blueprint Grid when Design Systems is active
    if (svc.id === 'design') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      for (let gx = w * 0.08; gx < w * 0.92; gx += 34) {
        ctx.beginPath();
        ctx.moveTo(gx, h * 0.58);
        ctx.lineTo(gx, h * 0.94);
        ctx.stroke();
      }
      for (let gy = h * 0.60; gy < h * 0.94; gy += 22) {
        ctx.beginPath();
        ctx.moveTo(w * 0.08, gy);
        ctx.lineTo(w * 0.92, gy);
        ctx.stroke();
      }
    }

    const pipeY = h * 0.69;

    // Solar Panel + Spinning Motor + Automation Controller
    if (layerState.solar) {
      const sx = w * 0.05, sy = h * 0.43;
      ctx.fillStyle = '#1E3A8A';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 24);
      ctx.lineTo(sx + 48, sy);
      ctx.lineTo(sx + 66, sy + 18);
      ctx.lineTo(sx + 18, sy + 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const mx = w * 0.11, my = pipeY - 4;
      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2;
      const rot = this.t * 6;
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(rot) * 8, my + Math.sin(rot) * 8);
      ctx.lineTo(mx - Math.cos(rot) * 8, my - Math.sin(rot) * 8);
      ctx.moveTo(mx + Math.cos(rot + Math.PI / 2) * 8, my + Math.sin(rot + Math.PI / 2) * 8);
      ctx.lineTo(mx - Math.cos(rot + Math.PI / 2) * 8, my - Math.sin(rot + Math.PI / 2) * 8);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -this.t * 25;
      ctx.beginPath();
      ctx.moveTo(sx + 34, sy + 36);
      ctx.lineTo(mx, my - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wireless Smart Valve Node
      const vx = w * 0.21;
      ctx.fillStyle = '#6366F1';
      ctx.beginPath();
      ctx.roundRect(vx - 11, pipeY - 14, 22, 20, 5);
      ctx.fill();
      const waveR = 13 + ((this.t * 18) % 16);
      ctx.strokeStyle = `rgba(99, 102, 241, ${1 - (waveR - 13) / 16})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(vx, pipeY - 15, waveR, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
    }

    // Main PVC / HDPE Pipe
    ctx.strokeStyle = svc.division === 'ventures' ? '#0EA5E9' : '#334155';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.11, pipeY);
    ctx.lineTo(w * 0.88, pipeY);
    ctx.stroke();

    ctx.fillStyle = '#7DD3FC';
    for (const p of this.pulses) {
      p.p = (p.p + 0.008) % 1;
      const px = w * (0.12 + p.p * 0.74);
      ctx.beginPath();
      ctx.arc(px, pipeY, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Storage Tank Plumbing Assembly
    const tkX = w * 0.86, tkY = h * 0.56;
    ctx.fillStyle = '#E2E8F0';
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tkX - 18, tkY, 36, 36, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    const lvl = 16 + Math.sin(this.t * 2) * 3;
    ctx.fillRect(tkX - 16, tkY + (34 - lvl), 32, lvl);

    // Crop Rows + Moisture Halos
    for (let i = 0; i < 8; i++) {
      const cx = w * (0.16 + i * 0.075);
      const sway = Math.sin(this.t * 2 + i) * 2.5;
      if (layerState.drip) {
        const halo = ctx.createRadialGradient(cx, pipeY + 17, 2, cx, pipeY + 17, 22);
        halo.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
        halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, pipeY + 17, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(cx, pipeY + 3);
      ctx.quadraticCurveTo(cx + sway * 0.5, pipeY - 16, cx + sway, pipeY - 30);
      ctx.stroke();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.ellipse(cx - 7 + sway * 0.6, pipeY - 18, 8, 4, -0.45, 0, Math.PI * 2);
      ctx.ellipse(cx + 7 + sway * 0.8, pipeY - 22, 8, 4, 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    if (layerState.drip) {
      for (const d of this.drops) {
        d.yOff = (d.yOff + d.spd) % 40;
        const dx = w * d.xRatio, dy = pipeY + 5 + d.yOff;
        ctx.fillStyle = `rgba(56, 189, 248, ${1 - d.yOff / 40})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (layerState.sprinkler) {
      for (const oxRatio of [0.34, 0.56]) {
        const rx = w * oxRatio;
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(rx, pipeY);
        ctx.lineTo(rx, pipeY - 38);
        ctx.stroke();
      }
      for (const sp of this.sprinkles) {
        sp.phase = (sp.phase + 0.018) % 1;
        const ox = w * sp.origin, oy = pipeY - 38;
        const dist = sp.phase * 66;
        const x = ox + Math.cos(sp.angle) * dist;
        const y = oy + Math.sin(sp.angle) * dist + sp.phase * sp.phase * 48;
        ctx.fillStyle = `rgba(125, 211, 252, ${1 - sp.phase})`;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Blue Agricultural Tractor
    if (layerState.tractor) {
      const tx = w * (0.62 + Math.sin(this.t * 0.55) * 0.06);
      const ty = h * 0.58;
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.roundRect(tx - 24, ty - 20, 40, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(tx - 2, ty - 32, 16, 13);
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(tx + 12, ty - 2, 10, 0, Math.PI * 2);
      ctx.arc(tx - 16, ty + 1, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(tx + 12, ty - 2, 4.5, 0, Math.PI * 2);
      ctx.arc(tx - 16, ty + 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Agricultural Spraying Drone
    if (layerState.drone) {
      const dx = w * (0.42 + Math.sin(this.t * 0.9) * 0.14);
      const dy = h * (0.23 + Math.cos(this.t * 2.1) * 0.025);
      if (svc.id === 'drone') {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.beginPath();
        ctx.moveTo(dx - 6, dy + 8);
        ctx.lineTo(dx - 38, dy + 96);
        ctx.lineTo(dx + 38, dy + 96);
        ctx.lineTo(dx + 6, dy + 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(dx - 24, dy);
      ctx.lineTo(dx + 24, dy);
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.roundRect(dx - 11, dy - 6, 22, 12, 4);
      ctx.fill();
      const bladeW = 10 + Math.abs(Math.sin(this.t * 24)) * 8;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dx - 24 - bladeW, dy - 4);
      ctx.lineTo(dx - 24 + bladeW, dy - 4);
      ctx.moveTo(dx + 24 - bladeW, dy - 4);
      ctx.lineTo(dx + 24 + bladeW, dy - 4);
      ctx.stroke();
    }

    // Active Feature Focus Ring
    const fx = w * svc.focus.x;
    const fy = h * svc.focus.y;
    const pulseR = 17 + Math.sin(this.t * 4.5) * 4;
    ctx.strokeStyle = svc.division === 'irrigation' ? 'rgba(16, 185, 129, 0.95)' : 'rgba(56, 189, 248, 0.95)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(fx, fy, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(fx - 64, fy - pulseR - 28, 128, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(svc.focus.tag, fx, fy - pulseR - 13);
  }
}
