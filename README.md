# LUMIÈRE — Premium Beauty Studio

A bespoke, cinematic beauty-salon website with a floating 3D eyelash hero.
Built with the Next.js App Router, TypeScript, Tailwind CSS v4, React Three
Fiber, Drei, `@react-three/postprocessing`, GSAP ScrollTrigger and Lenis smooth
scroll.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** (CSS-first theme in `styles/globals.css`)
- **React Three Fiber / Drei / postprocessing** — WebGL hero scene + Bloom
- **GSAP + ScrollTrigger** — entrance + pinned scroll choreography
- **Lenis** — smooth scrolling, synced to ScrollTrigger via GSAP's ticker

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run lint     # eslint
```

## Project structure

```
app/
  layout.tsx              # fonts, metadata, SmoothScroll + Header
  page.tsx                # section composition
components/
  hero/Hero.tsx           # hero DOM, entrance + pinned scroll timeline
  hero/EyelashScene.tsx   # R3F <Canvas>: lighting, environment, bloom, shadows
  hero/EyelashModel.tsx   # GLTF loader + procedural fallback + damped motion
  layout/Header.tsx       # scroll-aware navigation
  layout/Footer.tsx       # minimal footer
  layout/SmoothScroll.tsx # Lenis ↔ ScrollTrigger bridge
  sections/Services.tsx   # editorial service cards
  sections/About.tsx      # image + stats reveal
  sections/Gallery.tsx    # horizontal before/after scroll
  sections/Team.tsx       # specialist cards, image zoom
  sections/Booking.tsx    # final CTA + contacts
  ui/Reveal.tsx           # reusable scroll-reveal wrapper
lib/
  gsap.ts                 # GSAP + ScrollTrigger registration
  heroState.ts            # shared scroll/pointer signal for the render loop
styles/globals.css        # design tokens + base styles
scripts/gen-placeholders.mjs  # regenerates the SVG placeholder imagery
public/
  images/                 # placeholder artwork (SVG)
  models/                 # drop eyelash.glb here (optional)
```

## The 3D eyelash

The hero looks for a model at **`public/models/eyelash.glb`**.

- If present, it is loaded with `useGLTF`, **centered + normalized**, given the
  premium glossy-black material, and preloaded.
- If **missing or it fails to load**, a bespoke **procedural lash fan** is drawn
  instead — the page never breaks. A `HEAD` check keeps the console clean when no
  asset is supplied.

Motion is entirely **damped** (`THREE.MathUtils.damp`) so it never moves
aggressively:

- gentle idle float
- subtle Y/Z rotation + forward depth + scale driven by the **pinned scroll**
- limited tilt toward the **pointer** (disabled on touch / reduced-motion)

Lighting is a soft studio setup (ambient + rect area lights + spotlights) with a
procedural `Environment` for glossy reflections, `ContactShadows` underneath, and
restrained `Bloom` + `Vignette`.

## Accessibility & performance

- Honours `prefers-reduced-motion` (no smooth scroll, no scrubbed 3D motion,
  content shown statically).
- Canvas is `dynamic(..., { ssr: false })` — no hydration mismatch.
- Adaptive DPR + adaptive events, lazy-loaded `next/image` below the fold.
- All GSAP timelines / ScrollTriggers and event listeners are cleaned up.

## Replacing placeholder imagery

Placeholder photos are first-party SVGs in `public/images`. Swap them for real
photography (JPG/WebP) and update the `src` paths in the section components, or
edit + rerun `node scripts/gen-placeholders.mjs`.
