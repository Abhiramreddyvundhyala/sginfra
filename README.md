# SG INFRA PROJECTS — Website

An ultra-premium, frontend-only marketing website for **SG INFRA PROJECTS** — "Your Trusted Property Partner", covering Real Estate, Construction, Property Development, Investments, Marketing and Advisory across Nirmal and Hyderabad.

## Quick start

```bash
npm install
# Copy .env.example to .env and add the Supabase project URL and anon key.
npm run dev      # start the dev server
npm run build    # production build
npm run preview  # preview the production build
```

Properties, enquiries, settings, and uploaded photos, videos, and brochures are stored in Supabase. Run `supabase/schema.sql` once in the Supabase SQL editor before using the site.

## What's inside

- **Public site** — Home, About, Why SG INFRA, Projects, Project Detail, Investor Corner, Contact
- **Admin panel** at the staff workspace — one Supabase Auth admin. Create that user in Authentication → Users, turn off public sign-ups, then sign in on the site. The first confirmed user becomes the admin.
- Property photos, videos, and PDF brochures upload to the `property-media` Storage bucket.

### Key characteristics

- React 18 + Vite + TypeScript, Tailwind CSS with a custom brand palette (ink navy, deep emerald, champagne gold, ivory, stone)
- Framer Motion reveals, Ken Burns hero, count-up stats, animated filtering
- React Router for all pages; Zustand for the in-memory copy of the Supabase data
- Optional sample catalog in `src/data/seed.ts`, loaded from the admin panel into Supabase
- Own vs Partner projects are visually distinct everywhere: gold "SG INFRA Signature" badges vs neutral "Partner Project · Developer" badges

## Folder structure

```
src/
├── admin/            # Admin panel (login, shell, dashboard, properties, enquiries, settings)
├── components/       # Shared UI: header, footer, cards, forms, overlays, primitives
├── data/             # TypeScript types + seed data (sample content)
├── lib/              # Supabase client, database access, media uploads, utilities
├── pages/            # Public pages
└── store/            # Zustand store backed by Supabase
```

## Editing content

All site content is editable from the admin panel:

- **Properties** — add, edit, hide/publish, feature, or delete projects. Upload images and videos, or paste a public link. Files are stored in Supabase Storage.
- **Enquiries** — every contact/consultation form submission is saved in Supabase; change status, export as CSV.
- **Settings** — hero stats, phone/WhatsApp/email, addresses, social links.
- **Sample Catalog** replaces the Supabase properties, enquiries, and settings with the built-in sample content.

## Supabase setup

1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. In Authentication → Providers → Email, create one user and turn **off** public sign-ups. Auto-confirm that user.
4. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Project Settings → API). Do not put the service role key in the app.
5. Restart `npm run dev`. Click the SG INFRA logo five times to open sign-in, then use that email and password. The first signed-in user is stored as the only admin.
6. If a video upload is rejected for size, raise the Storage upload limit in the Supabase dashboard. The bucket allows files up to 100 MB.

The anon key is safe to ship in the frontend. Row Level Security decides what the public can read and what only the admin can change.

## Important notes

- Phone numbers in the sample settings are placeholders (`+91 XXXXX XXXXX`). Set the real numbers in Admin → Settings.
- Testimonials on the marketing pages are still written in the page files. Live projects, enquiries, and contact details come from Supabase.
