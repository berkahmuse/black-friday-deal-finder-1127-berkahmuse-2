// Deal Beacon — hand-in program (Node 22, standard library only).
//
// The site is plain static files in app/ (index.html, CSS, ES modules and
// the deal data) and its screenshots live in screenshots/. This program
// copies both into the output directory and writes dossier.json with the
// vendored make.fun library, exactly the summary the gate re-builds and
// compares byte for byte. vendor/makefun-frontend.ts stays as the kit
// shipped it.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it with /output as the target instead.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(root, "app");
const shotsDir = join(root, "screenshots");

// Start from a clean output directory so a stale file can never leak in.
// Clear only its contents, never the directory itself: the grader mounts
// /output as a volume, and removing a mount point fails with EBUSY
// (rmSync on it throws "Device or resource busy" and exits 1).
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

cpSync(appDir, join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// The gate's caps, as the kit states them: at most 4 screenshots of at
// most 256 KiB each, app/ at most 993 files and 16 MiB, and the dossier
// text at most 160 KiB. buildDossier refuses anything past them.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
