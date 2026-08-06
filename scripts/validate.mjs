import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const htmlPath = path.join(root, "index.html");
const html = fs.readFileSync(htmlPath, "utf8");
const failures = [];

const requireMatch = (pattern, message) => {
  if (!pattern.test(html)) failures.push(message);
};

requireMatch(/<html lang="en">/, "index.html is missing a document language");
requireMatch(/<title>Happy Birthday, Harleen!<\/title>/, "index.html is missing its title");
requireMatch(/<meta name="description"/, "index.html is missing its description");
requireMatch(/assets\/audio\/tere-liye-harleen-cut\.mp3/, "the Tere Liye Harleen Cut is not wired in");
requireMatch(/data-testid="favorite-song-toggle"/, "the favorite-song control is missing");
requireMatch(/data-testid="song-progress"/, "the favorite-song timeline is missing");
requireMatch(/data-testid="lyric"/, "the synchronized song caption is missing");
requireMatch(/assets\/vendor\/gsap\/gsap\.min\.js/, "GSAP Core is not wired in");
requireMatch(/assets\/vendor\/gsap\/ScrollTrigger\.min\.js/, "GSAP ScrollTrigger is not wired in");
requireMatch(/class="\{\{ birthdayLockClass \}\}"/, "the animated birthday lock is missing");
requireMatch(/2026-08-06T18:30:00\.000Z/, "the birthday lock is not set to midnight IST on 7 August 2026");
requireMatch(/setInterval\(\(\) => this\.updateBirthdayLock\(\), 1000\)/, "the birthday countdown does not update automatically");
requireMatch(/birthday-lock--unlocking/, "the birthday unlock transition is missing");

if (Date.parse("2026-08-06T18:30:00.000Z") !== Date.parse("2026-08-07T00:00:00+05:30")) {
  failures.push("the birthday unlock instant does not equal 7 August 2026 at 12:00 AM IST");
}

if (/open\.spotify\.com\/embed/.test(html)) {
  failures.push("the old Spotify embed is still present");
}

if (/Your song, still on loop|Pause ambience|streams through Spotify/.test(html)) {
  failures.push("legacy music-section content is still present");
}

if (/Download OBJ|Download GLB|OBJExporter|GLTFExporter/.test(html)) {
  failures.push("cake export controls are still present");
}

requireMatch(/class="drum-card"/, "the full-width Harleen files cards are missing");
requireMatch(/--drum-radius/, "the responsive Harleen files orbit is missing");

if (/uploads\//.test(html) || /\.png\b/.test(html)) {
  failures.push("index.html still references unoptimized PNG source files");
}

const logicMatch = html.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
if (!logicMatch) {
  failures.push("the design runtime logic block is missing");
} else {
  try {
    const DCLogic = class {};
    const React = { createRef: () => ({ current: null }) };
    const Component = new Function(
      "DCLogic",
      "React",
      `${logicMatch[1]}; return Component;`,
    )(DCLogic, React);
    const instance = new Component({});
    if (instance.birthdayUnlockAt !== Date.parse("2026-08-07T00:00:00+05:30")) {
      failures.push("the component birthday lock target is incorrect");
    }
    const assetStrings = [];
    const visit = (value) => {
      if (typeof value === "string" && value.includes("assets/images/")) assetStrings.push(value);
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === "object") Object.values(value).forEach(visit);
    };
    visit(instance);

    const referencedImages = new Set();
    for (const value of assetStrings) {
      for (const match of value.matchAll(/assets\/images\/[\w-]+\.webp/g)) referencedImages.add(match[0]);
    }
    for (const match of html.matchAll(/assets\/images\/[\w-]+\.webp/g)) referencedImages.add(match[0]);

    for (const relative of referencedImages) {
      if (!fs.existsSync(path.join(root, relative))) failures.push(`missing image: ${relative}`);
    }

    if (referencedImages.size < 30) {
      failures.push(`expected at least 30 referenced photos, found ${referencedImages.size}`);
    }
  } catch (error) {
    failures.push(`birthday page logic does not compile: ${error.message}`);
  }
}

for (const relative of [
  "support.js",
  "cake3d.html",
  "three-d-stage.js",
  "assets/audio/tere-liye-harleen-cut.mp3",
  "assets/vendor/gsap/gsap.min.js",
  "assets/vendor/gsap/ScrollTrigger.min.js",
  "assets/vendor/react/react.production.min.js",
  "assets/vendor/react/react-dom.production.min.js",
  "assets/vendor/three/three.module.js",
  "assets/vendor/three/three.core.js",
  ".nojekyll",
]) {
  if (!fs.existsSync(path.join(root, relative))) failures.push(`missing required file: ${relative}`);
}

const favoriteSongPath = path.join(root, "assets", "audio", "tere-liye-harleen-cut.mp3");
if (fs.existsSync(favoriteSongPath) && fs.statSync(favoriteSongPath).size > 1_500_000) {
  failures.push("the Tere Liye highlight cut exceeds the 1.5 MB page budget");
}

try {
  const cakeHtml = fs.readFileSync(path.join(root, "cake3d.html"), "utf8");
  const stageJs = fs.readFileSync(path.join(root, "three-d-stage.js"), "utf8");
  const importMap = cakeHtml.match(/<script type="importmap">([\s\S]*?)<\/script>/);
  if (!importMap) failures.push("cake3d.html is missing its import map");
  else JSON.parse(importMap[1]);
  if (/Download OBJ|Download GLB|OBJExporter|GLTFExporter|_runExport/.test(cakeHtml + stageJs)) {
    failures.push("cake exporter UI or code is still present");
  }
} catch (error) {
  failures.push(`cake3d.html has an invalid import map: ${error.message}`);
}

for (const obsolete of ["assets/happy-birthday.ogg", "assets/happy-birthday.mp3"]) {
  if (fs.existsSync(path.join(root, obsolete))) failures.push(`obsolete ambience asset remains: ${obsolete}`);
}

if (failures.length) {
  console.error(failures.map((failure) => `FAIL: ${failure}`).join("\n"));
  process.exit(1);
}

const deployedImages = fs.readdirSync(path.join(root, "assets", "images")).filter((name) => name.endsWith(".webp"));
const vendorFiles = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const target = path.join(directory, entry.name);
  return entry.isDirectory() ? vendorFiles(target) : [target];
});
const deployedBytes = ["index.html", "support.js", "cake3d.html", "three-d-stage.js", "assets/audio/tere-liye-harleen-cut.mp3"]
  .map((relative) => fs.statSync(path.join(root, relative)).size)
  .reduce((sum, size) => sum + size, 0)
  + deployedImages
    .map((name) => fs.statSync(path.join(root, "assets", "images", name)).size)
    .reduce((sum, size) => sum + size, 0)
  + vendorFiles(path.join(root, "assets", "vendor"))
    .map((file) => fs.statSync(file).size)
    .reduce((sum, size) => sum + size, 0);

console.log(`Validation passed: ${deployedImages.length} optimized images, ${(deployedBytes / 1024 / 1024).toFixed(2)} MiB core payload.`);
