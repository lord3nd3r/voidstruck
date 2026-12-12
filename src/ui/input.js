/**
 * Voidstruck module: next/src/ui/input
 * Part: input (inner scope, inside the game closure)
 * Keyboard/mouse/touch input mapping, mobile detection and the no-WebGPU page.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
var vr = {
    KeyZ: "toggleAssist",
    KeyC: "toggleCruise",
    KeyJ: "jump",
    Escape: "cancel",
    KeyT: "tow",
    KeyE: "exit",
    KeyB: "build"
}, tf = {
    KeyH: "cinema",
    KeyP: "photo",
    KeyM: "map",
    KeyL: "logbook",
    KeyQ: "quests",
    KeyN: "sysmap",
    Escape: "escape",
    KeyU: "vsMuteMusic",
    KeyO: "vsMuteSfx"
}, hh = .04, uh = .07, ph = (e, t, n) => !t || e && n;

function mh(e, t) {
    const n = new Set, o = new Set, s = [], a = {
        x: 0,
        y: 0,
        seen: !1,
        down: !1,
        dx: 0,
        dy: 0
    }, r = .0023;
    let c = !0;
    function i() {
        n.clear(), o.clear(), a.down = !1;
    }
    return e[$m]("mousedown", l => {
        l.button === 0 && (a.down = !0);
    }), e[$m]("mouseup", l => {
        l.button === 0 && (a.down = !1);
    }), e[$m]("keydown", l => {
        vsTyping(l) || l.repeat || n.has(l.code) || (n.add(l.code), vr[l.code] && o.add(l.code),
        tf[l.code] && s.push(tf[l.code]));
    }), e[$m]("keyup", l => n.delete(l.code)), e[$m]("blur", i), t[$m]("visibilitychange", i),
    e[$m]("mousemove", l => {
        if (t.pointerLockElement) {
            a.dx += l.movementX, a.dy += l.movementY;
            return;
        }
        a.x = l.clientX, a.y = l.clientY, a.seen = !0;
    }), {
        clear: i,
        setEnabled(l) {
            c = l, o.clear(), a.down = !1;
        },
        takeUi: () => s.shift() || null,
        read(l, f) {
            const d = c, h = a.seen ? a.x / l.width - .5 : .25, p = a.seen ? a.y / l.height - .5 : 0;
            f.aimX = l.x + h * l.viewH * (l.width / l.height), f.aimY = l.y + p * l.viewH;
            const u = l.shipX === void 0 ? 1 : Math.hypot(f.aimX - l.shipX, f.aimY - l.shipY) / l.viewH;
            f.steer = Math.min(1, Math.max(0, (u - hh) / uh)), f.thrust = d ? (n.has("KeyW") ? 1 : 0) - (n.has("KeyS") ? 1 : 0) : 0,
            f.strafe = d ? (n.has("KeyD") ? 1 : 0) - (n.has("KeyA") ? 1 : 0) : 0, f.boost = d && (n.has("ShiftLeft") || n.has("ShiftRight")),
            f.scan = d && n.has("KeyF"), f.mx = d && a.seen ? Math.max(-.5, Math.min(.5, h)) : 0,
            f.my = d && a.seen ? Math.max(-.5, Math.min(.5, p)) : 0, f.fire = d && (n.has("Space") || a.down),
            f.held = !!t.pointerLockElement, f.lookX = d ? a.dx * r : 0, f.lookY = d ? a.dy * r : 0,
            a.dx = 0, a.dy = 0;
            for (const m in vr) f[vr[m]] = d && o.has(m);
            return o.clear(), f;
        }
    };
}

function yh() {
    const e = n => matchMedia(n).matches, t = navigator.userAgentData;
    return ph(e("(pointer:coarse)"), e("(any-pointer:fine)"), t ? t.mobile : /Mobi|Android|iP(hone|ad)/.test(navigator.userAgent));
}

function vh(e, t, n) {
    const o = "https://voidstruck.com/";
    e.innerHTML = '<div class="phone"><img src="' + t + '" alt="VOIDSTRUCK"><p>Voidstruck is flown with a mouse and a keyboard, on a big screen.</p><p>Open <b>voidstruck.com</b> on a computer, in Chrome or Edge.</p><button class="on big">SEND MYSELF THE LINK</button><p><a href="https://github.com/vitaminclaude/voidstruck#readme">See what awaits you</a> · <a href="#">Play anyway</a></p></div>',
    e.className = "on";
    const s = e.querySelector("button");
    e.querySelectorAll("a")[1].onclick = a => {
        a.preventDefault(), e.className = "", n();
    }, s.onclick = () => Promise.resolve().then(() => navigator.share ? navigator.share({
        title: "Voidstruck",
        url: o
    }) : navigator.clipboard.writeText(o).then(() => {
        s[$p] = "LINK COPIED";
    })).catch(() => {});
}
