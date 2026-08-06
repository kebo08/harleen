# Harleen's animated birthday wishes

An interactive, responsive birthday website built as a static GitHub Pages site. It includes a gift-opening intro, animated photo stories, confetti, a scroll-driven 3D gallery, a horizontal photo strip, an interactive cake, a wipeable rain scene, public-domain birthday ambience, and a synchronized 47-second “Harleen Cut” of Harleen's favorite song, “Tere Liye.”

The runtime dependencies are pinned and self-hosted under `assets/vendor`, so the experience does not depend on a JavaScript CDN at page load. Google Fonts are optional; system-font fallbacks keep the page usable if they are unavailable.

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

Push `main` to GitHub, then choose **Settings → Pages → Build and deployment → Source: GitHub Actions**. The included workflow deploys the static site automatically.

## Music credit

“Happy Birthday to You” by Pracchia-78 is released into the public domain and sourced from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Happy_Birthday_to_You.ogg).

The “Tere Liye” highlight cut is derived from the audio supplied by the site owner. It combines three short moments calibrated against replay peaks visible on the official public YouTube releases. The full downloaded source remains outside the repository. Before publishing this repository publicly, the site owner is responsible for confirming that they have permission to redistribute the included excerpt.
