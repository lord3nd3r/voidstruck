/**
 * Voidstruck module: next/src/sim/jump
 * Part: jump (inner scope, inside the game closure)
 * Jump drive charge, targeting and arrival.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
It(), Ht(), qs(), Mt();

var fc = Math.round(qn / Ze), Ua = Math.round(ra / Ze), j1 = .4, dc = Object.freeze({
    ok: !0,
    reason: null
}), gn = {
    noTarget: Object.freeze({
        ok: !1,
        reason: "noTarget"
    }),
    outOfRange: Object.freeze({
        ok: !1,
        reason: "outOfRange"
    }),
    noFuel: Object.freeze({
        ok: !1,
        reason: "noFuel"
    }),
    tooClose: Object.freeze({
        ok: !1,
        reason: "tooClose"
    })
}, Q0 = e => y0.range[e.ship.up[1]] * vsShip().range;

function yo(e, t = ea) {
    return e / (4 * t);
}

function Wa(e) {
    const t = e.jump.target;
    return t ? Math.hypot(t.x - e[$w].x, t.y - e[$w].y) : -1;
}

function vo(e) {
    if (e.story.opening) return e.near.drop ? gn.tooClose : dc;
    const t = Wa(e);
    if (t < 0) return gn.noTarget;
    const n = Q0(e);
    return t > n ? gn.outOfRange : e.ship.fuel < yo(t, n) ? gn.noFuel : e.near.drop ? gn.tooClose : dc;
}

function hc(e) {
    if (e.mode !== "flight" || e.jump.phase !== "idle" || !e.log.lastScoopable || e.log.lastScoopable === e[$w].id) return !1;
    for (const s of e.system.stars) if (s.type === "red" || s.type === "orange" || s.type === "yellow" || s.type === "white" || s.type === "blue") return !1;
    const t = e[$w], n = Q0(e), o = Math.min(n, e.ship.fuel * 4 * n);
    for (const s of O0(e.seed, t.x, t.y, o)) if (s.id !== t.id && s.scoopable) return !1;
    return !0;
}

function bo(e, t, n) {
    const route = e.log.route;
    if (n === "stranded") route.length = 0;
    else if (route.at(-1) !== e.systemRef.id) route.push(e.systemRef.id);
    route.push(t.id);
    if (route.length > 256) route.splice(0, route.length - 256);
    Fs(e, t), Un(e), e.ship.vx = -ia, e.mode = "flight", e.jump.phase = "idle", e.jump.t = 0,
    e.jump.targetId = null, e.jump.target = null, e.events.push(n), p1(e, n === "arrive"),
    t.id === "sol" && !e.log.reachedSol && (e.log.reachedSol = 1, e.events.push("reachedSol"));
}

function B1(e, t) {
    const n = e.jump, o = e.events;
    return n.phase === "transit" ? (++n.t >= Ua * 2 && (e.story.opening = 0, e.ship.hull = j1,
    e.log.visited = {}, e.log.lastScoopable = null, bo(e, n.target, "stranded")), !0) : (n.phase === "idle" ? t.jump && (e.near.drop ? o.push("jumpDenied") : (n.target = Xo(e.seed, e.story.angle),
    n.targetId = n.target.id, n.phase = "charging", n.t = 0, o.push("jumpCharge"))) : t.cancel || e.near.drop ? (n.phase = "idle",
    n.t = 0, n.target = null, n.targetId = null, o.push("jumpCancel")) : ++n.t >= fc && (e.ship.cruiseOn = !1,
    e.ship.cruise = 0, n.phase = "transit", n.t = 0, e.mode = "transit", o.push("jumpGo", "misfire")),
    !1);
}

function G1(e, t) {
    const n = e.jump, o = e.events;
    if (e.story.opening) return B1(e, t);
    if (n.phase === "transit") return n.worm && ++n.t >= Ua ? (n.worm = 0, vsSling(e, e[$w], n.target, n.wvia),
    bo(e, n.target, "wormArrive"), e.near.thrown = 1, !0) : (!n.worm && ++n.t >= Ua && (e.ship.fuel = Math.max(0, e.ship.fuel - yo(Wa(e), Q0(e))),
    e.log.jumps = (e.log.jumps || 0) + 1, bo(e, n.target, "arrive")), !0);
    if (t.targetId !== null && t.targetId !== n.targetId && n.phase === "idle") {
        let s = null;
        try {
            s = jt(e.seed, t.targetId);
        } catch {}
        s && s.id !== e[$w].id && (n.targetId = s.id, n.target = s);
    }
    if (n.phase === "idle") {
        if (t.tow && hc(e)) return bo(e, jt(e.seed, e.log.lastScoopable), "tow"), !1;
        t.jump && (vo(e).ok ? (n.phase = "charging", n.t = 0, o.push("jumpCharge")) : o.push("jumpDenied"));
    } else {
        if (t.cancel || !vo(e).ok) return n.phase = "idle", n.t = 0, o.push("jumpCancel"),
        !1;
        ++n.t >= fc && (e.ship.cruiseOn = !1, e.ship.cruise = 0, n.phase = "transit", n.t = 0,
        e.mode = "transit", o.push("jumpGo"));
    }
    return !1;
}
