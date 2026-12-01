<div align="center">

# DRIPKART.

**A fashion marketplace built around secure commerce, variant-level inventory and reliable checkout.**

[Explore the live storefront](https://drip-kart-new.vercel.app/) · [Architecture](#under-the-hood) · [Testing](#tested-not-just-built)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express-5-222222?logo=express) ![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white) ![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?logo=redux) ![k6](https://img.shields.io/badge/Load_testing-k6-7D64FF?logo=k6)

![Tests](https://img.shields.io/badge/Tests-72%2F72_passing-238636) ![Line coverage](https://img.shields.io/badge/Line_coverage-92.80%25-238636) ![Load test](https://img.shields.io/badge/Local_load_test-50_VUs-7D64FF)

</div>

## Beyond the storefront

DripKart is a full-stack, multi-seller fashion marketplace where sellers manage their own catalogues and buyers discover products, select variants, manage carts and complete payments through Razorpay. The project focuses on the engineering behind commerce: access control, inventory constraints, payment integrity and predictable API behaviour.

| Buyer experience | Seller experience |
| --- | --- |
| Responsive editorial storefront, search and filters | Dedicated seller dashboard — Your Vault |
| Product galleries and size/colour selection | Product creation with multiple images |
| Variant-aware cart and quantity controls | Independent variant pricing and stock |
| Cart checkout or direct Buy Now | Ownership-scoped catalogue management |
| Google sign-in and order confirmation | Cloud-hosted product imagery |

## Under the hood

```mermaid
flowchart LR
    U[Buyer / Seller] --> F[React + Redux Toolkit<br/>Vercel]
    F -->|Same-origin /api requests| P[Vercel rewrites]
    P --> B[Express REST API<br/>Render]
    B --> M[Auth / Validation / Rate limits]
    M --> C[Controllers]
    C --> D[DAO / Mongoose models]
    D --> DB[(MongoDB Atlas)]
    C --> I[ImageKit]
    C --> R[Razorpay]
    B <-->|OAuth 2.0| G[Google]
    R -.->|Checkout UI| F
```

**Layered architecture:** Routes define HTTP contracts; middleware handles authentication, authorization and validation; controllers orchestrate business logic; DAOs (Data Access Objects) encapsulate selected database queries; services integrate external providers.

The frontend uses feature-based modules, with React components, custom hooks, Redux slices and Axios API services separated by domain.

## Engineering decisions that matter

| Concept | What it means in DripKart |
| --- | --- |
| **RBAC** — Role-Based Access Control | Seller-only listing routes, ownership checks and authenticated cart/payment operations. |
| **JWT + OAuth 2.0** | Signed authentication tokens issued after password login or Google sign-in; Passport handles the Google OAuth flow. |
| **Variant-driven inventory** | A product contains embedded variants with flexible attributes, images, stock and price; variants can inherit the base price. |
| **Aggregation pipeline** | MongoDB `$lookup`, `$unwind`, `$match` and `$group` join cart items to variants and calculate totals at the database layer. |
| **Price snapshots** | Cart entries and payment records retain item pricing; order records also preserve selected attributes and product details. |
| **HMAC signature verification** | Server-side verification of Razorpay payment signatures before successful purchase side effects. |
| **Replay protection** | Atomic conditional transition from `pending` to `paid` prevents duplicate successful verification from applying inventory updates twice. |
| **Guarded stock updates** | Conditional `$inc` updates deduct purchased quantities only when sufficient stock remains. |
| **Database indexes** | Indexed seller, cart-user, contact, email and Razorpay order lookups reduce unnecessary collection scans. |
| **Multipart uploads** | Multer processes up to seven images per upload request, with a 5 MB per-file limit; ImageKit stores the assets. |
| **Reverse proxy / rewrites** | Vercel forwards `/api/*` to Render, preserving same-origin browser requests; Vite provides the equivalent development proxy. |

## From sign-in to session

```mermaid
sequenceDiagram
    actor User
    participant UI as React
    participant API as Express
    participant G as Google OAuth
    participant DB as MongoDB
    alt Email and password
        User->>UI: Enter credentials
        UI->>API: POST /api/auth/login
        API->>DB: Find user and compare bcrypt hash
    else Google sign-in
        User->>API: GET /api/auth/google
        API->>G: OAuth authorization
        G->>API: Callback via registered redirect URI
        API->>DB: Resolve user account
    end
    API-->>UI: Set HTTP-only JWT cookie
    UI->>API: GET /api/auth/me
    API-->>UI: Authenticated profile
```

## From listing to checkout

```mermaid
flowchart TD
    A[Seller creates listing] --> B[Upload images to ImageKit]
    B --> C[Save product in MongoDB]
    C --> D[Add variants with stock and pricing]
    D --> E[Buyer selects variant]
    E --> F{Purchase path}
    F -->|Add to cart| G[Validate quantity against stock]
    G --> H[Calculate cart total]
    F -->|Buy Now| I[Single-variant order]
    H --> J[Create Razorpay order and pending payment]
    I --> J
    J --> K[Buyer completes Razorpay checkout]
    K --> L{Verify signature and order ownership}
    L -->|Invalid signature| M[Reject verification]
    L -->|Valid| N[Atomically claim pending payment]
    N --> O[Guarded inventory deduction]
    O --> P{Cart purchase?}
    P -->|Yes| Q[Clear cart]
    P -->|No| R[Preserve existing cart]
    Q --> S[Order confirmation]
    R --> S
```

Products require a purchasable variant before checkout. A base listing alone is not an inventory item.

## The data model

```mermaid
erDiagram
    USER ||--o{ PRODUCT : lists
    USER ||--o{ CART : owns
    USER ||--o{ PAYMENT : places
    PRODUCT ||--o{ VARIANT : embeds
    CART ||--o{ CART_ITEM : embeds
    VARIANT ||--o{ CART_ITEM : references
    PAYMENT ||--o{ ORDER_ITEM : snapshots
```

`User`, `Product`, `Cart` and `Payment` are MongoDB collections. Variants, cart items and order items are embedded subdocuments. The diagram describes logical relationships, not SQL tables or enforced foreign keys.

## Defence in depth

- **Password hashing:** bcrypt with 10 salt rounds; password hashes are excluded from authentication responses.
- **Cookie security:** HttpOnly, configurable SameSite and Secure in production; seven-day token/cookie lifetime.
- **API hardening:** Helmet security headers, origin allowlist, request validation, NoSQL injection handling and centralized production-safe JSON error responses.
- **Rate limiting:** Default 10 failed authentication attempts and 500 API requests per IP per 15-minute window, configurable via environment variables.
- **Payment ownership:** Users cannot verify or retrieve another user's payment; payment signatures are excluded from order responses.
- **Operational visibility:** Morgan request logging and `/api/health` reporting database connectivity and process uptime.

## Tested, not just built

### Automated correctness — 72/72 passing

Node.js native test runner, HTTP integration tests and `mongodb-memory-server` provide isolated database testing. Razorpay order creation is mocked to avoid real payment network calls.

| Tests | Suites | Pass rate | Line coverage | Branch coverage | Function coverage |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 72 | 10 | 100% | 92.80% | 78.44% | 85.25% |

| Test domain | What is verified |
| --- | --- |
| Identity & authorization | Registration, login, logout, password security, buyer/seller RBAC |
| Catalogue & cart | Product operations, variants, validation, stock limits and user isolation |
| Payment integrity | Forged signature rejection, replay protection, concurrent verification, inventory deduction and cart clearance |
| Order privacy | Ownership, order confirmation and sensitive-field redaction |
| Database performance | Index existence and query execution plans |
| API security | NoSQL injection handling, rate limits, CORS, security headers and error responses |

Coverage applies to files included in the automated test run, not the entire application.

### Performance under load — Grafana k6

Three local benchmarks of the public catalogue endpoint (`GET /api/products`), checking HTTP 200 and JSON content type.

| Metric | Run 1 | Run 2 | Final run |
| --- | ---: | ---: | ---: |
| Peak virtual users | 20 | 50 | 50 |
| HTTP requests | 268 | 166 | **693** |
| Average latency | 216.09 ms | 70.54 ms | **116.23 ms** |
| p95 latency | 1.45 s | 110.16 ms | 517.99 ms |
| Throughput | 4.01 req/s | 2.25 req/s | **10.36 req/s** |
| HTTP failure rate | 0% | 0% | **0%** |
| Iteration pause | 2 s | 10 s | 2 s |

**Final run:** 1,386/1,386 validation checks passed, 55.61 ms median latency, zero interrupted iterations and approximately 15 MB served in 67 seconds.

**VUs** are simulated concurrent users; **p95** is the latency at or below which 95% of measured requests completed; **throughput** is requests completed per second. The runs used different pacing, so they are not controlled before/after optimization comparisons.

> Benchmark scope: local product-list endpoint only, with a temporarily increased local API rate limit for the final run. These measured results do not establish production capacity, checkout performance or absence of bugs.

### Reproduce the tests

```bash
cd Backend
npm ci
node --test tests/api.test.mjs
node --test --experimental-test-coverage tests/api.test.mjs
# Start the local backend before running k6
k6 run ./load-tests/products.js
```

The suite defaults to a disposable database. If supplying `MONGO_URI` explicitly, use a dedicated database whose name ends in `_test`. Never run the suite against production data.

## API surface

All endpoints are relative to `/api`.

| Method | Endpoint | Access / purpose |
| --- | --- | --- |
| GET | `/health` | Public health check |
| POST | `/auth/register`, `/auth/login`, `/auth/logout` | Account and session operations |
| GET | `/auth/google`, `/auth/google/callback` | Google OAuth |
| GET | `/auth/me` | Authenticated profile |
| GET | `/products`, `/products/detail/:id` | Public catalogue and detail |
| GET | `/products/seller` | Seller catalogue |
| POST | `/products`, `/products/:productId/variants` | Seller listing and variant creation |
| GET | `/cart` | Authenticated cart |
| POST | `/cart/add/:productId/:variantId` | Add variant |
| PATCH | `/cart/quantity/increment/:productId/:variantId` | Increase quantity |
| PATCH | `/cart/quantity/decrement/:productId/:variantId` | Decrease quantity |
| DELETE | `/cart/item/:productId/:variantId` | Remove variant |
| POST | `/cart/payment/create/order` | Cart checkout |
| POST | `/cart/payment/create/buy-now/:productId/:variantId` | Direct checkout |
| POST | `/cart/payment/verify/order` | Verify payment |
| GET | `/cart/payment/order/:orderId` | Owner-only order details |

## The toolkit

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, React Router, Redux Toolkit, Axios |
| Backend | Node.js, Express 5, JavaScript ES modules |
| Persistence | MongoDB Atlas, Mongoose 9 |
| Identity | JWT, bcryptjs, Passport Google OAuth 2.0 |
| Commerce & media | Razorpay, react-razorpay, ImageKit, Multer |
| Testing | Node.js test runner, mongodb-memory-server, Grafana k6 |
| Hosting | Vercel, Render |

## Run it locally

Prerequisites: Git, Node.js 22.12+ (a supported recent 22.x release recommended), npm, MongoDB and credentials for Google OAuth, ImageKit and Razorpay test mode.

Clone this repository and open its root directory. In two terminals:

```bash
# Terminal 1 — Backend
cd Backend
npm ci
cp .env.example .env
# Populate .env before starting
npm run dev
```

```bash
# Terminal 2 — Frontend
cd Frontend
npm ci
cp .env.example .env
# Populate the Razorpay public key
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.

Frontend: `http://localhost:5173` · Backend: `http://localhost:3000`

<details>
<summary><b>Environment variables</b></summary>

**Backend/.env**

```dotenv
MONGO_URI=<mongodb-connection-string>
JWT_SECRET=<long-random-secret>
GOOGLE_CLIENT_ID=<google-client-id>
GOOGLE_CLIENT_SECRET=<google-client-secret>
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
IMAGEKIT_PRIVATE_KEY=<imagekit-private-key>
RAZORPAY_KEY_ID=<razorpay-test-key-id>
RAZORPAY_KEY_SECRET=<razorpay-test-key-secret>
NODE_ENV=development
CLIENT_URL=http://localhost:5173/
CORS_ORIGINS=http://localhost:5173
COOKIE_SAMESITE=lax
AUTH_RATE_LIMIT_MAX=10
API_RATE_LIMIT_MAX=500
```

**Frontend/.env**

```dotenv
VITE_RAZORPAY_KEY_ID=<razorpay-test-key-id>
```

Register the local Google callback URL in Google Cloud Console. Keep private keys and `.env` files out of version control; only the Razorpay public key belongs in the frontend.

</details>

## Shipping to production

| Service | Configuration |
| --- | --- |
| Render | Root `Backend`, build `npm ci --omit=dev`, start `npm start`, health `/api/health` |
| Vercel | Root `Frontend`, Vite preset, build `npm run build`, output `dist` |
| MongoDB Atlas | Database credentials and network access configured for the backend |

`Frontend/vercel.json` routes API calls to Render and supports SPA deep links. Set the backend URL in the rewrites to match your deployment. Set `NODE_ENV=production`, `CLIENT_URL` and `CORS_ORIGINS` to the deployed frontend and register its HTTPS OAuth callback in Google Cloud Console. Keep `COOKIE_SAMESITE=lax` for the same-origin proxy configuration.

## Repository at a glance

```text
DripKart/
├── Backend/
│   ├── src/
│   │   ├── config/       # Environment and database
│   │   ├── routes/       # REST endpoints
│   │   ├── controllers/  # Commerce and auth logic
│   │   ├── dao/          # Database queries
│   │   ├── models/       # Mongoose schemas
│   │   ├── middlewares/  # Auth, rate limits, errors
│   │   ├── validator/    # Request validation
│   │   ├── services/     # Razorpay and ImageKit
│   │   └── utils/        # Cookie configuration
│   ├── tests/            # Automated API tests
│   ├── load-tests/       # k6 scenarios
│   └── server.js
└── Frontend/
    ├── src/
    │   ├── app/          # Store, routes, layout
    │   └── features/     # Auth, products, cart, landing, shared UI
    ├── vite.config.js
    └── vercel.json
```

## Next engineering milestones

The current implementation uses conditional payment and stock updates, not a multi-document database transaction. Future work includes transactional inventory reconciliation, payment webhooks, distributed rate limiting and server-side catalogue pagination. These are planned improvements, not implemented features.

---

<div align="center">

**DRIPKART. — Fashion on the surface. Engineering underneath.**

</div>
