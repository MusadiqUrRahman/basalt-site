# Basalt - studio site

A dark editorial marketing site for a fictional software studio, built with Astro,
vanilla TypeScript and a hand-written WebGL liquid canvas. All content is dummy
data, ready to be replaced with real company and portfolio information.

## Stack

- **Astro 7** - static output, file-based pages, view transitions (`ClientRouter`)
- **Vanilla TypeScript** - no UI framework runtime
- **WebGL2** - custom metaball renderer (`src/scripts/liquid`)
- **Lenis** - smooth scrolling
- **Geist Variable** - self-hosted via Fontsource
- Hand-written CSS with design tokens (`src/styles/global.css`)

## Commands

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
npm run preview  # serve the build
```

## Structure

```
src/
  data/           content model (site, products, projects, posts, pricing, testimonials)
  layouts/Base.astro
  components/     Nav, Menu, Footer, Button, Split, Scrub, Wordmark, forms, CTA
  scripts/
    liquid/
      engine.ts   WebGL2 metaball renderer
      driver.ts   section choreography
      index.ts    boot, tones, reveal, menu, forms
    smooth.ts     Lenis
  pages/          home, products, projects, writing, about, contact, pricing, legal, 404
  styles/global.css
public/           favicon, OG image
```

## How the liquid works

Drops are simulated on the CPU with spring physics. Each section declares
`data-liquid="hero|page|products|services|merge|wordmark|work|quotes|aside|cta"`,
an optional `data-tone="light|dark"`, and for sticky scenes `data-track` and
`data-steps`. The driver computes where each section sits in the viewport,
produces up to nine drop targets plus a cursor drop, and the engine fuses them
in the fragment shader with a smooth union, shading them as fake 3D spheres with
an analytic studio environment and a thin-film tint.

In the wordmark section the same canvas also renders the brand wordmark as an
extruded 3D form: its signed-distance field is generated at runtime from the
Geist font, uploaded as an R16F texture, projected onto a tilted plane and
shaded with the same studio lighting, standing on a construction grid of
circles with a soft cast shadow.

Light sections are painted as strips **behind** the fixed canvas (`#tones`), and
the page content uses `mix-blend-mode: difference`, so text flips colour over
light and dark sections while the liquid stays vivid. The canvas persists across
page transitions.

## Contact form

`/api/contact` is a real on-demand endpoint (`prerender = false`, Node adapter):

- validates the email, ignores honeypot submissions
- sends mail through nodemailer when SMTP is configured (see `.env.example`)
- otherwise appends the submission to `.data/submissions.jsonl` so nothing is lost

The front-end forms POST to it with `fetch` and show pending, success and error
states.

## Replacing the dummy content

- Brand, email, nav and footer: `src/data/site.ts`
- Products: `src/data/products.ts`
- Case studies: `src/data/projects.ts`
- Journal: `src/data/posts.ts`
- Pricing: `src/data/pricing.ts`
- Testimonials: `src/data/testimonials.ts`
- Colours, type scale, spacing: the custom properties at the top of `src/styles/global.css`

The forms POST to `/api/contact`. Configure SMTP in `.env` for real email;
without it, submissions are stored in `.data/submissions.jsonl`.
