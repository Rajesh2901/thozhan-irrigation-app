# Thozhan Irrigation — Angular 19 & Django JWT Architecture Guide
### Stack: Angular (Frontend) · Python Django REST Framework & SimpleJWT (Backend) · Cloudflare Pages (Hosting)
### Repo: [Rajesh2901/thozhan-irrigation-app](https://github.com/Rajesh2901/thozhan-irrigation-app)

---

## 1. Full-Stack JWT Architecture Workflow

```
[ Angular 19 App ]  ────( POST /auth/token/ )────→  [ Django simplejwt ]
        │                                                    │
(Stores Access/Refresh)                                (Validates Creds)
        │                                                    │
        ├───( Attaches Bearer Token )───→ [ API Views ]       │
        │                                (Requires JWT)      │
        │                                      │             │
        └───( Handles 401 & Auto-Refreshes )───┴─────────────┘
```

1. **Authentication**: The administrator accesses `/admin/login` and submits credentials.
2. **Token Issuance**: The Django backend verifies credentials and issues two tokens:
   - **Access Token** (expires in 8 hours): Attached as a `Bearer` authorization header on all subsequent API requests.
   - **Refresh Token** (expires in 7 days): Saved in localStorage to request new access tokens automatically.
3. **HTTP Interceptor**: `auth.interceptor.ts` intercepts all outgoing requests to `/api/v1/admin/*`, appending the `Authorization: Bearer <token>` header.
4. **401 Token Refresh**: If an access token expires, the interceptor catches the `401 Unauthorized` response, issues a POST request to `/api/v1/auth/token/refresh/` using the refresh token, and replays the original API request.

---

## 2. Administrator Credentials, Security & Password Management

> [!IMPORTANT]
> Never store live administrator passwords in tracked repository files or `README.md`. Keep local environment secrets in `backend_django/.env` and optional local credential notes in `ADMIN_CREDENTIALS.md` (both excluded via `.gitignore`).

### A. Superadmin Setup (SQLite / PostgreSQL)
Create or configure the primary superadmin user (`ThozhanMothi`, with full privileges over users, leads, products, and blog content) by running:
```bash
cd backend_django
python manage.py createsuperuser
```
Suggested non-secret configuration:
- **Username**: `ThozhanMothi`
- **Role**: Superadmin (`is_superuser=True`, `is_staff=True`)
- **Password**: Set a strong, unique password (>= 12 chars, mixed case, digits, and symbols) via `createsuperuser` or your secrets manager.

### B. Updating & Rotating Admin Passwords
You can rotate an admin password at any time using either method:
1. **From the Admin Portal UI (Recommended)**:
   - Sign in at `/admin/login`.
   - Click **Rotate Password** in the sidebar footer to open the password modal, which validates your current password and enforces Django's `AUTH_PASSWORD_VALIDATORS` via `POST /api/v1/auth/change-password/`.
2. **From Django CLI**:
   ```bash
   cd backend_django
   .\.venv\Scripts\python.exe manage.py changepassword ThozhanMothi   # Windows
   ```

### C. Admin Portal Security Controls
- **No Exposed Credentials**: `/admin/login` never renders or ships default passwords in client bundles.
- **Session Verification & Auto-Lock**: `AdminLayoutComponent` verifies JWT sessions against `GET /api/v1/admin/me/` (`authGuard` also rejects expired/malformed JWTs), applies `<meta name="robots" content="noindex, nofollow">` on `/admin/*`, restricts **Users & DB** controls to `is_superuser`, and auto-logs out after 30 minutes of inactivity.
- **Rate Limiting**: Auth token requests enforce DRF throttling (returns HTTP `429` feedback on excessive failed attempts).

### D. Production Setup (PostgreSQL)
To configure credentials on your live Django host (e.g. Render.com):
1. Navigate to your host shell / SSH console.
2. Run `python manage.py createsuperuser` or set environment variables cleanly from your host secret store (see `backend_django/.env.example`).

---

## 3. Administrative Workflows

### 📥 1. Lead Management
When a farmer inputs details into the **Subsidy Cost Estimator** on the public `/pricing` page:
1. React/Angular sends a `POST` request to `/api/v1/calculate/`.
2. Django stores this in the database as a `QuoteRequest` (status: `PENDING`).
3. Under `/admin/leads`, the admin can view the tabular list of leads.
4. The admin can click the phone link to call the farmer directly, or click the WhatsApp action to trigger the auto-formatted message.
5. In the Django admin panel at `/admin/`, the administrator can change statuses (`PENDING`, `APPROVED`, `REJECTED`, `COMPLETED`) as the government subsidy progress advances.

### 📦 2. Product Catalog Management
Under `/admin/products`:
- **Add Product**: Click "Add Product", input title (English + Tamil), numeric price, unit (e.g., `/ Acre`), icon class (FontAwesome), image path, and check whether it qualifies for government subsidy.
- **Edit Product**: Click "Edit", modify fields, and save.
- **Delete Product**: Click the trash icon.
*Note: All actions connect live to `/api/v1/admin/products/`. If the backend API goes offline, the UI falls back to localStorage.*

### 📰 3. Blog & Agricultural Guides
Under `/admin/blog`:
- Write article titles, summaries, and Markdown content.
- Use **Auto-slug Generation** (updates slug dynamically from the title).
- Toggle the "Publish immediately" checkbox to make the post public on the main blog feed instantly.

---

## 4. Local Development Setup (Beginner Step-by-Step)

### Backend (Django)
```bash
cd backend_django
python -m venv venv
.\venv\Scripts\activate       # Windows
source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py loaddata irrigation_app/fixtures/sample_data.json
python manage.py createsuperuser
python manage.py runserver
```

### Frontend (Angular 19)
```bash
bun install                  # or: npm install
bun run start                # or: npm run start
# Website live at: http://localhost:4200/
```

---

## 5. Production Deployment on Cloudflare Workers + D1

Wrangler configuration file `wrangler.jsonc` runs **both** the `./dist/browser` Angular SPA and the serverless API gateway (`worker/index.ts`) under the same domain (`thozhan.in`):
- **Worker Entry**: `worker/index.ts` (`run_worker_first: true` routes `/api/v1/*` directly to the Worker so `POST /api/v1/auth/token/` and admin routes never hit static-asset `405` responses).
- **Build command**: `npm run build` (`ng build`)
- **Assets directory**: `./dist/browser` with `not_found_handling: "single-page-application"`.

### Enabling Persistent Database & JWT Signing in Production
1. **Bind Cloudflare D1 (`DB`)**:
   - In Cloudflare Dashboard → **Workers & Pages** → `thozhan-irrigation-app` → **Settings** → **Bindings**, create/attach a D1 Database with Variable Name **`DB`** (or run `npx wrangler d1 create thozhan-db` and add `d1_databases` to `wrangler.jsonc`).
   - On the first API request, `worker/index.ts` automatically creates tables (`admin_users`, `products`, `quotes`, `contacts`, `blog_posts`, `testimonials`) and seeds initial data.
2. **Set Strong JWT Signing Secret**:
   ```bash
   npx wrangler secret put JWT_SECRET
   ```
   (Set a 32+ character random string so JWT sessions stay valid across all Cloudflare edge locations.)

---

## 6. Subsidy Calculation API (`/api/v1/calculate/`)

The backend provides a public calculation and lead-generation endpoint aligned with the **Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)** and **Tamil Nadu Horticulture Department** subsidy frameworks.

### Endpoint Details
- **URL**: `POST /api/v1/calculate/`
- **Authentication**: None (`AllowAny` public access)
- **Rate Limit**: Standard API limits

### Subsidy Eligibility Brackets
| Landholding Size | Govt. Subsidy % | Category Classification | Scheme Guidelines |
| :--- | :---: | :--- | :--- |
| **0.1 – 5.0 Acres** | **100%** | Small & Marginal Farmer (சிறு/குறு விவசாயி) | 100% equipment & installation covered under PMKSY small farmer grant. |
| **5.1 – 12.0 Acres** | **75%** | Other Farmer | 75% cost covered under TN Horticulture Dept scheme; farmer pays 25%. |
| **> 12.0 Acres** | **50%** | Large Farm / Commercial | 50% subsidy on permissible limit with custom phased deployment. |

### Request Format
```json
{
  "farmer_name": "K. Murugesan",
  "phone_number": "9489528432",
  "district": "Dindigul",
  "product_id": 1,
  "land_size_acres": 3.0
}
```

### Response Format
```json
{
  "status": "success",
  "quote_id": 142,
  "farmer_name": "K. Murugesan",
  "product_title": "Drip Irrigation Kit",
  "land_acres": 3.0,
  "project_cost": 73500.0,
  "subsidy_amount": 73500.0,
  "farmer_contribution": 0.0,
  "subsidy_percent": 100,
  "tier_label": "100% Grant — Small Farmer (சிறு/குறு விவசாயி)",
  "explanation": "Under 5 Acres: Tamil Nadu Govt covers the full installation cost under the PMKSY small farmer scheme."
}
```

### Example cURL
```bash
curl -X POST https://your-backend-domain.com/api/v1/calculate/ \
  -H "Content-Type: application/json" \
  -d '{
    "farmer_name": "K. Murugesan",
    "phone_number": "9489528432",
    "district": "Dindigul",
    "product_id": 1,
    "land_size_acres": 3.0
  }'
```
