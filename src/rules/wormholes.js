/**
 * Voidstruck module: next/src/rules/wormholes
 * Part: wormholes (outer scope, top of the script)
 * Tier 2 wormhole warp-field warnings, slingshot logging/rewards and their map/HUD drawing helpers.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
const VS_WARP_WARN = .7, VS_SLING_MAX = 40;

function vsWarpLevel(e, t) {
    const n = Math.max(0, Math.min(1, t > 0 ? e / t : 0));
    return n >= VS_WARP_WARN ? 2 : n >= .5 ? 1 : 0;
}

function vsWormNear(e, t, n, o, s) {
    const a = t && o > 0 && n >= o * VS_WARP_WARN ? 1 : 0;
    a !== (e.wormHot | 0) && (e.wormHot = a, a && s.push("wormNear"));
}

function vsSlingReward(e, t) {
    return {
        common: 1 + Math.min(3, Math.floor(Math.max(0, e) / 30)),
        rare: t ? 1 : 0
    };
}

function vsSling(e, t, n, o) {
    const s = e.log;
    Array.isArray(s.slings) || (s.slings = []);
    const rewarded = s.slingOrigins ??= Object.fromEntries(s.slings.map(entry => [entry.f, 1]));
    const a = !Object.hasOwn(rewarded, t.id);
    rewarded[t.id] = 1;
    const r = Math.hypot(n.x - t.x, n.y - t.y), c = vsSlingReward(r, a);
    e.data.common += c.common, e.data.rare += c.rare;
    const l = {
        f: t.id,
        t: n.id,
        fx: t.x,
        fy: t.y,
        tx: n.x,
        ty: n.y,
        via: o === "neutron" ? "neutron" : "blackHole",
        d: Math.round(r * 10) / 10,
        c: c.common,
        r: c.rare
    };
    return s.slings.push(l), s.slings.length > VS_SLING_MAX && s.slings.splice(0, s.slings.length - VS_SLING_MAX),
    e.lastSling = l, e.events && e.events.push("slingData"), l;
}

function vsSlingsLoad(e) {
    if (!Array.isArray(e)) return [];
    const t = o => typeof o == "number" && Number.isFinite(o), n = o => typeof o == "string" && o.length > 0 && o.length <= 64;
    return e.filter(o => o !== null && typeof o == "object" && n(o.f) && n(o.t) && t(o.fx) && t(o.fy) && t(o.tx) && t(o.ty)).slice(-VS_SLING_MAX).map(o => ({
        f: o.f,
        t: o.t,
        fx: o.fx,
        fy: o.fy,
        tx: o.tx,
        ty: o.ty,
        via: o.via === "neutron" ? "neutron" : "blackHole",
        d: t(o.d) && o.d >= 0 ? o.d : Math.round(Math.hypot(o.tx - o.fx, o.ty - o.fy) * 10) / 10,
        c: Number.isInteger(o.c) && o.c >= 0 && o.c <= 9 ? o.c : 0,
        r: o.r === 1 ? 1 : 0
    }));
}

function vsSlingNote(e) {
    const t = e.lastSling;
    return t ? " · slingshot " + t.d + " ly · anomaly data +" + t.c + (t.r ? " · +1 rare reading" : "") : "";
}

function vsSlingTag(e, t) {
    const n = e.log.slings || [];
    return n.some(o => o.t === t) ? " · reached by slingshot" : n.some(o => o.f === t) ? " · slingshot origin" : "";
}

function vsDrawSlings(e, t, n, o) {
    if (!t || !t.length) return;
    e.save(), e.setLineDash([ 5 * o, 4 * o ]), e.lineWidth = 1.5 * o, e.strokeStyle = e.fillStyle = "#d0a8ff";
    for (let s = 0; s < t.length; s++) {
        const a = t[s], [r, c] = n({
            x: a.fx,
            y: a.fy
        }), [i, l] = n({
            x: a.tx,
            y: a.ty
        }), f = i - r, d = l - c, h = Math.hypot(f, d) || 1, p = Math.min(80 * o, h * .25), u = (r + i) / 2 - d / h * p, m = (c + l) / 2 + f / h * p;
        e.globalAlpha = s === t.length - 1 ? .9 : .45, e.beginPath(), e.moveTo(r, c), e.quadraticCurveTo(u, m, i, l),
        e.stroke(), e.beginPath(), e.arc(r, c, 6 * o, 0, 6.283), e.stroke();
        const b = Math.atan2(l - m, i - u);
        e.save(), e.setLineDash([]), e.translate(i, l), e.rotate(b), e.beginPath(), e.moveTo(2 * o, 0),
        e.lineTo(-7 * o, 4 * o), e.lineTo(-7 * o, -4 * o), e.fill(), e.restore();
    }
    e.restore();
}

function vsWarpCue(e, t) {
    let n = document.getElementById("vswarp");
    if (!e) {
        n && (n.hidden = !0);
        return;
    }
    if (!n) {
        n = document.createElement("div"), n.id = "vswarp", n.innerHTML = '<div class="vsw-edge"></div><div class="vsw-box"><b>WARP FIELD</b><span class="vsw-bar"><i></i></span><em></em></div>';
        (document.querySelector(".hud") || document.body).appendChild(n);
    }
    const o = Math.max(0, Math.min(1, t)), s = vsWarpLevel(o, 1);
    n.hidden = !1, n.className = "vsw" + s, n.style.setProperty("--p", o.toFixed(3)),
    n.querySelector("i").style.width = Math.round(o * 100) + "%", n.querySelector("em").textContent = (s === 2 ? "WARP IMMINENT · " : "") + (e.type === "blackHole" ? "black hole" : "pulsar") + " slingshot charge " + Math.round(o * 100) + "%";
}
