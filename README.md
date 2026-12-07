# Huzaifa Nawaz Portfolio — Round 2

Next.js 14 / TypeScript / Tailwind / GSAP / Lenis / Three.js / Supabase CMS. This is a **source-code implementation package**, not a build-certified production release. Local install was blocked by unavailable access to the npm registry; see verification notes below.

## Setup on Windows (PowerShell)

```powershell
npm.cmd install
Copy-Item .env.example .env.local
npm.cmd run typecheck
npm.cmd run build
npm.cmd run dev
```

Open `http://localhost:3000`. Without Supabase variables, the public site uses fallback content in `lib/site-config.ts`, including the supplied services, project categories and testimonials. Admin access, real uploads and contact submissions require live Supabase credentials. The homepage is intentionally **only the hero**, with no footer and no scroll. Other pages are `/work`, `/work/[slug]`, `/about`, and `/contact`.

## Supabase and CMS

1. Create a Supabase project. Run `supabase/schema.sql` in its SQL Editor. This creates content tables, admin permissions and a publicly readable `media` bucket with admin-only uploads/deletions.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and **server-only** `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
3. `npm.cmd run seed` seeds the provided text and starter categories. Unconfirmed stats are seeded as **not visible**; galleries remain empty in the database.
4. Create your login under Supabase Authentication > Users, copy its UUID, then execute in the SQL Editor:

```sql
insert into public.app_admins(user_id) values ('REPLACE-WITH-ACTUAL-AUTH-UUID') on conflict do nothing;
```

5. Sign in at `/admin/login`; edit content and upload images/videos using Projects > Gallery. When a project has no uploaded media, its public gallery shows **16 local generated abstract demo cards**, labeled appropriately for the category. The demo cards are not stored or uploaded and disappear whenever that project has actual media. The admin gallery section explains this behavior.
6. For optional email notifications set `RESEND_API_KEY` and `CONTACT_EMAIL_FROM` for a verified domain. Inquiries are stored in Supabase when configured; otherwise the contact form shows an error and visitors can email directly.
7. Deploy to Vercel with the same environment variables. Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS domain. Do not expose the service-role key in the browser or source control.

## Round 2 changes

- Unified header, main hero, tags and toggle in one gutter system. Fine hero uses a three-column word / portrait gap / word arrangement; portrait is anchored to viewport horizontal center. Responsive rules at mobile, tablet and desktop widths. Hero is `100dvh`, no home footer, no home Lenis scrolling or extra home sections. Fine/Bold mode still persists via `localStorage`.
- Header shows brand, availability text and menu button only. Full-screen menu has typography hover previews, self-generated abstract shapes, accessible focus trap and ESC support. Page transitions remain.
- Replaced the old ring shader with a Two-WebGLRenderTarget ping-pong wave-height/velocity simulation and refraction of the actual teal/mauve smoke texture. Pointer/touch movements inject impulses; idle shader motion, visibility pause, reduced motion/static fallback and cleanup are included. Smoothness and frame-rate **have not been benchmarked on a real target device**.
- The About page now contains story, service accordion, visible stats only, testimonial controls and contact link. Work lists project categories and generated abstract covers. Contact remains a separate page.
- Galleries have staggered rounded cards, a single transformed infinite-wrap stage, directional drag, inertia, wheel pan, captions, local demo content if empty, X close, and full-screen lightbox with keyboard controls. Real media still comes from Supabase.

## Verification — important

- `npm install` was attempted; online registry timed out and `npm install --offline` reported `ENOTCACHED` for `@gsap/react`.
- `npm run typecheck` **could not pass in this environment**, because no project `node_modules` could be installed. It therefore reported missing `next`, `react`, Node, and other dependency types. `npm run build` reported `next: not found`. These are **not successful build results**.
- A TypeScript/TSX **syntax-only** parser check passed on the source files. This does not check module types, actual Next build, or runtime behavior.
- Browser test was performed on a **static hero fixture** using the actual project CSS, DM Serif Display font and supplied images, at viewport widths **390, 768, 1280, 1440, 1536, 1920, 2560 px**. At those widths `documentElement.scrollWidth` matched viewport width, as did page height for the selected viewport fixture. Word boxes and portrait positions were measured. **This was not the live Next.js application**, and the actual CSS/JS transitions, WebGL shader, gallery dragging, forms and admin panel have **not been browser-tested** in a running Next app here.
- Prior to Round 2, the user reported a successful local build, but that does not validate this modified package. Verify `typecheck`, `build`, `dev`, responsive layout, WebGL context/device behavior, keyboard navigation, and Supabase RLS/admin flows on the target machine before publishing.
- No Lighthouse score or 60 fps performance guarantee is claimed. No new client testimonials or statistics were invented.

## Design assets

`public/images/hero-reference.png` is only the supplied screenshot reference. `public/images/hero-smoke.webp` is the clean abstract background used in the actual hero, while `huzaifa-cutout.png` and `huzaifa-silhouette.png` derive from the supplied portrait. The only site/admin font loaded is `DMSerifDisplay-Regular.ttf`.


## Ink Editorial Hero

The home page uses a custom WebGL watercolor ink renderer.

### Color themes

In `components/SiteShell.tsx`, change:

```ts
const HERO_THEME: "dark-teal" | "cream" = "dark-teal";
```

to:

```ts
const HERO_THEME: "dark-teal" | "cream" = "cream";
```

The default is dark teal.

### Optional ink background image

The ink clouds are procedurally generated. No external image is required.

For an art-directed alternative, create:

`public/images/ink-bg.webp`

Suggested AI image prompt:

"2048x1322 watercolor ink on dark teal-black background, two large teal ink clouds with rough ragged edges, one top-right and one bottom-left, deep teal cores, no text, no people."

The renderer will use the image when it exists, with subtle water distortion.

### Portrait ink overlay

The default overlay is enabled in `components/Hero.tsx`:

```ts
const PORTRAIT_INK_OVERLAY = true;
```

The component also reads `hero.portrait_ink_overlay` if that field exists.

### Content editing

The Fine hero reads existing hero data for:

- Name: `small_name`
- Description: `description`
- Location: `bold_location`
- Portrait: `cutout_image`
- Origin: `bold_origin`
- CTA: `bold_cta`

Additional Bold-mode fields supported by the component are:

- `bold_left_word`
- `bold_right_word`
- `bold_bottom_word`

These additional fields require corresponding database columns and admin form controls before they can be edited through the CMS.
