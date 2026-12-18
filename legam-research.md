# legam.live — Full Site Teardown & Build Feasibility

Research date: 18 Dec 2026 · Source: https://legam.live (public pages + shipped assets)

---

## 1. What the site is

Legam is a founder-led software products company ("Liquid ideas, solid software"). It builds and runs its own
products (BEV, live; Roads, in development) and still takes client projects. The site is a marketing platform
for the company: product pages, case studies, a journal, pricing, about and contact.

It reads as a design-forward studio site: dark, typographic, oversized headlines, a custom liquid wordmark
animation, and scroll-driven storytelling.

## 2. Complete sitemap (from sitemap-0.xml)

| Page | URL |
|---|---|
| Home | / |
| About | /about/ |
| Contact | /contact/ |
| Pricing | /pricing/ |
| Privacy | /privacy/ |
| Products | /products/ |
| Client work index | /projects/ |
| Case study: AI lead generation | /projects/ai-lead-generation-tool/ |
| Case study: AI video calls | /projects/ai-video-call-saas/ |
| Case study: Landing pages | /projects/landing-pages/ |
| Case study: School practical tests | /projects/school-practical-tests/ |
| Terms | /terms/ |
| Journal index | /writing/ |
| 6 journal posts | /writing/{web-application-security-checklist, api-security-best-practices, preventing-supply-chain-attacks, choosing-the-right-tech-stack, zero-trust-security-web-apps, performance-optimization-guide}/ |

Plus the separate product app at bev.legam.live.

## 3. Page structure

### Home
1. Hero: label, split-line headline, lead, CTA button + arrow link, animated wordmark SVG, status line + scroll indicator, WebGL liquid stage.
2. Products band: "Software we build and run ourselves" + product cards (BEV live; Roads with email waitlist form).
3. "How we build" sticky section (4 services, 440svh scroll track, step dots, expanding accordions driven by scroll).
4. Manifesto: word-by-word scrubbed paragraph that lights up on scroll (260svh sticky).
5. Wordmark section: "Strict grid, soft edges", note, Pour/Set/Stand steps, 360svh sticky with 3D wordmark assembly.
6. Client work: 3-row list (year, title, metric, stack), rows animate a liquid blob on hover.
7. Process: 3 columns (Discovery / Build / Launch) with dot counters.
8. Testimonials: one large quote + 3 small ones.
9. CTA: split headline, lead, button, email.
10. Footer: brand note, 4 link columns, giant wordmark, legal row, back to top.

### Products
Hero, BEV feature block (use cases, 4-step "how it works", capability list), Roads waitlist, closing CTA.

### Client work index
Hero + 4 case-study rows (year, title, metric, stack).

### Case study template
Breadcrumb-style kicker, H1, summary, meta (role/year/status), KPI bullets, sections: Overview, Problem,
Constraints, Approach, Decisions (with "also considered"), Stack tags, Under the hood, Outcome, Takeaways,
next-project link, CTA.

### Journal
Index list (date, title, summary) + article template (kicker/date, H1, summary, tags, prose) + CTA.

### About
Hero, "The mark" philosophy, wordmark note + 3D brand SVG, products, background grid (4 items), client
approach (4 items), CTA.

### Contact
H1 + intro, form (name, email, company, topic select, budget select, message), direct email link.

### Pricing
Two groups of 3 tier cards (Build: business software / full-stack / AI SaaS; Secure: audit / pentest /
hardening), ongoing rates, "every project includes" list, CTA. Card pattern: title, tagline, price range,
duration, feature checklist, link.

## 4. Design system (extracted tokens)

```css
--paper: #efede8;   /* light-section background */
--night: #0c0c0c;   /* dark background */
--ink:   #fbfaf7;   /* foreground */
--muted: #fbfaf79e; /* ~62% ink */
--faint: #fbfaf766; /* ~40% ink */
--line:  #fbfaf733; /* ~20% ink hairline */
--gutter: clamp(20px, 4vw, 56px);
--max: 1440px;
--nav-h: 76px;
--ease: cubic-bezier(.22, 1, .36, 1);
--fs-xs: .8125rem; --fs-s: .9375rem; --fs-b: 1.0625rem;
--fs-l: clamp(1.125rem, .95rem + .6vw, 1.4rem);
--fs-h3: clamp(1.45rem, 1.05rem + 1.2vw, 2.1rem);
--fs-h2: clamp(2.25rem, 1.2rem + 3.8vw, 4.75rem);
--fs-d:  clamp(2.9rem, .9rem + 7.2vw, 8.25rem);
font-family: "Geist Variable", system fallbacks;
```

Typography: single family (Geist Variable, self-hosted, weights 100–900). Tight negative tracking on display
type (-.038em to -.05em), weight 500, line-height ~0.94–1. Upper hierarchy is clamp()-fluid; text-wrap: balance/pretty.

Layout: 1440px max, fluid gutters, 2-column hero (copy left / stage right), 7fr/5fr splits, full-bleed bands
with clamp(88px, 12vw, 180px) vertical padding. Hairline borders instead of cards; pill buttons.

Signature inverted-text trick: page content sits in `mix-blend-mode: difference` above a fixed WebGL canvas;
light sections are painted behind it, so text flips automatically to dark over light and to light over dark,
while the liquid stays vivid. Nav is also blend-difference.

Components: pill buttons with a rolling double label and circular arrow cell; underlined text links with
animated background-size; tags as outlined pills; split-word headlines; section labels with a 22px rule.

## 5. Motion inventory

- **Liquid WebGL canvas (the centerpiece).** 10 spring-physics "drops" rendered as metaballs with smooth-union
  fields; shaded as raymarched spheres with a baked studio environment, iridescent thin-film, wobble, soft
  shadows and a construction-grid ground. It also extrudes the wordmark from a signed-distance texture and can
  stand it in 3D, rotate it, merge it with drops, or lay it flat. Adaptive resolution scales with measured frame
  time; quality is clamped on mobile; honors prefers-reduced-motion.
- **Section choreography.** Each section declares a liquid "kind" (hero, page, services, merge, wordmark, work,
  quotes, aside, cta) + tone (light/dark) + optional scroll track/steps. A driver interpolates targets between
  neighbouring sections as you scroll; cursor adds a small blob.
- **Split-text reveals.** Words are clipped and rise from below with ~42ms stagger; SVG wordmark paths rise
  letter by letter.
- **Fade-up reveals** on cards/lists via IntersectionObserver (`data-reveal`, `.in`).
- **Sticky scroll scenes:** services steps (4 × 110svh), manifesto word scrub, wordmark assembly,
  plus expanding accordions driven by `[data-step]`.
- **Micro-interactions:** button label roll + arrow slide; work-row title/arrow shift on hover; mobile menu
  circle clip-path reveal; animated underlines; hover blob following the work list.
- **Page transitions:** Astro ClientRouter (view transitions API) with persistent canvas across navigation.
- **Smooth scrolling:** Lenis (bundled, v1.3.30) with inertia.

## 6. Tech stack (observed from shipped source)

- **Astro v7.4.14**, static output, scoped component styles + global CSS variables (no Tailwind).
- **Vanilla TypeScript/JS modules**; no React/Vue/Svelte runtime.
- **WebGL2** custom renderer (hand-written GLSL: metaball SDF union, baked RG16F studio env, RGBA8 noise,
  R16F wordmark SDF, thin-film interference, ACES tonemapping).
- **Lenis** smooth scroll, **Astro ClientRouter** view transitions.
- **Geist Variable** via self-hosted woff2 (Fontsource-style files).
- **Cloudflare** hosting/analytics (beacon) and email forms (`/api/contact`, honeypot field).
- SEO: canonical, OG/Twitter cards, JSON-LD Organization + WebSite, sitemap, robots, agent-search meta
  endpoint pointing at a `.well-known/search` API.
- A11y: skip link, focus-visible, aria labels, sr-only text, reduced-motion fallbacks everywhere.

## 7. Comparable open-source projects found on GitHub

| Repo | What it is | Why it's useful |
|---|---|---|
| `agnilem/elias-vent-astro` (MIT) | Astro (and Next) motion-rich portfolio theme | Closest match: WebGL liquid/chromatic shader carousel, Lenis, scroll-scrubbed reveals, pinned services switcher, markdown case studies, reduced-motion support |
| `hvxxvn/portfolio` | React portfolio with a custom metaball WebGL renderer ("Molten Ink") | Compact metaball shader + liquid interactions to study |
| `DamTchorzewski/creative-agency-website` | Astro + Tailwind + GSAP agency site | Scroll story, pinned sections, view transitions, theme handling |
| `anurag-rai/portfolio-website` | Astro + GSAP + Three.js + Lenis | Scroll-cinematic single page, island architecture |
| `timur123-star/Landing-page-for-an-agency` | Next.js 14 + Framer Motion studio site | Structure for agency-format marketing pages |

(Note: GitHub MCP timed out during this session; results came from web search of GitHub pages.)

## 8. Feasibility: can we build the same experience?

**Yes, with high confidence.** Nothing on the site requires their code. The design language is reproducible
from the observed tokens and layout system, and the motion system can be re-implemented from scratch.

Difficulty ranking:
1. **Liquid WebGL engine (hard, 60% of effort).** Metaball simulation + shader + section driver. Simplest robust
   path: raw WebGL2 with a screen-space SDF field and a few baked textures (as the original does), or three.js
   with a custom shader. A convincing version is very achievable; matching every detail (wordmark extrusion,
   per-letter erosion, adaptive quality) is the long tail.
2. **Scroll choreography (medium).** Lenis + IntersectionObserver + a small progress driver. GSAP ScrollTrigger
   is a valid alternative.
3. **Everything else (straightforward).** Design tokens, fluid type, blend-difference inversion, sticky scenes,
   reveals, view transitions, forms, responsive layouts, SEO/a11y.

Recommended stack for our build (closest to the original):
`Astro + vanilla TS + Lenis + custom WebGL2 shader + self-hosted Geist + Cloudflare Pages`.
Alternative: `Next.js + GSAP ScrollTrigger + three.js` if you want a React ecosystem.

What "identical" realistically means: same *experience* (dark editorial layout, liquid centerpiece,
blend-difference inversion, scroll scenes, split reveals, pill buttons, sticky sections), matching palette,
type scale and motion feel. We will write our own implementation and use our own brand assets, copy and
wordmark. The Geist font is open-licensed (OFL), so it can be reused legitimately.

## 9. What we need from you to start

- Company name, one-line positioning, and slogan.
- Logo/wordmark (SVG preferred) or a request for me to design one.
- Content: products/services, portfolio projects (title, year, summary, stack, metrics), testimonials,
  pricing, about story, contact email.
- Journal? If yes, topics or existing articles.
- Confirm stack choice (Astro recommended) and whether you want the full liquid WebGL centerpiece or a
  lighter animated version first.
