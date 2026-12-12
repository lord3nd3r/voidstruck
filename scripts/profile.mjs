#!/usr/bin/env node
// Voidstruck GPU profile: node scripts/profile.mjs [--preset=high] [--out=dir]   (zero dependencies)
// Drives the built play/index.html in headless Chrome with WebGPU (Vulkan) over the
// DevTools protocol. It measures startup, per-scene frame times (orbit, approach,
// ground, city), JS heap and live GPU buffer/texture bytes, preset switches, and
// checks each scene renders non-black pixels with no WebGPU errors or device loss.
// Frame times are taken with vsync and the frame-rate cap disabled, so they show
// real GPU/CPU cost rather than a 16.7 ms display interval. Chrome runs muted.
// --cold-driver-cache disables the Mesa shader cache for Chrome only, to time a
// first-ever launch; --cpu-profile lists the hottest functions during approach;
// --only=sun runs just the quick refuelling check.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inflateSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => (process.argv.find(a => a.startsWith("--" + k + "=")) || "").split("=")[1] || d;
const ONLY = arg("only", ""), PRESET = arg("preset", "high"), OUT = arg("out", ""), CHROME = arg("chrome", "google-chrome");
const W = 1366, H = 768, SAMPLE_MS = +arg("sample", "4000");
const sleep = ms => new Promise(r => setTimeout(r, ms));

const hooks = "(" + function () {
    const P = window.__vsProf = { errors: [], lost: [], shaders: 0, pipelines: 0, pipeMs: 0, buffers: new Map(), textures: new Map(), frames: [], firstFrame: 0 };
    const bpp = f => /32float/.test(f) ? (/rgba/.test(f) ? 16 : /rg/.test(f) ? 8 : 4) : /16float/.test(f) ? (/rgba/.test(f) ? 8 : /rg/.test(f) ? 4 : 2) : 4;
    const D = GPUDevice.prototype, A = GPUAdapter.prototype;
    const req = A.requestDevice;
    A.requestDevice = async function (...a) {
        const d = await req.apply(this, a);
        d.addEventListener("uncapturederror", e => P.errors.push(String(e.error.message).slice(0, 300)));
        d.lost.then(i => P.lost.push(i.reason + ": " + i.message));
        return d;
    };
    const sm = D.createShaderModule;
    D.createShaderModule = function (desc) {
        const m = sm.call(this, desc); P.shaders++;
        m.getCompilationInfo().then(i => { for (const x of i.messages) if (x.type !== "info") P.errors.push((desc.label || "?") + " " + x.type + ": " + x.message); });
        return m;
    };
    for (const name of ["createRenderPipeline", "createComputePipeline"]) {
        const f = D[name];
        D[name] = function (...a) { const t = performance.now(); const r = f.apply(this, a); P.pipeMs += performance.now() - t; P.pipelines++; return r; };
    }
    for (const name of ["createRenderPipelineAsync", "createComputePipelineAsync"]) {
        const f = D[name];
        if (f) D[name] = async function (...a) { const t = performance.now(); const r = await f.apply(this, a); P.pipeMs += performance.now() - t; P.pipelines++; return r; };
    }
    const cb = D.createBuffer;
    D.createBuffer = function (desc) {
        const b = cb.call(this, desc); P.buffers.set(b, desc.size);
        const d = b.destroy; b.destroy = function () { P.buffers.delete(b); return d.call(this); };
        return b;
    };
    const ct = D.createTexture;
    D.createTexture = function (desc) {
        const t = ct.call(this, desc), s = desc.size, w = s.width ?? s[0], h = s.height ?? s[1] ?? 1, l = s.depthOrArrayLayers ?? s[2] ?? 1;
        let bytes = w * h * l * bpp(desc.format), mw = w, mh = h;
        for (let i = 1; i < (desc.mipLevelCount || 1); i++) { mw = Math.max(1, mw >> 1); mh = Math.max(1, mh >> 1); bytes += mw * mh * l * bpp(desc.format); }
        P.textures.set(t, bytes * (desc.sampleCount || 1));
        const d = t.destroy; t.destroy = function () { P.textures.delete(t); return d.call(this); };
        return t;
    };
    const loop = now => { if (!P.firstFrame && P.pipelines >= 20 && window.VOIDSTRUCK && window.VOIDSTRUCK.screen && window.VOIDSTRUCK.screen() === "title") P.firstFrame = now; P.frames.push(now); if (P.frames.length > 20000) P.frames.splice(0, 10000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    P.gpuBytes = () => { let b = 0, t = 0; for (const v of P.buffers.values()) b += v; for (const v of P.textures.values()) t += v; return { buffers: b, textures: t }; };
} + ")()";

// Minimal PNG reader for the DevTools screenshot (8-bit RGB/RGBA, non-interlaced).
function pngStats(buf) {
    let p = 8, w = 0, h = 0, ch = 4; const idat = [];
    while (p < buf.length) {
        const len = buf.readUInt32BE(p), type = buf.toString("ascii", p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
        if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); ch = data[9] === 6 ? 4 : 3; }
        if (type === "IDAT") idat.push(data);
        p += 12 + len;
    }
    const raw = inflateSync(Buffer.concat(idat)), stride = w * ch, img = Buffer.alloc(h * stride);
    for (let y = 0; y < h; y++) {
        const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), row = y * stride;
        for (let x = 0; x < stride; x++) {
            const a = x >= ch ? img[row + x - ch] : 0, b = y ? img[row - stride + x] : 0, c = x >= ch && y ? img[row - stride + x - ch] : 0;
            let v = src[x];
            if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
            else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
            img[row + x] = v;
        }
    }
    let lit = 0, sum = 0; const n = w * h;
    for (let i = 0; i < n; i++) { const l = (img[i * ch] + img[i * ch + 1] + img[i * ch + 2]) / 3; sum += l; if (l > 12) lit++; }
    return { width: w, height: h, mean: +(sum / n).toFixed(1), litShare: +(lit / n).toFixed(3) };
}

const profileDir = mkdtempSync(join(tmpdir(), "vs-profile-"));
const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(CHROME, ["--headless=new", "--mute-audio", "--no-sandbox", "--user-data-dir=" + profileDir, "--enable-unsafe-webgpu",
    "--enable-features=Vulkan", "--use-angle=vulkan", "--disable-gpu-vsync", "--disable-frame-rate-limit", "--enable-precise-memory-info",
    "--remote-debugging-port=" + port, "--window-size=" + W + "," + H, "about:blank"],
    { stdio: "ignore", env: process.argv.includes("--cold-driver-cache") ? { ...process.env, MESA_SHADER_CACHE_DISABLE: "true" } : process.env });
let ws;
for (let i = 0; i < 80 && !ws; i++) { try { const t = (await (await fetch("http://127.0.0.1:" + port + "/json", { signal: AbortSignal.timeout(1500) })).json()).find(t => t.type === "page"); if (t) ws = new WebSocket(t.webSocketDebuggerUrl); } catch {} await sleep(250); }
if (!ws) { console.error("Chrome did not start"); process.exit(2); }
if (ws.readyState !== 1) await new Promise((r, j) => { ws.onopen = r; ws.onerror = () => j(new Error("DevTools socket failed")); setTimeout(() => j(new Error("DevTools socket timed out")), 10000); });
console.error("[profile] connected to Chrome on port " + port);
let id = 0; const pend = new Map();
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r, j) => { const i = ++id; const t = setTimeout(() => { pend.delete(i); j(new Error(method + " timed out")); }, 30000); pend.set(i, d => { clearTimeout(t); r(d); }); ws.send(JSON.stringify({ id: i, method, params })); });
const log = (...a) => console.error("[profile]", ...a);
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || JSON.stringify(r.result.exceptionDetails)); return r.result?.result?.value; };
const until = async (expr, ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await ev(expr).catch(() => false)) return true; await sleep(100); } return false; };
const key = async (type, code) => send("Input.dispatchKeyEvent", { type, code, key: code.replace("Key", "").toLowerCase(), windowsVirtualKeyCode: code === "KeyW" ? 87 : 0 });

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.addScriptToEvaluateOnNewDocument", { source: hooks });
const url = pathToFileURL(join(ROOT, "play", "index.html")).href + "#anyway";
const report = { preset: PRESET, gpu: null, startup: {}, scenes: {}, transitions: [], errors: [], lost: [] };

async function startup(label) {
    const before = await ev("performance.timeOrigin").catch(() => 0), t0 = Date.now();
    if (label === "cold") await send("Page.navigate", { url }); else await send("Page.reload", { ignoreCache: false });
    await until("performance.timeOrigin !== " + before, 30000);
    await until("!!(window.VOIDSTRUCK && window.VOIDSTRUCK.ready && window.__vsProf && window.__vsProf.shaders > 20)", 60000);
    await until("window.__vsProf.firstFrame > 0 && window.__vsProf.frames.length > 30", 30000);
    const s = await ev("({nav: performance.timing.navigationStart, first: performance.timeOrigin + window.__vsProf.firstFrame, shaders: window.__vsProf.shaders, pipelines: window.__vsProf.pipelines, pipeMs: window.__vsProf.pipeMs, frames: window.__vsProf.frames.slice(-31)})");
    report.startup[label] = { firstFrameMs: Math.round(s.first - s.nav), shaderModules: s.shaders, pipelines: s.pipelines, pipelineCreateMs: Math.round(s.pipeMs) };
}

async function sample(name) {
    await sleep(600);
    const a = await ev("window.__vsProf.frames.length");
    await sleep(SAMPLE_MS);
    const r = await ev("(()=>{const P=window.__vsProf;const f=P.frames;const m=performance.memory||{};return {f:f.slice(" + a + "-f.length-1+f.length>=0?" + a + ":0),heap:m.usedJSHeapSize||0,gpu:P.gpuBytes(),screen:VOIDSTRUCK.screen(),mode:(VOIDSTRUCK.state()||{}).mode,y:((VOIDSTRUCK.state()||{}).descent||{}).y}})()");
    const d = []; for (let i = 1; i < r.f.length; i++) d.push(r.f[i] - r.f[i - 1]);
    d.sort((x, y) => x - y);
    const avg = d.reduce((s, x) => s + x, 0) / Math.max(1, d.length), pct = q => d[Math.min(d.length - 1, Math.floor(d.length * q))] || 0;
    const shot = await send("Page.captureScreenshot", { format: "png" });
    const png = Buffer.from(shot.result.data, "base64");
    if (OUT) { mkdirSync(OUT, { recursive: true }); writeFileSync(join(OUT, "profile-" + name + ".png"), png); }
    report.scenes[name] = { frames: d.length, avgMs: +avg.toFixed(2), p50Ms: +pct(.5).toFixed(2), p95Ms: +pct(.95).toFixed(2), maxMs: +(d.at(-1) || 0).toFixed(1), fps: +(1000 / avg).toFixed(1),
        heapMB: +(r.heap / 1048576).toFixed(1), gpuBufferMB: +(r.gpu.buffers / 1048576).toFixed(1), gpuTextureMB: +(r.gpu.textures / 1048576).toFixed(1), pixels: pngStats(png), mode: r.mode, altitude: r.y == null ? null : Math.round(r.y) };
}

try {
    log("cold start");
    await startup("cold");
    report.gpu = await ev("navigator.gpu.requestAdapter().then(a=>a&&a.info?{vendor:a.info.vendor,architecture:a.info.architecture,description:a.info.description}:null)");
    await ev("(()=>{const S=VOIDSTRUCK.modules['rules/state'];localStorage.setItem('voidstruck.play.save.v1',S.serialize(S.newGame(1,0,true)));const s=JSON.parse(localStorage.getItem('voidstruck.play.settings.v1')||'{}');s.graphics='" + PRESET + "';s.antialias=true;s.tutorial=false;localStorage.setItem('voidstruck.play.settings.v1',JSON.stringify(s));return 1})()");
    log("warm start");
    await startup("warm");
    if (!ONLY) { log("title"); await sample("title"); }
    await ev("document.querySelector('[data-do=continue]').click()");
    if (!await until("VOIDSTRUCK.screen()==='flight'", 15000)) throw new Error("could not continue into flight: " + await ev("VOIDSTRUCK.screen()"));
    log("orbit");
    await sample("orbit");
    // Refuelling: hold the ship just outside the star's surface, where the star
    // and corona fill most of the screen (a playtest found this view laggy).
    const hold = (r) => "(()=>{const g=VOIDSTRUCK.state(),s=g.system.stars[0],r=(s.radius||s.r||60)*" + r + ";clearInterval(window.__vsHold);const put=()=>{g.ship.x=s.x+r;g.ship.y=s.y;g.ship.vx=0;g.ship.vy=0;g.ship.angle=Math.PI;g.ship.hull=Math.max(g.ship.hull||1,1)};put();window.__vsHold=setInterval(put,30);return Math.round(r)})()";
    const preset = q => ev("(()=>{const sel=document.querySelector('select[aria-label=\"Graphics quality\"]');sel.value='" + q + "';sel.dispatchEvent(new Event('change',{bubbles:true}));return 1})()");
    log("sun");
    await ev(hold(1.35));
    await sample("sun");
    await preset("low"); await sample("sunLow"); await preset(PRESET);
    await ev("clearInterval(window.__vsHold)");
    if (ONLY === "sun") throw Object.assign(new Error("only sun"), { only: true });
    // Approach: put the ship just above Earth's surface facing it and hold thrust; the
    // game's own entry rule (15 ticks of thrust while touching) starts the descent.
    const target = await ev("(()=>{const g=VOIDSTRUCK.state();const i=g.system.planets.findIndex(p=>p.id==='sol/2');return i})()");
    for (let tries = 0; tries < 40; tries++) {
        await ev("(()=>{const g=VOIDSTRUCK.state(),p=g.system.planets[" + target + "],o=VOIDSTRUCK.modules['gen/system'].orbit(p,g.tick)||p;const px=o.x??p.x,py=o.y??p.y,r=p.radius||p.r||40;g.ship.x=px+r+1;g.ship.y=py;g.ship.vx=0;g.ship.vy=0;g.ship.angle=Math.PI;if(g.ship.cruiseOn)g.ship.cruiseOn=false;return 1})()");
        await key("keyDown", "KeyW");
        await sleep(100);
        if (await ev("VOIDSTRUCK.state().mode==='descent'")) break;
    }
    await key("keyUp", "KeyW");
    if (process.argv.includes("--cpu-profile")) { await send("Profiler.enable"); await send("Profiler.setSamplingInterval", { interval: 500 }); await send("Profiler.start"); }
    if (!await until("VOIDSTRUCK.state().mode==='descent'", 5000)) throw new Error("descent did not start");
    await until("!!VOIDSTRUCK.state().terrain", 15000);
    log("approach");
    await sample("approach");
    if (process.argv.includes("--cpu-profile")) {
        const { result } = await send("Profiler.stop"), p = result.profile, self = new Map(), dt = p.timeDeltas, byId = new Map(p.nodes.map(n => [n.id, n]));
        for (let i = 0; i < p.samples.length; i++) { const n = byId.get(p.samples[i]), k = (n.callFrame.functionName || "(anon)") + " @" + n.callFrame.url.split("/").pop() + ":" + (n.callFrame.lineNumber + 1); self.set(k, (self.get(k) || 0) + (dt[i] || 0)); }
        report.cpuApproachTopMs = [...self].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => k + " " + (v / 1000).toFixed(0));
    }
    const ground = "(()=>{const g=VOIDSTRUCK.state(),d=g.descent,h=VOIDSTRUCK.modules['rules/descent'].terrainHeight;d.y=h(g,d.x,d.z)+12;d.pitch=-.05;d.speed=20;return Math.round(d.y)})()";
    await ev(ground);
    log("ground");
    await sample("ground");
    const city = await ev("(()=>{const g=VOIDSTRUCK.state(),d=g.descent,c=d.cities&&d.cities[0];if(!c)return null;const h=VOIDSTRUCK.modules['rules/descent'].terrainHeight;d.x=c[0]-260;d.z=c[1];d.yaw=0;d.y=h(g,d.x,d.z)+45;d.pitch=-.12;d.speed=12;return [Math.round(c[0]),Math.round(c[1])]})()");
    if (!city) throw new Error("no Earth city found on this descent");
    log("city");
    await sample("city");
    // Quality transitions in the city, the heaviest scene.
    for (const q of ["low", "medium", "high", "ultra", PRESET]) {
        const t = await ev("(()=>{const sel=document.querySelector('select[aria-label=\"Graphics quality\"]');const n=window.__vsProf.frames.length;const t=performance.now();sel.value='" + q + "';sel.dispatchEvent(new Event('change',{bubbles:true}));return {n,t}})()");
        await until("window.__vsProf.frames.length>" + (t.n + 10), 10000);
        const r = await ev("(()=>{const f=window.__vsProf.frames.slice(" + t.n + "," + (t.n + 11) + ");let worst=0;for(let i=1;i<f.length;i++)worst=Math.max(worst,f[i]-f[i-1]);return {settle:f[10]-" + t.t + ",worst,gpu:window.__vsProf.gpuBytes(),errs:window.__vsProf.errors.length}})()");
        await sleep(1500);
        const after = await ev("(()=>{const f=window.__vsProf.frames.slice(-120);return (f.at(-1)-f[0])/(f.length-1)})()");
        report.transitions.push({ to: q, tenFramesMs: Math.round(r.settle), worstFrameMs: +r.worst.toFixed(1), steadyMs: +after.toFixed(2), gpuMB: +((r.gpu.buffers + r.gpu.textures) / 1048576).toFixed(1), errorsSoFar: r.errs });
    }
} catch (e) {
    if (!e.only) report.failure = String(e.message || e);
} finally {
    try { const p = await ev("({errors:window.__vsProf.errors,lost:window.__vsProf.lost})"); report.errors = p.errors; report.lost = p.lost; } catch {}
    ws.close(); chrome.kill(); await sleep(300); rmSync(profileDir, { recursive: true, force: true });
}
console.log(JSON.stringify(report, null, 2));
process.exit(report.failure || report.errors.length || report.lost.length ? 1 : 0);
