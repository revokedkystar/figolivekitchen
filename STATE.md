# Project State — Next.js Build

## Contracts & Interfaces
Baseline mapped 2026-12-11. Stack: Next.js 16.5.1 (App Router, `cacheComponents`, `partialPrefetching`), React 19.3.1, Tailwind v4, GSAP 3.15 + Lenis 1.3. No `src/`; `components/`, `lib/` and `types/` do not exist yet — everything lives in `app/`.

### Routes
| Route | File | Kind | Metadata |
|---|---|---|---|
| `/` (layout) | `app/layout.tsx` | Server | static `metadata`: `title.default` + `title.template` (`"%s \| Fig & Olive Kitchen, Dartington"`), description, keywords, OpenGraph (`en_GB`, `website`, siteName). No `metadataBase`. |
| `/` | `app/page.tsx` | Server | `metadata = { alternates: { canonical: "/" } }`; title/OG inherited from layout; emits `CafeOrCoffeeShop` JSON-LD |
| `/legal` | `app/legal/page.tsx` | Server | `title: "Privacy, Terms & Cookies"` (templated), description, canonical `/legal`, full OpenGraph with `url: "/legal"` |

Metadata rules for new routes:
- Set a short `title` string; the layout template appends the site name. Use `title.absolute` to opt out.
- Set `alternates.canonical` per page, not in the layout (the layout value would leak to every child).
- `openGraph` from a page replaces the layout's object (no deep merge): repeat `type`, `locale: "en_GB"`, `siteName: business.name`.
| error boundary | `app/error.tsx` | Client | — |
| `/sitemap.xml` | `app/sitemap.ts` | Metadata route (static) | lists `/` and `/legal`; add new public routes here |
| `/robots.txt` | `app/robots.ts` | Metadata route (static) | allows all crawlers, points to `/sitemap.xml` |

- Homepage section anchors: `#menu`, `#about`, `#themed-nights`, `#reviews`, `#visit` (nav array in `app/layout.tsx`).
- Legal anchors: `#privacy`, `#terms`, `#cookies` (linked from footer).
- No custom Route Handlers. Homepage includes an enquiry form backed by a Server Action; the rest of the site remains statically rendered.

### Content contract — `app/content.ts` (single source of all client-editable copy)
Values containing `[PLACEHOLDER ...]` are unconfirmed and must not be invented.
```ts
business: { name, owners, street, locality, region, postcode, email, instagram: string }
mapsQuery: string            // URL-encoded name + address
directionsUrl: string        // Google Maps search URL
photos: { hero: string | null; about: string | null }   // paths under /public (/img/*.jpeg)
gallery: { src: string; alt: string }[]                 // menu-section photo strip
hours: { days: string; time: string }[]
type MenuItem = { name: string; price: string }          // only exported type
menu: { id: string; title: string; blurb: string; image: string | null; items: MenuItem[] }[]
reviewLinks: { name: string; url: string | null }[]      // null renders as placeholder
events: { title: string; date: string; details: string }[]
reviews: { quote: string; author: string; source: string }[]  // real reviews only, no star ratings
marquee: string[]
```
Shapes are inline types; if they become shared across files, lift them into root `types/`.

### Components (all colocated in `app/`)
| Export | File | Kind | Props |
|---|---|---|---|
| `RootLayout` (default) | `app/layout.tsx` | Server | `LayoutProps<"/">` |
| `Brand` (internal) | `app/layout.tsx` | Server | `{ className: string }` — em-based logo lockup |
| `Home` (default) | `app/page.tsx` | Server | — |
| `Photo` (internal) | `app/page.tsx` | Server | `{ src: string \| null; alt: string; className: string; parallax?: boolean }` |
| `Marquee` (internal) | `app/page.tsx` | Server | — |
| `Section` (internal) | `app/page.tsx` | Server | `{ id: string; eyebrow: string; title: string; className?: string; backdrop?: string; children: React.ReactNode }` — `backdrop` = image path for a full-bleed scrubbed background with an `bg-ink/80` wash and light text |
| `ScatterCards` | `app/scatter-cards.tsx` | Server | `{ cards: PosterCard[]; children?: ReactNode; className?: string }` — decorative, scroll-driven photo cards; renders nothing when both cards and children are empty |
| `Legal` (default) | `app/legal/page.tsx` | Server | — |
| `MapEmbed` | `app/map-embed.tsx` | Server | `{ query: string }` — Google Maps iframe (CSP `frame-src` allows google.com) |
| `ContactForm` | `app/contact-form.tsx` | Client | `{ email: string }` — enquiry form with pending/error/success states |
| `SmoothScroll` | `app/motion.tsx` | Client | — mounted in layout (Lenis) |
| `Motion` | `app/motion.tsx` | Client | — mounted at end of `Home` (GSAP) |
| `Error` (default) | `app/error.tsx` | Client | `{ error: unknown; retry: () => void }` |

### Motion contract (`app/motion.tsx` + `app/globals.css`)
- Inline bootstrap in layout sets `html[data-motion]` only when `prefers-reduced-motion: no-preference`; 4 s failsafe (`window.motionFailsafe`) removes it if motion never starts.
- Opt-in element hooks: `data-reveal` (words rise from line masks; `data-reveal="chars"` letter by letter), `data-scramble` (eyebrow text decodes via ScrambleTextPlugin), `data-scrub-text` (words brighten on scroll scrub), `data-rise` (block fades/rises; siblings cascade via `ScrollTrigger.batch`), `data-curtain` (bottom-up clip-path wipe + image zoom-out), `data-parallax` (inside a `data-curtain` frame), `data-marquee` + sibling `data-marquee-toggle` button (pause control; leans with scroll velocity). `data-bg-scrub` (full-bleed section backdrop drifts and zooms out, scrubbed to the section's scroll). `data-drift` (row wider than its frame slides sideways on scroll; frame is `overflow-x-auto` without motion, `overflow: hidden` under `[data-motion]`). `data-scatter`/`data-scatter-card` drive staggered poster entrances, colour scrubbing, and fine-pointer parallax.
- `Motion` removes the startup marker if the visitor switches to reduced motion mid-session; marquee ticker math and safe setup handling live in `app/motion-helpers.mjs` with dependency-free unit coverage.
- Both `page.tsx` files mount `<Motion />` and wrap content in React `<ViewTransition enter="page-in" exit="page-out" default="none">`; keyframes in `globals.css`. Only `<Link>` navigations animate (header nav uses plain `<a href="/#...">`, so it does a full load and plays the in-page intro instead).
- Start states live in `globals.css` under `[data-motion] ...`; adding a new hook needs both a CSS start state and a handler in `Motion`.
- Motion is decoration: setup errors are caught and the page renders unanimated.

### Design tokens — `app/globals.css`
| CSS var | Tailwind | Value |
|---|---|---|
| `--bg` | `bg-bg` etc. | `#e7e7e7` (logo) |
| `--surface` | `*-surface` | `var(--bg)` — one background site-wide |
| `--ink` | `*-ink` | `#554a46` (logo) |
| `--muted` | `*-muted` | `#6b625e` — 4.5:1 on bg |
| `--accent` | `*-accent` | `var(--muted)` — no separate accent supplied |
| `--border` | `*-border` | `#c3c0bf` |

Fonts (`next/font/google`, loaded in `app/layout.tsx`):
- `font-sans` → `--font-body` → Geist
- `font-display` → `--font-heading` → Fraunces, `SOFT 100, wght 900` (Cooper Black stand-in)
- `font-label` → `--font-sublabel` → Patrick Hand

Utilities / shared classes:
- `link-draw` (`@utility`) — underline draws on hover/focus; thickness via `--draw` (default `1px`).
- `zoom` (string const in `app/page.tsx`) — group-hover image scale, motion-safe only.
- Buttons: rounded-lg, `font-display`, `px-7 py-3.5`; solid = `bg-ink text-bg hover:bg-accent`, outline = `buttonOutline` const in `app/page.tsx`.
- Ease used site-wide: `cubic-bezier(0.16, 1, 0.3, 1)`, 600 ms.
- Tap targets ≥ 24px (nav/footer links use `py-1.5` padding).

### Config contracts — `next.config.ts`
- Static CSP (no nonces, keeps pages prerendered): `script-src 'self' 'unsafe-inline'`, `img-src 'self' blob: data:`, `font-src 'self'`, `frame-src` Google Maps only. Any new third-party script, image host or iframe needs a CSP update.
- Headers: HSTS, `X-Frame-Options: DENY`, `nosniff`, `strict-origin-when-cross-origin`; `poweredByHeader: false`.

### Scripts
`npm run dev | build | start | test | lint | typecheck` (`test` = Node unit tests plus temporary Next dev-server integration tests; `typecheck` = `next typegen && tsc --noEmit`).

### Form / mutation contracts
- Public enquiry form is rendered by `app/contact-form.tsx` and calls the Server Action in `lib/actions.ts` using `useActionState`. It returns only an idle/error/success status and message.
- `lib/contact.ts` validates plain text `name` (2–100 chars), `email` (max 254 chars and syntax check), and `message` (10–5000 chars); rejects non-string values/control characters and trims inputs. The `website` honeypot is silently discarded when populated. Next.js Server Actions provide same-origin/CSRF checks and body-size limit.
- Successful delivery uses the Resend email API, with recipient, sender and API key only from server environment: `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `RESEND_API_KEY`. Configure these before launch; missing configuration or provider failure returns a visible error and direct-email fallback. No credentials are stored in the repository.

## In Progress
- (none)

## Completed
- 2026-12-18 Claude: added `app/sitemap.ts` and `app/robots.ts` (Next metadata routes, both prerendered static). Absolute origin comes from new `lib/site.ts` (`export const siteUrl: string`, no trailing slash): `SITE_URL` env, else `https://$VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:3000`. Set `SITE_URL` in the deployment env once the domain is confirmed (same value should later feed `metadataBase`). No `lastModified` (a `new Date()` would change every build). Verified: lint 0, build 0 with `SITE_URL=https://example.co.uk`; checked generated robots.txt and sitemap.xml bodies.
- 2026-12-18 Claude: hero scatter cards stay in full colour. Removed the grayscale start filter (`app/globals.css`), the scroll-scrubbed grayscale-to-colour tween (`app/motion.tsx`) and `filter` from the cards' will-change (`app/scatter-cards.tsx`). Entrance fade/scale and parallax unchanged. Verified: lint 0, build 0.
- 2026-12-18 Claude: `#visit` Contact details and enquiry form now share one padded panel (`rounded-3xl border bg-white/60 p-6 md:p-10` plus the review-card shadow) in `app/page.tsx`; one `data-rise` on the panel. Verified: lint 0, build 0. Not checked in a browser.
- 2026-12-18 Claude: fixed "Motion disabled: TypeError: Cannot read properties of undefined (reading 'end')" (thrown from ScrollTrigger refresh when the home page mounts already scrolled down: Back from /legal, reload with scroll restore). Cause: `once: true` triggers already past their start kill themselves during creation-time refresh and shrink GSAP's trigger list mid-loop. `app/motion.tsx`: all `once: true` replaced with `toggleActions: "play none none none"`; `ScrollTrigger.batch` for `[data-rise]` drops `once`. Verified: repro via CDP (scroll to #about/#reviews, go to /legal, history.back) at 1280 and 390, errors before, none after; no reveal left hidden above or in viewport after scrolling back up; lint 0, build 0, motion tests 6/6.
- 2026-12-18 Claude: themed night entry now only shows title "Coming soon!"; `date` empty and conditionally rendered like `details`. Verified: lint 0, build 0.
- 2026-12-18 Claude: themed night event placeholders replaced: `events[0].date` "Coming soon!", `details` empty (`app/content.ts`); details line now only renders when set (`app/page.tsx`). Verified: lint 0, build 0.
- 2026-12-18 Claude: site-wide lower case via `text-transform: lowercase` on `body` in `app/globals.css` (base layer); `input, textarea, select` reset to `none`. Source copy unchanged. Verified: lint 0, build 0.
- 2026-12-18 Claude: client (Tess) copy pass. Hero intro and About copy replaced verbatim (`app/page.tsx`); About title "About us", eyebrow "Who we are"; About placeholder removed. `business.owners` now "Mark and Tess" (used only in `app/legal/page.tsx`). Surname and "Tessa" removed site-wide, STATE.md included. All `uppercase` removed (`app/page.tsx` eyebrows/labels/toggles/marquee/photo placeholder, `app/layout.tsx` logo "kitchen"); tracking 0.12em to 0.02em; scramble now `chars: "lowerCase"` (`app/motion.tsx`). Mobile hero: `ScatterCards` children wrapper becomes in-flow below lg (`max-lg:relative max-lg:min-h-svh max-lg:py-[42vw]`, `app/scatter-cards.tsx`) so the corner cards clear the location line. Verified: lint 0, build 0, motion tests 6/6; headless Chrome at 360/390/430. Photo renamed to `public/img/owners.jpeg`.
- 2026-12-14 Claude: `#reviews` redesigned in `app/page.tsx`. New server components `Reviews()` (longest review becomes a large feature quote in Fraunces wght 500 with an oversized decorative open-quote; the rest render as tilted white note cards that straighten on hover) and `Initial({ name, small? })` (ink circle with the author's first letter, aria-hidden). Title now "Kind words from our tables". "Leave a review" is now a rounded `bg-ink` band with light outline buttons, decorative close-quote and a tilted QR placeholder. Uses existing `data-rise` only; tilts use the CSS `rotate` property so they do not clash with GSAP transforms. Verified: lint 0, build 0; headless Chrome screenshots at 1400 and 390.
- 2026-12-14 Claude: cross-browser + accessibility pass. `app/layout.tsx`: "Skip to content" link (first tab stop, targets new `main#main`); `Brand` link loses its `aria-label` (WCAG 2.5.3 name mismatch) and "KITCHEN" is now "Kitchen" + CSS `uppercase` so screen readers don't spell it out. `app/legal/page.tsx`: added `h1` "Privacy, terms and cookies". `app/motion.tsx`: SplitText `aria` is `"auto"` only on h1-h6, `"none"` elsewhere (the default put `aria-label` on the About `div` and `aria-hidden` on every word, hiding that copy from screen readers); `[data-marquee]` also slows to a stop on `focusin`. `app/globals.css`: `overflow-x: hidden` fallback before `clip` for Safari < 16. Verified: lint 0, tsc 0, build 0, unit tests 11/11; axe-core 4.14 (WCAG 2.0/2.1/2.2 A+AA + best-practice) 0 violations on `/` and `/legal` at 320, 375, 768, 1280, 1920px with motion on and reduced; no page-level horizontal overflow, no console errors, all animated blocks end visible; skip link tested by keyboard in headless Chrome 159. Not tested: Firefox/Gecko, Safari/WebKit, real screen readers. Browser floor is set by Tailwind v4: Safari 16.4+, Chrome/Edge 111+, Firefox 128+. Integration tests not run: port 3000 held by a dev server.
- 2026-12-14 Claude: review/social links filled. `business.facebook` added (`app/content.ts`), used in `reviewLinks`, JSON-LD `sameAs` (`app/page.tsx`) and footer (`app/layout.tsx`). `reviewLinks`: Google (maps.app.goo.gl short link), Facebook, TripAdvisor (replaces Trustpilot; café's own listing d34862873). `app/legal/page.tsx` Trustpilot mention changed to TripAdvisor. Review QR code still placeholder (no QR generator installed). Verified: lint 0, build 0.
- 2026-12-14 Claude: three real Google reviews (Samuel Jacob, Caroline Squires, Josie Baker) replace the `reviews` placeholders in `app/content.ts`; Caroline's sign-off "Caroline xx" trimmed. New photos `public/img/halloumi-toast.jpeg`, `halloumi-window.jpeg`, `cafe-counter.jpeg` (3:4, converted from client PNGs) replace three `posters` cards that duplicated menu photos (img14, img2, img8). Verified: lint 0, build 0, `tests/motion-helpers.test.mjs` 6/6; `next start` on :3917 serves the review text and all three images (200).
- 2026-12-14 Claude: photo strip and allergy note removed from `#menu` in `app/page.tsx` (the 12-12 entry below said the strip was gone; it was not). Dead code removed: `gallery` (`app/content.ts`), `[data-drift]` hook (`app/motion.tsx`), `getDriftOffset` (`app/motion-helpers.mjs`) and its test, `:has(> [data-drift])` CSS rule, gallery/drift asserts in `tests/routes.integration.test.mjs`. Verified: lint 0, build 0, `tests/motion-helpers.test.mjs` 6/6. Integration tests not run: port 3000 held by an existing dev server.
- 2026-12-14 Claude: `#menu` cards (coffee, breakfast, lunch, cakes, themed nights) now a looping auto-sliding carousel. New `MenuCarousel()` in `app/page.tsx` reuses the `[data-marquee]` hook (two copies, wrap -50..0, scroll-velocity boost and skew, slows to a stop on hover, `[data-marquee-toggle]` pause button). Second copy carries `data-carousel-copy` + `aria-hidden`. `app/globals.css`: `[data-carousel-copy]` hidden and `[data-carousel]` scrolls by hand unless `[data-motion]`. Verified: lint 0, build 0, `npm test` 15/15; headless Chrome 1280: track translates and pause button shows; reduced motion: no transform, button hidden, copy hidden.
- 2026-12-12 Claude: scrolling photo strip removed from `#menu` in `app/page.tsx` (allergy note kept). `gallery` in `app/content.ts`, the `[data-drift]` motion hook and the `:has(> [data-drift])` CSS rule are now unused. Verified: lint 0, build 0.
- 2026-12-12 Claude: hero merged into the scatter band. Hero photo (`photos.hero`) removed from the page; eyebrow, h1, intro and both buttons now render centred as `ScatterCards` children (`<section class="text-center">`). File: `app/page.tsx`. `photos.hero`, `Photo`'s `parallax` prop and the `[data-parallax]` motion hook are now unused. Verified: lint 0, build 0. Not verified in a browser.
- 2026-12-12 Claude: scattered poster cards band. New `app/scatter-cards.tsx`: `ScatterCards({ cards: PosterCard[]; children?: ReactNode; className?: string })`, Server Component, full-viewport `h-svh overflow-clip` wrapper, `pointer-events-none` except cards and children; children centred in max 40vw. Config `posters: PosterCard[]` + `type PosterCard = { src; alt?; width (vw); aspectRatio; position {top,left,right,bottom %}; rotate (deg); parallaxSpeed; zIndex; mobile? }` in `app/content.ts` (placeholder src reuses café photos). New motion hooks in `app/motion.tsx`: `[data-scatter]` band (entrance stagger + grayscale-to-colour scrub `clamp(top 75%)`-`clamp(bottom 75%)`), `[data-scatter-card]` with `data-speed`/`data-tilt` (parallax only under `(pointer: fine)`). Start state in `app/globals.css` under `[data-motion]`. Placed after the hero in `app/page.tsx`, no children yet. Verified: lint 0, tsc 0, build 0; headless Chrome 1440/1024/390: 10/10/5 cards, none in the middle 30-70% at 1440/1024, no horizontal overflow, filter scrubs, no console output; reduced motion: filter none, opacity 1, no transform.
- 2026-12-12 Claude: About section now fills the viewport (`flex min-h-svh items-center` on all widths, was `md:min-h-[90vh]`); `Section` inner wrapper gained `w-full` so it keeps full width inside the flex row. File: `app/page.tsx`. Verified: lint 0, build 0. Not verified in a browser.
- 2026-12-12 Claude, branch `claude/motion`: photography wired in from `public/img/`. Hero `img10`, menu coffee `img14` / breakfast `img2` / lunch `img12` / cakes `im4` / themed nights `img8` (cards now `aspect-[4/5]`), gallery strip `img5,img7,img3,img13,img9`, About backdrop `marktess` (shows the shopfront, not the owners). Files: `app/content.ts`, `app/page.tsx`, `app/motion.tsx`, `app/globals.css`. Verified: lint 0, build 0; headless Chrome at 1280px and 375px: 12/12 images load, no console output, no horizontal overflow, gallery translates on scroll, About text legible over the wash.
- 2026-12-11 Claude, branch `claude/motion`: motion redesign. Files: `app/motion.tsx`, `app/globals.css`, `app/page.tsx`, `app/legal/page.tsx`. Hook contract updated under Motion contract. Verified: `npm run lint` 0, `npm run build` 0; headless Chrome scroll-through of `/` (1280px and 375px) and `/legal`: all `data-rise` opacity 1, `data-reveal` visible, curtains `inset(0%)`, scramble text restored, no console output, no horizontal overflow. Not verified: view-transition visuals and feel/timing by eye.
- 2026-12-12 Codex, branch `codex/figandolivekitchen`: added unit tests for motion failure handling, marquee, gallery, empty poster band, enquiry validation, honeypot values, and delivery success/error cases; added HTTP integration checks for `/`, `/legal`, poster markup, gallery alt text, and all referenced image assets; wired `npm test` into CI. Fixed newline injection into enquiry subjects, reduced-motion preference changes, detached/empty drift-frame handling, and mobile card sizing that relied on CSS multiplication. `npm test` 15 passed, lint and typecheck passed. Full diff review found the existing switch from click-to-load to automatic Google Maps iframe loading; it sends visitor requests to Google before an explicit click. Left unchanged pending product/privacy decision. Production build remains unverified here because Turbopack's CSS worker port binding fails in this environment.
- Gemini worktree snapshot preserved on `backup/gemini-side-2026-12-12` at commit `012f4ac` before this review.
- Repository initialised with Next.js App Router, `AGENTS.md`, and `CLAUDE.md`.
- Enquiry form added to the homepage: server validation and honeypot in `lib/`, Resend API delivery from server-only environment configuration, and accessible pending/error/success feedback in `app/contact-form.tsx`. Verified with lint/build and repo-wide Codex review.
- Baseline contracts mapped into `STATE.md` (Contracts & Interfaces): routes, `app/content.ts` data shapes, component props, motion hooks, design tokens, CSP. Only `STATE.md` edited.
- Metadata pass (claude): title template in `app/layout.tsx`; canonical `/` in `app/page.tsx`; canonical, templated title and full OpenGraph in `app/legal/page.tsx`. No `'use client'` removed: only `app/motion.tsx` (`useEffect`) and `app/error.tsx` (error boundaries must be client) use it, and both need it. Verified: `npm run lint` exit 0, `npm run build` exit 0 (`/`, `/legal` static); prerendered `<title>`, `rel=canonical` and `og:*` checked in `.next/server/app/{index,legal}.html`.
- Mobile overflow, `focus-visible`, and accessible link/button labels pass (`app/globals.css`, `app/page.tsx`, `app/error.tsx`, `app/legal/page.tsx`; `app/layout.tsx` and form handlers untouched):
  - `app/globals.css`: wrapped base styles in `@layer base`, added `overflow-x: clip` on `body`, and added site-wide `2px solid var(--ink)` `:focus-visible` outline (`outline-offset: 2px`) covering all links/buttons including header and footer elements inside `app/layout.tsx`.
  - `app/page.tsx`: added `min-w-0` to grid/flex containers, `flex-wrap` + `break-words` + `shrink-0` on menu item rows and opening hours rows, `max-w-full break-words` on contact links, `max-w-[calc(100%-2rem)]` on the marquee pause button, explicit `focus-visible` outline utilities (`focusRing`), and descriptive `aria-label` attributes (preserving visible link text) on external/email CTAs (`Instagram`, `Email us`, `reviewLinks`, `Get directions`, contact email/Instagram).
  - `app/error.tsx` & `app/legal/page.tsx`: added explicit `focus-visible` outline utilities, `break-words` on email links, and `aria-label` on email links.

## Blockers & Notes
- Enquiry form launch requirement: configure `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` (verified sender), and `CONTACT_TO_EMAIL` in the deployment environment. Until configured, the form correctly shows an error and directs visitors to email.
- Enquiry form verification: `npm run lint` and `npm run build` passed. The first sandboxed build attempt was denied permission to start Turbopack's CSS worker; the approved elevated rerun passed. Repo-wide `codex review --uncommitted` found that an omitted honeypot was treated as success; fixed so only a populated honeypot is discarded. Final review results are logged below.
- Repo-wide `/review` final result: resolved the enquiry action finding (missing honeypot no longer returns false success). One existing P2 remains in `app/map-embed.tsx`: the uncommitted map change loads Google automatically and shares visitor request data without a click, unlike the prior click-to-load behavior. Review also notes privacy notice alignment; left the map behavior unchanged because it is outside the claimed enquiry-form scope.
- Next.js environment friction: the initial sandboxed production build failed when Turbopack attempted to start its CSS worker (`Operation not permitted` while binding to a port). The same build succeeded with the approved elevated rerun. No application issue remained.
- Mobile/layout review (375px, static inspection): no definite horizontal overflow found in the current markup. Main sections use 24px side padding (327px content width); grids collapse to one column below `sm`/`md`, the header nav wraps, and action links use `flex-wrap`. Verify in a browser at 375px when visual runtime review is available. The review list only becomes three columns at `md`.
- Mobile menu item rows have explicit wrapping and keep prices unshrunk (`app/page.tsx`, menu item list).
- `next/image` review: the only component use is `Image` with `fill` and a responsive `sizes` value (`app/page.tsx:40–47`). This is the fill layout, so explicit `width`/`height` props are not applicable; each parent receives an aspect ratio at call sites. No missing dimensions found.
- Visible placeholder copy/data remains in the homepage: photo stand-ins, empty menu item/price state, story, review links and QR code (`app/page.tsx:48–50, 167–168, 184–185, 247–255`); the content data has unconfirmed opening hours, event date/details and reviews (`app/content.ts:22–25, 75–87`). Legal page contains draft legal text/date and conditional business/notice placeholders (`app/legal/page.tsx:18–20, 63, 73`). These are visible launch blockers where rendered.
- Repository structure: no `components/` directory exists; inspected all TSX files under `app/`. No TSX files edited.
- Path convention: `MULTIAGENT.md` refers to `src/app/` and `src/types/`; the repo uses root-level `app/` (per `CLAUDE.md`). Read `src/` paths as `app/` and `types/`. `lib/` and `types/` do not exist yet either.
- Uncommitted changes present at baseline mapping (not from the mapping pass): `app/favicon.ico` deleted; `app/globals.css`, `app/legal/page.tsx`, `app/map-embed.tsx`, `app/page.tsx`, `next.config.ts` modified.
- `public/` holds only create-next-app SVGs; no photography yet (`photos` and `menu[].image` are `null`).
- **Next.js audit (`npm run lint`, `npm run build`, `app/`, `lib/`):**
  - `npm run lint` (`eslint`) and `npm run build` (`next build`, Next.js 16.5.1 Turbopack, static routes `/`, `/_not-found`, `/legal`) both exited `0`.
  - Audited `app/` and `lib/`.
  - **Unnecessary `'use client'` directives:** None. Only `app/error.tsx` (required for Next.js error boundaries; uses `useEffect` and `retry`) and `app/motion.tsx` (required for GSAP/Lenis DOM effects and `prefers-reduced-motion` listeners, returning `null`) carry `"use client";`.
  - **Unawaited `params` / `searchParams`:** None. No dynamic routes, Route Handlers, or `params`/`searchParams` props are used (`app/layout.tsx` uses `LayoutProps<"/">`; `app/page.tsx` and `app/legal/page.tsx` take no props).
  - **Form validation:** The enquiry form now uses server-side validation in `lib/contact.ts`; the action and UX are described under Form / mutation contracts.
- **Prioritised fix list (Audit 2026-12-11):**
  - **P0 (Critical / Build or App Router bugs):** None — `npm run lint`, `npm run build`, and all three App Router audit checks pass with zero issues.
  - **P1 (Launch blockers — unconfirmed placeholders):** Replace `[PLACEHOLDER ...]` entries and `null` photo/link values across `app/content.ts` (`photos`, `hours`, `menu` items/images, `reviewLinks`, `events`, `reviews`), `app/page.tsx` (`jsonLd` `url`/`telephone`/`image`/`openingHoursSpecification`, About copy, review QR slot), and `app/legal/page.tsx` (review notice, date, trading entity details) once real photography/copy is supplied.
  - **P2 (Responsive polish / future-proofing):** Add explicit wrapping/shrink rules to menu item rows (`app/page.tsx:160–163`) before real menu items are populated so long names do not crowd prices on `375px` viewports, and verify layout in browser at `375px` and `1280px`.
  - **P3 (Housekeeping):** Clean up unused starter SVGs in `public/` once real photography is added, and reconcile `MULTIAGENT.md` `src/` path references with the root `app/` convention in `CLAUDE.md`.
- Open: no `metadataBase`, because the live domain is not confirmed. Canonical and `og:url` render as relative paths (`/`, `/legal`). Set `metadataBase: new URL("https://<domain>")` in `app/layout.tsx` once known; add `openGraph.images` at the same time (no images exist yet).
- Header/footer follow-up (`app/layout.tsx`): `<header>` and `<footer>` JSX live inside `app/layout.tsx` (not extracted into `components/` and untouched per constraint). Global `:focus-visible` outlines in `app/globals.css` cover header/footer links, but the footer `Instagram` external link (`app/layout.tsx`, `target="_blank"`) still lacks an `aria-label` noting `(opens in a new tab)` until `app/layout.tsx` is updated by its owner.
