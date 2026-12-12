/**
 * Voidstruck module: next/src/rules/state
 * Part: state (inner scope, inside the game closure)
 * New-game state and system entry.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function h1() {
    return {
        aimX: 0,
        aimY: 0,
        thrust: 0,
        strafe: 0,
        boost: !1,
        toggleAssist: !1,
        toggleCruise: !1,
        scan: !1,
        fire: !1,
        mx: 0,
        my: 0,
        steer: 1,
        jump: !1,
        cancel: !1,
        tow: !1,
        exit: !1,
        build: !1,
        held: !1,
        lookX: 0,
        lookY: 0,
        targetId: null
    };
}

function Fs(e, t) {
    const n = $0(e.seed, t), o = e.ship;
    e[$w] = t, e.system = n, o.x = -n.stars[0].coronaRadius * Ii, o.y = 0, o.vx = 0,
    o.vy = 0, o.angle = Math.PI, o.cruise = 0, o.cruiseOn = !1, e.arrival.x = o.x, e.arrival.y = o.y,
    e.arrival.fuel = o.fuel, e.log.visited[t.id] = 1, t.scoopable && (e.log.lastScoopable = t.id);
    const s = e.near;
    s.dist = 1 / 0, s.kind = "", s.index = -1, s.drop = !1, s.frameDist = 1 / 0, s.fvx = 0,
    s.fvy = 0, s.skim = !1, s.touch = -1, e.descent = null, e.entry = 0, e.terrain = null,
    e.mode = "flight", s.scoop = 0, s.scooping = !1, s.burnTicks = 0, Al(e);
}

function Tl(e, t = 0, n = !1) {
    const o = {
        seed: e,
        tick: 0,
        mode: "flight",
        systemRef: null,
        system: null,
        ship: {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            angle: 0,
            fuel: 1,
            hull: 1,
            heat: 0,
            assist: !0,
            cruise: 0,
            cruiseOn: !1,
            up: [ 0, 0, 0, 0, 0, 0 ]
        },
        credits: 0,
        cargo: [ 0, 1, 2, 3, 4, 5 ].map(() => ({
            n: 0,
            x: 0,
            y: 0
        })),
        data: {
            common: 0,
            rare: 0
        },
        job: null,
        dock: {
            armed: !0
        },
        raiders: [],
        shots: [],
        wrecks: [],
        fireCool: 0,
        lastSalvage: 0,
        hardcore: !1,
        arrival: {
            x: 0,
            y: 0,
            fuel: 1
        },
        jump: {
            targetId: null,
            target: null,
            phase: "idle",
            t: 0
        },
        scan: {
            planetId: null,
            t: 0
        },
        log: {
            visited: {},
            scanned: {},
            lastScoopable: null,
            jumps: 0,
            reachedSol: 0,
            rareFinds: 0,
            slings: [],
            slingOrigins: {},
            route: [],
            transmissions: {},
            delivered: 0,
            cleared: {},
            lastStation: null,
            landed: {},
            bases: {}
        },
        near: {
            dist: 1 / 0,
            kind: "",
            index: -1,
            drop: !1,
            frameDist: 1 / 0,
            fvx: 0,
            fvy: 0,
            fnx: 0,
            fny: 0,
            frameP: -1,
            frameM: -1,
            skim: !1,
            scoop: 0,
            scooping: !1,
            burnTicks: 0,
            station: !1,
            touch: -1,
            moonOf: -1,
            touchMoon: -1
        },
        descent: null,
        entry: 0,
        terrain: null,
        story: {
            shown: [],
            shards: {},
            taken: {},
            found: {},
            holes: {},
            done: 0,
            opening: 0,
            angle: t,
            home: n ? 1 : 0,
            early: 0,
            log: [],
            logTick: 0
        },
        notes: [],
        inbox: [],
        fate: null,
        events: []
    };
    if (n) {
        Fs(o, jt(e, "sol"));
        const s = o.system.planets[2], a = {
            x: 0,
            y: 0
        };
        Ot(s, 0, a), o.ship.x = a.x - s.radius - 60, o.ship.y = a.y, o.arrival.x = o.ship.x,
        o.arrival.y = o.ship.y, o.story.opening = 1;
    } else Fs(o, Xo(e, t));
    o.log.route.push(o.systemRef.id);
    return o.raiders.length = 0, o;
}

var qs = l0({
    "next/src/rules/state.js"() {
        It(), Jt(), Mt(), Yn();
    }
});
