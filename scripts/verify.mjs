#!/usr/bin/env node
// Voidstruck verification: node scripts/verify.mjs   (zero dependencies)
// Checks that play/index.html is exactly what src/ builds, that it is one valid
// self-contained HTML file, that every module is registered, and that no WGSL
// shader source changed without the lock being updated on purpose.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { createHash } from "node:crypto";
import vm from "node:vm";
import { build, ROOT, stripHeader } from "./build.mjs";

let failed = 0;
const ok = (cond, what) => { console.log((cond ? "PASS " : "FAIL ") + what); if (!cond) failed++; };
const { html, js, layout, manifest } = build();
const again = build().html;
ok(again === html, "build is deterministic");
ok(readFileSync(join(ROOT, manifest.output), "utf8") === html, manifest.output + " matches a fresh build of src/");

const count = (s) => html.split(s).length - 1;
for (const tag of ["<style>", "</style>", "<script>", "</" + "script>", 'id="err"']) ok(count(tag) === 1, "exactly one " + tag);
ok(html.trimEnd().endsWith("</html>"), "ends with </html>");
ok(!/<script[^>]+src=|<link[^>]+stylesheet|\bimport\s*\(|^\s*import\s/m.test(html), "no external scripts, stylesheets or ES imports");
try { new vm.Script(js, { filename: "play/index.html#inline" }); ok(true, "inline script parses (vm.Script)"); }
catch (e) { ok(false, "inline script parses: " + e.message); }

// every src/**/*.js file is part of the build exactly once
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const srcJs = walk(join(ROOT, "src")).filter((f) => f.endsWith(".js")).map((f) => relative(ROOT, f).split("\\").join("/")).sort();
const listed = [...manifest.outer, ...manifest.inner].map((p) => p.file).sort();
ok(JSON.stringify(srcJs) === JSON.stringify(listed), "every src/**/*.js file is listed once in src/modules.json (" + listed.length + " parts)");

const ids = layout.map((m) => m.id);
const need = ["next/src/render/space", "next/src/render/surface", "next/src/render/post", "next/src/audio/", "next/src/ui/", "next/src/gen/", "next/src/rules/"];
for (const n of need) ok(ids.some((id) => n.endsWith("/") ? id.startsWith(n) : id === n), "module registered: " + n + (n.endsWith("/") ? "*" : ""));
ok(js.includes("var VS_MODULE_MAP=") && js.includes("layout:VS_MODULE_MAP"), "module map exposed as window.VOIDSTRUCK.layout");
for (const g of ["rng", "names", "galaxy", "system"]) ok(js.includes('"next/src/gen/' + g + '.js"'), "l0 registry still has next/src/gen/" + g + ".js");

// WGSL lock: sha256 of every part that carries shader source
const lockPath = join(ROOT, "scripts", "shader-lock.json");
const wgsl = /@fragment|@vertex|@compute/;
const now = {};
for (const p of [...manifest.outer, ...manifest.inner]) {
  const code = stripHeader(readFileSync(join(ROOT, p.file), "utf8"), p.file);
  if (wgsl.test(code)) now[p.file] = createHash("sha256").update(code).digest("hex");
}
if (process.argv.includes("--update-shader-lock")) { writeFileSync(lockPath, JSON.stringify(now, null, 2) + "\n"); console.log("updated scripts/shader-lock.json"); }
const lock = JSON.parse(readFileSync(lockPath, "utf8"));
ok(JSON.stringify(Object.keys(lock).sort()) === JSON.stringify(Object.keys(now).sort()), "shader-carrying parts match the lock (" + Object.keys(now).length + ")");
for (const f of Object.keys(lock)) ok(lock[f] === now[f], "shader source unchanged: " + f);

console.log(failed ? failed + " check(s) failed" : "all checks passed");
process.exit(failed ? 1 : 0);
