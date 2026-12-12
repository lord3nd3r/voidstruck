/**
 * Voidstruck module: next/src/main
 * Part: main (inner scope, inside the game closure)
 * Boot: error screen, app wiring, screens, main loop (Pf).
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Ht(), It(), Jt(), qs(), vs(), Mt();

function zr(e) {
    console.error(e);
    const t = document.getElementById("err");
    t[$p] = e && e.userFacing ? e.message : "Voidstruck failed to start: " + (e && e.message ? e.message : e),
    t.className = "on";
}

function yu() {
    try {
        if (window.localStorage) return window.localStorage;
    } catch {}
    const e = () => {
        throw new Error("storage is not available");
    };
    return {
        getItem: e,
        setItem: e,
        removeItem: e
    };
}

async function Pf(e) {
    if (!e && yh()) return vh(document.getElementById("err"), "../screenshots/black-hole.jpg", () => Pf(1).catch(zr));
    const t = document.getElementById("c"), n = document.getElementById("ui"), o = Ph(yu()), s = o.loadSettings(), a = await U1(t), r = await ih(a), c = o.load(), i = mh(window, document), l = h1(), d = () => {
        const vsR = document.documentElement;
        a.smooth = s.antialias;
        a.still = s.reduceMotion || vsReduced.matches;
        vsR.classList.toggle("steady", a.still);
        vsR.style.setProperty("--menu-scale", vsScaleOf(s.uiScale)), vsR.classList.toggle("vshc", s.contrast === !0),
        vsR.style.setProperty("--z", (Math.max(.55, Math.min(1, innerWidth / 1500, innerHeight / 860)) * vsScaleOf(s.uiScale)).toFixed(3));
    };
    vsReduced.addEventListener("change", d);
    d(), window[$m]("resize", d), document[$m]("pointerlockchange", () => {
        !document.pointerLockElement && u.screen === "flight" && u.game.descent && u.game.descent.foot && u.show("pause");
    }), window[$m]("mousedown", () => {
        if (u.screen === "flight" && u.game.descent && u.game.descent.foot && !document.pointerLockElement && t.requestPointerLock) {
            const A = t.requestPointerLock();
            A && A.catch && A.catch(() => {});
        }
    });
    const h = {
        x: 0,
        y: 0,
        viewH: 70,
        width: 1,
        height: 1
    }, p = vsS => Tl(vsParseSeed(vsS) ?? ci, Math.random() * 6.2831853, !0), u = {
        game: c.game || p(),
        gpu: a,
        renderer: r,
        input: i,
        settings: s,
        camera: null,
        screen: "title",
        frozen: !1,
        script: null,
        onFrame: null,
        onEvent: null,
        fixedCamera: null,
        snapCamera: !0
    };
    u.camera = ef(u.game);
    const m = Jh();
    for (const A of [ "pointerdown", "keydown" ]) addEventListener(A, () => m.unlock(), {
        capture: !0
    });
    n[$m]("click", A => {
        A.target.closest("button") && m.click();
    }), u.buildAudio = vf, u.audio = m;
    const b = () => {
        d(), o.saveSettings(s);
    }, v = ou(n, s, b), vsNp = vsNowPlayingUi(n);
    let x = 0, y = 0, g = null, k = null, z = "lost", F = null, I = 0, S = !1;
    const vsHotMute = W => {
        const vsK = vsMuteKey(W);
        return vsK ? (s[vsK] = !s[vsK], b(), document.dispatchEvent(new Event("vssettings")),
        v.toast(vsMuteText(vsK, s[vsK]), x, !1, 2.2), !0) : !1;
    };
    function w() {
        if (u.game.over) return;
        o.save(u.game);
        const A = o.takeNotice();
        A && v.toast(A, x, !0);
    }
    const photo = vsPhotoMode(n, t, () => O("flight"));
    function O(A) {
        n.classList.toggle("photographing", A === "photo");
        photo.show(A === "photo");
        if (A !== "photo") t.style.transform = "";
        if (vsEmit("screen", A), A === "pause" && u.screen !== "pause" ? m.event("menuOpen") : u.screen === "pause" && A === "flight" && m.event("menuClose"),
        A === "map" || A === "sysmap" ? m.event("mapOpen") : (u.screen === "map" || u.screen === "sysmap") && m.event("mapClose"),
        u.screen = A, T.hide(), Q.hide(), J.hide(), K.close(), _.close(), Z.close(), de.close(),
        C.close(), A !== "flight" && document.pointerLockElement && document.exitPointerLock(),
        v.show(A === "flight"), i.setEnabled(A === "flight"), A === "map" && (K.open(u.game, s.tutorial !== !1 && u.game.log.jumps < 3),
        s.seen.mkey || (s.seen.mkey = 1, b())), A === "sysmap" && _.open(u.game, u.way),
        A === "logbook" && Z.open(u.game), A === "quests" && de.open(u.game), A === "station") {
            const q = s.seen.dock3 | 0, B = s.tutorial !== !1 && q < 3;
            B && (s.seen.dock3 = q + 1, b()), C.open(u.game, B);
        }
        A === "pause" && Q.show(), A === "ending" && J.show(Ja(u.game), z);
    }
    function E(vsS) {
        document.documentElement.classList.remove("cinematic");
        g = null;
        u.way = null;
        o.clear(), u.game = p(vsS), u.game.hardcore = s.hardcore, u.camera = ef(u.game),
        u.snapCamera = !0, y = 0, vsEmit("newGame", u.game);
    }
    const T = iu(n, s, {
        gameSeed: () => u.game.seed,
        backup: {
            save: () => (ie() && w(), b(), o.exportBackup()),
            load: A => o.importBackup(A)
        },
        continue: () => O("flight"),
        fresh: () => {
            s.tutorial && (s.seen = {
                mkey: s.seen.mkey,
                dock3: s.seen.dock3
            }, b()), E(T.vsSeed()), O("flight"), w();
        },
        change: b
    }), Q = lu(n, s, {
        track: vsNp.element,
        gameSeed: () => u.game.seed,
        backup: {
            save: () => (ie() && w(), b(), o.exportBackup()),
            load: A => o.importBackup(A)
        },
        resume: () => O("flight"),
        restart: () => {
            E(), O("title"), T.show(!1, null);
        },
        change: b
    }), J = cu(n, {
        resume: () => {
            if (!u.game.over) {
                O("flight");
                return;
            }
            E(), O("title"), T.show(!1, null);
        }
    }), K = du(n, A => {
        g = A;
    });
    u.way = null;
    const _ = Zh(n, A => {
        u.way = A;
    }), Z = hu(n, () => O("flight")), de = uu(n, () => O("flight")), C = mu(n, {
        leave: () => {
            m.event("undock"), O("flight"), w();
        },
        change: () => {}
    }), titleScene = vsTitleScene();
    O("title");
    T.show(!!c.game, c.notice);
    vsModsAttach(u, s);
    const ie = () => u.screen !== "title";
    addEventListener("pagehide", () => {
        ie() && w();
    }), document[$m]("visibilitychange", () => {
        const A = document.visibilityState === "hidden";
        A && ie() && w(), m.setRunning(!A);
    }), addEventListener("blur", () => {
        u.screen === "flight" && O("pause");
    }), a.device.lost.then(() => {
        ie() && w(), m.setRunning(!1), zr(Object.assign(new Error("The graphics device was lost. Reload the page to continue; your progress has been saved."), {
            userFacing: !0
        }));
    }), u.show = O, u.hud = v, u.said = be, v.onMessage = () => m.event("incoming");
    function me(A, q) {
        if (A === "arrive") q.log.jumps === 1 && (Object.assign(s.seen, {
            map: 1,
            jump: 1
        }), b()), w(), v.toast(`Arrived at ${q[$w].name} · ${F0[q[$w].type]} · ${an(q.seed, q[$w].x, q[$w].y).name}${q.raiders.length ? " · RAIDERS HERE" : ""}${q.lastPay ? " · bases +" + q.lastPay + " cr" : ""}`, x, q.raiders.length > 0); else if (A === "stranded") Object.assign(s.seen, {
            move: 1,
            boost: 1,
            scan: 1
        }), b(), w(), y = 0, v.toast("Drive misfire. The hull is damaged.", x, !0), v.say(U0.misfire),
        v.say(U0.far(Qt(Rn(q[$w])))); else if (A === "questStart") w(), v.quests(q, x),
        q.story.shown.filter(B => Gt[B].quest).length === 1 && v.say(U0.goal); else if (A === "message") w(); else if (A === "holeScanned") t0(q).holes === At && m.event("questDone"),
        w(), v.toast(`Black hole scanned · rare find · ${t0(q).holes} of ${At}`, x), v.quests(q, x); else if (A === "shard") t0(q).shards === At && m.event("questDone"),
        w(), v.flash(), v.toast(`Time shard taken · ${t0(q).shards} of ${At}`, x), v.quests(q, x); else if (A === "baseCap") v.toast("Five bases are the most you can keep", x); else if (A === "thrown") q.terrain = null,
        document.pointerLockElement && document.exitPointerLock(), v.flash(), w(), v.toast(`Your tasks are not all done. Thrown back out to ${q[$w].name} · ${Qt(Rn(q[$w]))} from Sol`, x, !0),
        v.quests(q, x); else if (A === "journeyEnd") z = q.over ? "tooLate" : "inTime",
        q.over ? o.clear() : (w(), s.won = 1, b()), O("ending"); else if (A === "raiderDown") w(),
        v.toast(q.raiders.length ? "Raider destroyed" : "Raider destroyed. This system is clear.", x); else if (A === "salvage") w(),
        v.toast(`Salvaged ${q.lastSalvage} cr`, x); else if (A === "wormArrive") w(), v.toast(`Thrown clear · ${q[$w].name} · ${Qt(Rn(q[$w]))} from Sol` + vsSlingNote(q), x, !0, 7); else if (A === "tow") w(),
        v.toast(`Towed back to ${q[$w].name}`, x); else if (A === "dock") w(), O("station"); else if (A === "delivered") C.note("Package delivered and paid"); else if (A === "scanStart") k = q.system.planets.find(B => B.id === q.scan.planetId) || null; else if (A === "scanDone") w(),
        q.story.opening && k && k.id === "sol/2" && v.say(U0.earth), k && v.toast(`${k.rare ? "Rare find! " : ""}${k.name}: ${Dr(k)}${q.story.found[k.id] ? " · HOLDS A TIME SHARD: land to take it" : ""}`, x, !1, q.story.found[k.id] ? 8 : 0); else if (A === "destroyed") q.over ? (z = "lost",
        o.clear(), O("ending")) : (w(), v.toast(q.log.lastStation ? `Ship lost. Restored at ${q[$w].name} station. Your cargo and a fifth of your credits are gone.` : "Ship lost. Restored where you arrived. Your cargo and a fifth of your credits are gone.", x, !0)); else if (A === "overheat") v.toast("Overheating! The hull is burning. Pull away from the star.", x, !0); else if (A === "heatWarn") v.toast("Heat rising", x); else if (A === "jumpCharge" && q.story.opening) v.say(U0.charging); else if (A === "jumpDenied") v.toast(wf[vo(q).reason] || "Cannot jump yet", x); else if (A === "cruiseDenied") v.toast("Too close to a star or planet for the cruise drive", x); else if (A === "skim") v.hint("skim", x); else if (A === "descend") {
            v.toast(q.descent.moon >= 0 ? `Coming down on ${io(q, q.descent)}` : `Entering the atmosphere of ${io(q, q.descent)}`, x);
            const B = q.descent, H = q.system;
            r.readTerrain(B).then(ue => {
                q.descent === B && q.system === H && (q.terrain = ue);
            }, () => {});
        } else if (A === "ascend") q.terrain = null, v.toast("Back in space", x); else if (A === "landed") w(); else if (A === "survey") v.toast("First landing here: survey bonus paid", x); else if (A === "mined") w(),
        v.hint("cargo", x), v.toast(`Mined 1 ${q.lastMined} · hold ${Z0(q)} / ${J0(q)}`, x); else if (A === "stepOut") {
            if (t.requestPointerLock) {
                const B = t.requestPointerLock();
                B && B.catch && B.catch(() => {});
            }
        } else A === "board" ? document.pointerLockElement && document.exitPointerLock() : A === "recalled" ? v.toast("Back at the ship", x) : A === "holdFull" ? v.toast("The hold is full: sell at a station to mine more", x) : A === "base" ? (t0(q).bases === At && m.event("questDone"),
        w(), v.toast(`Base built. It mines ${vsBaseGood(q.log.bases[q.lastBase])} while you travel and earns you ${vsBaseRate(q.log.bases[q.lastBase])} cr on every jump.`, x),
        v.quests(q, x)) : A === "baseHere" ? v.toast("This world already has your base", x) : A === "noSurface" ? v.toast("A gas giant has no surface to fly down to", x) : A === "reachedSol" && v.toast("Sol. Earth is the third world: fly down to her, and follow the mark.", x, !1, 9);
    }
    function be(A) {
        const q = Gt.findIndex(H => H.text === A), B = A.startsWith("> ");
        v.say(B ? A.slice(2) : A, q >= 0 || B ? q >= 0 && Gt[q].at >= Ol ? "INCOMING · SENDER UNKNOWN" : "INCOMING · FROM YOU, BEFORE THE FLIGHT" : void 0);
    }
    function L(A) {
        const q = A.ship, B = A.descent, H = B && B.foot;
        let ue = "";
        A.story.opening && A.jump.phase === "idle" && !B && y > 9 && (I < 1 && (Math.hypot(q.vx - A.near.fvx, q.vy - A.near.fvy) > 9 || y > 40) && (I = 1,
        S = !1), I === 1 && S && (I = 2), I === 2 && A.log.scanned["sol/2"] && (I = 3),
        ue = I < 3 ? "test" + (I + 1) : A.near.drop ? "test4" : "test5"), A.testStep = I,
        !ue && s.tutorial !== !1 && !A.story.opening && A.log.jumps === 0 && !B && y > 14 && A.mode === "flight" && A.jump.phase === "idle" && A[$w].id !== "sol" && (ue = A.jump.target ? "jump" : "way1"),
        v.stranded(!!ue || !B && !A[$w].scoopable && hc(A), ue || void 0), !(A.story.opening && !B) && (H ? (v.hint("foot", x),
        B.t > 900 && v.hint("mine", x), Z0(A) > 0 && v.hint("base", x)) : B && v.hint(B.landed ? "landed" : "down", x),
        !B && (y > 1 && v.hint("move", x), Math.hypot(q.vx, q.vy) > 6 && v.hint("boost", x),
        q.hull < .6 && !A.story.opening && v.hint("hull", x), A.story.shown.length && v.hint(A.story.shown.some(X => Gt[X].quest) ? "quest" : "journey", x),
        A.log.jumps > 1 && v.hint("years", x), A.log.jumps > 2 && v.hint("trade", x), A.log.jumps > 0 && A.system.planets.length > 2 && v.hint("sysmap", x),
        A.ship.up.some(X => X > 0) ? v.hint("fitted", x) : A.credits >= la[0] && v.hint("upgrade", x),
        y > 18 && A.near.dist > 150 && v.hint("cruise", x), !A[$w].scoopable && !A.story.opening && v.hint("dry", x),
        A.near.scooping ? v.hint("scoop", x) : q.fuel < .5 && v.hint("fuel", x), (A.near.touch >= 0 || A.near.moonOf >= 0) && v.hint("skim", x),
        A.raiders.length && v.hint("fight", x), A.wrecks.length && v.hint("salvage", x),
        A.near.station ? v.hint("dock", x) : A.system.station && y > 6 && v.hint("station", x),
        Xa(A) && v.hint("scan", x), A.story.opening || (A.jump.target ? v.hint("jump", x) : y > 30 && v.hint("map", x)),
        A.log.jumps > 0 && v.hint("assist", x)));
    }
    let R = null, V = 0, N = performance.now(), U = 2, $ = 0, ne = 0;
    const ce = kh(), vsGov = vsDescentGov(a);
    let vsAhead = null, lastGraphics = s.graphics;
    function pe(A) {
        const q = A - N;
        if (N = A, a.lost || !t.clientWidth || !t.clientHeight) return;
        u.onFrame && u.onFrame(q);
        const B = Math.min(.25, Math.max(0, q / 1e3)), H = u.screen === "title" ? titleScene.game : u.game, ue = u.camera;
        if (s.graphics !== lastGraphics) {
            vsGov.leave();
            lastGraphics = s.graphics;
            if (s.graphics === "auto") a.quality = 2;
        }
        if (s.graphics === "auto" && H.descent) vsGov.frame(q, u.screen === "flight" && !u.frozen);
        else {
            vsGov.leave();
            if (s.graphics !== "auto") a.quality = vsProfiles[s.graphics];
            else if (ce.frame(q, u.screen === "flight" && !u.frozen) && a.quality > 0) a.quality--;
        }
        a.resize();
        for (let W = i.takeUi(); W; W = i.takeUi()) {
            if (vsHotMute(W)) continue;
            const D = u.screen;
            if (W === "cinema") {
                if (D === "flight") document.documentElement.classList.toggle("cinematic");
                continue;
            }
            if (D === "photo" || W === "photo") {
                if (D === "photo" && (W === "photo" || W === "escape")) O("flight");
                else if (D === "flight") O("photo");
                continue;
            }
            D === "flight" ? W === "map" ? O("map") : W === "sysmap" && H.mode !== "transit" ? O("sysmap") : W === "logbook" ? O("logbook") : W === "quests" ? O("quests") : W === "escape" && H.jump.phase !== "charging" && O("pause") : D === "map" && W !== "logbook" || D === "logbook" && W !== "map" || D === "quests" && W !== "map" && W !== "logbook" || D === "pause" && W === "escape" || D === "sysmap" && (W === "sysmap" || W === "escape") ? O("flight") : D === "station" && W === "escape" && (m.event("undock"),
            O("flight"), w());
        }
        if (vsSetShip(s.ship), r.setShip(s.ship, H.ship.up), H[$w].id === "sol" && H.system === R && H.system.planets[2]) {
            const W = H.system.planets[2].dead;
            Un(H), W !== H.system.planets[2].dead && (R = null);
        }
        H.system !== R && (R = H.system, r.setSystem(H.system, H === titleScene.game ? titleScene.region : an(H.seed, H[$w].x, H[$w].y)),
        u.snapCamera = !0), H.system === R && !H.descent && (vsAhead = vsTerrainAhead(H)) && r.prefetchTerrain(vsAhead),
        h.shipX = H.ship.x, h.shipY = H.ship.y, h.x = ue.x, h.y = ue.y, h.viewH = ue.viewH,
        h.width = t.clientWidth, h.height = t.clientHeight;
        const X = l.toggleAssist, ee = l.toggleCruise, ge = l.jump, Ee = l.cancel, ae = l.tow;
        i.read(h, l);
        {
            const W = H.descent && H.descent.foot;
            W && l.held && u.screen === "flight" && !u.frozen && (W.yaw += l.lookX, W.pitch = Math.max(-1.4, Math.min(1.4, W.pitch - l.lookY)),
            W.pyaw = W.yaw, W.ppitch = W.pitch, l.lookX = l.lookY = 0);
        }
        l.toggleAssist ||= X, l.toggleCruise ||= ee, l.jump ||= ge, l.cancel ||= Ee, l.tow ||= ae;
        let Oe = 0;
        if (u.frozen || u.screen === "photo" || (x += B), !u.frozen && u.screen === "flight") {
            H.story.opening && F !== H && (F = H, I = 0, H.testStep = 0, v.say(U0.orbit), v.say(Sa, "INCOMING · HOME"),
            v.say(U0.dinner));
            const W = xh(V, B);
            V = W.acc, Oe = W.alpha, y += B;
            for (let D = 0; D < W.steps; D++) {
                g && H.jump.phase === "idle" && H.mode === "flight" && (l.targetId = g, g = null),
                u.script && u.script(H, l);
                const j = H.ship.x, Y = H.ship.y;
                V1(H, l);
                for (let te = 0; te < H.events.length; te++) {
                    const ye = H.events[te];
                    if (r.event(ye, H, j, Y), ye === "jumpGo") {
                        const Se = H.jump.target, ve = $0(H.seed, Se);
                        Un(H, ve), r.prepare(ve, an(H.seed, Se.x, Se.y));
                    }
                    me(ye, H), m.event(ye, H), u.onEvent && u.onEvent(ye), vsEmit(ye, H);
                }
                for (H.events.length = 0; H.inbox.length; ) be(H.inbox.shift());
                for (;H.notes.length; ) v.say(H.notes.shift());
                l.toggleAssist = l.toggleCruise = l.jump = l.cancel = l.tow = l.exit = l.build = !1,
                l.lookX = l.lookY = 0, l.targetId = null;
            }
            if (l.boost && l.thrust > 0 && (S = !0), $ = H.ship.cruiseOn ? 1 + H.ship.cruise : l.thrust > 0 ? l.boost ? 2 : 1 : 0,
            r.update(H, B, H.mode === "flight" ? $ : 0, U, l), u.way) {
                const D = Or(H, u.way);
                (!D || H.descent || Math.hypot(D.x - H.ship.x, D.y - H.ship.y) < D.r + 45) && (u.way = null);
            }
            v.update(H, x), v.look(H), v.way(H, u.way, ue), x > ne && (ne = x + .5, L(H));
        }
        let he = $;
        if (H.descent) {
            const W = H.descent;
            he = W.foot ? l.boost ? .8 : 0 : W.landed ? 0 : .45 + (l.thrust > 0 ? l.boost ? 1.3 : .8 : 0);
        }
        u.soundTest || m.update(H, B, u.screen === "flight" && !u.frozen, u.screen === "flight" ? he : 0, s, u.screen),
        vsNp.update(u.soundTest ? null : m.nowPlaying(s), u.screen);
        if (H === titleScene.game) {
            a.exposure = 1;
            const camera = titleScene.frame(a.still ? 0 : x, t.clientWidth / t.clientHeight);
            U = r.draw(H, camera, 1, x);
            return;
        }
        if (u.screen !== "photo") dh(ue, H, B, 1, Oe, u.snapCamera);
        u.snapCamera = false;
        a.exposure = photo.exposure;
        U = r.draw(H, u.fixedCamera || ue, Oe, x);
        photo.finishFrame();
    }
    u.frame = pe;
    const ke = A => {
        requestAnimationFrame(ke), pe(A);
    };
    requestAnimationFrame(ke);
}
