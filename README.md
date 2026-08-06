# Harleen's animated birthday wishes

An interactive, responsive birthday website built as a static GitHub Pages site. It includes a gift-opening intro, animated photo stories, confetti, a full-viewport scroll-driven 3D gallery, a horizontal photo strip, an interactive cake, a wipeable rain scene, and a synchronized 47-second “Harleen Cut” of Harleen's favorite song, “Tere Liye.”

React, Three.js, GSAP Core, and ScrollTrigger are pinned and self-hosted under `assets/vendor`, so the experience does not depend on a JavaScript CDN at page load. Native CSS scroll-driven animations provide progressive enhancement, while static and reduced-motion fallbacks keep the story usable without cinematic movement. Google Fonts are optional; system-font fallbacks remain available.

## Preview locally

From this directory, run:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173/`. The site must be served over HTTP; opening `index.html` directly can block the runtime and module imports.

Run the dependency-free validation check with:

```powershell
node scripts/validate.mjs
```

## Deploy

GitHub Pages publishes directly from the repository's `main` branch at the repository root. Every push to `main` automatically republishes the static site.

## Music note

The “Tere Liye” highlight cut is derived from the audio supplied by the site owner. It combines three short moments calibrated against replay peaks visible on the official public YouTube releases. The full downloaded source remains outside the repository. Before publishing this repository publicly, the site owner is responsible for confirming that they have permission to redistribute the included excerpt.
