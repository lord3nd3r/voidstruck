/**
 * Voidstruck module: next/src/ui/galaxy-map
 * Part: galaxy-map (inner scope, inside the game closure)
 * Galaxy map screen.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
It(), Yn(), Jt(), Ht();

var Of = 2.5, Lf = 90, fu = 320, q0 = (e, t) => Math.hypot(e.x - t.x, e.y - t.y), Ir = {
    id: "sol",
    x: mt.x,
    y: mt.y,
    name: "Sol"
};

function du(e, t) {
    const n = _t(`<div class="map" hidden><canvas></canvas><div class="top"><b>GALAXY MAP</b><span></span></div><div class="key"><p><i></i>station<p><i></i>raiders<p><i></i>cannot refuel here<p><i></i>part of a task<p><i></i>wormhole slingshot</div><div class="info" hidden><b></b><span></span><span></span><em></em></div><div class="hint" hidden><i>GUIDE</i>Click the star marked NEXT JUMP to set your course. Turn the mouse wheel to zoom: closer in, every star and its marks are named.</div><div class="hint" hidden><i>GUIDE</i>Target set. Press <kbd>M</kbd> to go back to your ship, then <kbd>J</kbd> to jump.</div><div class="help">drag to pan · wheel to zoom · M to close</div></div>`);
    e.appendChild(n);
    const o = n.querySelector("canvas"), s = o.getContext("2d"), [a, r] = n.querySelectorAll(".hint");
    let c = 1, preview = null, zoom = 30, frame = 0;
    const tools = _t('<div class="map-tools"><select aria-label="Show systems"><option value="">All systems</option><option value="ports">Stations</option><option value="risks">Hazards</option><option value="tasks">Objectives</option><option value="known">Visited</option></select><button>Plot Sol</button></div>');
    const inspector = _t('<div class="course" hidden><b></b><div></div><p></p><small></small></div>');
    n.append(tools, inspector);
    const filter = tools.querySelector("select");
    filter.onchange = () => { g = null; K(); };
    tools.querySelector("button").onclick = () => inspect(jt(u.seed,"sol"));
    function matches(star) {
        if (star.id === u.systemRef.id || star.id === k?.id) return true;
        switch (filter.value) {
            case "ports": return star.st;
            case "known": return u.log.visited[star.id];
            case "risks": return star.type === "blackHole" || (star.dg && !u.log.cleared[star.id]);
            case "tasks":
                return star.id === (u.job?.to || "sol") || S.has(star.id) ||
                    (w && star.type === "blackHole" && !u.story.holes[star.id]) ||
                    (O.length && star.type === "neutron" &&
                        (star.kinds ??= Jn($0(u.seed,star))).some(kind => O.includes(kind)));
            default: return true;
        }
    }
    function inspect(star) {
        k = star;
        J(star);
        preview = vsCourse(u,star);
        const [name, planets, cost, first] = inspector.children;
        name.textContent = star.name;
        planets.replaceChildren(...$0(u.seed,star).planets.map(body => vsPlanetIcon(body,30)));
        inspector.hidden = false;
        cost.textContent = preview ? (preview.course.length-1) + " jumps · Earth +" + preview.years +
            " yr · " + (preview.used>1 ? preview.used.toFixed(1)+" tanks" : Math.ceil(preview.used*100)+"% fuel") + " · " + preview.stops.length +
            " refuels · " + preview.risks.length + " hazards" : "No refuelling route found within 128 jumps";
        const leg = preview?.course[1];
        first.textContent = leg ? (preview.stops[0]?.id === u.systemRef.id ? "Refuel first · " : "") +
            "Next jump → " + leg.name : "";
        if (leg) {
            t(leg.id);
            r.hidden = preview.stops[0]?.id === u.systemRef.id || u.story.opening;
            a.hidden = true;
        } else {
            t(null);
            r.hidden = true;
        }
        K();
    }
    function easeZoom() {
        frame = 0;
        if (n.hidden) return;
        v = Math.abs(v-zoom)<.08 || vsReduced.matches ? zoom : v + (zoom-v)*.32;
        K();
        if (v !== zoom) frame = requestAnimationFrame(easeZoom);
    }
    setInterval(() => {
        !n.hidden && (preview || w || O.length || S.size) && (c = .6 + .4 * Math.sin(performance.now() / 380),
        K());
    }, 90);
    const i = n.querySelector(".top span"), l = n.querySelector(".info"), [f, d, h, p] = l.children;
    let u = null, m = 0, b = 0, v = 30, x = [], y = null, g = null, k = null, z = null, F = !1, I = !1, S = new Set, w = !1, O = [], E = {};
    const T = C => [ o.width / 2 + (C.x - m) * v * devicePixelRatio, o.height / 2 + (C.y - b) * v * devicePixelRatio ];
    function Q() {
        const C = o.width / devicePixelRatio / v / 2, se = o.height / devicePixelRatio / v / 2, ie = Math.hypot(C, se);
        (!y || q0(y, {
            x: m,
            y: b
        }) + ie > y.r) && (y = {
            x: m,
            y: b,
            r: ie * 1.3
        }, x = O0(u.seed, m, b, y.r));
    }
    function J(C) {
        const se = u[$w], ie = q0(C, se), me = Q0(u), be = yo(ie, me);
        if (f[$p] = C.name + (u.log.visited[C.id] ? " (visited)" : "") + vsSlingTag(u, C.id),
        d[$p] = F0[C.type] + (C.scoopable ? "" : " · no refuelling here") + (js(u.seed, C) ? " · station" : "") + (u.job && u.job.to === C.id ? " · your package goes here" : "") + ($n(u.seed, C) ? u.log.cleared[C.id] ? " · raiders cleared" : " · raiders: " + $n(u.seed, C) : ""),
        S.has(C.id)) d[$p] += " · a time shard is here"; else if (u.story.holes[C.id]) d[$p] += " · scanned"; else if (O.length && C.type === "neutron") {
            C.kinds === void 0 && (C.kinds = Jn($0(u.seed, C)));
            const R = C.kinds.filter(V => O.includes(V));
            R.length && (d[$p] += " · a time shard on its " + R[0] + " world");
        }
        h[$p] = ie.toFixed(1) + " ly away · " + Qt(q0(C, mt)) + " from Sol";
        const L = C.id !== se.id && ie <= me && be <= u.ship.fuel;
        p.className = L ? "" : "no", p[$p] = C.id === se.id ? "You are here" : ie > me ? "Out of direct jump range" : be > u.ship.fuel ? `Needs ${Math.round(be * 100)}% fuel; you have ${Math.round(u.ship.fuel * 100)}%` : `In range · ${Math.round(be * 100)}% of a tank`,
        l.hidden = !1;
    }
    function K() {
        F = !1;
        const C = devicePixelRatio, se = o.width, ie = o.height, me = u[$w], be = v * C;
        Q(), s.fillStyle = "#05040c", s.fillRect(0, 0, se, ie);
        const mist = s.createRadialGradient(se*.28,ie*.32,0,se*.28,ie*.32,se*.72);
        mist.addColorStop(0,"#19345088");
        mist.addColorStop(.5,"#2816384a");
        mist.addColorStop(1,"#05040c00");
        s.fillStyle = mist;
        s.fillRect(0,0,se,ie);
        const [L, R] = T(me), V = Q0(u), N = Math.min(V, u.ship.fuel * 4 * V);
        s.lineWidth = C, s.setLineDash([ 6 * C, 6 * C ]), s.strokeStyle = "rgba(255,255,255,.22)",
        s.beginPath(), s.arc(L, R, V * be, 0, 6.283), s.stroke(), s.setLineDash([]), s.strokeStyle = "rgba(111,224,255,.5)",
        s.fillStyle = "rgba(111,224,255,.05)", s.beginPath(), s.arc(L, R, N * be, 0, 6.283),
        s.fill(), s.stroke();
        const U = u.job ? jt(u.seed, u.job.to) : Ir, [$, ne] = T(U), ce = u.job ? "#8dffb0" : "#ffd76a";
        U.id !== me.id && (s.strokeStyle = ce, s.globalAlpha = .45, s.lineWidth = 2 * C,
        s.setLineDash([ 3 * C, 9 * C ]), s.beginPath(), s.moveTo(L, R), s.lineTo($, ne),
        s.stroke(), s.setLineDash([]), s.globalAlpha = 1);
        vsDrawSlings(s, u.log.slings, T, C);
        if (preview) {
            s.save();
            s.lineWidth = C*2;
            s.strokeStyle = "#73e5ff";
            s.setLineDash([7*C,5*C]);
            s.lineDashOffset = vsReduced.matches ? 0 : -performance.now()*.018*C;
            s.beginPath();
            for (const star of preview.course) s.lineTo(...T(star));
            s.stroke();
            s.setLineDash([]);
            for (const stop of preview.stops) s.strokeRect(...T(stop).map(p=>p-5*C),10*C,10*C);
            s.restore();
        }
        let pe = null, ke = q0(me, U);
        for (const D of x) {
            const j = q0(D, me);
            if (D.st === void 0 && (D.st = js(u.seed, D), D.dg = $n(u.seed, D)), D.id === me.id || j > N) continue;
            const Y = D.id === U.id ? -1 : q0(D, U) + (D.scoopable ? 0 : 6) + (D.dg && !u.log.cleared[D.id] ? 2 * D.dg : 0);
            Y < ke && (ke = Y, pe = D);
        }
        if (preview?.course[1]) pe = preview.course[1];
        else if (pe && !matches(pe)) pe = null;
        let A = 0;
        for (const D of x) {
            const [j, Y] = T(D);
            j >= 0 && Y >= 0 && j <= se && Y <= ie && A++;
        }
        const q = fu / A, B = u.jump.target, H = D => q >= 1 || D.st || D.type === "neutron" || D.type === "blackHole" || D === pe || D.id === me.id || D.id === U.id || k && D.id === k.id || B && D.id === B.id || u.log.visited[D.id] || S.has(D.id) || Math.abs(Math.sin(D.x * 127.1 + D.y * 311.7) * 43758.5453) % 1 < q;
        I = q < 1;
        const ue = v / 30, X = C * Math.min(1.5, Math.max(.62, ue)), ee = [], ge = [];
        for (const box of n.querySelectorAll(".top,.map-tools,.course,.key,.help,.info,.hint")) {
            if (box.hidden) continue;
            const rect = box.getBoundingClientRect();
            ge.push([rect.left*C,rect.top*C,rect.right*C,rect.bottom*C]);
        }
        for (const D of x) {
            const [j, Y] = T(D);
            if (D.on = !!(matches(D) && (filter.value || H(D))), !D.on || j < -20 || Y < -20 || j > se + 20 || Y > ie + 20) continue;
            const te = q0(D, me) <= V, ye = (D.type === "blue" ? 4 : D.type === "red" ? 2.4 : 3) * X * (te ? 1 : .75);
            s.globalAlpha = te ? 1 : .3, s.fillStyle = s.strokeStyle = Ho[D.type], s.lineWidth = 1.5 * C,
            s.beginPath(), s.arc(j, Y, ye, 0, 6.283), D.scoopable ? s.fill() : s.stroke();
            const Se = D.dg && !u.log.cleared[D.id];
            if (!te) {
                if (u.log.visited[D.id]) {
                    s.fillStyle = "#95eaf7";
                    s.globalAlpha = .9;
                    s.fillRect(j+3*C,Y+3*C,3*C,3*C);
                }
                D.st && (s.strokeStyle = "#c9ccd6", s.lineWidth = C, s.beginPath(), s.arc(j, Y, ye + 2.5 * X, 0, 6.283),
                s.stroke()), Se && (s.fillStyle = "#ff5a4a", s.beginPath(), s.arc(j, Y - ye - 3 * X, 1.6 * X, 0, 6.283),
                s.fill()), O.length && D.type === "neutron" && D.kinds === void 0 && (D.kinds = Jn($0(u.seed, D)));
                const ve = O.length > 0 && D.type === "neutron" && D.kinds.some(Ie => O.includes(Ie));
                (w && D.type === "blackHole" && !u.story.holes[D.id] || S.has(D.id) || ve) && (s.globalAlpha = .8,
                s.strokeStyle = S.has(D.id) || ve ? "#9fe8ff" : "#d0a8ff", s.lineWidth = C, s.setLineDash([ 3 * X, 3 * X ]),
                s.beginPath(), s.arc(j, Y, ye + 6 * X, 0, 6.283), s.stroke(), s.setLineDash([]));
                continue;
            }
            if (D.st) {
                s.strokeStyle = "#c9ccd6", s.lineWidth = Math.max(1, 1.8 * X);
                const ve = ye + 4.5 * X;
                s.beginPath(), s.arc(j, Y, ve, 0, 6.283), s.stroke(), s.beginPath();
                for (let Ie = 0; Ie < 4; Ie++) {
                    const G = Ie * 1.5708 + .785;
                    s.moveTo(j + Math.cos(G) * ve, Y + Math.sin(G) * ve), s.lineTo(j + Math.cos(G) * (ve + 3.5 * X), Y + Math.sin(G) * (ve + 3.5 * X));
                }
                s.stroke(), ee.push([ "station", j, Y + ve + 13 * C, "#c9ccd6" ]);
            }
            if (Se) {
                s.fillStyle = "#ff5a4a";
                const ve = Y - ye - (D.st ? 10 : 4) * X;
                for (let Ie = 0; Ie < D.dg; Ie++) {
                    const G = j + (Ie - (D.dg - 1) / 2) * 10 * X;
                    s.beginPath(), s.moveTo(G, ve - 8 * X), s.lineTo(G + 4.5 * X, ve), s.lineTo(G - 4.5 * X, ve),
                    s.fill();
                }
                ee.push([ "raiders", j, Y + ye + (D.st ? 26 : 13) * C, "#ff5a4a" ]);
            }
            if (w && D.type === "blackHole" && !u.story.holes[D.id] && (s.globalAlpha = c, s.strokeStyle = "#d0a8ff",
            s.lineWidth = Math.max(1, 2.2 * X), s.setLineDash([ 3 * X, 3 * X ]), s.beginPath(),
            s.arc(j, Y, ye + (5 + 4 * c) * X, 0, 6.283), s.stroke(), s.setLineDash([]), s.globalAlpha = 1,
            ee.push([ "black hole to scan", j, Y - ye - 12 * X, "#d0a8ff" ])), O.length && D.type === "neutron") {
                D.kinds === void 0 && (D.kinds = Jn($0(u.seed, D)));
                const ve = D.kinds.filter(Ie => O.includes(Ie));
                ve.length && !S.has(D.id) && (s.globalAlpha = c, s.strokeStyle = "#9fe8ff", s.lineWidth = Math.max(1, 2.2 * X),
                s.setLineDash([ 3 * X, 3 * X ]), s.beginPath(), s.arc(j, Y, ye + (5 + 4 * c) * X, 0, 6.283),
                s.stroke(), s.setLineDash([]), s.globalAlpha = 1, ee.push([ "shard: " + ve.join(", "), j, Y - ye - 12 * X, "#9fe8ff" ]));
            }
            if (S.has(D.id)) {
                const ve = j - ye - 8 * X;
                s.fillStyle = "#9fe8ff", s.globalAlpha = c, s.beginPath(), s.moveTo(ve, Y - 6 * X),
                s.lineTo(ve + 4 * X, Y), s.lineTo(ve, Y + 6 * X), s.lineTo(ve - 4 * X, Y), s.fill(),
                s.globalAlpha = 1, ee.push([ "time shard", j, Y - ye - 12 * X, "#9fe8ff" ]);
            }
            if (u.log.visited[D.id]) {
                s.strokeStyle = "#ffffff", s.lineWidth = 1.5 * C;
                const ve = j + ye + 3 * X, Ie = Y + ye + 4 * X;
                s.beginPath(), s.moveTo(ve, Ie), s.lineTo(ve + 2.5 * X, Ie + 2.5 * X), s.lineTo(ve + 7 * X, Ie - 3 * X),
                s.stroke();
            }
        }
        s.globalAlpha = 1;
        const Ee = (D, j, Y, te, ye, Se) => {
            s.font = `${ye * C}px system-ui, sans-serif`;
            const ve = s.measureText(D).width, Ie = Se ? j - ve / 2 : j, G = [ Ie - 3 * C, Y - ye * C, Ie + ve + 3 * C, Y + 4 * C ];
            G[0]<0 || G[2]>se || ge.some(re => G[0] < re[2] && G[2] > re[0] && G[1] < re[3] && G[3] > re[1]) || (ge.push(G),
            s.lineWidth = 3.5 * C, s.strokeStyle = "#05040c", s.lineJoin = "round", s.strokeText(D, Ie, Y),
            s.fillStyle = te, s.fillText(D, Ie, Y));
        }, ae = (D, j, Y) => {
            const [te, ye] = T(D);
            s.strokeStyle = j, s.lineWidth = 2 * C, s.beginPath(), s.arc(te, ye, 12 * C, 0, 6.283),
            s.stroke(), Ee(Y, te + 18 * C, ye + 4 * C, j, 13, !1);
        };
        ae(me, "#ffffff", "You · " + me.name);
        const Oe = k || u.jump.target;
        if (u.job && ae(U, ce, "Deliver here · " + U.name), me.id !== "sol" && ae(Ir, "#ffd76a", "Sol · home"),
        pe && (!Oe || Oe.id !== pe.id) && pe.id !== U.id) {
            const [D, j] = T(pe);
            s.fillStyle = ce, s.globalAlpha = .14, s.beginPath(), s.arc(D, j, 21 * C, 0, 6.283),
            s.fill(), s.globalAlpha = 1, s.strokeStyle = ce, s.lineWidth = 2.5 * C, s.beginPath(),
            s.arc(D, j, 13 * C, 0, 6.283), s.stroke(), s.lineWidth = 1.2 * C, s.beginPath(),
            s.arc(D, j, 21 * C, 0, 6.283), s.stroke(), s.lineWidth = 2.5 * C, s.beginPath();
            for (let Se = 0; Se < 4; Se++) {
                const ve = Se * 1.5708 + .785;
                s.moveTo(D + Math.cos(ve) * 21 * C, j + Math.sin(ve) * 21 * C), s.lineTo(D + Math.cos(ve) * 28 * C, j + Math.sin(ve) * 28 * C);
            }
            s.stroke(), s.font = `600 ${15 * C}px system-ui, sans-serif`;
            const label = "NEXT JUMP · " + pe.name + " · " + q0(pe, me).toFixed(1) + " ly";
            const width = s.measureText(label).width;
            const left = Math.min(se-width-14*C,Math.max(14*C,D-width/2));
            for (const offset of [-38,48,-65,75]) {
                const y = j + offset*C;
                const bounds = [left-5*C,y-16*C,left+width+5*C,y+6*C];
                if (bounds[1]<0 || bounds[3]>ie || ge.some(rect=>bounds[0]<rect[2] &&
                    bounds[2]>rect[0] && bounds[1]<rect[3] && bounds[3]>rect[1])) continue;
                ge.push(bounds);
                s.fillStyle = "#05040cdf";
                s.fillRect(bounds[0],bounds[1],width+10*C,22*C);
                s.fillStyle = ce;
                s.fillText(label,left,y);
                break;
            }
        }
        Oe && Oe.id !== me.id && ae(Oe, "#6fe0ff", Oe.name + (pe && Oe.id === pe.id ? " · next jump" : "")),
        g && g.id !== me.id && (!Oe || g.id !== Oe.id) && ae(g, "#ece8f7", g.name);
        for (const [D, j, Y, te] of ee) (v >= 24 || D !== "station" && D !== "raiders") && Ee(D, j, Y, te, 10, !0);
        const he = (D, j, Y, te) => {
            const [ye, Se] = T(D), ve = D.x - m, Ie = D.y - b, G = Math.hypot(ve, Ie);
            if (ye >= 0 && Se >= 0 && ye <= se && Se <= ie) return;
            const re = Math.min(se, ie) / 2 - te * C, le = se / 2 + ve / G * re, xe = ie / 2 + Ie / G * re, De = Math.atan2(Ie, ve);
            s.save(), s.translate(le, xe), s.rotate(De), s.fillStyle = j, s.beginPath(), s.moveTo(14 * C, 0),
            s.lineTo(-8 * C, 8 * C), s.lineTo(-3 * C, 0), s.lineTo(-8 * C, -8 * C), s.fill(),
            s.restore();
            Ee(Y + " · " + Qt(q0(D, me)), le-ve/G*60*C, xe-Ie/G*26*C+4*C, j, 12, true);
        };
        he(U, ce, u.job ? "Delivery: " + U.name : "Sol", 46), u.job && he(Ir, "#ffd76a", "Sol", 130);
        let W = 0;
        for (const D of O) {
            const j = E[D];
            if (!j) continue;
            const [Y, te] = T(j.ref), ye = D + " shard · " + j.ref.name + " · " + Qt(j.far);
            if (Y >= 0 && te >= 0 && Y <= se && te <= ie) {
                ae(j.ref, "#9fe8ff", ye);
                continue;
            }
            const Se = j.ref.x - m, ve = j.ref.y - b, Ie = Math.hypot(Se, ve), G = Math.min(se, ie) / 2 - (78 + W++ * 22) * C, re = se / 2 + Se / Ie * G, le = ie / 2 + ve / Ie * G;
            s.save(), s.translate(re, le), s.rotate(Math.atan2(ve, Se)), s.fillStyle = "#9fe8ff",
            s.beginPath(), s.moveTo(12 * C, 0), s.lineTo(-7 * C, 7 * C), s.lineTo(-3 * C, 0),
            s.lineTo(-7 * C, -7 * C), s.fill(), s.restore(), Ee(ye, re - Se / Ie * 70 * C, le - ve / Ie * 24 * C + 4 * C, "#9fe8ff", 12, !0);
        }
        i[$p] = an(u.seed, m, b).name + ((u.log.slings || []).length ? " · " + u.log.slings.length + " slingshot" + (u.log.slings.length > 1 ? "s" : "") + " logged" : "") + (I ? " · zoom in to see every star" : "");
    }
    const _ = () => {
        F || (F = !0, requestAnimationFrame(() => {
            n.hidden || K();
        }));
    };
    function Z(C) {
        const se = devicePixelRatio, ie = C.clientX * se, me = C.clientY * se;
        let be = null, L = 16 * se;
        for (const R of x) {
            if (!R.on) continue;
            const [V, N] = T(R), U = Math.hypot(V - ie, N - me);
            U < L && (L = U, be = R);
        }
        return be;
    }
    o[$m]("mousedown", C => {
        z = {
            x: C.clientX,
            y: C.clientY,
            cx: m,
            cy: b,
            moved: !1
        };
    }), addEventListener("mouseup", C => {
        if (n.hidden || !z) return;
        const se = z.moved;
        if (z = null, se) return;
        const ie = Z(C);
        if (ie) inspect(ie);
    }), o[$m]("mousemove", C => {
        if (z) {
            Math.abs(C.clientX - z.x) + Math.abs(C.clientY - z.y) > 4 && (z.moved = !0), m = z.cx - (C.clientX - z.x) / v,
            b = z.cy - (C.clientY - z.y) / v, _();
            return;
        }
        const se = Z(C);
        se !== g && (g = se, se ? J(se) : k && J(k), _());
    }), o[$m]("wheel", C => {
        zoom = Math.min(Lf, Math.max(Of, zoom * Math.exp(-C.deltaY * .0012)));
        if (!frame) frame = requestAnimationFrame(easeZoom);
    }, {
        passive: !0
    }), addEventListener("resize", () => {
        n.hidden || (de(), _());
    });
    function de() {
        o.width = Math.round(n.clientWidth * devicePixelRatio), o.height = Math.round(n.clientHeight * devicePixelRatio);
    }
    return {
        open(C, se) {
            u = C, n.hidden = !1, r.hidden = !0, a.hidden = !se || (C.systemRef.id === "sol" && !C.job), de();
            const ie = t0(C);
            S = new Set(Object.keys(C.story.found).map(me => me.slice(0, me.lastIndexOf("/")))),
            w = K0(C, "holes") && ie.holes < At, O = K0(C, "shards") && ie.shards < At ? Ns.filter(me => !C.story.shards[me]) : [],
            E = O.length ? Wn(C) : {}, m = C[$w].x, b = C[$w].y, y = null, g = null, k = null,
            z = null, v = Math.min(Lf, Math.max(Of, Math.min(n.clientWidth, n.clientHeight) / (Q0(C) * 2.6))),
            zoom = v, preview = null, inspector.hidden = true, C.jump.target ? J(C.jump.target) : l.hidden = !0, K();
        },
        close() {
            n.hidden = !0;
        },
        isOpen: () => !n.hidden
    };
}
