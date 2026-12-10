import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import esbuild from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const release = resolve(root, "release");
const src = resolve(root, "src");

rmSync(release, { recursive: true, force: true });
mkdirSync(resolve(release, "icons"), { recursive: true });

await esbuild.build({
  entryPoints: [resolve(src, "app.js")],
  bundle: true,
  format: "iife",
  target: "chrome120",
  outfile: resolve(release, "app.js"),
  legalComments: "none",
});

for (const file of ["kundli.html", "kundli.css", "background.js", "manifest.json", "privacy.html"]) {
  cpSync(resolve(src, file), resolve(release, file));
}
cpSync(resolve(src, "icons"), resolve(release, "icons"), { recursive: true });

const zip = resolve(root, "store/kundli-maker-1.0.0.zip");
mkdirSync(dirname(zip), { recursive: true });
rmSync(zip, { force: true });
const packed = spawnSync("zip", ["-r", "-X", zip, "."], { cwd: release, stdio: "inherit" });
if (packed.status !== 0) process.exit(packed.status ?? 1);
console.log(`Packed ${zip}`);
