# HIRUN HANSAKA — THE DIGITAL CANVAS

A full-stack personal portfolio for **Hirun Hansaka** — Sri Lankan web developer, graphic designer and
visual content creator. Editorial dark/light design, asymmetric project showcase, a private admin
dashboard, Supabase-backed content and a live contact inbox.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · hand-written CSS (no Tailwind) ·
Supabase (Postgres + Storage) · Vercel.

---

## 1. What is actually implemented

Features of my personal portfolio:

| Area | Status |
| --- | --- |
| Public homepage (hero, work, about, services, lab, contact, footer) | ✅ implemented |
| Dark / light theme with ink-spread transition, saved preference | ✅ implemented |
| Project grid with category filters, **View more**, and a **project card modal with a close button** | ✅ implemented |
| Dedicated project detail pages (`/work/[slug]`) with prev/next | ✅ implemented |
| `/work` archive with search + filters | ✅ implemented |
| Working contact form → stored in Supabase (`contact_messages`) + validation + success/error states | ✅ implemented |
| Admin authentication (signed, httpOnly session cookie, rate-limited login, protected routes) | ✅ implemented |
| Admin dashboard: stats, recent activity, projects CRUD, reorder, publish/unpublish, duplicate | ✅ implemented |
| Admin content editor: skills, services, experiments, social links, homepage copy, biography | ✅ implemented |
| Admin settings: site title, SEO, contact info, footer, **default theme + live colour tokens** | ✅ implemented |
| Image uploads to Supabase Storage (`media` bucket) | ✅ implemented |
| Message inbox: unread/read/archived, delete, reply-by-email | ✅ implemented |
| SEO: metadata, Open Graph, sitemap, robots, semantic HTML, image lazy-loading | ✅ implemented |

### Implemented features and remaining limitations

- **Contact inbox and email replies:** contact-form submissions are stored in
  `contact_messages` and read in the dashboard. Admins can reply through Google
  SMTP; reply threads and send status are saved. **Submitting the contact form
  does not currently send an owner notification or an automatic acknowledgement.**
- **Multiple accounts with owner/editor permissions:** owners can create and
  remove editor accounts. Editors can manage portfolio content, settings and
  messages, but cannot manage other accounts. Each user can update their own
  name, login email and password with current-password confirmation. Password
  changes invalidate other sessions; account deletion revokes server-side access.
  This is a basic two-role model, not granular per-section permissions or 2FA.
- **Image display versus processing:** project thumbnails display at 16:9
  (recommended source size: 1920 × 1080) with centred CSS cropping. Opened project
  images retain their original proportions. Uploads are stored as-is in the
  `media` bucket; there is no server-side cropping/resizing/optimisation pipeline.

---

## 2. Creative direction

**Concept — THE DIGITAL CANVAS.** The site behaves like a designer's working surface: a compact
portrait-led hero, an aligned project grid, mono-spaced metadata labels, and
hard 1px rules instead of rounded card stacks.

Deliberate anti-patterns avoided: no centred hero with two buttons, no three identical feature cards,
no random gradients or glow blobs, no repeated two-column sections, no emoji-as-design, no Tailwind.

Every section has its own composition:

| Section | Composition |
| --- | --- |
| Hero | Two-column intro: greeting + "I am Hirun Hansaka" + role line + short blurb + two CTAs on the left, portrait (colour, greyscales on hover) and scroll cue on the right; no decorative graphic |
| Work | 12-column asymmetric grid — 7/5, 6/6, 4/4/4 — with a scrolling marquee divider above |
| About | Portrait frame (grayscale → colour on hover) + numbered skill index table |
| Services | Full-width rule-separated list; row expands and title slides on hover |
| Contact | Word-wrapped display headline + contact index + bordered form panel |
| Footer | Oversized wordmark, minimal links, back-to-top |

---

## 3. Design system

Tokens live in `app/globals.css` as CSS custom properties and are **overridable from the dashboard**
(`site_settings.theme` JSON → injected as `<style>` by `components/site/ThemeProvider.tsx`).

### Colour

| Token | Dark | Light |
| --- | --- | --- |
| `--bg` | `#0B0B0B` | `#F5F5F2` |
| `--bg-elevated` | `#111111` | `#ECEBE6` |
| `--bg-raised` | `#1A1A19` | `#E2E0DA` |
| `--fg` | `#FFFFFF` | `#0B0B0B` |
| `--fg-muted` | `#929292` | `#6B6B68` |
| `--line` | `#232323` | `#DBD9D3` |
| `--accent` | `#FF6300` | `#FF6300` |
| `--accent-fg` | `#0B0B0B` | `#FFFFFF` |
| `--card` | `#121211` | `#FFFFFF` |

### Typography

- **Display:** Space Grotesk (300–700) — headlines, project titles, service list. Tight negative
  tracking (`-0.03em` to `-0.045em`), line-height 0.82–0.96.
- **Body:** Inter — prose, forms, UI.
- **Mono:** JetBrains Mono — metadata, labels, counters, technical captions.
- Fluid scale tuned small: body 14–15px, section headings up to 44px, hero name up to 54px.
- All three are self-hosted through `next/font/google` (no render-time CDN dependency, no layout shift).
- Fluid type scale `--step--1 … --step-hero`, all defined with `clamp()`.

### Spacing & shape

`--pad-x`, `--gutter`, `--section-y` are fluid. Radii are intentionally restricted: `3px` for inputs,
`999px` only for pills/chips/buttons. Cards are rectangles with 1px borders — no soft shadows.

---

## 4. Page structure

```
/                      Home (hero, work, about, services, contact)
/work                  Full project archive (search + category filter)
/work/[slug]           Project detail page (cover, intro, gallery, challenges, process, prev/next)
/admin/login           Admin sign-in (own dark visual language)
/admin                 Dashboard overview: stats, recent projects, activity, newest messages
/admin/projects        Project table: reorder, publish/unpublish, duplicate, delete
/admin/projects/new    Create project
/admin/projects/[id]   Edit project (+ gallery manager)
/admin/messages        Contact inbox with status tabs
/admin/content         Homepage/about copy, skills, services, experiments, social links
/admin/settings        Identity, contact, footer, SEO, default theme, colour tokens
/api/contact           POST  — public contact form
/api/auth/login        POST  — admin sign-in
/api/auth/logout       POST  — sign-out
/api/admin/mutate      POST  — all authenticated dashboard mutations
/api/upload            POST  — image upload to Supabase Storage
/sitemap.xml  /robots.txt
```

---

## 5. Component structure

```
app/
  layout.tsx               fonts, metadata, no-flash theme boot script
  page.tsx                 homepage composition (server component)
  globals.css              entire design system + admin styles import
  work/page.tsx            archive
  work/[slug]/page.tsx     detail page
  not-found.tsx
  admin/…                  dashboard routes, admin.css
  api/…                    route handlers

components/site/
  ThemeProvider.tsx        theme state, localStorage, ink-spread overlay, token injection
  SiteHeader.tsx           nav, mobile sheet, theme switcher
  Reveal.tsx               IntersectionObserver scroll reveal
  WorkGrid.tsx             filters + asymmetric grid + View more + modal
  AllProjects.tsx          archive list + search
  ProjectModal.tsx         project card overlay with Close, Esc, ←/→, prev/next
  ContactForm.tsx          validated form + states
  SiteFooter.tsx           footer + back to top
  Loader.tsx               first-visit loading sequence (animated wordmark + real progress)
  BackToTop.tsx            floating go-to-top with reading-progress ring

components/admin/
  AdminShell.tsx           sidebar + mobile nav
  ProjectForm.tsx          full project editor
  SettingsForm.tsx         settings with live colour pickers
  ContentForms.tsx         skill/service/experiment/social adders
  RowActions.tsx           inline mutation buttons
  DeleteProjectButton.tsx
  Uploader.tsx             file → /api/upload → URL
  api.ts                   adminMutate() fetch helper

lib/
  supabase.ts              server-only service-role client
  queries.ts               all read queries + activity logging + fallbacks
  admin-ops.ts             all authenticated write operations
  auth.ts                  scrypt password hashing, HMAC session tokens
  types.ts                 shared domain types
middleware.ts              edge session check for /admin/*
```

---

## 6. Frontend architecture

- **Server Components** render every public page; data is fetched in `lib/queries.ts` with the
  Supabase **service-role** client (never shipped to the browser).
- **Client Components** are limited to interaction: theme switcher, grid + modal, form, reveal,
  admin forms.
- `export const revalidate = 60` on public pages, plus `revalidatePath()` after every admin mutation
  so edits appear immediately.
- If Supabase env vars are missing or the database is unreachable, `getPublicSiteData()` degrades to
  fallback settings and an empty project list — the site never hard-crashes.
- **No CSS framework.** One hand-written stylesheet with custom properties, BEM-ish flat class names
  and a dedicated `admin.css` for the dashboard.

---

## 7. Backend architecture

```
Browser ──► Next.js server (Vercel)
              ├── Server Components ──► lib/queries.ts ──► Supabase (service role)
              ├── /api/contact        ──► insert contact_messages
              ├── /api/auth/login     ──► scrypt verify ──► signed httpOnly cookie
              ├── /api/admin/mutate   ──► lib/admin-ops.ts (session-checked) ──► Supabase
              └── /api/upload         ──► Supabase Storage (bucket: media)
```

- **Authentication:** single owner account. Password stored as `scrypt:<salt>:<hash>` in
  `admin_users`; if no row exists yet, the `ADMIN_EMAIL` / `ADMIN_PASSWORD` env pair works as a
  bootstrap login. Sessions are HMAC-SHA256 signed tokens (`AUTH_SECRET`) in an `httpOnly`,
  `sameSite=lax`, `secure`-in-production cookie, valid 8 hours. `middleware.ts` verifies the token
  on the edge with Web Crypto before `/admin/*` renders.
- **Every write** re-checks the session inside `lib/admin-ops.ts` — the API is not protected by the
  UI alone.
- **Validation** happens server-side on every mutation and on the contact endpoint.
- **Rate limiting:** login (8 attempts / 10 min / IP+email) and contact (5 posts / min / IP).
- **Logging:** every mutation writes to `activity_logs`, shown on the dashboard.

---

## 8. Database schema

All tables have **RLS enabled with no anon policies** — the browser cannot read or write the database
directly. Access is only through server code holding the service-role key.

```
admin_users      id uuid pk · email unique · name · password_hash · role · created_at · last_login_at
site_settings    id=1 · site_title · meta_description · og_image_url · wordmark · owner_name
                 role_line · availability_text · location_label
                 hero_line_1..3 · hero_accent · hero_scroll_label · canvas_label · canvas_year
                 work_label · work_heading · about_label · about_heading · about_body · about_bio_long
                 profile_image_url · services_label · services_heading
                 experiments_label · experiments_heading · contact_label · contact_heading
                 contact_email · contact_phone · contact_whatsapp · contact_location
                 footer_tagline · footer_note · default_theme · theme jsonb · updated_at
projects         id uuid pk · slug unique · title · category · categories text[]
                 short_description · intro · challenges · process · technologies text[]
                 year · cover_image_url · live_url · github_url
                 status ('draft'|'published') · featured · sort_order · created_at · updated_at
project_images   id uuid pk · project_id → projects(id) on delete cascade · image_url · caption
                 sort_order · created_at
skills           id uuid pk · label · group_name · sort_order
services         id uuid pk · number · title · note · sort_order
experiments      id uuid pk · title · description · media_url
                 media_type ('image'|'video'|'link'|'none') · link_url · published · sort_order · created_at
contact_messages id uuid pk · name · email · subject · message
                 status ('unread'|'read'|'archived') · created_at
message_replies  id uuid pk · message_id → contact_messages(id) on delete cascade
                 body · subject · sent_by
                 status ('sent'|'failed'|'not_configured') · provider_id · error · created_at
social_links     id uuid pk · label · url · handle · sort_order
activity_logs    id uuid pk · actor · action · entity_type · entity_id · created_at
```

Relationships: `projects 1—N project_images` (cascade delete), `contact_messages 1—N message_replies`
(cascade delete). `site_settings` is a singleton row.
Indexes exist on `projects(status, sort_order)`, `project_images(project_id, sort_order)`,
`contact_messages(status, created_at)`, `activity_logs(created_at)`.

The exact DDL used lives in `sql/schema.sql`; starter content is in `sql/seed.sql`.

---

## 9. API endpoints

| Method | Path | Auth | Body | Response |
| --- | --- | --- | --- | --- |
| POST | `/api/contact` | public | `{name,email,subject,message,website?}` | `200 {ok:true}` · `422 {errors}` · `429` · `503` |
| POST | `/api/auth/login` | public | `{email,password}` | `200 {ok:true}` + cookie · `401` · `429` |
| POST | `/api/auth/logout` | session | – | `200 {ok:true}` |
| POST | `/api/admin/mutate` | session | `{op,payload}` | `200 {ok:true,…}` · `400 {error}` · `401` |
| POST | `/api/upload` | session | multipart `file` | `200 {url,path}` · `413` · `415` · `503` |

`op` values for `/api/admin/mutate`:
`saveProject`, `deleteProject`, `toggleProject`, `moveProject`, `duplicateProject`,
`setMessageStatus`, `deleteMessage`, `saveSettings`, `addContent` (`kind: skill|service|experiment|social`),
`deleteContent`.

---

## 9b. Brand icon / favicon

The `H` monogram (white pillars, orange crossbar on the ink ground) ships as:

| File | Purpose |
|---|---|
| `app/favicon.ico` | multi-resolution 16/32/48 — browser tabs, bookmarks |
| `app/icon.png` | 192px app-router icon |
| `app/apple-icon.png` + `public/apple-touch-icon.png` | iOS home screen |
| `public/icon-192.png`, `public/icon-512.png` | manifest / PWA |
| `public/icon-maskable-512.png` | Android adaptive icon (safe-area padded) |
| `app/manifest.ts` | web app manifest (name, theme colour, icons) |

All sizes are generated from the source artwork with the mark centred on a 1.30× padded square, so it stays legible at 16px. Replace the source and re-run the crop if the logo ever changes.

## 10. Image storage

- Supabase Storage bucket **`media`**, public read.
- Upload path: `YYYY/<timestamp><random>.<ext>`, sent with `cacheControl: 31536000`.
- Allowed: JPEG, PNG, WebP, AVIF, GIF, SVG · max **6 MB**.
- The dashboard exposes an **Upload** button next to every image field (cover, gallery, profile photo,
  OG image). You can also paste any external URL.
- Create the bucket once (see §12) — the upload route returns a clear error if it is missing.

---

## 11. Responsive behaviour

Breakpoints: `560px`, `640px`, `760px`, `860px`, `899px`, `900px`.

- **Desktop (>1200px):** full asymmetric 12-column work grid; hero split 62/38 with the canvas frame
  matching the headline block height.
- **Laptop (900–1200px):** same structure, tighter type scale via `clamp()`; canvas becomes 16:11.
- **Tablet (760–899px):** navigation collapses to a full-screen sheet with numbered links; services
  lose their note column; hero stacks.
- **Mobile (<760px):** single-column grid, hero canvas below the headline, project modal becomes a
  full-height sheet, admin tables drop their secondary columns and gain a horizontal tab bar.

Reduced-motion users get all transitions and animations disabled (`prefers-reduced-motion`).

---

## 11a. Motion & loading sequence

Everything is hand-written CSS + a little vanilla JS — no animation library.

| Layer | What it does | Where |
|---|---|---|
| **Loading sequence** | First visit per session: letter-by-letter wordmark, orbiting accent ring, live percentage counter and bar, then two curtains split vertically to reveal the page. Document-readiness driven, hard-capped at ~5.5s, session-flagged, skipped for reduced motion and never shown in `/admin`. | `components/site/Loader.tsx` + `LOADING SEQUENCE` block in `globals.css` |
| **Hero entrance** | After the curtains open, header drops in, greeting/name/role/blurb/CTAs stagger upward, portrait fades in — driven by `html[data-intro='done']`. | `POST-LOAD ENTRANCE` block |
| **Typewriter** | The hero **role line** types each role in turn — "Web developer" → "Graphic designer" → "Visual content creator" — holds it, deletes back, and loops. The name stays static. Phrases are parsed from the editable `role_line` setting, so changing it in the dashboard changes the loop; a single‑role line simply types once. | `components/site/Typewriter.tsx` + `heroRoles()` in `app/page.tsx` |
| **Scroll reveals** | Every section/card fades up out of a soft blur, staggered by index; replayable when you scroll back. | `Reveal.tsx` + `ScrollFX.tsx` |
| **Scrub headlines** | Section + contact headlines light word-by-word from a muted wash to full ink as they reach the read line. | `ScrubText.tsx` + `ScrollFX.tsx` |
| **Project grid** | Cards rise in sequence with `--i` delays, image scales on hover. | `WorkGrid.tsx` + `.work-grid .project-card` |
| **Parallax** | Portrait drifts with the pointer (fine pointers only) via `--px/--py`. | `HeroParallax.tsx` |
| **Progress rail** | 2px accent line under the header fills with page progress (`--progress`). | `ScrollFX.tsx` + `.scroll-rail` |
| **Reduced motion** | Loader, parallax, blur, scrub and rail all switch off; content renders final-state. | `globals.css` media query |

## 11b. Replying to messages (Google SMTP)

The admin inbox at `/admin/messages` is a two-way inbox, not a mailto link.

1. A visitor submits the public contact form → the row is stored in `contact_messages`
   and shown in **Admin → Messages**.
2. Open the message and press **Reply**. The composer writes to `message_replies`
   and sends the mail through Google SMTP with `nodemailer`.
3. The outgoing mail uses a branded HTML shell (the reply text at the top, the
   original message quoted underneath) and sets `Reply-To` to the visitor, so
   they can answer straight into the same Gmail inbox.
4. Every reply is stored on the thread with its status:
   `sent` (accepted by Google), `failed` (SMTP error is recorded on the row) or
   `not_configured` (draft saved, no credentials). The dashboard shows the whole
   thread under each message, so nothing is lost when SMTP is down.
5. **Admin → Messages → Send test email** sends a one-line check to `SMTP_USER`
   so you can confirm credentials without submitting a contact enquiry.

### Getting the App Password

Google no longer accepts a normal account password over SMTP.

1. Enable **2-Step Verification** on the Google account.
2. Go to <https://myaccount.google.com/apppasswords>.
3. Create an app password named e.g. `portfolio` → copy the 16-character code.
4. Add `SMTP_USER` (the full Gmail address) and `SMTP_PASS` (that 16-character code)
   to `.env.local` and to Vercel → Settings → Environment Variables → Production,
   then redeploy.

If the two variables are missing the site keeps working: messages still arrive and
replies are saved as `not_configured` drafts, and the dashboard shows a banner
explaining what to add.

## 12. Environment variables

```bash
# Supabase (server only — never prefixed with NEXT_PUBLIC)
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...

# Admin session signing
AUTH_SECRET=<long random string>

# Bootstrap admin login (used until an admin_users row exists)
ADMIN_EMAIL=hirunhansaka15@gmail.com
ADMIN_PASSWORD=<your password>

# Public canonical URL (used by sitemap/robots)
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
```

---

## 13. Local development

```bash
npm install
cp .env.example .env.local     # fill in the values
npm run dev                    # http://localhost:3000
npm run build                  # production build
```

Set up the database once:

1. Create a Supabase project.
2. Run `sql/schema.sql` in the SQL editor (creates tables, indexes, RLS).
3. Run `sql/seed.sql` for starter content.
4. Create a **public** Storage bucket named `media`.
5. Sign in at `/admin/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Optional: create a real `admin_users` row (hashed password) instead of relying on the env fallback:

```bash
node scripts/create-admin.mjs you@example.com "your password" "Your Name"
```

---

## 14. Deployment

1. Push the repository to GitHub.
2. In Vercel → **Add New Project** → import the repo (framework auto-detected: Next.js).
3. Add the five environment variables from §12 (Production + Preview).
4. Deploy. `/api/*` and `/admin/*` are dynamic; the public pages revalidate every 60s.
5. Set `NEXT_PUBLIC_SITE_URL` to the final domain so the sitemap is correct.
6. Optional: add a custom domain in Vercel → Settings → Domains.

---

## 15. Security notes

- The service-role key is **only** read in server files. Server credentials must never be imported into browser code.
- RLS is on for every table with no permissive policies — the anon key cannot touch the data even if a
  browser gets hold of it (the app never sends it anyway).
- Sessions: HMAC-signed, `httpOnly`, 8h expiry, verified in middleware *and* in every mutation.
- Passwords hashed with `scrypt` (N=default, 64-byte digest, per-user salt).
- Server-side validation on the contact form, project editor and content endpoints; honeypot field
  plus per-IP rate limits guard the contact endpoint; login is rate limited.
- `/admin` and `/api` are excluded in `robots.txt`; the admin layout sets `robots: noindex`.

---

## 16. Editing the site (no code required)

Sign in at `/admin/login`, then:

- **Settings** — wordmark, name, role line, availability, location, contact details, footer, SEO,
  default theme, and every colour token for both dark and light modes (with live colour pickers).
- **Content** — hero greeting, name, role line and blurb, section labels/headings,
  biography, profile photograph (upload), skills, services, experiments, social links.
- **Projects** — create/edit/delete, reorder, publish/unpublish, duplicate, cover + gallery images,
  live/GitHub URLs.
- **Messages** — read, mark read/unread, archive, delete, reply by email.

Changes appear on the public site immediately after saving.

---

## 17. Credits

Design and build for **Hirun Hansaka**. Typefaces: Space Grotesk (Florian Karsten), Inter (Rasmus
Andersson), JetBrains Mono (JetBrains) — all via Google Fonts / `next/font`.

### Editing the hero typewriter
Open **Admin → Settings → Typewriter effect**. Edit comma-separated phrases,
typing/deleting delays, hold time, initial delay, looping and cursor visibility,
then save. Delays are in milliseconds (lower is faster). With looping off, each
phrase types once and the last stays visible. Settings are stored in
`site_settings`; numeric values are range-limited on the server. Reload the
public homepage to see changes; cached pages may take up to 60 seconds to refresh.

### Accounts and access
Admin → **Account & users** lets each user change their own display name, login
email and password (12–128 characters). Current-password confirmation is required.
Owners can create editor accounts and remove editors; editors can manage content
but cannot manage other users. Owners cannot be removed from this UI. Password
changes invalidate other sessions, and account deletion revokes access immediately
on server checks. Password hashes never leave the server. Environment-based login
fallback has been removed so old deployment passwords cannot bypass account changes.
Existing sessions from before this update require a fresh login.
Public email/phone/WhatsApp remain under Settings; social links under Content.
Google SMTP credentials are server environment settings, separate from login/public email.

### Current Content dashboard
Content mirrors the public layout: hero identity/portrait, greeting, typewriter
phrases and timings, tagline, CTA labels, section headings, about biography,
skills, services and social links. Obsolete three-line headline, accent-word,
scroll-cue, availability badge and Creative Lab controls are no longer shown.
Contact details, footer, SEO and theme remain in Settings. Project cards and
galleries remain under Projects. The public intro is name-only with a subtle
text reveal and fade-out: no progress bar, percentage, ring or extra captions.

### Response header hardening
Global responses send CSP, X-Frame-Options DENY, nosniff, strict-origin-when-cross-origin,
and a restrictive Permissions-Policy. Next.js's X-Powered-By header is disabled.
The baseline CSP allows inline script/style for Next hydration, theme boot and
existing inline styles; it is NOT a strict nonce-based CSP and does not eliminate
XSS risk. Browser verification of public/admin workflows remains required.
Canonical sitemap, robots and email links use `lib/site-url.ts`.

## Portfolio publishing tools

- **CV / capability sheet:** Content → About → upload a PDF, set the download
  label, then publish. Leave the PDF URL blank to hide the About link. Uploaded
  PDFs download through `/api/cv`; external HTTPS PDF URLs open at their source.
  Files in the media bucket are public, so remove private details before upload.
- **Project editing:** new projects default to draft. Use **Preview unsaved
  project** to inspect the modal before saving. Add your role, the brief and
  verified outcomes; empty sections are omitted. Publishing requires a summary,
  cover and alt text. Gallery captions can be edited and images moved earlier or
  later. Public galleries support a full-screen dialog, keyboard arrows, swipe,
  captions and zoom. No video-upload feature is included in this update.
- **Settings preview:** **Save private preview** stores a per-account draft and
  leaves the public site unchanged. **Open saved preview** shows it on the actual
  homepage, with a private-preview banner. Anonymous visitors cannot access it.
  Publish a saved preview from History & audit, or publish current form values
  using **Publish changes**. A preview may open in a separate tab; if the browser
  blocks it, use the Open saved preview link.
- **History & audit:** settings and project snapshots are captured before updates
  (and project deletion). Restore settings into your private draft. Restore a
  project as a separate draft copy so the live version is not overwritten. The
  history view shows the latest 50 snapshots and latest 100 activity entries;
  older entries are retained. Skill/service/social updates and deletions also
  create revisions; these restore to a pending entry for review before publishing. Account and content operations record the acting email; passwords
  and secrets are never included in audit entries.
- **Structured enquiries:** contact form service choices follow the Services
  content. Timeline and budget are optional. Inbox displays these fields and
  lets you move enquiries through New, Discussing, In progress and Closed while
  preserving the existing email-reply thread and read/archive status.
- **Unsaved edits:** warnings cover reload/tab close and clicked navigation links.
  Browser back/forward gestures are not guaranteed to be intercepted. A successful
  save clears the submitted form's warning.
- **Upload checks:** authenticated uploads are capped at 6 MB. Raster images are
  checked for MIME/format agreement and metadata limits of 40 megapixels and
  12000px per side. PDF header/end markers are checked. Newly uploaded SVGs are
  rejected; existing SVG cover assets remain usable. These checks are not an
  antivirus scan, PDF sanitisation service or image recompression pipeline.
- **Authentication:** the current owner/editor login is retained. Managed-auth
  migration and 2FA are deferred, as selected.

For a fresh database, apply `sql/publishing-upgrade.sql` after the main schema.
The upgrade has been applied to the existing portfolio database. These tests do
not replace browser/accessibility testing or a comprehensive security review.

### Automatic project covers
Project photos are optional. Leave the cover URL empty, or choose **Use automatic
project-name cover** in the editor, to display 16:9 typographic artwork with the
project title, Hirun Hansaka signature and active backend accent colour. The same
artwork is used on the homepage, Work archive, modal and case-study page. Uploading
or pasting a real cover replaces it. Publishing still requires a summary; custom
photos require alt text, while automatic title artwork supplies its own label.
