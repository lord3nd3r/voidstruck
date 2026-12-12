/**
 * Voidstruck module: next/src/ui/journey
 * Part: journey (inner scope, inside the game closure)
 * Logbook and Journey screens.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Ht(), It(), Mt(), ms();

function uu(e, t) {
    const n = _t(`<div class="screen" hidden><div class="sheet duo"><h2>JOURNEY</h2><div class="totals"></div><div><div><div class="tasks"></div><h3>YOUR SHIP</h3><ul class="list ship"></ul><h3>ABOARD</h3><ul class="list ship"></ul></div><div><h3>MESSAGES</h3><ul class="list said"></ul><h3>WHAT YOU HAVE UNDERSTOOD</h3><ul class="list known"></ul><h3>LOG</h3><ul class="list thought"></ul></div></div><div class="row center"><button>Close</button></div></div></div>`);
    e.appendChild(n);
    const o = n.querySelector(".totals"), s = n.querySelector(".tasks"), a = n.querySelector(".said"), r = n.querySelector(".known"), c = n.querySelector(".thought"), [i, l] = n.querySelectorAll(".ship"), f = (d, h, p, u) => {
        const m = document.createElement(h);
        return m[$p] = p, u && (m.className = u), d.appendChild(m), m;
    };
    return n.querySelector("button")[$m]("click", t), {
        open(d) {
            const h = Ja(d), p = t0(d);
            o[$p] = "", s[$p] = "", a[$p] = "";
            for (const [y, g] of [ [ h.jumps, "JUMPS" ], [ h.systems, "SYSTEMS" ], [ h.planets, "SCANS" ], [ h.rare, "RARE FINDS" ], [ d.log.delivered || 0, "DELIVERIES" ], [ h.years, "YEARS ON EARTH" ] ]) {
                const k = f(o, "div", "");
                f(k, "b", y.toLocaleString("en-US")), f(k, "span", g);
            }
            const u = [ ...d.story.shown ].reverse().map(y => Gt[y].quest).find(y => y);
            for (const y of v0) {
                if (!K0(d, y) && !p[y]) continue;
                const g = f(s, "div", "", p[y] >= At ? "task done" : y === u ? "task new" : "task");
                f(g, "b", Cr[y][0]);
                const k = f(g, "span", "", "pips");
                for (let z = 0; z < At; z++) f(k, "i", "", z < p[y] ? "on" : "");
                if (f(g, "em", p[y] >= At ? "done" : p[y] + " of " + At), f(g, "small", Cr[y][1]),
                y === "shards") {
                    const z = f(g, "small", "", "kinds"), F = p[y] < At ? Wn(d) : {};
                    for (const I of Ns) f(z, "span", I + (d.story.shards[I] ? "" : F[I] ? ` · ${F[I].ref.name}, ${Qt(F[I].far)}` : " · none near"), d.story.shards[I] ? "on" : "");
                }
            }
            s.firstChild ? f(s, "p", "Finish all three before you land on Earth.", "none") : f(s, "p", "Nothing has been asked of you yet.", "none"),
            i[$p] = "", l[$p] = "";
            const m = (y, g, k) => {
                const z = f(y, "li", g);
                return f(z, "small", k), z;
            }, b = (y, g) => m(l, y, g), v = d[$w], x = Math.min(Hs, Object.keys(d.log.bases).length);
            Object.keys(y0).forEach((y, g) => {
                const k = d.ship.up[g], z = y0[y][k], F = f(m(i, Qn[g].name, Qn[g].what + ": " + (g === 1 ? Math.round(Q0(d) * 10) / 10 + " ly" : g === 4 ? J0(d) + " units" : k ? Math.round(Math.abs(z - 1) * 100) + "% better" : "as built")), "span", "", "pips");
                for (let I = 0; I < 3; I++) f(F, "i", "", I < k ? "on" : "");
            }), b("Galaxy seed: " + d.seed, d.seed === ci ? "the classic galaxy · share the number to fly the same stars" : "share the number to fly the same stars · copy it from the menu"),
            b("Ship: " + vsShip().name + " (" + vsShip().role + ")", vsShipLine(vsShipClass)),
            b("Hold " + Z0(d) + " / " + J0(d), d.cargo.map((y, g) => y.n ? y.n + " " + X0[g].name + ", carried " + Qt(Math.hypot(y.x - v.x, y.y - v.y)) : "").filter(y => y).join(" · ") || "empty"),
            b("Scans to sell: " + (d.data.common + d.data.rare), "worth " + to(d) + " cr at a station"),
            (d.log.slings || []).length && b("Wormhole slingshots: " + d.log.slings.length, "longest " + Math.max(...d.log.slings.map(y => y.d)) + " ly · logged on the galaxy map"),
            d.job && b("Package for " + jt(d.seed, d.job.to).name, "pays " + d.job.pay + " cr when you dock there"),
            x && b("Bases: " + x, "+" + vsBasePay(d.log.bases, Hs) + " cr a jump · " + vsBaseMix(d.log.bases, Hs));
            for (const [y, g] of u1(d)) {
                const k = f(a, "li", y);
                const beat = Gt.findIndex(entry => entry.text === y);
                const year = d.log.transmissions[beat];
                const when = year == null ? "" : "Earth +" + year + " yr · ";
                f(k, "small", when + (typeof g == "number" ? Qt(g) + " from Sol" : g));
            }
            a.firstChild || f(a, "li", "No messages yet.", "none"), r[$p] = "";
            for (const y of v0) for (let g = 0; g < Math.min(At, p[y]); g++) f(r, "li", Ta[y][g]);
            r.firstChild || f(r, "li", "Nothing yet.", "none"), c[$p] = "";
            for (const y of d.story.log) {
                const g = Zn.find(k => k[0] === y);
                g && f(c, "li", g[1]);
            }
            c.firstChild || f(c, "li", "Nothing yet.", "none"), vsJournal(n, d), n.hidden = !1;
        },
        close() {
            n.hidden = !0;
        }
    };
}
