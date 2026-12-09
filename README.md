# RAST UC3M — Website

Official website for **RAST UC3M** (Rally Student Team · Universidad Carlos III de Madrid),
the first Spanish and European student team to enter **Baja SAE**.

Live structure: four dedicated pages (no single long scroll page).

| Route          | Section                                                      |
| -------------- | ------------------------------------------------------------ |
| `/`            | Stage — 3D scroll-choreographed hero, telemetry HUD          |
| `/story`       | Fullscreen zooming globe, Lada Niva → Maroc → Baja SAE story |
| `/team`        | Filterable roster: board, engineering departments, advisory  |
| `/sponsors`    | Sponsorship dossier + 3D showroom                            |

---

## Stack

- **React 19** + **TypeScript** + **Vite 7**
- **Three.js** (WebGL) — Baja SAE car, desert stage, showroom
- **GSAP + ScrollTrigger** — scroll choreography, section reveals
- **Lenis** — smooth (inertia) scrolling
- **Framer Motion** — page/route micro-interactions
- **d3-geo + topojson-client + world-atlas** — orthographic globe on `/story`
- **lucide-react** — icons

No CSS framework; design tokens live in `src/styles/tokens.css` following the
RAST UC3M brand guidelines (Exhaust / Olive / Sienna / Tacha / Sky / Sand / Cloud,
Unbounded + Hubot Sans + JetBrains Mono).

---

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
```

Production build + local static server (SPA fallback, correct MIME for .glb/.wasm):

```bash
npm run build
node server.mjs  # http://0.0.0.0:4173
```

### Bilingual ES / EN

Spanish is the default; the switch lives in the navbar. The choice is persisted in
`localStorage` and all page copy comes from `src/data/rastData.ts` and the page
components.

---

## 3D vehicle model

`public/models/rast_baja_cad_v3.glb` (~940 KB, Draco-compressed) is generated from the
team's **SolidWorks** assemblies:

- `99 - MASTER_CAD.SLDASM` — `RollCage_MASTERCAD`, engine, CVT, fuel tank, gearbox
- `Assemnewarm.SLDASM` — rear trailing arms and hubs
- `EnsamblajeCompletoSteeringIncluded.SLDASM` — front suspension, rack, uprights,
  brake discs/calipers, rims and tires

Conversion pipeline: SolidWorks tessellation → STL → Blender (cleanup, material split,
alignment, Draco export). `public/draco/` holds the decoder used at runtime by
`DRACOLoader`.

`server.mjs` serves `.glb` with `Cache-Control: no-cache` on purpose, so a re-exported
model is picked up immediately instead of being pinned by `immutable` caching.

---

## Performance notes

- WebGL is paused when the tab is hidden, and when the 3D stage is fully covered.
- `IntersectionObserver` stops the showroom renderer when off-screen.
- The globe only re-renders while its scroll progress is settling (throttled otherwise).
- Device pixel ratio is capped at 1.5 for the stage and 2 elsewhere.
- A static photo fallback is shown if WebGL is unavailable or the context is lost.

---

## Project layout

```
public/
  assets/     official RAST UC3M SVGs (logo, badge, favicon)
  draco/      draco decoder (wasm + js)
  fonts/      self-hosted Syncopate / Hubot Sans / JetBrains Mono
  images/     team photos
  models/     rast_baja_cad_v3.glb
src/
  components/
    layout/   Navbar, Footer
    map/      RallyGlobeMap (d3 orthographic globe)
    three/    car model, stage canvas, showroom canvas
    ui/       brand strip, film grain, reveals, marquee, transitions
  data/       team metadata, story, roster, sponsor tiers
  i18n/       ES/EN language context
  pages/      Home, Story, Team, Sponsors
  styles/     tokens.css, global.css
  utils/      Web Audio mechanical SFX
server.mjs    zero-dependency static server with SPA fallback
```

---

## License / credits

- Brand assets, team data and photos belong to **RAST UC3M**.
- Three.js, d3-geo, world-atlas, Lenis, GSAP (free tier), Framer Motion and the
  bundled fonts are used under their respective licenses.
- `world-atlas` country geometry derives from Natural Earth (public domain).
