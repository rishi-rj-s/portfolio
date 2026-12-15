# Portfolio — Rishiraj Sajeev

Interactive 3D developer portfolio for **Rishiraj Sajeev**, Full-Stack Engineer and Angular Developer at Axolon. Built with **Angular 21**, **Three.js**, **Tailwind CSS v4**, and static SSR prerendering.

## Highlights

- **Sequential 3D Stage (`src/app/three/`)**: Scroll-calibrated camera spline moving through 6 procedural WebGL diorama stations synced directly with DOM layout slots on desktop and dedicated showcase frames on mobile.
- **Dual Theme Studio (`Obsidian` / `Daylight`)**: Pitch-black obsidian charcoal & champagne-gold dark palette and warm cream & terracotta light palette switched with a circular View Transition reveal synced to Three.js PBR lighting and materials.
- **Custom Identity & Floating Command Rail**: Floating glass navigation bar with a cursive calligraphic `Rishiraj` signature mark, interactive skill/project controls, and downloadable English / Japanese (`履歴書`) CVs.

## Tech Stack

- **Framework**: Angular 21 (Zoneless, SSR/prerender)
- **3D / Motion**: Three.js (procedural PBR geometries & canvas textures), Lenis (desktop smooth scroll)
- **Styling**: Tailwind CSS v4 (`Clash Display` + `Playfair Display`)
- **Language**: TypeScript
- **Testing**: Vitest (unit) + Playwright (desktop & mobile E2E)
- **Deployment**: Vercel (`dist/rishiraj-portfolio/browser`)

## Skills (site content)

- **Backend & Architecture**: NestJS, Node.js, Express, REST APIs
- **Database & Security**: PostgreSQL, MongoDB, Redis, Supabase (RLS)
- **DevOps & Cloud**: Docker, AWS (EC2/S3), CI/CD, Vercel
- **Realtime (shipped)**: WebSockets, Redis Pub/Sub
- **Frontend Engineering**: Angular v20, React, Next.js, Tailwind CSS, TypeScript

## Featured Projects

- **Green Power India** — Live corporate & CMS platform for bio-waste & biogas systems (Next.js 15, React 19, Supabase, PostgreSQL) — live site & case study at `/work/green-power-india`
- **Tagtics** — Multi-tenant UI feedback SaaS with PostgreSQL Row-Level Security (React, Supabase, PostgreSQL) — case study at `/work/tagtics`
- **Fashion Studio** — Production e-commerce backend on AWS EC2 with verified Razorpay webhooks (Node.js, Express, MongoDB)
- **Ever-Gauzy** — Open-source authentication UI contribution in an enterprise NestJS/Angular Nx ERP monorepo
- **KanjiQuest N4 & N5** — Procedural Three.js 3D kanji learning world & offline PWA with SRS cramming across 350 JLPT kanji (React 19, Three.js, Zustand, IndexedDB)

## Development

### Prerequisites

- Node.js v20.19.0 or newer
- pnpm (`v10+`)

### Environment Variables

`set-env.js` injects the following environment variables at build/start time into `src/environments/environment.prod.ts` (for production/Vercel) and writes local placeholders into `src/environments/environment.ts`:

- `WEB3FORMS_URL`
- `WEB3FORMS_KEY`
- `HCAPTCHA_SITE_KEY`

### Install & run

```bash
git clone https://github.com/rishi-rj-s/portfolio.git
cd portfolio
pnpm install
pnpm start
# http://localhost:4200
```

### Testing

```bash
# Unit tests (Vitest)
pnpm run test:unit

# End-to-end tests across Desktop Chrome & Pixel 7 Mobile
pnpm run test:e2e

# Full check: unit tests + production build + E2E suite
pnpm run test:all
```

### Production build

```bash
pnpm run build
# Static prerendered output: dist/rishiraj-portfolio/browser
```

Optional local SSR server:

```bash
pnpm run serve:ssr:rishiraj-portfolio
```

## Crawl / agent files

Served from `public/` at site root:

- `/robots.txt` — crawler allow rules + sitemap
- `/sitemap.xml` — indexable URLs
- `/llms.txt` — short AI-oriented brief
- `/llms-full.txt` — full profile dump for agents

## Connect

- **Email**: [rishirajsajeev@gmail.com](mailto:rishirajsajeev@gmail.com)
- **LinkedIn**: [linkedin.com/in/rishiraj-sajeev](https://www.linkedin.com/in/rishiraj-sajeev)
- **GitHub**: [github.com/rishi-rj-s](https://github.com/rishi-rj-s)
- **Site**: [rishiraj-sajeev.space](https://rishiraj-sajeev.space/)

## License

MIT — see [LICENSE](LICENSE).
