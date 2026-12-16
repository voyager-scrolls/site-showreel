# Site Showreel

**A working showreel of every site direction built in the workshop so far — kept in public.**

[Open the gallery](https://voyager-scrolls.github.io/site-showreel/) · [View the source](https://github.com/voyager-scrolls/site-showreel)

Each demo lives in its own self-contained folder: static HTML, CSS and JavaScript with local fonts and images. No build step, no framework, no login, no backend. Open a folder and it runs.

---

## The shelf

| # | Demo | Folder | What it is |
| --- | --- | --- | --- |
| **05** | [Consider It Handled](https://voyager-scrolls.github.io/site-showreel/demos/05-consider-it-handled/) | `demos/05-consider-it-handled/` | **Current cut.** Cartel Construction Agency: cobalt, chalk and signal yellow, a pinned four-stage handover story, four ways to hire, sample case files, a brief wizard and a quiet roster form. Static HTML/CSS/JS with GSAP + Lenis and Flowfast-generated handover visuals. |
| **04** | [Plot Twist](https://voyager-scrolls.github.io/site-showreel/demos/04-plot-twist/) | `demos/04-plot-twist/` | **Shelved draft.** An editorial campaign experiment: chalk paper, Instrument Serif + Archivo, before/after comparison, horizontal work rail. Paused mid-polish and kept as a working lesson. |
| **03** | [Night Shift](https://voyager-scrolls.github.io/site-showreel/demos/03-night-shift/) | `demos/03-night-shift/` | Dark, cinematic Cartel Constructions direction: full-bleed dusk hero, Bodoni Moda + Manrope, floating glass dock, hover-preview capabilities and private-client desk. |
| **02** | [Open Site](https://voyager-scrolls.github.io/site-showreel/demos/02-open-site/) | `demos/02-open-site/` | Light, gallery-led Cartel Constructions direction: giant CARTEL wordmark behind floating photo cards, drag work rail, Site Notes email capture and quote drawer. |
| **01** | [The Job Card](https://voyager-scrolls.github.io/site-showreel/demos/01-job-card/) | `demos/01-job-card/` | The original worksite editorial cut for Cartel Constructions: Anton typography, warm paper, safety orange, quick-pick quote card. |
| **06** | [Matobo House](https://voyager-scrolls.github.io/site-showreel/demos/06-matobo-house/) | `demos/06-matobo-house/` | Hospitality concept for a fourteen-room house in Bulawayo: Instrument Serif, dot-field hero with Vanta, availability bar and a slower pace. |
| **07** | [72 Seconds](https://voyager-scrolls.github.io/site-showreel/demos/07-72-seconds/) | `demos/07-72-seconds/` | Science microsite about the Wow! signal: dark editorial layout, an interactive canvas waterfall chart and a clear explanation of `6EQUJ5`. |

---

## Gallery structure

```
site-showreel/
├── index.html                 gallery page (hero, featured cut, index, house rules)
├── style.css                  gallery styles
├── script.js                  header state, reveals, hero parallax, card cursor badge
├── serve.mjs                  tiny local preview server (port 4190, no dependencies)
├── package.json               npm start
├── .nojekyll                  tells GitHub Pages to serve files as-is
├── assets/
│   ├── favicon.svg
│   ├── fonts/                 Archivo variable (normal + italic) for the gallery
│   └── thumbs/                screenshots used on the gallery cards
└── demos/
    ├── 01-job-card/
    ├── 02-open-site/
    ├── 03-night-shift/
    ├── 04-plot-twist/
    ├── 05-consider-it-handled/
    ├── 06-matobo-house/
    └── 07-72-seconds/
```

The gallery links use relative paths, so the whole thing works locally or under any subfolder on GitHub Pages.

---

## Run it locally

```bash
cd site-showreel
npm start
```

Then open **http://127.0.0.1:4190/**.

No install step is needed: `serve.mjs` only uses built-in Node modules. You can also run it directly with `node serve.mjs`, on another port with `PORT=4200 node serve.mjs` (PowerShell: `$env:PORT=4200; node serve.mjs`).

---

## Add the next demo

1. Copy the new static site into a numbered folder under `demos/`, e.g. `demos/08-new-cut/`. Keep its paths relative and self-contained. Do not copy `serve.mjs`, `package.json`, `.env` files or local logs into the folder.
2. Take a 1440×900 screenshot and save it as `assets/thumbs/08-new-cut.jpg`.
3. Add a card to the grid in `index.html` (newest first). Follow the existing markup: `card__frame`, `card__bar`, `card__media`, `card__body`. Use `card--shelved` for unfinished experiments, and `card--blue`, `card--orange` or `card--yellow` for the hover accent.
4. Update the count in the hero stats, the ticker, and the table above.
5. Commit and push to `main`. GitHub Pages deploys the repository root automatically.

Keep each demo's disclaimer honest. If project names, figures, reviews or imagery are placeholders or AI-generated, say so inside the demo itself.

---

## What is demo-only

- **Contact details** are placeholders: WhatsApp `263780000000`, phone `+263 78 000 0000`, and `hello@…` addresses. Each Cartel demo has a `CONFIG` or `CONTACT` block at the top of its `script.js` with `demoMode: true`.
- **Forms** validate inputs and build a WhatsApp message locally. In demo mode nothing is sent, stored or posted. The email sign-ups have an optional `newsletterEndpoint` setting but no endpoint is configured.
- **Social links** point at placeholder handles; clicks show a short demo notice.
- **Projects, names, programmes and figures** in the Cartel demos are illustrative samples. Case files are marked *Illustrative project*, and the handover story is marked *Sample visualisation*.
- **The handover sequence** in `05-consider-it-handled` was generated with Flowfast (Nano Banana 2) as a consistent four-frame story and is labelled on the page as an AI-generated sample visualisation.
- **Other photography** is sample imagery from Unsplash, Pixabay and Wikimedia Commons used as placeholder material. Swap it for real project photos before any real launch.
- **No analytics, cookies or trackers** are loaded by any demo. The local preview server only logs the URL it is listening on.

`04-plot-twist` is an unfinished early cut; interactive pieces work, but some before/after source frames do not line up perfectly. It is included on the shelf as an experiment, not as a finished recommendation.

---

## Hosting

The live gallery is served by **GitHub Pages** from the `main` branch, repository root. Every link points to a folder with an `index.html`, so no build step or custom routing is needed.

---

## Credits and licences

Third-party code and fonts remain under their own licences:

- **Fonts** — Archivo, Anton, IBM Plex Sans, IBM Plex Mono, Bodoni Moda, Instrument Serif and Manrope are distributed under the SIL Open Font License 1.1 and self-hosted in the demo folders. The gallery uses Archivo.
- **GSAP + ScrollTrigger** — GreenSock, used under GreenSock's standard licence.
- **Lenis** — Darkroom Engineering, MIT licence.
- **Vanta.js + three.js** — MIT licence (used only in Matobo House).
- **Flowfast / Google Flow** — handover imagery in the Cartel Construction Agency demo was generated locally with Flowfast's new Flow image wire. Flowfast is an unofficial open-source tool, not affiliated with Google.

No open-source licence is attached to the demo code and original written/design work in this repository unless one is added later. If you reuse something, credit is appreciated.

---

*Sample demos only — nothing here is a claim of real client work, real reviews or past performance.*
