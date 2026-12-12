#!/usr/bin/env node
// Voidstruck build: assembles play/index.html from the modules under src/.
// Zero dependencies (Node 18+). Deterministic: same sources -> byte-identical output.
//
//   node scripts/build.mjs            write play/index.html
//   node scripts/build.mjs --check    exit 1 if play/index.html is not what the sources build
//   node scripts/build.mjs --out F    write somewhere else
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

// Every part file starts with a /** ... */ header that documents it; the header is not shipped.
export function stripHeader(text, file) {
  if (!text.startsWith("/**")) return text;
  const end = text.indexOf("\n */\n");
  if (end < 0) throw new Error(file + ": unterminated module header");
  return text.slice(end + 5);
}

function once(haystack, needle, value, what) {
  const at = haystack.indexOf(needle);
  if (at < 0 || haystack.indexOf(needle, at + 1) >= 0) throw new Error("template must contain " + what + " exactly once");
  return haystack.slice(0, at) + value + haystack.slice(at + needle.length);
}

export function loadManifest() {
  return JSON.parse(read("src/modules.json"));
}

// Only opt-in static WGSL templates. Keep JS interpolation and block comments
// out of this pass so the source and the assembled program stay equivalent.
export function packShaderText(source) {
  return source.replace(/\/\*wgsl\*\/`([^`]*)`/g, (match, shader) => {
    if (shader.includes("${") || shader.includes("/*")) throw Error("Expected static WGSL");
    return JSON.stringify(shader.replace(/\/\/[^\n]*/g, "").replace(/\s+/g, " ").trim());
  });
}

export function build() {
  const m = loadManifest();
  const code = new Map();
  for (const p of [...m.outer, ...m.inner]) {
    if (code.has(p.file)) throw new Error(p.file + " is listed twice in src/modules.json");
    code.set(p.file, packShaderText(stripHeader(read(p.file), p.file)));
  }
  // Read-only module map, exposed to mods as window.VOIDSTRUCK.layout.
  const layout = m.modules.map(({ id }) => {
    const files = [...m.outer, ...m.inner].filter((p) => p.module === id).map((p) => p.file);
    if (!files.length) throw new Error(id + " has no files");
    const bytes = files.reduce((n, f) => n + Buffer.byteLength(code.get(f), "utf8"), 0);
    return { id, files, bytes };
  });
  for (const p of [...m.outer, ...m.inner])
    if (!m.modules.some((x) => x.id === p.module)) throw new Error(p.file + ": unknown module " + p.module);
  const registry = "var VS_MODULE_MAP=Object.freeze(" + JSON.stringify(layout) +
    ".map(m=>Object.freeze({id:m.id,files:Object.freeze(m.files),bytes:m.bytes})));";
  let inner = "";
  let placed = false;
  for (const p of m.inner) {
    inner += code.get(p.file);
    if (p.file === m.registryAfter) { inner += registry; placed = true; }
  }
  if (!placed) throw new Error("registryAfter file " + m.registryAfter + " is not in the inner list");
  const js = m.outer.map((p) => code.get(p.file)).join("") + m.iife.open + inner + m.iife.close;
  let html = read(m.template);
  html = once(html, "/*@VS_STYLE@*/", read(m.style), "/*@VS_STYLE@*/");
  html = once(html, "/*@VS_SCRIPT@*/", js, "/*@VS_SCRIPT@*/");
  return { html, js, layout, manifest: m };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const { html, layout, manifest } = build();
  const outIdx = args.indexOf("--out");
  const out = outIdx >= 0 ? resolve(args[outIdx + 1]) : join(ROOT, manifest.output);
  if (args.includes("--check")) {
    const cur = readFileSync(out, "utf8");
    if (cur !== html) { console.error(manifest.output + " is out of date: run node scripts/build.mjs"); process.exit(1); }
    console.log(manifest.output + " is up to date (" + html.length + " chars, " + layout.length + " modules)");
  } else {
    writeFileSync(out, html);
    console.log("wrote " + out + " (" + Buffer.byteLength(html) + " bytes, " + layout.length + " modules)");
  }
}
