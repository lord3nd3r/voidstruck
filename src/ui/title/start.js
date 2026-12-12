/**
 * Voidstruck module: next/src/ui/title
 * Part: start (inner scope, inside the game closure)
 * Ship picker, shared menu content and title scene.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
var Rt=(e,t)=>`<p><b>${e}</b>${t}</p>`,Sf=`<div class="keys"><div><h4>FLY</h4>${Rt("Mouse","steer")}${Rt("W S","thrust and brake")}${Rt("A D","slide sideways")}${Rt("Shift","boost")}${Rt("C","cruise drive")}${Rt("Z","flight assist")}</div><div><h4>DO</h4>${Rt("F","scan, dock, salvage")}${Rt("Space","or click: fire")}${Rt("J","jump")}${Rt("T","call a tow")}${Rt("W","dive into a planet")}</div><div><h4>LOOK</h4>${Rt("M","galaxy map")}${Rt("N","system map")}${Rt("L","logbook")}${Rt("Q","journey, tasks, ship")}${Rt("H","toggle HUD")}${Rt("P","photo mode")}${Rt("Esc","pause")}</div><div><h4>ON FOOT</h4>${Rt("E","step out, board")}${Rt("W A S D","walk")}${Rt("Shift","jetpack")}${Rt("Click","mine, take a shard")}${Rt("B","build a base")}${Rt("T","back to the ship")}</div><div><h4>SOUND · VIEW</h4>${Rt("U","mute music")}${Rt("O","mute sound effects")}${Rt("Esc","text size, contrast")}</div></div>`,Tf=`<a class="tip" href="https://ko-fi.com/vitamax" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#fff"/><path d="M16 9h2a3 3 0 0 1 0 6h-2" fill="none" stroke="#fff" stroke-width="2"/><path class="heart" d="M10 16.2l-2.6-2.5a1.7 1.7 0 0 1 2.4-2.4l.2.2.2-.2a1.7 1.7 0 0 1 2.4 2.4z" fill="#ff5c8a"/></svg>Help fund multiplayer</a>`,Rf='<p class="ver">Best played in Chrome or Edge on a desktop: full screen (F11), sound on.<br>v1.8 · Made with passion by <a href="https://github.com/vitaminclaude/voidstruck" target="_blank" rel="noopener">Vitamax</a>, powered by Claude<br>Free to play · <a href="https://github.com/vitaminclaude/voidstruck/blob/main/LICENSE" target="_blank" rel="noopener">PolyForm Strict License 1.0.0</a> · <a href="mailto:voidstruck.game@gmail.com">voidstruck.game@gmail.com</a></p>',Cf=e=>`rgb(${e.map(t=>Math.round(t*255)).join(",")})`;function au(e,t,size=124){const o=e.getContext("2d"),s=size/2.5;e.width=e.height=size,o.lineJoin="round",o.lineWidth=.02*s*2;for(const a of["stroke","fill"])for(const r of t.parts){o.fillStyle=Cf(Lo(t,r.c)),o.strokeStyle=Cf(Lo(t,"O"));for(const c of r.mirror?[1,-1]:[1]){o.beginPath();for(const[i,l]of r.p)o.lineTo(size/2+l*c*s,size/2-i*s);o.closePath(),o[a]()}}}function Df(e,t,n){const o=_t(`<div><div class="row ships"><label>SHIP</label>${Ts.map((a,r)=>`<button data-ship="${r}" title="${a.name} · ${(VS_SHIP_STATS[r]||VS_SHIP_STATS[0]).role}: ${vsShipLine(r)}"><canvas></canvas>${a.name}<small>${(VS_SHIP_STATS[r]||VS_SHIP_STATS[0]).role}</small></button>`).join("")}</div><p class="vsshipnote"></p></div>`);for(const a of o.querySelectorAll("[data-ship]"))au(a.firstElementChild,Ts[+a.dataset.ship]);const s=()=>{vsSetShip(t.ship),vsShipNote(o,t.ship);for(const a of o.querySelectorAll("[data-ship]"))a.classList.toggle("on",+a.dataset.ship===t.ship),a.setAttribute("aria-pressed",String(+a.dataset.ship===t.ship)),a.hidden=+a.dataset.ship>3&&!t.won};return o[$m]("click",a=>{const r=a.target.closest("button");r&&(r.dataset.ship!==void 0&&(t.ship=+r.dataset.ship),s(),n())}),s(),e.appendChild(o),s}

// A separate diorama keeps the camera, orbital clock and ship position out
// of live saves. Only Saturn and a single moon need texture bakes here.
function vsTitleScene() {
    const game = Tl(ci, 0, true);
    const saturn = game.system.planets[5];
    const moon = saturn.moons[0];
    game.system.planets = [saturn];
    game.system.station = null;
    saturn.phase = 0.94;
    saturn.moons = [moon];
    moon.phase = 3.77;
    moon.orbitRadius = saturn.radius * 1.54;
    moon.orbitPeriod = 180000;
    moon.radius = saturn.radius * .092;

    const camera = { x: 0, y: 0, viewH: 0, planetTilt: -.32 };
    const center = { x: 0, y: 0 };

    return {
        game,
        region: { hue: 210 },
        frame(seconds, aspect) {
            const time = vsReduced.matches ? 0 : seconds;
            game.tick = time * 30;
            Ot(saturn, game.tick, center);
            camera.viewH = saturn.radius * Math.max(2.95, 4.55 / aspect);
            const width = camera.viewH * aspect;
            camera.x = center.x - width * .247;
            camera.y = center.y - camera.viewH * (.016 + .012 * Math.sin(time * .09));
            game.ship.x = camera.x + width * (.048 + .024 * Math.sin(time * .12));
            game.ship.y = camera.y + camera.viewH * (.255 + .025 * Math.cos(time * .12));
            game.ship.angle = -.43 + .06 * Math.sin(time * .17);
            return camera;
        }
    };
}
