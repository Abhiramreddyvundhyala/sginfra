# SG INFRA PROJECTS — Website

An ultra-premium, frontend-only marketing website for **SG INFRA PROJECTS** — "Your Trusted Property Partner", covering Real Estate, Construction, Property Development, Investments, Marketing and Advisory across Nirmal and Hyderabad.

## Quick start

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run preview  # preview the production build
```

No backend, environment variables, or database are required. Everything runs in the browser.

## What's inside

- **Public site** — Home, About, Why SG INFRA, Projects, Project Detail, Investor Corner, Contact
- **Admin panel** at `/admin` (demo credentials: `admin` / `sginfra@123`) — Dashboard, Properties, Enquiries, Settings
- Data persists to the browser's localStorage; every admin change reflects on the public site instantly.

### Key characteristics

- React 18 + Vite + TypeScript, Tailwind CSS with a custom brand palette (ink navy, deep emerald, champagne gold, ivory, stone)
- Framer Motion reveals, Ken Burns hero, count-up stats, animated filtering
- React Router for all pages; Zustand (persisted) for the shared data store
- Seed data: 6 own projects + 6 partner projects (clearly marked sample data), seeded in `src/data/seed.ts`
- Own vs Partner projects are visually distinct everywhere: gold "SG INFRA Signature" badges vs neutral "Partner Project · Developer" badges

## Folder structure

```
src/
├── admin/            # Admin panel (login, shell, dashboard, properties, enquiries, settings)
├── components/       # Shared UI: header, footer, cards, forms, overlays, primitives
├── data/             # TypeScript types + seed data (sample content)
├── lib/              # Small utilities (price formatting, slugify, ids)
├── pages/            # Public pages
└── store/            # Zustand store (localStorage persisted)
```

## Editing content

All site content is editable from the admin panel:

- **Properties** — add, edit, hide/publish, feature, or delete projects. Images can be pasted as URLs or uploaded (stored as base64 in the browser).
- **Enquiries** — every contact/consultation form submission lands here; change status, export as CSV.
- **Settings** — hero stats, phone/WhatsApp/email (placeholders like `+91 XXXXX XXXXX`), addresses, social links.
- **Reset Demo** restores the sample properties, enquiries, and settings.

## Important notes

- **The admin login is a frontend-only demo gate, NOT real security.** Credentials and a session flag live in the browser; anyone can bypass it with developer tools. Replace with a real backend before launch.
- All phone numbers are editable placeholders (`+91 XXXXX XXXXX`) — set real numbers in Admin → Settings.
- All projects, testimonials, and statistics are **sample data** for demonstration.

## Future backend integration

This build is intentionally 100% frontend. To productionize:

1. **Database** — Move `Property`, `Enquiry`, and `Settings` to a real database. The store API in `src/store/useStore.ts` (`addProperty`, `updateProperty`, `deleteProperty`, `addEnquiry`, `updateSettings`…) is the seam to replace with async calls.
2. **Auth** — Replace `src/admin/session.ts` with real authentication. The `useAdminSession` hook is the single integration point.
3. **Image uploads** — Swap base64 storage for object storage in the property form's upload handler.
4. **Enquiry notifications** — Add an email/WhatsApp notification when `addEnquiry` fires.
5. **Brochures** — The "Download Brochure" button currently respects whatever URL is set per property; point these at real PDFs on storage/CDN.
