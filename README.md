# Aurore E-commerce

Modern e-commerce frontend built with Next.js App Router, React 19, TypeScript, Apollo GraphQL, and WooCommerce/WordPress as backend.

## Overview

This project focuses on:

- storefront UI with responsive UX
- product listing and detail flows
- cart and checkout experience
- auth and user account flows
- GraphQL-first data layer (Apollo Client)
- testable architecture with Vitest + MSW

## Tech Stack

- Framework: Next.js 15, React 19, TypeScript
- Styling: TailwindCSS
- Data layer: Apollo Client, GraphQL
- Backend (optional local): WordPress + WooCommerce + WPGraphQL
- Testing: Vitest, Testing Library, MSW
- Tooling: ESLint, Prettier, GraphQL Code Generator

## Requirements

- Node.js 20+
- npm 10+
- Docker + Docker Compose (if running local WordPress backend)

## Quick Start (Frontend)

1. Install dependencies

```bash
npm install
```

2. Create local environment file

```bash
cp .env.example .env.local
```

3. Run dev server

```bash
npm run dev
```

4. Open app

```text
http://localhost:3000
```

## Environment Variables

Default values are defined in .env.example.

```env
NEXT_PUBLIC_ENABLE_MOCK=0
NEXT_PUBLIC_CLIENT_URI='http://localhost:8000/index.php?graphql'
STRIPE_SECRET_KEY=your_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_publishable_key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

Notes:

- Set NEXT_PUBLIC_ENABLE_MOCK=1 to use MSW mock handlers in development.
- NEXT_PUBLIC_CLIENT_URI must point to a reachable GraphQL endpoint.
- Do not commit real Stripe keys. Keep secrets only in local/CI env files.

## NPM Scripts

```bash
npm run dev        # start Next.js dev server
npm run build      # production build
npm run start      # start production server
npm run lint       # run ESLint
npm run test       # run Vitest tests
npm run test:ui    # run Vitest UI
npm run codegen    # generate GraphQL types from codegen.ts
npm run generate   # alias of graphql-codegen
npm run format     # format code with Prettier
```

## Run Local WooCommerce Backend (Docker)

The repository already includes a Docker setup in docker-compose.yml.

1. Start containers

```bash
docker compose up -d
```

2. Open WordPress

```text
http://localhost:8000
```

3. Ensure required plugins are installed and activated

- WPGraphQL
- WPGraphQL for WooCommerce

4. Verify GraphQL endpoint

```text
http://localhost:8000/index.php?graphql
```

5. Import backup database (optional)

```bash
docker exec -i db sh -c 'mysql -u root -prootpass wpdb' < ./init/backup_database.sql
```

If your backup file is elsewhere, replace the path after <.

## Project Structure

```text
.
├── src
│   ├── app                 # Next.js App Router (layout, routes, api)
│   ├── components          # shared and UI components
│   ├── features            # domain modules (auth, cart, checkout, ...)
│   ├── graphql             # GraphQL queries/mutations
│   ├── lib                 # Apollo setup, API helpers, actions
│   ├── contexts            # React context providers
│   ├── mocks               # MSW browser/server/handlers
│   ├── __generated__       # GraphQL generated artifacts
│   └── types               # shared TS types
├── tests                   # test setup and shared test utils
├── init                    # DB init / backup SQL for Docker DB
├── wp-source               # local WordPress source for Docker volume
└── docker-compose.yml      # local WordPress + MySQL services
```

## GraphQL Codegen

The project uses codegen.ts and reads schema from NEXT_PUBLIC_CLIENT_URI.

Generate GraphQL types:

```bash
npm run codegen
```

Output folder:

```text
src/__generated__/
```

## Testing

Run tests in terminal:

```bash
npm run test
```

Run with Vitest UI:

```bash
npm run test:ui
```

MSW is available for network mocking in tests and development modes.

## CI/CD (VPS)

### CI — GitHub Actions

- `.github/workflows/ci.yml` — lint, test, build on push/PR to `main`
- `.github/workflows/deploy-vps.yml` — SSH deploy after CI succeeds (or manual `workflow_dispatch`)

### CD — your VPS

Stack: Next.js + WordPress/MySQL behind your **existing** reverse proxy (same setup as portfolio).

1. On the VPS (first time):

```bash
# Find proxy network name (the one portfolio-app is on)
docker network ls
docker inspect portfolio-app --format '{{range $k,$v := .NetworkSettings.Networks}}{{$k}}{{end}}'

git clone https://github.com/buithachIT/aurore_ecomerce.git ~/aurore_ecomerce
cd ~/aurore_ecomerce
cp .env.example .env.production
# set PROXY_NETWORK=<network name from above>
# set domains, DB passwords, Stripe, JWT in wp-config

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

2. Add proxy routes (same style as portfolio):

```text
aurore.nasbui.site      → http://aurore-web:3000
api-aurore.nasbui.site  → http://<VPS_IP>:8000
```

(NPM trên host: Forward Hostname = IP VPS, Forward Port = **8000**.  
Nếu NPM cùng Docker network với stack: có thể dùng `http://aurore-wordpress:80`.)

3. WordPress production checklist:

- DNS: `api-aurore` A record → same VPS IP as frontend
- NPM: `api-aurore.nasbui.site` → `http://<VPS_IP>:8000` (SSL on)
- `.env.production`: set `WP_HOME`, `WP_SITEURL`, `GRAPHQL_JWT_AUTH_SECRET_KEY`, `AURORE_FRONTEND_ORIGIN`
- restart stack: `docker compose -f docker-compose.prod.yml --env-file .env.production up -d`
- verify GraphQL:

```bash
curl -sS -X POST 'https://api-aurore.nasbui.site/index.php?graphql' \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ __typename }"}'
```

- if site was imported from local DB, update URLs once:

```bash
docker exec -it aurore-wordpress wp search-replace 'http://localhost:8000' 'https://api-aurore.nasbui.site' --all-tables
```

(wp-cli must be installed in the container, or run equivalent SQL in phpMyAdmin)

- plugins must be active: WPGraphQL, WPGraphQL WooCommerce, JWT Authentication

3. GitHub repo secrets (Settings → Secrets → Actions):

| Secret | Example |
|--------|---------|
| `VPS_HOST` | `1.2.3.4` |
| `VPS_USER` | `ubuntu` |
| `VPS_SSH_KEY` | private key (full PEM) |
| `VPS_PORT` | `22` |
| `VPS_APP_DIR` | `/home/ubuntu/aurore_ecomerce` |

4. Flow: `git push main` → CI → Deploy VPS (`git pull` + `docker compose up -d --build`).

Minimum environment variables (see `.env.example`):

- `FRONTEND_DOMAIN`, `API_DOMAIN`
- `NEXT_PUBLIC_CLIENT_URI`, `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_WP_HOSTNAME`
- `STRIPE_*`
- `WORDPRESS_DB_PASSWORD`, `MYSQL_ROOT_PASSWORD`

## Troubleshooting

- GraphQL requests fail
  - verify WordPress container is running
  - verify WPGraphQL plugins are active
  - verify NEXT_PUBLIC_CLIENT_URI value in .env.local
- Empty catalog data
  - check WooCommerce has products/categories published
- Stripe issues
  - ensure publishable/secret keys are valid and from same Stripe account mode

## License

Private project. Update this section if you plan to open source the repository.
