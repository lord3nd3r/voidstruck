/**
 * Voidstruck module: next/src/ui/hud
 * Part: hud (inner scope, inside the game closure)
 * Flight/descent HUD, prompts, toasts and minimap.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
It(), Ht(), vs(), ao();

var Mf = "", kf = null;

function Qh(e) {
    const t = e[$w], n = e.story, o = e.seed + "/" + t.id + "/" + Object.keys(n.holes).length;
    if (o === Mf) return kf;
    const s = Math.hypot(t.x - mt.x, t.y - mt.y);
    let a = null;
    for (const r of O0(e.seed, t.x, t.y, Pa)) {
        if (r.type !== "blackHole" || r.id === t.id || n.holes[r.id]) continue;
        const c = Math.hypot(r.x - t.x, r.y - t.y), i = c * (Math.hypot(r.x - mt.x, r.y - mt.y) > s ? 1.5 : 1);
        (!a || i < a.score) && (a = {
            ref: r,
            far: c,
            score: i
        });
    }
    return Mf = o, kf = a, a;
}

function eu(e) {
    const t = t0(e), n = Cl(e), o = e.descent, s = e.story, a = v => K0(e, v) || t[v] > 0, r = v => t[v] >= At, c = v => a(v) && !r(v);
    let i = null;
    if (c("shards")) for (const v of Object.values(Wn(e))) (!i || v.score < i.score) && (i = v);
    const l = c("holes") ? Qh(e) : null, f = v => v ? {
        state: "lead",
        name: v.ref.name,
        far: v.far
    } : {
        state: "none"
    }, d = (v, x) => ({
        n: t[v],
        ...a(v) ? r(v) ? {
            state: "done"
        } : x : {
            state: "off"
        }
    }), h = {
        shards: d("shards", n.shards.length ? {
            state: "here"
        } : f(i)),
        holes: d("holes", n.hole ? {
            state: "here"
        } : f(l)),
        bases: d("bases", {
            state: "any"
        })
    }, p = v0.some(a), u = v0.every(r), m = e[$w].id === "sol";
    let b;
    if (s.opening) b = null; else if (o) {
        const v = e.system.planets[o.planet];
        o.moon < 0 && n.shards.includes(v) && s.found[v.id] ? b = {
            kind: "takeShard",
            name: v.name
        } : o.moon < 0 && v.id === W0 ? b = {
            kind: "findHome"
        } : c("bases") && !e.log.bases[Us(e, o)] ? b = {
            kind: o.foot ? "buildBase" : "landBase",
            good: o.foot === void 0 && o.planet === void 0 ? VS_BASE_DEFAULT : ec(e, o)
        } : b = null;
    } else if (n.shards.length) b = {
        kind: s.found[n.shards[0].id] ? "landShard" : "scanShard",
        name: n.shards[0].name
    }; else if (n.hole) b = {
        kind: "scanHole"
    }; else if (m) b = {
        kind: p && !u ? "earthEarly" : "landEarth"
    }; else if (u || !v0.some(c)) b = {
        kind: "goHome",
        done: u
    }; else {
        const v = i && (!l || i.score <= l.score) ? [ "toShard", i ] : l ? [ "toHole", l ] : null;
        v && !(c("bases") && v[1].far > 60) ? b = {
            kind: v[0],
            name: v[1].ref.name,
            far: v[1].far
        } : c("bases") ? b = {
            kind: "bases",
            here: e.system.planets.some(x => ro(x) && !e.log.bases[x.id])
        } : b = v ? {
            kind: v[0],
            name: v[1].ref.name,
            far: v[1].far
        } : {
            kind: "goHome",
            done: !1
        };
    }
    return {
        tasks: h,
        next: b
    };
}

var Ef = (e, t) => !e.system.planets[t.planet].dead && w0(e) === "early" ? "LAUNCHPAD" : "HOME", Lr = {
    move: "Move the mouse to steer. Hold [W] to thrust, [S] to brake.",
    boost: "Hold [Shift] to boost. [A] and [D] slide sideways.",
    cruise: "Press [C] for the cruise drive. It crosses long distances and drops out near stars and planets.",
    hull: "The hull is damaged. Docking at a station mends it.",
    fuel: "Fuel is low. Fly into the glow around the star to refuel, and watch your heat.",
    scoop: "Refuelling. Closer to the star is faster, and hotter.",
    dry: "This star cannot refuel you. Look at your fuel before you jump on: the map shows hollow circles for stars like it.",
    map: "Press [M] for the galaxy map and pick a star to jump to.",
    jump: "Target set. Get clear of the star, then press [J] to jump.",
    years: "Every jump is minutes for you and years on Earth. The count is under your distance to Sol.",
    scan: "Hold [F] close to a planet to scan it. Stations pay for scans.",
    tow: "Stranded: nowhere to refuel within reach. Press [T] to call a tow back to the last star you refuelled at.",
    assist: "[Z] switches flight assist off, for free drifting. [L] opens your logbook.",
    skim: "Close enough to go down. Hold [W] toward the planet or moon to fly down to its surface.",
    down: "Below the clouds the mouse steers. [S] slows you: ease down level onto flat ground to land.",
    landed: "You are down. Press [E] to step out and walk.",
    foot: "On foot: [W] [A] [S] [D] walk, and [Shift] lifts you with the jetpack. [T] sets you back beside the ship.",
    mine: "The blue diamonds on the round map are deposits. Stand by one and hold the left mouse button to mine it.",
    cargo: "That is cargo, in your hold. Stations buy it, and pay more the further it has come. [Q] shows what you carry.",
    base: "Press [B] on foot to build a base. It earns you credits on every jump.",
    sysmap: "Press [N] for the system map: every world here and what you know of it. Click one to set a waypoint.",
    station: "This system has a station: the pale square on the minimap. Stations buy what you have scanned and carried.",
    trade: "Credits come three ways: scans of planets, cargo you mine or buy cheap and carry far, and packages to deliver. A station pays for all three.",
    upgrade: "You can afford an upgrade. Stations fit them: a longer jump, faster refuelling, a tougher hull, more hold. Dock with [F] and look.",
    fitted: "Upgrade fitted. [Q] shows your ship, your hold and what it is all worth.",
    dock: "Hold [F] to dock with the station.",
    fight: "Raiders. Hold [Space] or the mouse button to fire. Or run: boost, the cruise drive and a jump all leave them behind.",
    salvage: "Hold [F] beside the wreck to salvage it.",
    journey: "A message from home. Press [Q] to read them again, and to see how your journey stands.",
    quest: "Something has been asked of you. [Q] says what, and the galaxy map [M] marks where to look.",
    test1: "Test flight, step 1 of 5. Get the feel of her: move the mouse to steer, hold [W] to thrust, [S] to brake.",
    test2: "Step 2 of 5. Now the boost: hold [Shift] while you thrust for a hard push. [A] and [D] slide sideways.",
    test3: "Step 3 of 5. Check the instruments: fly close to Earth and hold [F] to scan her.",
    test4: "Step 4 of 5. The drive needs clear space: fly out, away from Earth. [C] is the cruise drive, for distance.",
    test5: "Step 5 of 5. You are clear. Engage the new drive: press [J].",
    way1: "The way home is one jump at a time. Press [M] to open the galaxy map, and pick the star marked NEXT JUMP."
}, tu = {
    scanShard: e => `A time shard is on ${e.name}. Fly to it and hold [F] to scan.`,
    landShard: e => `The time shard on ${e.name} is found. Hold [W] toward it to fly down.`,
    takeShard: () => "Follow the TIME SHARD mark and take it.",
    scanHole: () => "A black hole to scan. Fly near it and hold [F]. Watch your heat: at " + Math.round(xo * 100) + "% it throws you.",
    landBase: e => "No base on this world yet (" + vsBaseGood(e.good) + ", " + vsBaseRate(e.good) + " cr a jump). Land, step out with [E] and press [B].",
    buildBase: e => "Press [B] to build a base here: " + vsBaseGood(e.good) + ", " + vsBaseRate(e.good) + " cr a jump.",
    toShard: e => `Nearest time shard: ${e.name}, ${Qt(e.far)}. [M] shows the way.`,
    toHole: e => `Nearest black hole: ${e.name}, ${Qt(e.far)}. [M] shows the way.`,
    bases: e => e.here ? "Build a base: land on a world here, step out and press [B]." : "Build a base on the next world you can land on.",
    goHome: e => e.done ? "All three are done. Go home: [M] marks the way to Sol." : "Head for Sol. [M] marks the next jump.",
    landEarth: () => "Home. Hold [W] toward Earth to fly down.",
    earthEarly: () => "Earth. Your tasks are not all done: finish them before you land.",
    findHome: () => "Follow the mark."
}, su = {
    off: () => "awaiting word from home",
    done: () => "done",
    here: () => "in this system",
    lead: e => e.name + " · " + Qt(e.far),
    none: () => "none near: travel on",
    any: () => "any world you can land on"
}, Cn = {
    x: 0,
    y: 0
}, Pr = "", Af = "", nu = e => {
    const vsK = e.seed + "|" + e.job.to;
    return Pr !== vsK && (Pr = vsK, Af = jt(e.seed, e.job.to).name), Af;
};

function ou(e, t, n) {
    const o = _t(`<div class="hud" hidden><div class="bars"><span>FUEL</span><div class="bar fuel"><i></i></div><b class="fv"></b><span>HULL</span><div class="bar hull"><i></i></div><b class="hv"></b><span>HEAT</span><div class="bar heat"><i></i></div><b class="tv"></b><span>CREDITS</span><b class="cr wide"><span></span><small></small></b><span>HOLD</span><b class="hold wide"></b></div><div class="sol"><b></b><span></span><i></i><em></em></div><div class="goal"><div class="gs" hidden></div><p class="next" hidden></p></div><div class="flash"></div><div class="target" hidden><b></b><span></span><em></em></div><div class="nav"><canvas width="300" height="300"></canvas><b></b><span class="tag"></span></div><div class="hdg" hidden></div><div class="aim" hidden><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="1.6"/><circle class="back" cx="40" cy="40" r="30"/><circle class="ring" cx="40" cy="40" r="30"/></svg></div><div class="mark" hidden><b></b><i></i></div><div class="mark base" hidden><b></b><i></i></div><div class="mark shard" hidden><b></b><i></i></div><div class="dm fade"><span></span><p></p><button>close message</button></div><div class="ped" hidden><b></b><span>SPEED</span><b></b><span>HEIGHT</span></div><div class="toast fade"></div><div class="mkey"><b>M</b> Galaxy <b>N</b> System <b>Q</b> Journey</div><div class="way" hidden><i></i><b></b></div><div class="esc"><b>Esc</b> Menu　<b>H</b> HUD　<b>P</b> Photo</div><div class="stack"><div class="msg fade"></div><div class="prompt fade"></div><div class="hint fade"></div></div></div>`);
    e.appendChild(o);
    const s = G => o.querySelector(G), a = s(".fuel i"), r = s(".hull i"), c = s(".heat i"), i = s(".heat"), l = s(".fv"), f = s(".hv"), d = s(".tv"), h = s(".sol i");
    let p = "";
    const u = s(".sol b"), m = s(".sol span"), b = s(".sol em"), v = s(".flash"), x = s(".cr span"), y = s(".cr small"), g = s(".hold"), k = s(".target"), z = s(".target b"), F = s(".target span"), I = s(".target em"), S = s(".nav b"), w = s(".nav .tag"), O = s(".nav canvas"), E = O.getContext("2d"), T = s(".toast"), Q = s(".hint"), J = s(".prompt"), K = o.querySelectorAll(".mark"), _ = s(".aim"), Z = s(".aim .ring");
    function de(G) {
        const re = G.descent, le = re.foot, xe = 150, De = 170, tt = 138 / De, Fe = Math.cos(le.yaw), lt = Math.sin(le.yaw), pt = no(G, re), ct = (Pe, Te, je) => {
            let ot = (Pe - le.x) * Fe + (Te - le.z) * lt, ft = -(Pe - le.x) * lt + (Te - le.z) * Fe;
            const at = Math.hypot(ot, ft);
            if (at > De) {
                if (!je) return null;
                ot *= De / at, ft *= De / at;
            }
            return [ xe + ft * tt, xe - ot * tt, at > De ];
        };
        E.clearRect(0, 0, 300, 300), E.strokeStyle = "rgba(255,255,255,.1)", E.lineWidth = 1;
        for (const Pe of [ 50, 100, 150 ]) E.beginPath(), E.arc(xe, xe, Pe * tt, 0, 6.283),
        E.stroke();
        E.fillStyle = "#6fe0ff";
        for (let Pe = Math.floor((le.z - De) / Zt); Pe <= (le.z + De) / Zt; Pe++) for (let Te = Math.floor((le.x - De) / Zt); Te <= (le.x + De) / Zt; Te++) {
            if (!oo(pt, Te, Pe) || re.mined[Te + "," + Pe]) continue;
            const je = ct((Te + .5) * Zt, (Pe + .5) * Zt);
            je && (E.beginPath(), E.moveTo(je[0], je[1] - 5), E.lineTo(je[0] + 4, je[1]), E.lineTo(je[0], je[1] + 5),
            E.lineTo(je[0] - 4, je[1]), E.fill());
        }
        const ht = G.log.bases[Us(G, re)];
        if (ht) {
            const Pe = ct(ht[0], ht[1], !0);
            E.strokeStyle = "#a8f0c0", E.lineWidth = 2.5, E.strokeRect(Pe[0] - 6, Pe[1] - 6, 12, 12);
        }
        const P = ct(re.x, re.z, !0);
        E.save(), E.translate(P[0], P[1]), E.rotate(re.yaw - le.yaw), E.beginPath(), E.moveTo(0, -13),
        E.lineTo(9, 9), E.lineTo(0, 4), E.lineTo(-9, 9), E.closePath(), P[2] ? (E.strokeStyle = "#fff",
        E.lineWidth = 2, E.stroke()) : (E.fillStyle = "#fff", E.fill()), E.restore(), E.fillStyle = "#ffd76a",
        E.beginPath(), E.arc(xe, xe, 5, 0, 6.283), E.fill(), E.strokeStyle = "#ffd76a",
        E.lineWidth = 2, E.beginPath(), E.moveTo(xe, xe - 8), E.lineTo(xe, xe - 20), E.stroke();
    }
    const C = s(".hdg"), se = s(".ped"), ie = se.children[0], me = se.children[2], be = s(".nav");
    let L = 0, R = 0, V = 0, N = 0, U = "", $ = !1, ne = "";
    const ce = s(".gs"), pe = s(".next"), ke = s(".msg"), A = s(".way"), q = [];
    let B = 0, H = "", ue = 0, X = 0, ee = 0;
    const ge = (G, re, le) => {
        G[$p] = "";
        const xe = document.createElement("i");
        xe[$p] = re, G.appendChild(xe), le.split(/\[([^\]]+)\]/).forEach((De, tt) => {
            if (tt % 2) {
                const Fe = document.createElement("kbd");
                Fe[$p] = De, G.appendChild(Fe);
            } else G.appendChild(document.createTextNode(De));
        });
    };
    function Ee(G) {
        const re = eu(G), le = v0.some(De => re.tasks[De].state !== "off"), xe = JSON.stringify(re);
        if (xe !== H) {
            H = xe, ce.hidden = !le || !!G.story.opening, pe.hidden = !re.next, o.classList.toggle("gl", !ce.hidden || !pe.hidden),
            ce[$p] = "";
            for (const De of v0) {
                const tt = re.tasks[De], Fe = document.createElement("div"), lt = document.createElement("span"), pt = document.createElement("small");
                Fe.className = tt.state, lt.className = "pips";
                for (let ct = 0; ct < At; ct++) {
                    const ht = document.createElement("i");
                    ct < tt.n && (ht.className = "on"), lt.appendChild(ht);
                }
                pt[$p] = su[tt.state](tt), Fe.append(tt.state === "off" ? "· · ·" : Cr[De][0], lt, pt),
                ce.appendChild(Fe);
            }
            re.next && ge(pe, "NEXT", tu[re.next.kind](re.next));
        }
    }
    const ae = s(".dm"), Oe = ae.firstChild, he = ae.children[1], W = ae.lastChild;
    let D = null, j = 0, Y = !1, te = 0, ye = !1;
    W[$m]("mousedown", G => G.stopPropagation()), W[$m]("click", () => {
        ye = !0;
    });
    const Se = G => {
        ge(Q, "GUIDE", G), Q.classList.remove("fade");
    };
    let ve = null;
    function Ie(G) {
        const re = G.system, le = G.ship, xe = 150, De = 138 / Math.max(re.radius * .72, Math.hypot(le.x, le.y) * 1.05), tt = Cl(G).shards;
        E.clearRect(0, 0, 300, 300), E.strokeStyle = "rgba(255,255,255,.1)", E.lineWidth = 1;
        for (const Fe of re.planets) E.beginPath(), E.arc(xe, xe, Fe.orbitRadius * De, 0, 6.283),
        E.stroke();
        for (const Fe of re.stars) E.fillStyle = Ho[Fe.type], E.beginPath(), E.arc(xe + Fe.x * De, xe + Fe.y * De, 7, 0, 6.283),
        E.fill();
        for (const Fe of re.planets) {
            Ot(Fe, G.tick, Cn);
            const lt = G.log.scanned[Fe.id];
            if (E.beginPath(), E.arc(xe + Cn.x * De, xe + Cn.y * De, Fe.radius > 40 ? 6 : 4, 0, 6.283),
            lt ? (E.fillStyle = "#6fe0ff", E.fill()) : (E.strokeStyle = "#ece8f7", E.lineWidth = 2,
            E.stroke()), tt.includes(Fe)) {
                const pt = xe + Cn.x * De, ct = xe + Cn.y * De;
                E.globalAlpha = .55 + .45 * Math.sin(performance.now() / 350), E.strokeStyle = "#9fe8ff",
                E.lineWidth = 2.5, E.beginPath(), E.moveTo(pt, ct - 13), E.lineTo(pt + 9, ct), E.lineTo(pt, ct + 13),
                E.lineTo(pt - 9, ct), E.closePath(), E.stroke(), E.globalAlpha = 1;
            }
        }
        if (ve) {
            const Fe = Or(G, ve);
            Fe && (E.strokeStyle = "#ffd76a", E.lineWidth = 2.5, E.beginPath(), E.arc(xe + Fe.x * De, xe + Fe.y * De, 11, 0, 6.283),
            E.stroke());
        }
        re.station && (E.strokeStyle = "#c9ccd6", E.lineWidth = 2, E.strokeRect(xe + re.station.x * De - 4, xe + re.station.y * De - 4, 8, 8));
        for (const Fe of G.wrecks) E.fillStyle = "#8a86a0", E.fillRect(xe + Fe.x * De - 2, xe + Fe.y * De - 2, 4, 4);
        for (const Fe of G.raiders) E.fillStyle = "#ff5a4a", E.beginPath(), E.arc(xe + Fe.x * De, xe + Fe.y * De, 4, 0, 6.283),
        E.fill();
        E.save(), E.translate(xe + le.x * De, xe + le.y * De), E.rotate(le.angle), E.fillStyle = "#fff",
        E.beginPath(), E.moveTo(10, 0), E.lineTo(-7, 6), E.lineTo(-3, 0), E.lineTo(-7, -6),
        E.fill(), E.restore();
    }
    return {
        look(G) {
            const re = G.descent, le = re && re.foot, xe = le || re, De = le ? le.yaw : re ? re.yaw + re.lookX : 0, tt = re && re.moon < 0 && G.story.found[G.system.planets[re.planet].id] ? hn(G, re) : null, Fe = re && !G.story.opening ? un(G, re) : null, lt = le && G.log.bases[Us(G, re)], pt = [ le ? [ re.x, re.z, "SHIP" ] : null, lt ? [ lt[0], lt[1], "BASE" ] : null, tt ? [ tt[0] + Math.round((xe.x - tt[0]) / Ve) * Ve, tt[1], "TIME SHARD" ] : Fe ? [ Fe[0] + Math.round((xe.x - Fe[0]) / Ve) * Ve, Fe[1], Ef(G, re) ] : null ];
            _.hidden = !le, le && (Z.style.strokeDashoffset = (188.5 * (1 - Math.min(1, le.mine / xn))).toFixed(1),
            _.classList.toggle("on", le.mine > 1));
            for (let ct = 0; ct < 3; ct++) {
                const ht = K[ct], P = pt[ct];
                if (ht.hidden = !P, !P) continue;
                let Pe = Math.atan2(P[1] - xe.z, P[0] - xe.x) - De;
                Pe -= Math.round(Pe / 6.2831853) * 6.2831853;
                const Te = Math.max(-1, Math.min(1, Pe / .85)), je = Math.round(Math.hypot(P[0] - xe.x, P[1] - xe.z) * 2);
                ht.style.left = (50 + Te * 42).toFixed(1) + "%";
                const ot = (Te <= -1 ? "‹ " : "") + P[2] + " " + je.toLocaleString("en") + " m" + (Te >= 1 ? " ›" : "");
                ht.said !== ot && (ht.said = ot, ht.firstChild[$p] = ot), ht.classList.toggle("side", Math.abs(Te) >= 1);
            }
            re && (o.style.setProperty("--lx", (-re.lookX * Qa * 50).toFixed(2) + "vh"), o.style.setProperty("--ly", (re.lookY * Qa * 50).toFixed(2) + "vh"));
        },
        show(G) {
            o.hidden = !G;
        },
        update(G, re) {
            if (re < L) return;
            L = re + .1;
            const le = G.ship;
            l[$p] = (le.fuel * 4).toFixed(1) + " jumps", f[$p] = Math.round(le.hull * 100) + "%",
            d[$p] = Math.round(Math.min(1.5, le.heat) * 100) + "%";
            const xe = G.near, De = le.assist && !le.cruiseOn && G.mode === "flight" && xe.frameP >= 0 ? (xe.frameM >= 0 ? "a moon of " : "") + G.system.planets[xe.frameP].name : "";
            De !== p && (p = De, h[$p] = De ? "In orbit around " + De : ""), a.style.width = (le.fuel * 100).toFixed(1) + "%",
            r.style.width = (le.hull * 100).toFixed(1) + "%", c.style.width = Math.min(100, le.heat * 100).toFixed(1) + "%",
            i.className = le.heat >= .8 ? "bar heat alarm" : "bar heat", U !== G[$w].id && (U = G[$w].id,
            u[$p] = G[$w].id === "sol" ? "Home" : Qt(Rn(G[$w])) + " to Sol", m[$p] = G[$w].name + " · " + F0[G[$w].type] + (G.story.opening ? "" : " · " + Xn(G).toLocaleString("en-US") + " years gone by on Earth"));
            const tt = Z0(G), Fe = G.data.common + G.data.rare;
            x[$p] = G.credits.toLocaleString("en-US");
            const lt = Object.keys(G.log.bases).length, pt = Math.min(Hs, lt);
            y[$p] = lt ? "+" + vsBasePay(G.log.bases, Hs) + " a jump · " + pt + "/" + Hs + " mining base" + (pt > 1 ? "s" : "") : "",
            re >= B && (B = re + .5, Ee(G)), ue && re > ue && (ue = 0, ce.classList.remove("pulse")),
            g[$p] = tt + " / " + J0(G), b[$p] = (Fe ? `${Fe} scan${Fe > 1 ? "s" : ""} to sell` : "") + (Fe && G.job ? " · " : "") + (G.job ? "package for " + nu(G) + " · M shows the way" : "");
            const ct = G.jump.target;
            if (k.hidden = !ct || !!G.story.opening, ct) {
                const ze = Wa(G), wt = vo(G);
                z[$p] = ct.name, F[$p] = F0[ct.type] + " · " + ze.toFixed(1) + " ly · " + Math.round(yo(ze, Q0(G)) * 100) + "% fuel · " + Ra + " years on Earth",
                I.className = wt.ok || G.jump.phase !== "idle" ? "" : "no", I[$p] = G.jump.phase === "charging" ? "Charging… Esc cancels" : G.jump.phase === "transit" ? "Jumping" : wt.ok ? "Press J to jump" : wf[wt.reason];
            }
            const ht = Math.hypot(le.vx - G.near.fvx, le.vy - G.near.fvy), P = G.descent, Pe = le.cruiseOn && le.cruise > .5;
            if (S[$p] = P ? Math.round(P.speed * 2) + " m/s" : Pe ? (.05 + .85 * Math.min(1, ht / na)).toFixed(2) + " c" : (Math.round(ht) * 10).toLocaleString("en") + " km/s",
            w[$p] = P ? "ALT " + (Math.max(0, Math.round(P.y - xt(G, P.x, P.z) - dn)) * 2).toLocaleString("en") + " m" : le.cruiseOn ? "CRUISE" : le.assist ? "" : "ASSIST OFF",
            w.className = le.cruiseOn || P ? "tag" : "tag off", be.hidden = !!P && !P.foot,
            C.hidden = se.hidden = !P || !!P.foot, o.classList.toggle("des", !!P && !P.foot),
            o.classList.toggle("surf", !!P), P) {
                const ze = (P.yaw + P.lookX) / (2 * Math.PI);
                C[$p] = String(Math.round((ze - Math.floor(ze)) * 360) % 360).padStart(3, "0") + "°",
                ie[$p] = Math.round(P.speed * 2) + " m/s", me[$p] = (Math.max(0, Math.round(P.y - xt(G, P.x, P.z) - dn)) * 2).toLocaleString("en") + " m";
            }
            if (P && P.foot) {
                const ze = P.foot;
                de(G), S[$p] = Math.round(Math.hypot(ze.vx, ze.vy, ze.vz) * 2) + " m/s", w[$p] = "ALT " + Math.max(0, Math.round((ze.y - yn(G, ze.x, ze.z)) * 2)) + " m",
                w.className = "tag";
            } else Ie(G);
            const Te = G.story.opening ? G.testStep | 0 : 9, je = G.scan.planetId === null && Te >= 2 && Xa(G), ot = !je && G.scan.planetId === null && !P && Rl(G, uc), ft = G.near.touch >= 0 ? ro(G.system.planets[G.near.touch]) ? G.system.planets[G.near.touch].name : "" : G.near.moonOf >= 0 ? "the moon" : "", at = P ? "" : G.near.station ? "dock with the station" : G.wrecks.some(ze => Math.hypot(ze.x - le.x, ze.y - le.y) < da) ? "salvage the wreck" : je ? "scan " + je.name : ot ? "scan the black hole" : "", Ge = P && P.y - xt(G, P.x, P.z) < 160, qe = P && P.foot, dt = qe && !qe.air && Fl(G, P, qe.x, qe.z), it = qe ? document.pointerLockElement ? G.fate ? "" : Nl(G, P, qe) ? qe.mine > 1 ? "…" : (Ef(G, P) === "HOME" ? "You are home." : "The launch pad.") + " Hold the left mouse button." : ql(G, P, qe) ? qe.mine > 1 ? "Taking the time shard…" : "Hold the left mouse button to take the time shard" : dt ? qe.mine > 1 ? "Mining…" : "Hold the left mouse button to mine" : Math.hypot(qe.x - P.x, qe.z - P.z) < Ha ? "E to board the ship" : P.t % 1200 < 600 ? "Shift: jetpack · left mouse: mine a deposit · B: build a base · T: back to the ship" : "" : "Click to look around" : "", rt = P ? qe ? it : P.landed ? "Landed on " + io(G, P) + " · E to step out · hold W to lift off" : Ge ? P.speed > va ? "Too fast to land · brake with S" : "Ease down level onto flat ground to land" : P.t < 420 ? "Mouse steers · W faster · S slower · climb out of the atmosphere to leave" : "" : "", Qe = ft && !P && Te >= 3 ? "Hold W toward " + ft + " to fly down" : "";
            if ((at || rt || Qe) && (J[$p] = rt || (at ? "Hold F to " + at + (Qe ? " · W to fly down" : "") : Qe)),
            J.classList.toggle("fade", P ? !rt : !(at || Qe) || G.mode !== "flight"), G.near.worm && G.mode === "flight") {
                const ze = yc(G), wt = ze && (ze.type === "blackHole" ? "black hole" : "pulsar"), St = le.heat >= xo * .5, vsHot = le.heat >= xo * VS_WARP_WARN;
                ze && this.toast((vsHot ? "WARP IMMINENT · pull away now or ride it · the " : St ? "WARNING · pull away now · the " : "CAUTION · in the pull of the ") + wt + " · at " + Math.round(xo * 100) + "% heat it throws you across space · heat " + Math.round(Math.min(1.5, le.heat) * 100) + "%", re, St, .6);
            }
            document.documentElement.classList.toggle("distortion",!!(G.near.worm && le.heat > xo*.7));
            vsWarpCue(G.near.worm && G.mode === "flight" ? yc(G) : null, le.heat / xo);
            if (re > R && T.classList.add("fade"), re > V && Q.classList.add("fade"), Y && (ye || G.descent || G.mode !== "flight" || q.length && re > te) && (Y = !1,
            X = re, ee = re + (ye ? .5 : 1.2)), re >= X && !Y && (ke.classList.add("fade"),
            ae.classList.add("fade"), D = null), q.length && re > ee && !Y) {
                const [ze, wt] = q.shift();
                wt ? (this.onMessage && this.onMessage(), Oe[$p] = wt, he[$p] = "", D = ze, j = 0,
                ye = !1, ae.classList.remove("fade"), te = X = re + 6 + ze.length * .09, Y = !G.descent && G.mode === "flight",
                W.hidden = !Y) : (ke[$p] = ze, ke.classList.remove("fade"), X = re + 4.5 + ze.length * .06),
                ee = Y ? 1 / 0 : X + 1.4;
            }
            D && j < D.length && (j = Math.min(D.length, j + 3), he[$p] = D.slice(0, j));
        },
        way(G, re, le) {
            ve = re;
            const xe = G.mode === "flight" && !G.descent ? Or(G, ve) : null;
            if (A.hidden = !xe, !xe) return;
            const De = G.ship, tt = xe.x - le.x, Fe = xe.y - le.y, lt = Math.hypot(tt, Fe) || 1, pt = .36 * le.viewH, ct = Math.min(1, pt / lt);
            A.style.left = `calc(50% + ${(tt * ct / le.viewH * 100).toFixed(2)}vh)`, A.style.top = `calc(50% + ${(Fe * ct / le.viewH * 100).toFixed(2)}vh)`,
            A.firstChild.style.transform = `rotate(${Math.atan2(Fe, tt).toFixed(3)}rad)`, A.firstChild.style.visibility = ct < 1 ? "visible" : "hidden";
            const ht = xe.name + " · " + gf(Math.max(0, Math.hypot(xe.x - De.x, xe.y - De.y) - xe.r));
            A.said !== ht && (A.said = ht, A.lastChild[$p] = ht);
        },
        flash() {
            v.classList.remove("go"), v.offsetWidth, v.classList.add("go");
        },
        say(G, re) {
            q.push([ G, re ]);
        },
        quests(G, re) {
            Ee(G), B = re + .5, ce.classList.add("pulse"), ue = re + 4;
        },
        stranded(G, re = Lr.tow) {
            re = Lr[re] || re, !(G === $ && (!G || re === ne)) && ($ = G, ne = re, G ? (Se(re),
            V = 1 / 0) : V = 0);
        },
        toast(G, re, le, xe) {
            T[$p] = G, T.className = le ? "toast bad" : "toast", R = re + (xe || 4.5);
        },
        hint(G, re) {
            t.tutorial === !1 || t.seen[G] || re < N || $ || (t.seen[G] = 1, n(), Se(Lr[G]),
            V = re + 9, N = re + 11);
        }
    };
}
