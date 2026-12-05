/**
 * Thozhan Irrigation — Cloudflare Worker API Gateway
 * Serves /api/v1/* endpoints directly alongside ./dist/browser SPA assets.
 * Uses Cloudflare D1 (binding: DB) when attached, with safe read/auth fallback before D1 binding.
 */

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[]; success: boolean }>;
  run(): Promise<{ success: boolean; meta: { last_row_id?: number; changes?: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>;
}

interface AssetFetcher {
  fetch(request: Request): Promise<Response>;
}

export interface Env {
  ASSETS: AssetFetcher;
  DB?: D1Database;
  JWT_SECRET?: string;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD_HASH?: string;
}

interface AdminUserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  is_superuser: number;
  is_staff: number;
  is_active: number;
}

interface ProductRow {
  id: number;
  title_en: string;
  title_ta: string;
  desc: string;
  price_numeric: number;
  price_unit_text: string;
  icon_class: string;
  image_url: string;
  is_subsidy_eligible: number | boolean;
  sort_order?: number;
}

interface JwtPayload {
  sub: string;
  token_type: 'access' | 'refresh';
  is_superuser: boolean;
  is_staff: boolean;
  email: string;
  iat: number;
  exp: number;
}

// Initial salted PBKDF2-SHA256 verifier for superadmin bootstrap (no plaintext stored)
const BOOTSTRAP_SUPERADMIN_USER = 'ThozhanMothi';
const BOOTSTRAP_SUPERADMIN_EMAIL = 'mothi@thozhan.in';
const BOOTSTRAP_SUPERADMIN_HASH =
  'pbkdf2_sha256$100000$jgRMjbbJAQspacgsrDM/Eg==$VVnYMUnxNoYuaBUyBxJNKW1v6Ab1q/R/pmXd/aBBiwo=';

const SEED_PRODUCTS: ProductRow[] = [
  {
    id: 1,
    title_en: 'Drip Irrigation Kit',
    title_ta: 'சொட்டு நீர் பாசனம்',
    desc: 'Precision root-zone water & fertigation kit with HDPE main line, 16mm inline drip laterals, disc filter & Venturi injector.',
    price_numeric: 24500,
    price_unit_text: '/ Acre',
    icon_class: 'fa-solid fa-faucet-drip',
    image_url: '/photos/drip.png',
    is_subsidy_eligible: true,
  },
  {
    id: 2,
    title_en: 'Sprinkler Micro Head System',
    title_ta: 'தெளிப்பு நீர் பாசனம்',
    desc: 'Uniform overhead misting network with quick-coupling HDPE pipes, risers, brass nozzles & control valves.',
    price_numeric: 18200,
    price_unit_text: '/ Acre',
    icon_class: 'fa-solid fa-cloud-showers-heavy',
    image_url: '/photos/sprinkler.png',
    is_subsidy_eligible: true,
  },
  {
    id: 3,
    title_en: 'Rain Gun Irrigation System',
    title_ta: 'மழை துப்பாக்கி பாசனம்',
    desc: 'High-throw 360° rotating water cannon covering 15–30m radius for sugarcane, maize & fodder.',
    price_numeric: 32000,
    price_unit_text: '/ Acre',
    icon_class: 'fa-solid fa-cloud-showers-water',
    image_url: '/photos/raingun.png',
    is_subsidy_eligible: true,
  },
  {
    id: 4,
    title_en: 'Solar Agri Pump Integration',
    title_ta: 'சோலார் பம்ப் செட்',
    desc: 'Grid-independent 3HP–10HP solar PV pumping array with MPPT controller coupled directly to drip networks.',
    price_numeric: 85000,
    price_unit_text: '/ Unit',
    icon_class: 'fa-solid fa-solar-panel',
    image_url: '/photos/solar.png',
    is_subsidy_eligible: true,
  },
];

const SEED_TESTIMONIALS = [
  {
    id: 1,
    name: 'K. Murugesan',
    role: 'Vegetable & Tomato Farmer',
    content:
      'Thozhan Irrigation handled our PMKSY 100% subsidy paperwork with zero hassle. Yield improved by 35% in our Dindigul farm.',
    rating: 5,
    avatar_url: null,
    district: 'Dindigul',
  },
  {
    id: 2,
    name: 'S. Selvaraj',
    role: 'Sugarcane Grower',
    content:
      'The Rain Gun system cut our water requirement in half. Excellent after-sales service and genuine fittings.',
    rating: 5,
    avatar_url: null,
    district: 'Karur',
  },
  {
    id: 3,
    name: 'A. Meenakshi',
    role: 'Moringa & Coconut Planter',
    content:
      'Solar pump integration with drip system has completely freed us from EB power cut worries.',
    rating: 5,
    avatar_url: null,
    district: 'Madurai',
  },
];

const SEED_BLOG_POSTS = [
  {
    id: 1,
    title: 'PMKSY 100% Micro-Irrigation Subsidy Guide for Tamil Nadu Farmers (2026)',
    slug: 'pmksy-100-micro-irrigation-subsidy-guide-2026',
    summary:
      'Complete Patta, Chitta, Adangal, and Aadhaar document checklist to unlock 100% grant for small farmers up to 5 acres.',
    content:
      'Small and marginal farmers holding up to 5 acres qualify for 100% subsidy support under the Tamil Nadu Horticulture & PMKSY micro-irrigation scheme. Prepare Patta, Chitta, Adangal, Aadhaar, ration card, and two passport photos before filing your portal application.',
    author: 'Jayachandran',
    cover_image: null,
    tags: ['pmksy', 'subsidy', 'tn-govt', 'drip'],
    published: true,
    created_at: '2026-10-12T09:00:00Z',
    updated_at: '2026-10-12T09:00:00Z',
  },
];

const rateBuckets = new Map<string, number[]>();
let ephemeralJwtSecret: string | null = null;
let schemaInitialized = false;

function json(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function checkRateLimit(key: string, maxPerMin: number): boolean {
  const now = Date.now();
  const cutoff = now - 60_000;
  const recent = (rateBuckets.get(key) ?? []).filter((t) => t > cutoff);
  if (recent.length >= maxPerMin) {
    rateBuckets.set(key, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(key, recent);
  return true;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str: string): Uint8Array {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 100_000;
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    keyMaterial,
    256
  );
  return `pbkdf2_sha256$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(new Uint8Array(derived))}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 100_000) return false;
  const salt = base64ToBytes(parts[2]);
  const expected = base64ToBytes(parts[3]);

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    keyMaterial,
    256
  );
  return timingSafeEqual(new Uint8Array(derived), expected);
}

async function getJwtSecret(env: Env): Promise<string> {
  if (env.JWT_SECRET && env.JWT_SECRET.length >= 16) {
    return env.JWT_SECRET;
  }
  if (env.DB) {
    const existing = await env.DB.prepare('SELECT value FROM app_config WHERE key = ?')
      .bind('jwt_secret')
      .first<{ value: string }>();
    if (existing?.value) return existing.value;

    const generated = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    await env.DB.prepare('INSERT OR IGNORE INTO app_config (key, value) VALUES (?, ?)')
      .bind('jwt_secret', generated)
      .run();
    const stored = await env.DB.prepare('SELECT value FROM app_config WHERE key = ?')
      .bind('jwt_secret')
      .first<{ value: string }>();
    if (stored?.value) return stored.value;
  }
  if (!ephemeralJwtSecret) {
    ephemeralJwtSecret = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  }
  return ephemeralJwtSecret;
}

async function signJwt(payload: JwtPayload, secret: string): Promise<string> {
  const headerB64 = toBase64Url(new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput));
  return `${signingInput}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifyJwt(token: string, secret: string, expectedType: 'access' | 'refresh'): Promise<JwtPayload | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const signingInput = `${parts[0]}.${parts[1]}`;
  const sigBytes = fromBase64Url(parts[2]);

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );
  const ok = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(signingInput));
  if (!ok) return null;

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(parts[1]))) as JwtPayload;
    if (payload.token_type !== expectedType) return null;
    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaInitialized) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS app_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      is_superuser INTEGER NOT NULL DEFAULT 0,
      is_staff INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title_en TEXT NOT NULL,
      title_ta TEXT NOT NULL DEFAULT '',
      desc TEXT NOT NULL DEFAULT '',
      price_numeric INTEGER NOT NULL DEFAULT 0,
      price_unit_text TEXT NOT NULL DEFAULT '/ Acre',
      icon_class TEXT NOT NULL DEFAULT 'fa-solid fa-faucet-drip',
      image_url TEXT NOT NULL DEFAULT '/photos/drip.png',
      is_subsidy_eligible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS quotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_name TEXT NOT NULL,
      phone_number TEXT NOT NULL DEFAULT '9489528432',
      district TEXT NOT NULL DEFAULT 'Dindigul',
      product_id INTEGER,
      product_title TEXT NOT NULL DEFAULT '',
      land_size_acres REAL NOT NULL,
      estimated_project_cost TEXT NOT NULL,
      projected_subsidy_amount TEXT NOT NULL,
      farmer_contribution TEXT NOT NULL,
      subsidy_percent INTEGER NOT NULL DEFAULT 100,
      status TEXT NOT NULL DEFAULT 'PENDING',
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      district TEXT NOT NULL DEFAULT 'Dindigul',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'NEW',
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL DEFAULT 'Jayachandran',
      cover_image TEXT,
      tags TEXT NOT NULL DEFAULT '[]',
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5,
      avatar_url TEXT,
      district TEXT NOT NULL DEFAULT 'Tamil Nadu',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    )`),
  ]);

  const userCount = await db.prepare('SELECT COUNT(*) AS cnt FROM admin_users').first<{ cnt: number }>();
  if ((userCount?.cnt ?? 0) === 0) {
    await db
      .prepare(
        `INSERT OR IGNORE INTO admin_users (username, email, password_hash, is_superuser, is_staff, is_active, created_at)
         VALUES (?, ?, ?, 1, 1, 1, ?)`
      )
      .bind(
        BOOTSTRAP_SUPERADMIN_USER,
        BOOTSTRAP_SUPERADMIN_EMAIL,
        BOOTSTRAP_SUPERADMIN_HASH,
        new Date().toISOString()
      )
      .run();
  }

  const prodCount = await db.prepare('SELECT COUNT(*) AS cnt FROM products').first<{ cnt: number }>();
  if ((prodCount?.cnt ?? 0) === 0) {
    const now = new Date().toISOString();
    await db.batch(
      SEED_PRODUCTS.map((p, idx) =>
        db
          .prepare(
            `INSERT INTO products (title_en, title_ta, desc, price_numeric, price_unit_text, icon_class, image_url, is_subsidy_eligible, sort_order, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            p.title_en,
            p.title_ta,
            p.desc,
            p.price_numeric,
            p.price_unit_text,
            p.icon_class,
            p.image_url,
            p.is_subsidy_eligible ? 1 : 0,
            idx,
            now
          )
      )
    );
  }

  const testCount = await db.prepare('SELECT COUNT(*) AS cnt FROM testimonials').first<{ cnt: number }>();
  if ((testCount?.cnt ?? 0) === 0) {
    await db.batch(
      SEED_TESTIMONIALS.map((t, idx) =>
        db
          .prepare(
            `INSERT INTO testimonials (name, role, content, rating, avatar_url, district, is_active, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
          )
          .bind(t.name, t.role, t.content, t.rating, t.avatar_url, t.district, idx)
      )
    );
  }

  const blogCount = await db.prepare('SELECT COUNT(*) AS cnt FROM blog_posts').first<{ cnt: number }>();
  if ((blogCount?.cnt ?? 0) === 0) {
    await db.batch(
      SEED_BLOG_POSTS.map((b) =>
        db
          .prepare(
            `INSERT OR IGNORE INTO blog_posts (title, slug, summary, content, author, cover_image, tags, published, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            b.title,
            b.slug,
            b.summary,
            b.content,
            b.author,
            b.cover_image,
            JSON.stringify(b.tags),
            b.published ? 1 : 0,
            b.created_at,
            b.updated_at
          )
      )
    );
  }

  schemaInitialized = true;
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const parsed = await request.json();
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

async function requireAdmin(request: Request, env: Env): Promise<JwtPayload | Response> {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return json({ detail: 'Authentication credentials were not provided.' }, 401);
  }
  const token = authHeader.slice(7).trim();
  const secret = await getJwtSecret(env);
  const claims = await verifyJwt(token, secret, 'access');
  if (!claims || !claims.is_staff) {
    return json({ detail: 'Given token not valid for any token type.' }, 401);
  }
  return claims;
}

function serializeProduct(p: ProductRow) {
  return {
    id: p.id,
    title_en: p.title_en,
    title_ta: p.title_ta,
    desc: p.desc,
    price_numeric: Number(p.price_numeric),
    price_unit_text: p.price_unit_text,
    icon_class: p.icon_class,
    image_url: p.image_url,
    is_subsidy_eligible: Boolean(p.is_subsidy_eligible),
  };
}

function serializeBlog(row: Record<string, unknown>) {
  let tags: string[] = [];
  if (Array.isArray(row['tags'])) {
    tags = row['tags'].map(String);
  } else if (typeof row['tags'] === 'string') {
    try {
      const parsed = JSON.parse(row['tags']);
      if (Array.isArray(parsed)) tags = parsed.map(String);
    } catch {
      tags = [];
    }
  }
  return {
    id: Number(row['id']),
    title: String(row['title'] ?? ''),
    slug: String(row['slug'] ?? ''),
    summary: String(row['summary'] ?? ''),
    content: String(row['content'] ?? ''),
    author: String(row['author'] ?? 'Jayachandran'),
    cover_image: row['cover_image'] ? String(row['cover_image']) : null,
    tags,
    published: Boolean(row['published']),
    created_at: String(row['created_at'] ?? ''),
    updated_at: String(row['updated_at'] ?? ''),
  };
}

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return base || `guide-${Date.now()}`;
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      },
    });
  }

  if (env.DB) {
    await ensureSchema(env.DB);
  }

  const rawPath = url.pathname.replace(/\/+$/, '') || '/';
  const path = rawPath.startsWith('/api/v1') ? rawPath.slice(7) || '/' : rawPath;
  const method = request.method.toUpperCase();
  const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';

  // ── Health Check ─────────────────────────────────────────
  if (path === '/health' && method === 'GET') {
    return json({
      status: 'healthy',
      database: env.DB ? 'd1-connected' : 'stateless-preview',
      secret_configured: Boolean(env.JWT_SECRET),
      version: '2.0.0',
    });
  }

  // ── JWT Login ────────────────────────────────────────────
  if (path === '/auth/token' && method === 'POST') {
    if (!checkRateLimit(`login:${clientIp}`, 15)) {
      return json({ detail: 'Request was throttled. Expected available in 60 seconds.' }, 429);
    }

    const body = await readBody(request);
    const username = String(body['username'] ?? '').trim();
    const password = String(body['password'] ?? '');
    if (!username || !password) {
      return json({ detail: 'No active account found with the given credentials' }, 401);
    }

    let matchedUser: AdminUserRow | null = null;
    if (env.DB) {
      const row = await env.DB.prepare(
        'SELECT id, username, email, password_hash, is_superuser, is_staff, is_active FROM admin_users WHERE username = ? LIMIT 1'
      )
        .bind(username)
        .first<AdminUserRow>();
      if (row && row.is_active) {
        const ok = await verifyPassword(password, row.password_hash);
        if (ok) matchedUser = row;
      }
    } else {
      const expectedUser = env.ADMIN_USERNAME || BOOTSTRAP_SUPERADMIN_USER;
      const expectedHash = env.ADMIN_PASSWORD_HASH || BOOTSTRAP_SUPERADMIN_HASH;
      if (username === expectedUser && (await verifyPassword(password, expectedHash))) {
        matchedUser = {
          id: 1,
          username: expectedUser,
          email: BOOTSTRAP_SUPERADMIN_EMAIL,
          password_hash: expectedHash,
          is_superuser: 1,
          is_staff: 1,
          is_active: 1,
        };
      }
    }

    if (!matchedUser || !matchedUser.is_staff) {
      return json({ detail: 'No active account found with the given credentials' }, 401);
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const secret = await getJwtSecret(env);
    const baseClaims = {
      sub: matchedUser.username,
      is_superuser: Boolean(matchedUser.is_superuser),
      is_staff: Boolean(matchedUser.is_staff),
      email: matchedUser.email,
      iat: nowSec,
    };
    const access = await signJwt({ ...baseClaims, token_type: 'access', exp: nowSec + 8 * 3600 }, secret);
    const refresh = await signJwt({ ...baseClaims, token_type: 'refresh', exp: nowSec + 7 * 86400 }, secret);
    return json({ access, refresh });
  }

  // ── JWT Refresh ──────────────────────────────────────────
  if (path === '/auth/token/refresh' && method === 'POST') {
    const body = await readBody(request);
    const refresh = String(body['refresh'] ?? '');
    const secret = await getJwtSecret(env);
    const claims = await verifyJwt(refresh, secret, 'refresh');
    if (!claims) {
      return json({ detail: 'Token is invalid or expired' }, 401);
    }
    const nowSec = Math.floor(Date.now() / 1000);
    const access = await signJwt(
      { ...claims, token_type: 'access', iat: nowSec, exp: nowSec + 8 * 3600 },
      secret
    );
    return json({ access });
  }

  // ── Password Rotation ────────────────────────────────────
  if (path === '/auth/change-password' && method === 'POST') {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    if (!env.DB) {
      return json(
        { detail: 'Cloudflare D1 binding "DB" is required to persist rotated passwords.' },
        503
      );
    }

    const body = await readBody(request);
    const currentPassword = String(body['current_password'] ?? '');
    const newPassword = String(body['new_password'] ?? '');
    if (!currentPassword || !newPassword) {
      return json({ detail: 'Current password and new password are required.' }, 400);
    }
    if (newPassword.length < 10) {
      return json({ detail: 'New password must be at least 10 characters long.' }, 400);
    }
    if (currentPassword === newPassword) {
      return json({ detail: 'New password must differ from your current password.' }, 400);
    }

    const userRow = await env.DB.prepare(
      'SELECT id, password_hash FROM admin_users WHERE username = ? LIMIT 1'
    )
      .bind(claims.sub)
      .first<{ id: number; password_hash: string }>();

    if (!userRow || !(await verifyPassword(currentPassword, userRow.password_hash))) {
      return json({ detail: 'Current password is incorrect.' }, 400);
    }

    const nextHash = await hashPassword(newPassword);
    await env.DB.prepare('UPDATE admin_users SET password_hash = ? WHERE id = ?')
      .bind(nextHash, userRow.id)
      .run();

    return json({ status: 'password_updated' });
  }

  // ── Authenticated Admin Profile ──────────────────────────
  if (path === '/admin/me' && method === 'GET') {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    return json({
      username: claims.sub,
      email: claims.email,
      is_superuser: claims.is_superuser,
      is_staff: claims.is_staff,
    });
  }

  // ── Public Products ──────────────────────────────────────
  if (path === '/products' && method === 'GET') {
    if (!env.DB) return json(SEED_PRODUCTS.map(serializeProduct));
    const { results } = await env.DB.prepare(
      'SELECT * FROM products ORDER BY sort_order ASC, id ASC'
    ).all<ProductRow>();
    return json(results.map(serializeProduct));
  }

  const productDetailMatch = path.match(/^\/products\/(\d+)$/);
  if (productDetailMatch && method === 'GET') {
    const id = Number(productDetailMatch[1]);
    if (!env.DB) {
      const found = SEED_PRODUCTS.find((p) => p.id === id);
      return found ? json(serializeProduct(found)) : json({ detail: 'Not found.' }, 404);
    }
    const found = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first<ProductRow>();
    return found ? json(serializeProduct(found)) : json({ detail: 'Not found.' }, 404);
  }

  // ── Public Subsidy Calculator ────────────────────────────
  if (path === '/calculate' && method === 'POST') {
    if (!checkRateLimit(`calc:${clientIp}`, 30)) {
      return json({ detail: 'Too many calculation requests. Please wait a minute.' }, 429);
    }
    const body = await readBody(request);
    const farmerName = String(body['farmer_name'] ?? '').trim();
    const phoneNumber = String(body['phone_number'] ?? '9489528432').trim();
    const district = String(body['district'] ?? 'Dindigul').trim() || 'Dindigul';
    const productId = Number(body['product_id'] ?? 1);
    const landAcres = Number(body['land_size_acres'] ?? 0);

    if (!farmerName || !Number.isFinite(landAcres) || landAcres < 0.1 || landAcres > 500) {
      return json(
        { status: 'error', errors: { detail: ['Valid farmer_name and land_size_acres (0.1–500) are required.'] } },
        400
      );
    }

    let product: ProductRow | null = null;
    if (env.DB) {
      product = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(productId).first<ProductRow>();
    } else {
      product = SEED_PRODUCTS.find((p) => p.id === productId) ?? SEED_PRODUCTS[0];
    }
    if (!product) {
      return json({ detail: 'Selected product was not found.' }, 404);
    }

    const projectCost = Math.round(Number(product.price_numeric) * landAcres * 100) / 100;
    let subsidyPct = 50;
    let tierLabel = '50% Custom Plan (>12 Acres)';
    let explanation = 'Above 12 Acres: 50% subsidy available. Contact us for a custom phased installation plan.';

    if (landAcres <= 5.0) {
      subsidyPct = 100;
      tierLabel = '100% Grant — Small Farmer (சிறு/குறு விவசாயி)';
      explanation = 'Under 5 Acres: Tamil Nadu Govt covers the full installation cost under the PMKSY small farmer scheme.';
    } else if (landAcres <= 12.0) {
      subsidyPct = 75;
      tierLabel = '75% Grant — Other Farmer';
      explanation = '5.1–12 Acres: 75% cost covered under TN Horticulture Dept scheme. You pay only 25%.';
    }

    const subsidyAmount = Math.round(projectCost * (subsidyPct / 100) * 100) / 100;
    const farmerContribution = Math.max(0, Math.round((projectCost - subsidyAmount) * 100) / 100);

    let quoteId = Date.now();
    if (env.DB) {
      const inserted = await env.DB.prepare(
        `INSERT INTO quotes (farmer_name, phone_number, district, product_id, product_title, land_size_acres, estimated_project_cost, projected_subsidy_amount, farmer_contribution, subsidy_percent, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`
      )
        .bind(
          farmerName,
          phoneNumber,
          district,
          product.id,
          product.title_en,
          landAcres,
          projectCost.toFixed(2),
          subsidyAmount.toFixed(2),
          farmerContribution.toFixed(2),
          subsidyPct,
          new Date().toISOString()
        )
        .run();
      quoteId = Number(inserted.meta?.last_row_id ?? quoteId);
    }

    return json({
      status: 'success',
      quote_id: quoteId,
      farmer_name: farmerName,
      product_title: product.title_en,
      land_acres: landAcres,
      project_cost: projectCost,
      subsidy_amount: subsidyAmount,
      farmer_contribution: farmerContribution,
      subsidy_percent: subsidyPct,
      tier_label: tierLabel,
      explanation,
    });
  }

  // ── Public Blog ──────────────────────────────────────────
  if (path === '/blog' && method === 'GET') {
    const q = (url.searchParams.get('search') || '').trim().toLowerCase();
    if (!env.DB) {
      const filtered = q
        ? SEED_BLOG_POSTS.filter(
            (b) => b.title.toLowerCase().includes(q) || b.summary.toLowerCase().includes(q)
          )
        : SEED_BLOG_POSTS;
      return json(filtered);
    }
    const { results } = await env.DB.prepare(
      'SELECT * FROM blog_posts WHERE published = 1 ORDER BY created_at DESC'
    ).all<Record<string, unknown>>();
    const mapped = results.map(serializeBlog);
    return json(
      q ? mapped.filter((b) => b.title.toLowerCase().includes(q) || b.summary.toLowerCase().includes(q)) : mapped
    );
  }

  const blogSlugMatch = path.match(/^\/blog\/([^/]+)$/);
  if (blogSlugMatch && method === 'GET') {
    const slug = decodeURIComponent(blogSlugMatch[1]);
    if (!env.DB) {
      const found = SEED_BLOG_POSTS.find((b) => b.slug === slug);
      return found ? json(found) : json({ detail: 'Not found.' }, 404);
    }
    const found = await env.DB.prepare('SELECT * FROM blog_posts WHERE slug = ? AND published = 1')
      .bind(slug)
      .first<Record<string, unknown>>();
    return found ? json(serializeBlog(found)) : json({ detail: 'Not found.' }, 404);
  }

  // ── Public Testimonials ──────────────────────────────────
  if (path === '/testimonials' && method === 'GET') {
    if (!env.DB) return json(SEED_TESTIMONIALS);
    const { results } = await env.DB.prepare(
      'SELECT id, name, role, content, rating, avatar_url, district FROM testimonials WHERE is_active = 1 ORDER BY sort_order ASC, rating DESC'
    ).all<Record<string, unknown>>();
    return json(results);
  }

  // ── Public Contact Form ──────────────────────────────────
  if (path === '/contact' && method === 'POST') {
    if (!checkRateLimit(`contact:${clientIp}`, 15)) {
      return json({ detail: 'Too many contact requests. Please wait a minute.' }, 429);
    }
    const body = await readBody(request);
    const name = String(body['name'] ?? '').trim();
    const email = String(body['email'] ?? '').trim();
    const phone = String(body['phone'] ?? '').trim();
    const district = String(body['district'] ?? 'Dindigul').trim() || 'Dindigul';
    const subject = String(body['subject'] ?? '').trim();
    const message = String(body['message'] ?? '').trim();

    if (!name || !phone || !subject || !message) {
      return json(
        { status: 'error', errors: { detail: ['Name, phone, subject, and message are required.'] } },
        400
      );
    }

    let inquiryId = Date.now();
    if (env.DB) {
      const inserted = await env.DB.prepare(
        `INSERT INTO contacts (name, email, phone, district, subject, message, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'NEW', ?)`
      )
        .bind(name, email, phone, district, subject, message, new Date().toISOString())
        .run();
      inquiryId = Number(inserted.meta?.last_row_id ?? inquiryId);
    }

    return json(
      {
        status: 'success',
        message: "நன்றி! We'll contact you within 24 hours.",
        inquiry_id: inquiryId,
      },
      201
    );
  }

  // ── Public Stats ─────────────────────────────────────────
  if (path === '/stats' && method === 'GET') {
    if (!env.DB) {
      return json({
        total_installations: 0,
        total_farmers: 0,
        districts_covered: 18,
        years_experience: 14,
      });
    }
    const completed = await env.DB.prepare(
      "SELECT COUNT(*) AS cnt FROM quotes WHERE status = 'COMPLETED'"
    ).first<{ cnt: number }>();
    const farmers = await env.DB.prepare('SELECT COUNT(DISTINCT farmer_name) AS cnt FROM quotes').first<{
      cnt: number;
    }>();
    const districts = await env.DB.prepare('SELECT COUNT(DISTINCT district) AS cnt FROM quotes').first<{
      cnt: number;
    }>();
    return json({
      total_installations: completed?.cnt ?? 0,
      total_farmers: farmers?.cnt ?? 0,
      districts_covered: (districts?.cnt ?? 0) || 18,
      years_experience: 14,
    });
  }

  // ── Admin Stats ──────────────────────────────────────────
  if (path === '/admin/stats' && method === 'GET') {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;

    if (!env.DB) {
      return json({
        total_quotes: 0,
        pending_quotes: 0,
        approved_quotes: 0,
        completed_quotes: 0,
        rejected_quotes: 0,
        new_this_week: 0,
        new_this_month: 0,
        total_subsidy_value: 0,
        total_project_value: 0,
        total_contacts: 0,
        new_contacts_week: 0,
        unresolved_contacts: 0,
        total_products: SEED_PRODUCTS.length,
        total_blog_posts: SEED_BLOG_POSTS.length,
        top_districts: [],
      });
    }

    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString();

    const quoteAgg = await env.DB.prepare(
      `SELECT
        COUNT(*) AS total_quotes,
        SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending_quotes,
        SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) AS approved_quotes,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_quotes,
        SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) AS rejected_quotes,
        SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS new_this_week,
        SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS new_this_month,
        COALESCE(SUM(CAST(projected_subsidy_amount AS REAL)), 0) AS total_subsidy_value,
        COALESCE(SUM(CAST(estimated_project_cost AS REAL)), 0) AS total_project_value
       FROM quotes`
    )
      .bind(weekAgo, monthAgo)
      .first<Record<string, number>>();

    const contactAgg = await env.DB.prepare(
      `SELECT
        COUNT(*) AS total_contacts,
        SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) AS new_contacts_week,
        SUM(CASE WHEN status = 'NEW' THEN 1 ELSE 0 END) AS unresolved_contacts
       FROM contacts`
    )
      .bind(weekAgo)
      .first<Record<string, number>>();

    const prodAgg = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM products').first<{ cnt: number }>();
    const blogAgg = await env.DB.prepare(
      'SELECT COUNT(*) AS cnt FROM blog_posts WHERE published = 1'
    ).first<{ cnt: number }>();
    const districts = await env.DB.prepare(
      'SELECT district, COUNT(*) AS count FROM quotes GROUP BY district ORDER BY count DESC LIMIT 5'
    ).all<{ district: string; count: number }>();

    return json({
      total_quotes: quoteAgg?.['total_quotes'] ?? 0,
      pending_quotes: quoteAgg?.['pending_quotes'] ?? 0,
      approved_quotes: quoteAgg?.['approved_quotes'] ?? 0,
      completed_quotes: quoteAgg?.['completed_quotes'] ?? 0,
      rejected_quotes: quoteAgg?.['rejected_quotes'] ?? 0,
      new_this_week: quoteAgg?.['new_this_week'] ?? 0,
      new_this_month: quoteAgg?.['new_this_month'] ?? 0,
      total_subsidy_value: Number(quoteAgg?.['total_subsidy_value'] ?? 0),
      total_project_value: Number(quoteAgg?.['total_project_value'] ?? 0),
      total_contacts: contactAgg?.['total_contacts'] ?? 0,
      new_contacts_week: contactAgg?.['new_contacts_week'] ?? 0,
      unresolved_contacts: contactAgg?.['unresolved_contacts'] ?? 0,
      total_products: prodAgg?.cnt ?? 0,
      total_blog_posts: blogAgg?.cnt ?? 0,
      top_districts: districts.results,
    });
  }

  // ── Admin Quotes CRUD ────────────────────────────────────
  if (path === '/admin/quotes' && method === 'GET') {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    if (!env.DB) return json([]);

    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const statusFilter = (url.searchParams.get('status') || '').trim().toUpperCase();
    const { results } = await env.DB.prepare('SELECT * FROM quotes ORDER BY created_at DESC').all<
      Record<string, unknown>
    >();

    const filtered = results.filter((r) => {
      if (statusFilter && statusFilter !== 'ALL' && String(r['status']).toUpperCase() !== statusFilter) {
        return false;
      }
      if (search) {
        const hay = `${r['farmer_name'] ?? ''} ${r['phone_number'] ?? ''} ${r['district'] ?? ''}`.toLowerCase();
        return hay.includes(search);
      }
      return true;
    });
    return json(filtered);
  }

  const adminQuoteMatch = path.match(/^\/admin\/quotes\/(\d+)$/);
  if (adminQuoteMatch) {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    if (!env.DB) return json({ detail: 'Cloudflare D1 binding "DB" is required for quote mutations.' }, 503);
    const id = Number(adminQuoteMatch[1]);

    if (method === 'PATCH' || method === 'PUT') {
      const body = await readBody(request);
      const nextStatus = String(body['status'] ?? '').toUpperCase();
      if (!['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'].includes(nextStatus)) {
        return json({ detail: 'Invalid quote status.' }, 400);
      }
      await env.DB.prepare('UPDATE quotes SET status = ? WHERE id = ?').bind(nextStatus, id).run();
      const updated = await env.DB.prepare('SELECT * FROM quotes WHERE id = ?').bind(id).first();
      return updated ? json(updated) : json({ detail: 'Not found.' }, 404);
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM quotes WHERE id = ?').bind(id).run();
      return new Response(null, { status: 204 });
    }
  }

  // ── Admin Contacts CRUD ──────────────────────────────────
  if (path === '/admin/contacts' && method === 'GET') {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    if (!env.DB) return json([]);

    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const statusFilter = (url.searchParams.get('status') || '').trim().toUpperCase();
    const { results } = await env.DB.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all<
      Record<string, unknown>
    >();

    const filtered = results.filter((r) => {
      if (statusFilter && statusFilter !== 'ALL' && String(r['status']).toUpperCase() !== statusFilter) {
        return false;
      }
      if (search) {
        const hay = `${r['name'] ?? ''} ${r['phone'] ?? ''} ${r['district'] ?? ''} ${r['subject'] ?? ''}`.toLowerCase();
        return hay.includes(search);
      }
      return true;
    });
    return json(filtered);
  }

  const adminContactMatch = path.match(/^\/admin\/contacts\/(\d+)$/);
  if (adminContactMatch) {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    if (!env.DB) return json({ detail: 'Cloudflare D1 binding "DB" is required for inquiry updates.' }, 503);
    const id = Number(adminContactMatch[1]);

    if (method === 'PATCH' || method === 'PUT') {
      const body = await readBody(request);
      const nextStatus = String(body['status'] ?? '').toUpperCase();
      if (!['NEW', 'IN_PROGRESS', 'RESOLVED'].includes(nextStatus)) {
        return json({ detail: 'Invalid contact status.' }, 400);
      }
      await env.DB.prepare('UPDATE contacts SET status = ? WHERE id = ?').bind(nextStatus, id).run();
      const updated = await env.DB.prepare('SELECT * FROM contacts WHERE id = ?').bind(id).first();
      return updated ? json(updated) : json({ detail: 'Not found.' }, 404);
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM contacts WHERE id = ?').bind(id).run();
      return new Response(null, { status: 204 });
    }
  }

  // ── Admin Products CRUD ──────────────────────────────────
  if (path === '/admin/products') {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;

    if (method === 'GET') {
      if (!env.DB) return json(SEED_PRODUCTS.map(serializeProduct));
      const { results } = await env.DB.prepare('SELECT * FROM products ORDER BY sort_order ASC, id ASC').all<ProductRow>();
      return json(results.map(serializeProduct));
    }

    if (method === 'POST') {
      if (!env.DB) return json({ detail: 'Cloudflare D1 binding "DB" is required to create products.' }, 503);
      const body = await readBody(request);
      const inserted = await env.DB.prepare(
        `INSERT INTO products (title_en, title_ta, desc, price_numeric, price_unit_text, icon_class, image_url, is_subsidy_eligible, sort_order, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
      )
        .bind(
          String(body['title_en'] ?? ''),
          String(body['title_ta'] ?? ''),
          String(body['desc'] ?? ''),
          Number(body['price_numeric'] ?? 0),
          String(body['price_unit_text'] ?? '/ Acre'),
          String(body['icon_class'] ?? 'fa-solid fa-faucet-drip'),
          String(body['image_url'] ?? '/photos/drip.png'),
          body['is_subsidy_eligible'] === false ? 0 : 1,
          new Date().toISOString()
        )
        .run();
      const row = await env.DB.prepare('SELECT * FROM products WHERE id = ?')
        .bind(inserted.meta?.last_row_id)
        .first<ProductRow>();
      return json(row ? serializeProduct(row) : {}, 201);
    }
  }

  const adminProdMatch = path.match(/^\/admin\/products\/(\d+)$/);
  if (adminProdMatch) {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    if (!env.DB) return json({ detail: 'Cloudflare D1 binding "DB" is required to edit products.' }, 503);
    const id = Number(adminProdMatch[1]);

    if (method === 'PUT' || method === 'PATCH') {
      const existing = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first<ProductRow>();
      if (!existing) return json({ detail: 'Not found.' }, 404);
      const body = await readBody(request);
      await env.DB.prepare(
        `UPDATE products SET title_en = ?, title_ta = ?, desc = ?, price_numeric = ?, price_unit_text = ?, icon_class = ?, image_url = ?, is_subsidy_eligible = ? WHERE id = ?`
      )
        .bind(
          body['title_en'] !== undefined ? String(body['title_en']) : existing.title_en,
          body['title_ta'] !== undefined ? String(body['title_ta']) : existing.title_ta,
          body['desc'] !== undefined ? String(body['desc']) : existing.desc,
          body['price_numeric'] !== undefined ? Number(body['price_numeric']) : existing.price_numeric,
          body['price_unit_text'] !== undefined ? String(body['price_unit_text']) : existing.price_unit_text,
          body['icon_class'] !== undefined ? String(body['icon_class']) : existing.icon_class,
          body['image_url'] !== undefined ? String(body['image_url']) : existing.image_url,
          body['is_subsidy_eligible'] !== undefined
            ? body['is_subsidy_eligible']
              ? 1
              : 0
            : existing.is_subsidy_eligible
            ? 1
            : 0,
          id
        )
        .run();
      const updated = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first<ProductRow>();
      return updated ? json(serializeProduct(updated)) : json({ detail: 'Not found.' }, 404);
    }

    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
      return new Response(null, { status: 204 });
    }
  }

  // ── Admin Blog CRUD ──────────────────────────────────────
  if (path === '/admin/blog') {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;

    if (method === 'GET') {
      if (!env.DB) return json(SEED_BLOG_POSTS);
      const { results } = await env.DB.prepare('SELECT * FROM blog_posts ORDER BY created_at DESC').all<
        Record<string, unknown>
      >();
      return json(results.map(serializeBlog));
    }

    if (method === 'POST') {
      if (!env.DB) return json({ detail: 'Cloudflare D1 binding "DB" is required to create articles.' }, 503);
      const body = await readBody(request);
      const title = String(body['title'] ?? '').trim();
      const slug = String(body['slug'] ?? '').trim() || slugify(title);
      const now = new Date().toISOString();
      const tags = Array.isArray(body['tags']) ? body['tags'] : [];
      const inserted = await env.DB.prepare(
        `INSERT INTO blog_posts (title, slug, summary, content, author, cover_image, tags, published, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          title,
          slug,
          String(body['summary'] ?? ''),
          String(body['content'] ?? ''),
          String(body['author'] ?? 'Jayachandran'),
          body['cover_image'] ? String(body['cover_image']) : null,
          JSON.stringify(tags),
          body['published'] ? 1 : 0,
          now,
          now
        )
        .run();
      const created = await env.DB.prepare('SELECT * FROM blog_posts WHERE id = ?')
        .bind(inserted.meta?.last_row_id)
        .first<Record<string, unknown>>();
      return json(created ? serializeBlog(created) : {}, 201);
    }
  }

  const adminBlogMatch = path.match(/^\/admin\/blog\/(\d+)$/);
  if (adminBlogMatch) {
    const claims = await requireAdmin(request, env);
    if (claims instanceof Response) return claims;
    if (!env.DB) return json({ detail: 'Cloudflare D1 binding "DB" is required to edit articles.' }, 503);
    const id = Number(adminBlogMatch[1]);

    if (method === 'PUT' || method === 'PATCH') {
      const existing = await env.DB.prepare('SELECT * FROM blog_posts WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();
      if (!existing) return json({ detail: 'Not found.' }, 404);
      const body = await readBody(request);
      await env.DB.prepare(
        `UPDATE blog_posts SET title = ?, slug = ?, summary = ?, content = ?, author = ?, cover_image = ?, tags = ?, published = ?, updated_at = ? WHERE id = ?`
      )
        .bind(
          body['title'] !== undefined ? String(body['title']) : String(existing['title']),
          body['slug'] !== undefined ? String(body['slug']) : String(existing['slug']),
          body['summary'] !== undefined ? String(body['summary']) : String(existing['summary']),
          body['content'] !== undefined ? String(body['content']) : String(existing['content']),
          body['author'] !== undefined ? String(body['author']) : String(existing['author']),
          body['cover_image'] !== undefined
            ? body['cover_image']
              ? String(body['cover_image'])
              : null
            : existing['cover_image'],
          body['tags'] !== undefined ? JSON.stringify(body['tags']) : String(existing['tags']),
          body['published'] !== undefined ? (body['published'] ? 1 : 0) : existing['published'] ? 1 : 0,
          new Date().toISOString(),
          id
        )
        .run();
      const updated = await env.DB.prepare('SELECT * FROM blog_posts WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();
      return updated ? json(serializeBlog(updated)) : json({ detail: 'Not found.' }, 404);
    }

    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM blog_posts WHERE id = ?').bind(id).run();
      return new Response(null, { status: 204 });
    }
  }

  return json({ detail: 'Not found.' }, 404);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env, url);
      } catch (err) {
        console.error('Worker API error:', err);
        return json({ detail: 'Internal server error.' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
