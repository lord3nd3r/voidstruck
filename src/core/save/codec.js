/**
 * Voidstruck module: next/src/core/save
 * Part: codec (inner scope, inside the game closure)
 * Save codec/validation (serialize, deserialize, backup import) and the localStorage save/settings store.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
It(), Jt(), qs(), Mt(), Yn(), Ht();

var sf = 1;

function Eh(e) {
    const t = e.ship, n = e.log;
    return JSON.stringify({
        version: sf,
        seed: e.seed,
        tick: e.tick,
        system: e[$w].id,
        ship: {
            x: t.x,
            y: t.y,
            vx: t.vx,
            vy: t.vy,
            angle: t.angle,
            fuel: t.fuel,
            hull: t.hull,
            heat: t.heat,
            assist: t.assist
        },
        arrival: {
            x: e.arrival.x,
            y: e.arrival.y,
            fuel: e.arrival.fuel
        },
        target: e.jump.targetId,
        log: {
            visited: n.visited,
            scanned: n.scanned,
            lastScoopable: n.lastScoopable,
            jumps: n.jumps,
            reachedSol: n.reachedSol,
            rareFinds: n.rareFinds,
            slings: n.slings || [],
            slingOrigins: n.slingOrigins,
            route: n.route,
            transmissions: n.transmissions
        },
        story: e.story,
        eco: {
            credits: e.credits,
            cargo: e.cargo.map(o => [ o.n, o.x, o.y ]),
            data: [ e.data.common, e.data.rare ],
            job: e.job,
            up: t.up,
            delivered: n.delivered,
            cleared: n.cleared,
            lastStation: n.lastStation,
            hardcore: e.hardcore,
            landed: n.landed,
            bases: n.bases
        }
    });
}

var $t = (e, t = -1 / 0, n = 1 / 0) => typeof e == "number" && Number.isFinite(e) && e >= t && e <= n, as = e => e !== null && typeof e == "object" && !Array.isArray(e), rs = e => as(e) && Object.values(e).every(t => t === 1), is = (e, t = 1e9) => Number.isInteger(e) && e >= 0 && e <= t, Ah = /^(sol|-?\d+:-?\d+:\d+)\/\d+$/;

function Sh(e, t, n) {
    if (!as(t) || !Array.isArray(t.shown) || !t.shown.every(o => is(o, Gt.length - 1)) || new Set(t.shown).size !== t.shown.length || !rs(t.shards) || !Object.keys(t.shards).every(o => Ns.includes(o)) || !rs(t.holes) || !rs(t.taken) || !rs(t.found) || ![ ...Object.keys(t.taken), ...Object.keys(t.found) ].every(o => Ah.test(o))) return !1;
    try {
        for (const o of Object.keys(t.holes)) jt(n, o);
    } catch {
        return !1;
    }
    return !(t.done === 0 || t.done === 1) || !(t.opening === 0 || t.opening === 1) || !$t(t.angle) || ![ t.home, t.early ].every(o => o === void 0 || o === 0 || o === 1) || t.log !== void 0 && !(Array.isArray(t.log) && new Set(t.log).size === t.log.length && t.log.every(o => Zn.some(s => s[0] === o)) && is(t.logTick)) ? !1 : (e.story = {
        shown: [ ...t.shown ],
        shards: {
            ...t.shards
        },
        taken: {
            ...t.taken
        },
        found: {
            ...t.found
        },
        holes: {
            ...t.holes
        },
        done: t.done,
        opening: t.opening,
        angle: t.angle,
        home: t.home || 0,
        early: t.early || 0,
        log: [ ...t.log || [] ],
        logTick: t.logTick || 0
    }, !0);
}

function Th(e, t, n) {
    if (!as(t) || !is(t.credits) || !is(t.delivered) || !Array.isArray(t.cargo) || t.cargo.length !== 6 || !Array.isArray(t.data) || t.data.length !== 2 || !Array.isArray(t.up) || t.up.length !== 6 || !t.up.every(o => is(o, 3)) || !t.data.every(o => is(o)) || !t.cargo.every(o => Array.isArray(o) && o.length === 3 && is(o[0]) && $t(o[1]) && $t(o[2])) || t.cargo.reduce((o, s) => o + s[0], 0) > Math.round(y0.hold[t.up[4]] * VS_HOLD_MAX)) return !1;
    if (t.job !== null) {
        if (!as(t.job) || typeof t.job.to != "string" || !is(t.job.pay)) return !1;
        try {
            jt(n, t.job.to);
        } catch {
            return !1;
        }
    }
    if (t.cleared !== void 0 && !rs(t.cleared) || t.hardcore !== void 0 && typeof t.hardcore != "boolean" || t.landed !== void 0 && !(rs(t.landed) && Object.keys(t.landed).every(o => /^(sol|-?\d+:-?\d+:\d+)\/\d+(\/m\d+)?$/.test(o)))) return !1;
    if (t.lastStation !== void 0 && t.lastStation !== null) try {
        jt(n, t.lastStation);
    } catch {
        return !1;
    }
    try {
        for (const o of Object.keys(t.cleared || {})) jt(n, o);
    } catch {
        return !1;
    }
    if (e.log.cleared = {
        ...t.cleared
    }, e.log.lastStation = t.lastStation || null, e.hardcore = !!t.hardcore, e.log.landed = {
        ...t.landed
    }, e.log.bases = {}, t.bases && typeof t.bases == "object") for (const o of Object.keys(t.bases)) {
        const s = t.bases[o];
        /^(sol|-?\d+:-?\d+:\d+)\/\d+(\/m\d+)?$/.test(o) && Array.isArray(s) && (s.length >= 2 && s.length <= 4) && s.every(Number.isFinite) && (e.log.bases[o] = [ s[0], s[1], s[2] || 0, vsBaseGoodOf(o, s[3], vsK => $0(n, jt(n, vsK)), vsT => {
            const vsI = X0.findIndex(vsG => vsG.from.includes(vsT));
            return vsI < 0 ? VS_BASE_DEFAULT : vsI;
        }) ]);
    }
    return e.credits = t.credits, e.log.delivered = t.delivered, e.data.common = t.data[0],
    e.data.rare = t.data[1], e.ship.up = [ ...t.up ], e.cargo = t.cargo.map(([o, s, a]) => ({
        n: o,
        x: s,
        y: a
    })), e.job = t.job && {
        to: t.job.to,
        pay: t.job.pay
    }, !0;
}

function Rh(e) {
    let t;
    try {
        t = JSON.parse(e);
    } catch {
        return null;
    }
    if (!as(t) || t.version !== sf || !Number.isInteger(t.seed) || !Number.isInteger(t.tick) || t.tick < 0) return null;
    const n = t.ship, o = t.arrival, s = t.log;
    if (!as(n) || !as(o) || !as(s) || typeof t.system != "string" || !$t(n.x) || !$t(n.y) || !$t(n.vx) || !$t(n.vy) || !$t(n.angle) || !$t(n.fuel, 0, 1) || !$t(n.hull, 0, 1) || !$t(n.heat, 0, oa) || typeof n.assist != "boolean" || !$t(o.x) || !$t(o.y) || !$t(o.fuel, 0, 1) || !rs(s.visited) || !rs(s.scanned) || !$t(s.jumps, 0) || !(s.reachedSol === 0 || s.reachedSol === 1) || !$t(s.rareFinds, 0)) return null;
    let a;
    try {
        a = jt(t.seed, t.system), s.lastScoopable !== null && jt(t.seed, s.lastScoopable);
        for (const i of Object.keys(s.visited)) jt(t.seed, i);
        const c = new Map;
        for (const i of Object.keys(s.scanned)) {
            const l = i.lastIndexOf("/"), f = i.slice(0, l), d = i.slice(l + 1);
            if (l < 0 || !/^\d+$/.test(d) || (c.has(f) || c.set(f, $0(t.seed, jt(t.seed, f)).planets.length),
            +d >= c.get(f))) return null;
        }
    } catch {
        return null;
    }
    const r = Tl(t.seed);
    if (Fs(r, a), r.tick = t.tick, Object.assign(r.ship, {
        x: n.x,
        y: n.y,
        vx: n.vx,
        vy: n.vy,
        angle: n.angle,
        fuel: n.fuel,
        hull: n.hull,
        heat: n.heat,
        assist: n.assist
    }), Object.assign(r.arrival, {
        x: o.x,
        y: o.y,
        fuel: o.fuel
    }), r.log = {
        visited: {
            ...s.visited
        },
        scanned: {
            ...s.scanned
        },
        lastScoopable: s.lastScoopable,
        jumps: s.jumps,
        reachedSol: s.reachedSol,
        rareFinds: s.rareFinds,
        slings: vsSlingsLoad(s.slings),
        slingOrigins: rs(s.slingOrigins) ? { ...s.slingOrigins } : {},
        route: Array.isArray(s.route) ? s.route.filter(id => typeof id === "string" && Object.hasOwn(s.visited, id)).slice(-256) : [],
        transmissions: as(s.transmissions) && Object.values(s.transmissions).every(year => is(year)) ? { ...s.transmissions } : {},
        delivered: 0,
        cleared: {},
        lastStation: null,
        landed: {},
        bases: {}
    }, t.eco !== void 0 && !Th(r, t.eco, t.seed) || t.story !== void 0 && !Sh(r, t.story, t.seed)) return null;
    for (const entry of r.log.slings) r.log.slingOrigins[entry.f] = 1;
    if (!r.log.route.length) r.log.route.push(a.id);
    if (Un(r), Al(r), typeof t.target == "string" && t.target !== a.id) try {
        r.jump.target = jt(t.seed, t.target), r.jump.targetId = t.target;
    } catch {}
    return r;
}

var Fo = "voidstruck.play.save.v1", br = "voidstruck.play.settings.v1", Ch = [ [ "voidstruck.save.v1", Fo ], [ "voidstruck.settings.v1", br ] ], nf = "voidstruck.play.carried";

function Dh(e) {
    try {
        if (e.getItem(nf) !== null) return;
        for (const [t, n] of Ch) {
            const o = e.getItem(t);
            o != null && e.getItem(n) === null && e.setItem(n, o);
        }
        e.setItem(nf, "1");
    } catch {}
}

var of = "This browser is not letting Voidstruck save. You can keep playing, but your progress will be lost when you close the page.", Oh = "Your saved journey could not be read, so a new one has begun.", Lh = Object.freeze({
    won: 0,
    ship: 0,
    music: .7,
    sfx: .8,
    hardcore: !1,
    tutorial: !0,
    muteMusic: !1,
    muteSfx: !1,
    uiScale: 1,
    contrast: !1,
    seen: Object.freeze({})
}), af = (e, t) => typeof e == "number" && e >= 0 && e <= 1 ? e : t;
