/**
 * Voidstruck module: next/src/audio/sfx
 * Part: sfx (inner scope, inside the game closure)
 * Procedural sound effects.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Mt(), Ht();

var xr = .03;

function Ih(e, t, n, o) {
    const s = () => e.currentTime, a = (_, Z) => {
        const de = e.createGain();
        return de.gain.value = _, de[$u](Z || t), de;
    }, r = (_, Z = .5) => {
        const de = e.createBiquadFilter();
        return de.type = "lowpass", de[$v].value = _, de.Q.value = Z, de;
    }, c = new Map, i = (_, Z, de = .12) => {
        const C = c.get(_);
        (C === void 0 || Math.abs(C - Z) > Math.abs(Z) * .01 + 1e-4) && (c.set(_, Z), _[$k](Z, s(), de));
    };
    function l(_, Z, de) {
        const C = e.createBufferSource(), se = e.createBiquadFilter(), ie = a(0);
        return C.buffer = o, C.loop = !0, se.type = _, se[$v].value = Z, se.Q.value = de,
        C[$u](se), se[$u](ie), C.start(), {
            f: se,
            g: ie
        };
    }
    function f(_, Z, de) {
        const C = e[$q](), se = r(de), ie = a(0);
        return C.type = _, C[$v].value = Z, C[$u](se), se[$u](ie), C.start(), {
            o: C,
            f: se,
            g: ie
        };
    }
    const d = l("lowpass", 160, .6), h = l("lowpass", 70, .5), p = f("triangle", 55, 300), u = a(.6, n);
    p.g[$u](u);
    const m = l("bandpass", 400, .5);
    m.g[$u](n);
    const b = (_, Z) => {
        const de = e[$q](), C = e.createGain();
        return de[$v].value = _, C.gain.value = 0, de[$u](C), C[$u](Z), de.start(), {
            o: de,
            g: C
        };
    }, v = {
        rumble: l("lowpass", 100, .5),
        ring: l("bandpass", 160, 9),
        sub: f("sine", 45, 200)
    }, x = {
        roar: l("bandpass", 180, .6),
        d1: f("sine", 55, 300),
        d2: f("sine", 110.4, 400),
        d3: f("triangle", 220.9, 500),
        f1: l("bandpass", 420, 12),
        f2: l("bandpass", 840, 12)
    };
    x.swell = b(.5, x.d3.g.gain);
    for (const _ of [ x.d2, x.d3, x.f1, x.f2 ]) _.g[$u](a(.7, n));
    const y = l("bandpass", 900, 3), g = b(17, y.g.gain), k = [ f("sine", 880, 3e3), f("sine", 1321, 3e3) ];
    for (const _ of k) _.g[$u](a(.6, n));
    function z(_, Z, de, C, {type: se = "sine", delay: ie = 0, wet: me = .35, attack: be = .03, cutoff: L = 1600} = {}) {
        const R = s() + xr + ie, V = r(L), N = a(0);
        for (const U of [ -5, 5 ]) {
            const $ = e[$q]();
            $.type = se, $.detune.value = U, $[$v][$j](_, R), Z !== _ && $[$v][$b](Math.max(1, Z), R + de),
            $[$u](V), $.start(R), $.stop(R + de + .1);
        }
        N.gain[$j](0, R), N.gain[$g](C * .5, R + be), N.gain[$b](4e-4, R + de), V[$u](N),
        me && N[$u](a(me, n));
    }
    function F(_, Z, de, C = 0) {
        const se = s() + xr + C, ie = a(0), me = a(.8, n);
        for (const [be, L] of [ [ 1, 1 ], [ 2.76, .18 ], [ 5.4, .05 ] ]) {
            const R = e[$q](), V = e.createGain();
            R.type = "sine", R[$v].value = _ * be, V.gain.value = L, R[$u](V), V[$u](ie), R.start(se),
            R.stop(se + Z + .1);
        }
        ie.gain[$j](0, se), ie.gain[$g](de, se + .008), ie.gain[$b](4e-4, se + Z), ie[$u](me);
    }
    function I(_, Z, de, C, se, {delay: ie = 0, wet: me = .4, attack: be = .04} = {}) {
        const L = s() + xr + ie, R = e.createBufferSource(), V = e.createBiquadFilter(), N = a(0);
        R.buffer = o, R.loop = !0, V.type = _, V.Q.value = .5, V[$v][$j](Z, L), V[$v][$b](Math.max(20, de), L + C),
        N.gain[$j](0, L), N.gain[$g](se, L + be), N.gain[$b](4e-4, L + C), R[$u](V), V[$u](N),
        me && N[$u](a(me, n)), R.start(L, Math.random()), R.stop(L + C + .1);
    }
    const S = (_, Z, de, C) => _.forEach((se, ie) => F(se, Z, de, ie * C)), w = {
        type: "triangle",
        cutoff: 700
    }, O = {
        click: () => z(520, 470, .09, .07, {
            wet: .15,
            attack: .008,
            cutoff: 1200
        }),
        cruiseOn: () => {
            z(80, 240, 1.2, .16, {
                wet: .6,
                attack: .2
            }), I("bandpass", 250, 1100, 1.1, .05, {
                attack: .3
            });
        },
        cruiseOff: () => {
            z(230, 75, 1, .14, {
                wet: .5,
                attack: .05
            }), I("bandpass", 1e3, 220, .8, .04);
        },
        cruiseDenied: () => z(150, 118, .3, .13, w),
        assistOn: () => S([ 392, 587 ], .5, .06, .09),
        assistOff: () => S([ 587, 392 ], .5, .06, .09),
        scoopOn: () => I("bandpass", 180, 620, .9, .16, {
            attack: .2,
            wet: .5
        }),
        scoopOff: () => I("bandpass", 560, 160, .8, .11),
        wormNear: () => {
            z(520, 520, .32, .12, {
                ...w,
                cutoff: 1600
            }), z(520, 520, .32, .12, {
                ...w,
                cutoff: 1600,
                delay: .16
            }), z(620, 620, .32, .12, {
                ...w,
                cutoff: 1600,
                delay: .32
            });
        },
        heatWarn: () => {
            z(330, 330, .5, .14, {
                ...w,
                cutoff: 900
            }), z(330, 330, .5, .14, {
                ...w,
                cutoff: 900,
                delay: .24
            });
        },
        shot: () => {
            z(170, 52, .26, .26, {
                attack: .004,
                cutoff: 420,
                wet: .25
            }), I("lowpass", 700, 180, .1, .05, {
                attack: .003,
                wet: .1
            });
        },
        raiderShot: () => z(120, 44, .3, .16, {
            attack: .006,
            cutoff: 320,
            wet: .4
        }),
        raiderHit: () => I("lowpass", 900, 200, .18, .1, {
            attack: .005
        }),
        raiderDown: () => {
            E(60, 1, .35), I("lowpass", 1200, 50, 1.4, .3, {
                attack: .01,
                wet: .8
            });
        },
        salvage: () => O.scanDone(),
        hullHit: () => {
            I("lowpass", 520, 90, .5, .2, {
                attack: .01
            }), z(95, 42, .45, .3, {
                attack: .01,
                cutoff: 400
            });
        },
        skim: () => I("lowpass", 340, 120, .6, .3),
        scanStart: () => F(880, .3, .03),
        scanAbort: () => z(440, 330, .25, .07, {
            cutoff: 1e3
        }),
        jumpCharge: () => z(110, 165, .6, .12, {
            attack: .1,
            wet: .5
        }),
        jumpCancel: () => z(220, 70, .7, .14, w),
        tow: () => S([ 523, 440, 349, 262 ], 1, .07, .18)
    }, E = (_, Z, de, C = 0) => z(_ * 1.8, _ * .6, Z, de, {
        attack: .012,
        cutoff: 260,
        wet: .3,
        delay: C
    }), T = (_, Z, de, C) => {
        z(_, Z, de, .5, {
            type: "sawtooth",
            cutoff: 170,
            attack: C,
            wet: .15
        }), z(_ * .5, Z * .5, de, .6, {
            cutoff: 120,
            attack: C,
            wet: 0
        }), I("lowpass", _ * 1.6, Z * 1.6, de, .75, {
            attack: C,
            wet: .2
        });
    }, Q = (_, Z, de, C, se) => I("bandpass", _, Z, de, C, {
        attack: de * .3,
        wet: .7,
        ...se
    }), J = (_, Z, de, C) => z(_, _, Z, de, {
        attack: C,
        wet: .9,
        cutoff: 1e3
    });
    Object.assign(O, {
        jumpDenied: () => {
            E(70, .3, .3), E(62, .35, .3, .2);
        },
        overheat: () => [ 0, 1, 2, 3 ].forEach(_ => E(90, .35, .36, _ * .18)),
        destroyed: () => {
            E(50, 2.2, .7), I("lowpass", 1e3, 40, 2.6, .4, {
                attack: .02,
                wet: .9
            });
        },
        scanDone: () => {
            Q(400, 1600, .9, .08), J(196, 1.6, .08, .4), J(294, 1.6, .06, .5);
        },
        rareFind: () => {
            Q(400, 2200, 1.4, .1), [ 196, 294, 392, 494 ].forEach((_, Z) => J(_, 2.4, .06, .5 + Z * .15));
        },
        jumpGo: () => {
            E(45, 1.8, .6), I("lowpass", 1800, 60, 2.4, .32, {
                attack: .03,
                wet: .9
            });
        },
        arrive: () => {
            Q(120, 900, 1, .16), E(40, 1, .4), J(196, 2.6, .07, .6), J(294, 2.6, .05, .8);
        },
        wormArrive: () => {
            Q(120, 900, 1, .16), E(40, 1, .4), J(196, 2.6, .07, .6), J(294, 2.6, .05, .8);
        },
        reachedSol: () => [ 131, 196, 262, 330, 392 ].forEach((_, Z) => J(_, 5, .07, 1 + Z * .4))
    }), Object.assign(O, {
        landed: () => {
            I("lowpass", 520, 70, 1.9, .3, {
                attack: .08,
                wet: .5
            }), z(820, 150, 1.9, .075, {
                type: "triangle",
                cutoff: 2600,
                wet: .5,
                attack: .08
            }), z(1230, 225, 1.9, .03, {
                type: "sawtooth",
                cutoff: 1800,
                wet: .5,
                attack: .08
            }), T(112, 50, 2.3, .1);
        },
        liftoff: () => {
            I("lowpass", 70, 520, 1.9, .3, {
                attack: 1.1,
                wet: .5
            }), z(150, 820, 1.9, .075, {
                type: "triangle",
                cutoff: 2600,
                wet: .5,
                attack: .9
            }), z(225, 1230, 1.9, .03, {
                type: "sawtooth",
                cutoff: 1800,
                wet: .5,
                attack: 1.2
            }), T(50, 112, 2.3, .9), E(48, 1, .3, .05);
        },
        stepOut: () => {
            I("bandpass", 1800, 500, .5, .08, {
                attack: .02
            }), E(80, .3, .25, .14);
        },
        board: () => {
            E(80, .3, .25), I("bandpass", 500, 1800, .5, .07, {
                delay: .12,
                attack: .1
            });
        },
        mined: () => {
            E(70, .4, .35), S([ 523.3, 784 ], .9, .05, .09);
        },
        base: () => {
            E(55, .6, .4), I("bandpass", 700, 2200, .7, .06, {
                delay: .1
            }), S([ 329.6, 493.9 ], 1.4, .05, .2);
        },
        holeScanned: () => {
            E(36, 2.6, .6), J(55, 3, .1, .6), Q(2e3, 150, 2.4, .08), F(1568, 2.5, .03, .8);
        },
        questStart: () => {
            J(196, 2.4, .06, .3), S([ 392, 523.3, 659.3 ], 1.6, .05, .16);
        },
        questDone: () => {
            [ 261.6, 329.6, 392, 523.3 ].forEach((_, Z) => J(_, 3.4, .05, .3 + Z * .1)), [ 784, 1046.5, 1318.5 ].forEach((_, Z) => F(_, 2.6, .045, .5 + Z * .14));
        }
    }), Object.assign(O, {
        menuOpen: () => z(220, 165, .18, .13, w),
        menuClose: () => z(165, 220, .18, .13, w),
        dock: () => {
            E(55, .6, .4, .1), S([ 196, 147 ], 1.2, .07, .22);
        },
        undock: () => {
            S([ 147, 196 ], 1.2, .07, .22), E(55, .5, .3, .3);
        },
        incoming: () => {
            J(523.25, 1.9, .06, .25), J(783.99, 1.9, .05, .3), F(1046.5, 1.7, .03, .38);
        },
        shard: () => {
            E(40, 3.2, .7), [ 98, 146.8, 196, 293.7, 392, 587.3 ].forEach((_, Z) => J(_, 5.2, .05, .6 + Z * .08)),
            [ 1174.7, 1568, 2349.3 ].forEach((_, Z) => F(_, 4.6, .032, .7 + Z * .3)), Q(6e3, 400, 3, .09, {
                delay: .9
            });
        },
        mapOpen: () => z(180, 300, .3, .15, {
            cutoff: 700,
            wet: .35,
            attack: .04
        }),
        mapClose: () => z(300, 180, .3, .15, {
            cutoff: 700,
            wet: .35,
            attack: .04
        })
    });
    let K = 0;
    return {
        names: Object.keys(O),
        event(_) {
            const Z = O[_];
            Z && Z();
        },
        update(_, Z, de, C) {
            const se = _.ship, ie = de && _.mode === "flight" ? 1 : 0, me = _.descent && _.descent.foot, be = (de && _.mode !== "transit" ? 1 : 0) * (se.cruiseOn ? 0 : C) * (me ? .55 : 1);
            i(d.g.gain, be * (me ? .3 : .16) + (de ? vsWeather(_)*.075 : 0)), i(d.f[$v], (me ? 420 : 130) + be * 110), i(h.g.gain, be * .5),
            i(h.f[$v], 60 + be * 35);
            const L = ie * se.cruise, R = Math.min(1, Math.hypot(se.vx, se.vy) / 900);
            i(v.rumble.g.gain, L * .6), i(v.ring.g.gain, L * .5), i(v.ring.f[$v], 130 + R * 210, .5),
            i(v.sub.g.gain, L * .2), i(v.sub.o[$v], 42 + R * 10, .4);
            const V = ie * (_.near.scooping ? .35 + _.near.scoop * .65 : 0), N = _.near.scoop;
            i(x.roar.g.gain, V * .1), i(x.roar.f[$v], 150 + N * 220), i(x.d1.g.gain, V * .2, .5),
            i(x.d2.g.gain, V * .08, .5), i(x.d3.g.gain, V * .035, .5), i(x.swell.g.gain, V * .03),
            i(x.f1.g.gain, V * .2, .5), i(x.f2.g.gain, V * .13, .5), i(x.f1.f[$v], 380 + N * 120, .6),
            i(x.f2.f[$v], 760 + N * 260, .6);
            const U = de ? _.descent : null, $ = U && (U.foot || U);
            i(y.g.gain, U && U.foot && U.foot.mine > 1 ? .07 : 0, .05), i(g.g.gain, U && U.foot && U.foot.mine > 1 ? .05 : 0, .05);
            const ne = U ? hn(_, U) : null, ce = ne ? Math.abs(ne[0] - $.x) : 0, pe = ne ? Math.max(0, 1 - Math.hypot(Math.min(ce, Ve - ce), ne[1] - $.z) / 260) : 0;
            for (const q of k) i(q.g.gain, pe * pe * .04, .4);
            if (ie && se.heat >= .8) {
                if (K -= Z, K <= 0) {
                    K = Math.max(.22, .9 - (se.heat - .8) * 2);
                    const q = se.heat >= 1 ? 370 : 311;
                    z(q, q, .3, .1, {
                        type: "triangle",
                        cutoff: 800,
                        wet: .2,
                        attack: .015
                    });
                }
            } else K = 0;
            const ke = de && _.jump.phase === "charging" ? _.jump.t * Ze / qn : 0;
            i(p.g.gain, ke > 0 ? .04 + ke * .1 : 0, .08), i(p.o[$v], 50 + ke * ke * 230, .08),
            i(p.f[$v], 220 + ke * 1300, .08);
            const A = de && _.mode === "transit" ? 1 : 0;
            i(m.g.gain, A * .13, .3), i(m.f[$v], 300 + A * 500 * (.5 + .5 * Math.sin(s() * 2)), .3);
        }
    };
}
