/**
 * Voidstruck module: next/src/render/space
 * Part: renderer (inner scope, inside the game closure)
 * 2D space renderer: starfield, nebula, suns, rings, planets and their texture bakes, ship designs and ship bake, raiders, particles and shapes, plus the space camera and the per-frame space renderer (ih).
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Mt(), It();

// CPU twin of ground() in render/surface/shaders: a cubic B-spline of the baked
// elevation (alpha) plus land-masked detail (blue) tiled P0 times, wrapping in U
// and mirroring in V like the GPU sampler. Collisions and landing (xt), props,
// cities and shard sites all read terrain through this, so they match the mesh.
function vsTerrainSampler(st, vt, sea, we = xs, Re = ws) {
    const et = (nt, Me, Tt) => {
        Me -= Math.floor(Me), Tt -= 2 * Math.floor(Tt / 2), Tt > 1 && (Tt = 2 - Tt);
        const Yt = Me * we - .5, We = Math.min(Re - 1, Math.max(0, Tt * Re - .5)), Ae = Math.floor(Yt), Le = Math.floor(We), _e = Yt - Ae, Ce = We - Le, kt = (Ae + we) % we, Ct = (Ae + 1) % we, C0 = Le * we, D0 = Math.min(Re - 1, Le + 1) * we;
        return (nt[C0 + kt] * (1 - _e) + nt[C0 + Ct] * _e) * (1 - Ce) + (nt[D0 + kt] * (1 - _e) + nt[D0 + Ct] * _e) * Ce;
    }, Pt = (nt, Me) => (Me === 0 ? (1 - nt) ** 3 : Me === 1 ? 4 - 6 * nt * nt + 3 * nt ** 3 : Me === 2 ? 1 + 3 * nt + 3 * nt * nt - 3 * nt ** 3 : nt ** 3) / 6, z0 = (nt, Me) => {
        nt -= Math.floor(nt), Me -= 2 * Math.floor(Me / 2), Me > 1 && (Me = 2 - Me);
        const Tt = nt * we - .5, Yt = Me * Re - .5, We = Math.floor(Tt), Ae = Math.floor(Yt), Le = Tt - We, _e = Yt - Ae;
        let Ce = 0;
        for (let kt = 0; kt < 4; kt++) {
            const Ct = Math.min(Re - 1, Math.max(0, Ae - 1 + kt)) * we, C0 = Pt(_e, kt);
            for (let D0 = 0; D0 < 4; D0++) Ce += st[Ct + (We - 1 + D0 + we) % we] * Pt(Le, D0) * C0;
        }
        return Ce;
    }, Nt = (nt, Me) => {
        const Tt = z0(nt, Me), Yt = Math.min(1, Math.max(0, (Tt - sea) / Nn)), We = Yt * Yt * (3 - 2 * Yt);
        return Math.max(sea, Tt + (et(vt, nt * P0, Me * P0) - .5) * Gs * We);
    };
    return Nt.sea = sea, Nt;
}

var Wt = "rgba16float", os = "rgba8unorm", Kc = "rgba16float", Xc = e => {
    const t = e >> 10 & 31, n = e & 1023;
    return (e & 32768 ? -1 : 1) * (t ? Math.pow(2, t - 15) * (1 + n / 1024) : n / 1024 * Math.pow(2, -14));
}, zo = 8, _o = zo, Jc = 1024, jo = 1024, sh = 2.5, nh = .6, oh = .036, ah = 20, Zc = .028, Os = {
    color: {
        srcFactor: "one",
        dstFactor: "one-minus-src-alpha"
    },
    alpha: {
        srcFactor: "one",
        dstFactor: "one-minus-src-alpha"
    }
}, Qc = 3, rh = [ [ 1.7, 1.25, .5 ], [ .5, 1.4, 1.7 ], [ .6, 1.6, .7 ], [ 1.7, .6, 1.1 ] ];

async function ih(e) {
    const {device: t} = e, n = GPUBufferUsage, o = GPUTextureUsage;
    function s(fe, we) {
        const Re = t.createShaderModule({
            label: fe,
            code: we
        });
        return Re.getCompilationInfo().then(Ne => {
            for (const $e of Ne.messages) $e.type === "error" && console.error(`shader ${fe}:${$e.lineNum}: ${$e.message}`);
        }), Re;
    }
    const a = t.createBindGroupLayout({
        entries: [ {
            binding: 0,
            visibility: Qc,
            buffer: {}
        } ]
    });
    function r(fe, we, Re, Ne, $e, Be) {
        const yt = s(fe, we);
        return vsPipe(t, {
            label: fe,
            layout: t.createPipelineLayout({
                bindGroupLayouts: Re ? [ a, Re ] : [ a ]
            }),
            vertex: {
                module: yt,
                entryPoint: "vs",
                buffers: Be || []
            },
            fragment: {
                module: yt,
                entryPoint: "fs",
                targets: [ {
                    format: Ne,
                    blend: $e
                } ]
            }
        }, [ yt ]);
    }
    const c = fe => t.createBuffer({
        size: fe * 4,
        usage: n.UNIFORM | n.COPY_DST
    }), i = fe => t.createBindGroupLayout({
        entries: fe.map((we, Re) => ({
            binding: Re,
            visibility: Qc,
            ...we
        }))
    }), l = (fe, we) => t.createBindGroup({
        layout: fe,
        entries: we.map((Re, Ne) => ({
            binding: Ne,
            resource: Re
        }))
    }), f = new Float32Array(xc), d = c(xc), h = l(a, [ {
        buffer: d
    } ]), p = new Float32Array(wc * Mc), u = c(p.length), m = new Float32Array(gc * Za), b = c(m.length), v = new Float32Array(wo * kc), x = c(v.length), y = new Float32Array(8), g = c(8), k = new Float32Array(nr * Ms), z = c(k.length), F = new Float32Array(jo * ko), I = t.createBuffer({
        size: F.byteLength,
        usage: n.VERTEX | n.COPY_DST
    }), S = 10, w = new Float32Array(jo * S);
    let O = 0, E = 0;
    const T = t.createSampler({
        magFilter: "linear",
        minFilter: "linear"
    }), Q = t.createSampler({
        magFilter: "linear",
        minFilter: "linear",
        addressModeU: "repeat"
    }), J = t.createSampler({
        magFilter: "linear",
        minFilter: "linear",
        addressModeU: "repeat",
        addressModeV: "repeat"
    }), K = t.createSampler({}), _ = t.createTexture({
        size: [ Jc, Jc ],
        format: os,
        usage: o.RENDER_ATTACHMENT | o.TEXTURE_BINDING
    }), Z = t.createTexture({
        size: [ xs, ws, zo + 1 ],
        format: Kc,
        usage: o.RENDER_ATTACHMENT | o.TEXTURE_BINDING | o.COPY_SRC
    }), de = [];
    for (let fe = 0; fe <= zo; fe++) de.push(Z.createView({
        dimension: "2d",
        baseArrayLayer: fe,
        arrayLayerCount: 1
    }));
    const C = t.createTexture({
        size: [ M0, M0 ],
        format: os,
        usage: o.COPY_DST | o.TEXTURE_BINDING
    }), se = new Uint8Array(M0 * M0 * 4), ie = {
        texture: {}
    }, me = {
        sampler: {}
    }, be = {
        buffer: {}
    }, L = i([ ie, me ]), R = i([ be ]), V = i([ be, {
        texture: {
            viewDimension: "2d-array"
        }
    }, ie, me, me ]), [N, U, $, ne, ce, pe, ke, A, q] = await Promise.all([ r("nebulaBake", id, null, os), r("surfaceBake", Z1, R, Kc), r("background", ld, L, Wt), r("sun", W1, R, Wt, Os), r("ring", J1, R, Wt, Os), r("planet", X1, V, Wt, Os), r("particles", cd, null, Wt, Os, [ {
        arrayStride: ko * 4,
        stepMode: "instance",
        attributes: [ {
            shaderLocation: 0,
            offset: 0,
            format: "float32x4"
        }, {
            shaderLocation: 1,
            offset: 16,
            format: "float32x4"
        } ]
    } ]), r("descent", rd, V, Wt), Kd(t, a, V, Wt) ]), B = new Float32Array(Ac), H = c(Ac), ue = t.createSampler({
        magFilter: "linear",
        minFilter: "linear",
        addressModeU: "repeat",
        addressModeV: "mirror-repeat"
    }), ge = i([ ie, ie, me ]), [X, ee, Ee] = await Promise.all([ r("shapes", vd, R, Wt, Os), r("warp", bd, null, Wt), r("composite", yd, ge, e.format) ]);
    function ae(fe, we) {
        const Re = s(fe, we);
        return vsPipe(t, {
            label: fe,
            layout: "auto",
            vertex: {
                module: Re,
                entryPoint: "vs"
            },
            fragment: {
                module: Re,
                entryPoint: "fs",
                targets: [ {
                    format: Wt
                } ]
            }
        }, [ Re ]);
    }
    const [Oe, he] = await Promise.all([ ae("bright", pd), ae("blur", md) ]), W = c(4), D = c(4);
    t.queue.writeBuffer(W, 0, new Float32Array([ 1, 0, 0, 0 ])), t.queue.writeBuffer(D, 0, new Float32Array([ 0, 1, 0, 0 ]));
    const j = l(L, [ _.createView(), J ]), Y = l(R, [ {
        buffer: u
    } ]), te = l(R, [ {
        buffer: x
    } ]), ye = l(R, [ {
        buffer: g
    } ]), Se = l(R, [ {
        buffer: z
    } ]), ve = l(V, [ {
        buffer: H
    }, Z.createView({
        dimension: "2d-array"
    }), C.createView(), ue, K ]), Ie = l(V, [ {
        buffer: b
    }, Z.createView({
        dimension: "2d-array"
    }), C.createView(), Q, K ]), re = t.createBuffer({
        size: 16e3 * 4,
        usage: n.VERTEX | n.COPY_DST
    });
    let le = -1, xe = 0;
    function De(fe, we) {
        const Re = Hc(Ts[fe], Zc, we);
        t.queue.writeBuffer(re, 0, Re), xe = Re.length / 5, St = -1;
    }
    const tt = Math.log2(gs) + 1, Fe = t.createTexture({
        size: [ gs, gs ],
        mipLevelCount: tt,
        format: os,
        usage: o.RENDER_ATTACHMENT | o.TEXTURE_BINDING
    }), lt = t.createTexture({
        size: [ gs, gs ],
        sampleCount: 4,
        format: os,
        usage: o.RENDER_ATTACHMENT
    }), pt = [];
    for (let fe = 0; fe < tt; fe++) pt.push(Fe.createView({
        baseMipLevel: fe,
        mipLevelCount: 1
    }));
    const ct = [ {
        arrayStride: 20,
        attributes: [ {
            shaderLocation: 0,
            offset: 0,
            format: "float32x2"
        }, {
            shaderLocation: 1,
            offset: 8,
            format: "float32x3"
        } ]
    } ], ht = s("shipBake", fd), P = s("halve", dd), [Pe, Te] = await Promise.all([ vsPipe(t, {
        label: "shipBake",
        layout: "auto",
        vertex: {
            module: ht,
            entryPoint: "vs",
            buffers: ct
        },
        fragment: {
            module: ht,
            entryPoint: "fs",
            targets: [ {
                format: os
            } ]
        },
        multisample: {
            count: 4
        }
    }, [ ht ]), vsPipe(t, {
        label: "halve",
        layout: "auto",
        vertex: {
            module: P,
            entryPoint: "vs"
        },
        fragment: {
            module: P,
            entryPoint: "fs",
            targets: [ {
                format: os
            } ]
        }
    }, [ P ]) ]), je = pt.slice(0, -1).map(fe => l(Te.getBindGroupLayout(0), [ fe, T ])), ot = t.createSampler({
        magFilter: "linear",
        minFilter: "linear",
        mipmapFilter: "linear"
    }), ft = await r("shipSprite", ud, L, Wt, Os), at = l(L, [ Fe.createView(), ot ]), Ge = 8, qe = new Float32Array(Ge * 4), dt = Oo.map(() => 0), it = Oo.map(() => 0), rt = t.createBuffer({
        size: qe.byteLength,
        usage: n.VERTEX | n.COPY_DST
    }), Qe = await r("raiderSprite", hd, L, Wt, Os, [ {
        arrayStride: 16,
        stepMode: "instance",
        attributes: [ {
            shaderLocation: 0,
            offset: 0,
            format: "float32x4"
        } ]
    } ]);
    let ze = null;
    const wt = () => Oo.map(fe => {
        const we = Hc(fe, Zc), Re = t.createBuffer({
            size: we.byteLength,
            usage: n.VERTEX | n.COPY_DST
        });
        t.queue.writeBuffer(Re, 0, we);
        const Ne = t.createTexture({
            size: [ gs, gs ],
            mipLevelCount: tt,
            format: os,
            usage: o.RENDER_ATTACHMENT | o.TEXTURE_BINDING
        }), $e = [];
        for (let He = 0; He < tt; He++) $e.push(Ne.createView({
            baseMipLevel: He,
            mipLevelCount: 1
        }));
        const Be = t.createCommandEncoder(), yt = Be.beginRenderPass({
            colorAttachments: [ {
                view: lt.createView(),
                resolveTarget: $e[0],
                loadOp: "clear",
                storeOp: "discard",
                clearValue: {
                    r: 0,
                    g: 0,
                    b: 0,
                    a: 0
                }
            } ]
        });
        yt.setPipeline(Pe), yt.setVertexBuffer(0, Re), yt.draw(we.length / 5), yt.end();
        for (let He = 1; He < tt; He++) fs(Be, $e[He], Te, [ l(Te.getBindGroupLayout(0), [ $e[He - 1], T ]) ]);
        return t.queue.submit([ Be.finish() ]), l(L, [ Ne.createView(), ot ]);
    });
    let St = -1;
    function zs(fe) {
        St = fe;
        const we = t.createCommandEncoder(), Re = we.beginRenderPass({
            colorAttachments: [ {
                view: lt.createView(),
                resolveTarget: pt[0],
                loadOp: "clear",
                storeOp: "discard",
                clearValue: {
                    r: 0,
                    g: 0,
                    b: 0,
                    a: 0
                }
            } ]
        });
        Re.setPipeline(Pe), Re.setVertexBuffer(0, re), Re.draw(xe), Re.end();
        for (let Ne = 1; Ne < tt; Ne++) fs(we, pt[Ne], Te, [ je[Ne - 1] ]);
        t.queue.submit([ we.finish() ]);
    }
    let T0, e0, N0, cs, en, If, zf, Dn = 0, On = 0, _r, jr, Br, _f = "";
    function vu() {
        const fe = e.width + "x" + e.height;
        if (_f === fe) return;
        _f = fe, Dn = Math.max(2, e.width), On = Math.max(2, e.height);
        for (const $e of [ _r, jr, Br ]) $e && $e.destroy();
        const we = Math.max(1, Dn >> 2), Re = Math.max(1, On >> 2), Ne = o.RENDER_ATTACHMENT | o.TEXTURE_BINDING;
        _r = t.createTexture({
            size: [ Dn, On ],
            format: Wt,
            usage: Ne
        }), jr = t.createTexture({
            size: [ we, Re ],
            format: Wt,
            usage: Ne
        }), Br = t.createTexture({
            size: [ we, Re ],
            format: Wt,
            usage: Ne
        }), T0 = _r.createView(), e0 = jr.createView(), N0 = Br.createView(), cs = l(Oe.getBindGroupLayout(0), [ T0, T ]),
        en = l(he.getBindGroupLayout(0), [ e0, T, {
            buffer: W
        } ]), If = l(he.getBindGroupLayout(0), [ N0, T, {
            buffer: D
        } ]), zf = l(ge, [ T0, e0, T ]);
    }
    const tn = {
        colorAttachments: [ {
            view: null,
            loadOp: "clear",
            storeOp: "store",
            clearValue: {
                r: 0,
                g: 0,
                b: 0,
                a: 1
            }
        } ]
    };
    function fs(fe, we, Re, Ne) {
        tn.colorAttachments[0].view = we;
        const $e = fe.beginRenderPass(tn);
        $e.setPipeline(Re);
        for (let Be = 0; Be < Ne.length; Be++) $e.setBindGroup(Be, Ne[Be]);
        $e.draw(3), $e.end();
    }
    let thrust = 0;
    let adaptation = 1;
    let Lt = null, sn = [], $o = [], Ln = 0, _s = 0, R0 = 0, r0 = null, ds = 0, jf = 0;
    const Dt = {
        x: 0,
        y: 0
    }, nn = {
        x: 0,
        y: 0
    }, Pn = {
        ship: 0
    };
    function Bf(fe, we) {
        const Re = {
            sys: fe,
            region: we,
            looks: fe.planets.map(Qd),
            moonLooks: [],
            queue: [ -1 ]
        };
        let Ne = zo;
        return fe.planets.forEach(($e, Be) => {
            Re.moonLooks.push($e.moons.map(yt => {
                const He = eh(yt);
                return He.row = Ne++, He;
            })), Re.queue.push(Be);
        }), Re.queue.push(-2), Re;
    }
    function Gf(fe) {
        const we = fe.queue.shift();
        if (we === -1) {
            f[10] = fe.region.hue / 360, f[11] = ((fe.sys.ref.x * .137 + fe.sys.ref.y * .071) % 50 + 50) % 50,
            t.queue.writeBuffer(d, 0, f);
            const Re = t.createCommandEncoder();
            fs(Re, _.createView(), N, [ h ]), t.queue.submit([ Re.finish() ]);
        } else if (we === -2) {
            fe.looks.forEach((Re, Ne) => Wc(se, M0, Ne, Re.colors));
            for (const Re of fe.moonLooks) for (const Ne of Re) Wc(se, M0, Ne.row, Ne.colors);
            t.queue.writeTexture({
                texture: C
            }, se, {
                bytesPerRow: M0 * 4
            }, [ M0, M0 ]);
        } else Ff(we, fe.looks[we].bake);
    }
    const vsTerrainCache = new Map;
    function Ff(fe, we) {
        vsTerrainCache.delete(fe);
        y[0] = we.seed[0], y[1] = we.seed[1], y[2] = we.seed[2], y[3] = we.freq, y[4] = we.warp,
        y[5] = we.bands, y[6] = we.ridged, y[7] = we.turb, t.queue.writeBuffer(g, 0, y);
        const Re = t.createCommandEncoder();
        fs(Re, de[fe], U, [ h, ye ]), t.queue.submit([ Re.finish() ]);
    }
    return Ff(_o, {
        seed: [ 11, 47, 83 ],
        freq: 3.2,
        warp: .6,
        bands: 0,
        ridged: 0,
        turb: 2
    }), {
        designs: Ts,
        setShip(fe, we) {
            let Re = fe;
            for (let Ne = 0; Ne < 6; Ne++) Re = Re * 4 + we[Ne];
            Re !== le && (le = Re, Pn.ship = fe, De(fe, we));
        },
        prepare(fe, we) {
            r0 = Bf(fe, we);
        },
        setSystem(fe, we) {
            for ((!r0 || r0.sys.ref.id !== fe.ref.id || r0.sys.planets.length !== fe.planets.length) && (r0 = Bf(fe, we)); r0.queue.length; ) Gf(r0);
            vsTerrainCache.clear(), Lt = fe, sn = r0.looks, $o = r0.moonLooks, r0 = null, E = 0,
            w.fill(0);
        },
        surface: q,
        readTerrain(fe) {
            if (r0) return this.vsReadTerrainNow(fe);
            const we = fe.moon >= 0 ? _o : fe.planet;
            let Re = vsTerrainCache.get(we);
            if (Re) return vsTerrainCache.delete(we), vsTerrainCache.set(we, Re), Re;
            Re = this.vsReadTerrainNow(fe), vsTerrainCache.set(we, Re);
            for (const Ne of vsTerrainCache.keys()) {
                if (vsTerrainCache.size <= 4) break;
                vsTerrainCache.delete(Ne);
            }
            return Re.catch(() => {
                vsTerrainCache.get(we) === Re && vsTerrainCache.delete(we);
            }), Re;
        },
        prefetchTerrain(fe) {
            r0 || this.readTerrain(fe).catch(() => {});
        },
        async vsReadTerrainNow(fe) {
            const we = xs, Re = ws, Ne = fe.moon >= 0 ? _o : fe.planet, $e = fe.moon >= 0 ? 0 : sn[fe.planet].sea, Be = t.createBuffer({
                size: we * Re * 8,
                usage: n.COPY_DST | n.MAP_READ
            }), yt = t.createCommandEncoder();
            yt.copyTextureToBuffer({
                texture: Z,
                origin: [ 0, 0, Ne ]
            }, {
                buffer: Be,
                bytesPerRow: we * 8
            }, [ we, Re, 1 ]), t.queue.submit([ yt.finish() ]), await Be.mapAsync(GPUMapMode.READ);
            const He = new Uint16Array(Be.getMappedRange()), st = new Float32Array(we * Re), vt = new Float32Array(we * Re);
            for (let nt = 0; nt < st.length; nt++) st[nt] = Xc(He[nt * 4 + 3]), vt[nt] = Xc(He[nt * 4 + 2]);
            Be.unmap(), Be.destroy();
            return vsTerrainSampler(st, vt, $e);
        },
        event(fe, we, Re, Ne) {
            const $e = we.ship;
            if (fe === "jumpGo" || fe === "arrive" || fe === "wormArrive" || fe === "tow" || fe === "stranded" || fe === "thrown") ds = 1; else if (fe === "descend" || fe === "ascend") ds = .45; else if (fe === "scanDone") ds = Math.max(ds, .12); else if (fe === "destroyed") {
                ds = .85;
                for (let Be = 0; Be < 90; Be++) {
                    const yt = Math.random() * 6.283, He = 3 + Math.random() * 26;
                    this.emit(Re, Ne, Math.cos(yt) * He, Math.sin(yt) * He, .5 + Math.random() * .9, .5 + Math.random() * 1.1, 1.8, .6 + Math.random() * .6, .2);
                }
            } else if (fe === "raiderDown") {
                const Be = we.wrecks.at(-1);
                for (let yt = 0; yt < 50; yt++) {
                    const He = Math.random() * 6.283, st = 3 + Math.random() * 20;
                    this.emit(Be.x, Be.y, Be.vx + Math.cos(He) * st, Be.vy + Math.sin(He) * st, .4 + Math.random() * .7, .4 + Math.random() * .8, 1.9, .6 + Math.random() * .5, .2);
                }
            } else if (fe === "hullHit" || fe === "skim") {
                const Be = fe === "hullHit";
                for (let yt = 0; yt < (Be ? 14 : 8); yt++) {
                    const He = Math.random() * 6.283, st = 2 + Math.random() * 9;
                    this.emit($e.x, $e.y, $e.vx + Math.cos(He) * st, $e.vy + Math.sin(He) * st, .3 + Math.random() * .4, .25 + Math.random() * .3, Be ? 1.8 : .7, Be ? .5 : .85, Be ? .15 : 1.2);
                }
            }
        },
        emit(fe, we, Re, Ne, $e, Be, yt, He, st, vt = $e) {
            const et = O * S;
            O = (O + 1) % jo, w[et] = fe, w[et + 1] = we, w[et + 2] = Re, w[et + 3] = Ne, w[et + 4] = $e,
            w[et + 5] = vt, w[et + 6] = Be, w[et + 7] = yt, w[et + 8] = He, w[et + 9] = st;
        },
        update(fe, we, Re, Ne, $e) {
            const Be = fe.ship, yt = Ts[Pn.ship];
            thrust = Re;
            const plume = vsPlumes[Pn.ship];
            if (r0 && r0.queue.length && fe.jump.t > 6 && Gf(r0), fe.mode === "flight") {
                const He = Math.cos(Be.angle), st = Math.sin(Be.angle);
                if (!Be.cruiseOn && $e && ($e.strafe !== 0 || $e.thrust < 0)) {
                    const vt = $e.thrust < 0 ? He : st * $e.strafe, et = $e.thrust < 0 ? st : -He * $e.strafe;
                    this.emit(Be.x + vt * Ne * .5, Be.y + et * Ne * .5, Be.vx + vt * 7 + (Math.random() - .5) * 2, Be.vy + et * 7 + (Math.random() - .5) * 2, .18 + Math.random() * .12, Ne * .1, .8, 1, 1.4);
                }
                if (fe.near.scooping && Lt) {
                    const vt = Lt.stars[fe.near.kind === "star" ? fe.near.index : 0], et = mr[vt.type], Pt = vt.x - Be.x, z0 = vt.y - Be.y, Nt = Math.hypot(Pt, z0) || 1, nt = 2 + (fe.near.scoop * 5 | 0);
                    for (let Me = 0; Me < nt; Me++) {
                        const Tt = Ne * (3 + Math.random() * 14), Yt = (Math.random() - .5) * Ne * 7, We = Ne * (7 + Math.random() * 6), Ae = Be.x + Pt / Nt * Tt - z0 / Nt * Yt, Le = Be.y + z0 / Nt * Tt + Pt / Nt * Yt, _e = Math.hypot(Be.x - Ae, Be.y - Le) || 1;
                        this.emit(Ae, Le, Be.vx + (Be.x - Ae) / _e * We, Be.vy + (Be.y - Le) / _e * We, _e / We, Ne * (.16 + Math.random() * .2), et[0] * 1.9 + .3, et[1] * 1.9 + .3, et[2] * 1.9 + .3);
                    }
                }
            }
            for (const He of fe.shots) {
                const st = Math.hypot(He.vx, He.vy) || 1, vt = Ne * .15 / st;
                for (let et = 0; et < 10; et++) {
                    const Pt = (1 - et / 10) * (He.mine ? 1.7 : 2.1);
                    this.emit(He.x - He.vx * vt * et, He.y - He.vy * vt * et, He.vx, He.vy, .05, Ne * .14, He.mine ? 2.1 * Pt : 2.2 * Pt, He.mine ? 2.15 * Pt : .4 * Pt, He.mine ? 2.3 * Pt : .32 * Pt, .012);
                }
            }
            if (Re > 0) {
                const He = Math.cos(Be.angle), st = Math.sin(Be.angle), vt = e.quality === 0 ? 1 : Re > 1 ? 3 : 2;
                for (const et of yt.engines) for (let Pt = 0; Pt < vt; Pt++) {
                    const z0 = Be.x + (et[0] * He - et[1] * st) * Ne, Nt = Be.y + (et[0] * st + et[1] * He) * Ne, nt = (9 + Math.random() * 7) * Re, Me = (Math.random() - .5) * 2.5;
                    this.emit(z0, Nt, Be.vx - He * nt - st * Me, Be.vy - st * nt + He * Me, .25 + Math.random() * .3, Ne * (.16 + Math.random() * .1) * (Re > 1 ? 1.3 : 1), plume[0], plume[1] + Math.random() * .18, plume[2]);
                }
            }
            E = 0;
            for (let He = 0; He < jo; He++) {
                const st = He * S;
                if (w[st + 4] <= 0) continue;
                w[st + 4] -= we, w[st] += w[st + 2] * we, w[st + 1] += w[st + 3] * we;
                const vt = Math.min(1, Math.max(0, w[st + 4] / w[st + 5])), et = E++ * ko;
                F[et] = w[st], F[et + 1] = w[st + 1], F[et + 2] = w[st + 6] * (.5 + .5 * vt), F[et + 3] = vt,
                F[et + 4] = w[st + 7], F[et + 5] = w[st + 8] * vt, F[et + 6] = w[st + 9] * vt, F[et + 7] = 0;
            }
        },
        draw(fe, we, Re, Ne) {
            const elapsed = Math.max(0, Math.min(.1, Ne - jf));
            vu(), St !== Pn.ship && zs(Pn.ship), ze || (ze = wt()), ds = Math.max(0, ds - Math.min(.1, Math.max(0, Ne - jf)) * 2.2),
            jf = Ne;
            const $e = fe.ship, Be = Ze * (1 - Re), yt = Dn, He = On, st = Math.max(nh, Math.min(sh, we.viewH * oh), ah * we.viewH / He);
            f[0] = we.x, f[1] = we.y, f[2] = 2 / (we.viewH * yt / He), f[3] = 2 / we.viewH,
            f[4] = yt, f[5] = He, f[6] = Ne, f[7] = we.planetTilt || 0, f[8] = Lt.stars[0].x,
            f[9] = Lt.stars[0].y, f[12] = $e.x - $e.vx * Be, f[13] = $e.y - $e.vy * Be, f[14] = $e.angle,
            f[15] = st;
            adaptation = vsPackView(f, fe, e, elapsed, adaptation, we.planetTilt ? 0 : thrust, Pn.ship);
            if (e.still && we.planetTilt) f[6] = 0;
            const vt = fe.mode === "transit", et = Math.hypot($e.vx, $e.vy) || 1;
            f[16] = $e.heat, f[17] = fe.jump.phase === "charging" ? fe.jump.t * Ze / qn : 0,
            f[18] = $e.cruise, f[19] = ds * (e.still ? .08 : .65), f[22] = fe.near.scoop, f[24] = $e.vx / et, f[25] = $e.vy / et,
            f[26] = e.still ? 0 : $e.cruise * Math.min(1, et / 250), f[27] = vt ? fe.jump.t * Ze / ra : 0,
            R0 = 0;
            const Pt = we.viewH * .0035, z0 = q1(fe);
            if (z0 > 0 && !vt) for (let Ae = 0; Ae <= Lt.planets.length; Ae++) {
                const Le = Ae === Lt.planets.length, _e = Le ? fe.scan.planetId === "hole" ? Lt.stars.find(D0 => D0.type === "blackHole") : null : Lt.planets[Ae];
                if (!_e || !Le && _e.id !== fe.scan.planetId) continue;
                Le ? (Dt.x = _e.x, Dt.y = _e.y) : Ot(_e, fe.tick - (1 - Re), Dt);
                let Ce = R0++ * Ms;
                k[Ce] = Dt.x, k[Ce + 1] = Dt.y, k[Ce + 2] = _e.radius + Pt * 4, k[Ce + 3] = Pt * .5,
                k[Ce + 4] = 0, k[Ce + 5] = z0, k[Ce + 6] = 1, k[Ce + 7] = 0, k[Ce + 8] = 1.15, k[Ce + 9] = 1.2,
                k[Ce + 10] = 1.3, k[Ce + 11] = 0;
                const kt = Dt.x - f[12], Ct = Dt.y - f[13], C0 = Math.hypot(kt, Ct) || 1;
                Ce = R0++ * Ms, k[Ce] = f[12], k[Ce + 1] = f[13], k[Ce + 2] = Dt.x + kt / C0 * _e.radius,
                k[Ce + 3] = Dt.y + Ct / C0 * _e.radius, k[Ce + 4] = 1, k[Ce + 5] = 0, k[Ce + 6] = 1,
                k[Ce + 7] = _e.radius / 3, k[Ce + 8] = 1, k[Ce + 9] = 1.05, k[Ce + 10] = 1.15, k[Ce + 11] = 0;
            }
            if (Lt.station && !vt) {
                const Ae = Lt.station, Le = R0++ * Ms;
                k[Le] = Ae.x, k[Le + 1] = Ae.y, k[Le + 2] = Ae.radius, k[Le + 3] = 0, k[Le + 4] = 0,
                k[Le + 5] = Ae.kind, k[Le + 6] = 1, k[Le + 7] = 1;
                const _e = rh[Ae.lights];
                k[Le + 8] = _e[0], k[Le + 9] = _e[1], k[Le + 10] = _e[2], k[Le + 11] = 0;
            }
            if (!vt) for (let Ae = 0; Ae < fe.wrecks.length && R0 < nr - 1; Ae++) {
                const Le = fe.wrecks[Ae], _e = R0++ * Ms;
                k[_e] = Le.x - Le.vx * Be, k[_e + 1] = Le.y - Le.vy * Be, k[_e + 2] = st, k[_e + 3] = 0,
                k[_e + 4] = 0, k[_e + 5] = Ne * .5 + Le.value, k[_e + 6] = 1, k[_e + 7] = 3, k[_e + 8] = 1.5,
                k[_e + 9] = .32, k[_e + 10] = .28, k[_e + 11] = 0;
            }
            let Nt = 0;
            for (let Ae = 0; Ae < Oo.length; Ae++) {
                if (dt[Ae] = Nt, !vt) for (const Le of fe.raiders) {
                    if ((Le.type | 0) !== Ae || Nt >= Ge) continue;
                    const _e = Nt++ * 4;
                    qe[_e] = Le.x - Le.vx * Be, qe[_e + 1] = Le.y - Le.vy * Be, qe[_e + 2] = Le.angle,
                    qe[_e + 3] = st * 1.25 * us[Ae].size;
                }
                it[Ae] = Nt - dt[Ae];
            }
            if (Nt && t.queue.writeBuffer(rt, 0, qe, 0, Nt * 4), f[17] > 0) {
                const Ae = R0++ * Ms, Le = f[17];
                k[Ae] = f[12], k[Ae + 1] = f[13], k[Ae + 2] = st * (5.5 - 3.5 * Le), k[Ae + 3] = Pt * (1 + Le),
                k[Ae + 4] = 0, k[Ae + 5] = Le, k[Ae + 6] = .5 + Le, k[Ae + 7] = 0, k[Ae + 8] = .5,
                k[Ae + 9] = .85, k[Ae + 10] = 1.6, k[Ae + 11] = 0;
            }
            R0 && t.queue.writeBuffer(z, 0, k, 0, R0 * Ms), f[20] = e.width, f[21] = e.height,
            t.queue.writeBuffer(d, 0, f);
            for (let Ae = 0; Ae < Lt.stars.length; Ae++) {
                const Le = Lt.stars[Ae], _e = Ae * Mc, Ce = mr[Le.type];
                p[_e] = Le.x, p[_e + 1] = Le.y, p[_e + 2] = Le.radius, p[_e + 3] = zn.indexOf(Le.type),
                p[_e + 4] = Ce[0], p[_e + 5] = Ce[1], p[_e + 6] = Ce[2], p[_e + 7] = th[Le.type] || 7;
            }
            t.queue.writeBuffer(u, 0, p);
            const nt = fe.tick - (1 - Re);
            Ln = 0, _s = 0;
            for (let Ae = 0; Ae < Lt.planets.length; Ae++) {
                const Le = Lt.planets[Ae], _e = sn[Ae];
                Ot(Le, nt, Dt);
                let Ce = Ln++ * Za;
                if (m[Ce] = Dt.x, m[Ce + 1] = Dt.y, m[Ce + 2] = Le.radius, m[Ce + 3] = Ae + _e.sea * .9,
                m[Ce + 4] = jn(Le, nt), m[Ce + 5] = _e.cloud, m[Ce + 6] = _e.emissive, m[Ce + 7] = Ae,
                m[Ce + 8] = _e.atmo[0], m[Ce + 9] = _e.atmo[1], m[Ce + 10] = _e.atmo[2], m[Ce + 11] = _e.atmo[3],
                Le.rings) {
                    for (let kt = 0; kt < 2; kt++) {
                        const Ct = (_s + kt * (wo / 2)) * kc;
                        v[Ct] = Dt.x, v[Ct + 1] = Dt.y, v[Ct + 2] = Le.radius, v[Ct + 3] = kt ? 1 : -1,
                        v[Ct + 4] = _e.ring[0], v[Ct + 5] = _e.ring[1], v[Ct + 6] = _e.ring[2], v[Ct + 7] = Le.seed % 89 / 89;
                    }
                    _s++;
                }
                for (let kt = 0; kt < Le.moons.length; kt++) {
                    const Ct = Le.moons[kt], C0 = $o[Ae][kt];
                    Ot(Ct, nt, nn), Ce = Ln++ * Za, m[Ce] = Dt.x + nn.x, m[Ce + 1] = Dt.y + nn.y, m[Ce + 2] = Ct.radius,
                    m[Ce + 3] = _o, m[Ce + 4] = Bn(Ct, nt), m[Ce + 5] = 0, m[Ce + 6] = 0, m[Ce + 7] = C0.row,
                    m[Ce + 8] = 0, m[Ce + 9] = 0, m[Ce + 10] = 0, m[Ce + 11] = 0;
                }
            }
            t.queue.writeBuffer(b, 0, m), t.queue.writeBuffer(x, 0, v), E && t.queue.writeBuffer(I, 0, F, 0, E * ko);
            const Me = fe.descent;
            if (Me) {
                const Ae = Lt.planets[Me.planet], Le = Me.moon >= 0, _e = Le ? Ae.moons[Me.moon] : null, Ce = Le ? $o[Me.planet][Me.moon] : sn[Me.planet];
                let kt = mr[Lt.stars[0].type];
                const Ct = Le ? _o : Me.planet, C0 = Le ? Ce.row : Me.planet, D0 = Le ? 0 : Ce.sea;
                Ot(Ae, nt, Dt), Le && (Ot(_e, nt, nn), Dt.x += nn.x, Dt.y += nn.y);
                const qf = Lt.stars[0].x - Dt.x, Nf = Lt.stars[0].y - Dt.y, Hf = Math.hypot(qf, Nf) || 1, Gr = Math.hypot(1, .36), gu = qf / Hf / Gr, Mu = Nf / Hf / Gr, ku = .36 / Gr;
                let on = (Me.sunZ === void 0 ? Me.z : Me.sunZ) / (Ve / 2);
                on -= 2 * Math.floor(on / 2), on > 1 && (on = 2 - on);
                const Vf = Le ? Bn(_e, nt) : jn(Ae, nt), $f = Me.spin0 === void 0 ? Vf : Me.spin0, i0 = (hs, H0) => hs === void 0 || Math.abs(H0 - hs) > 500 ? H0 : hs + (H0 - hs) * Re, bu = i0(Me.px, Me.x), xu = i0(Me.py, Me.y), wu = i0(Me.pz, Me.z), Yf = i0(Me.plx, Me.lookX), Uf = i0(Me.ply, Me.lookY), Wf = ((Me.sunX === void 0 ? Me.x : Me.sunX) / Ve - ($f + (Vf - $f) / ul)) * 6.2831853, Kf = (on - .5) * 3.14159265, Eu = Math.sin(Wf), Au = Math.cos(Wf), Su = Math.sin(Kf), Tu = Math.cos(Kf);
                B[0] = bu, B[1] = xu + (Me.landed ? 3 : 0), B[2] = wu, B[3] = Ct;
                const p0 = Me.foot;
                p0 && (B[0] = i0(p0.px, p0.x), B[1] = i0(p0.py, p0.y), B[2] = i0(p0.pz, p0.z)),
                B[4] = i0(Me.pyaw, Me.yaw) + Yf, B[5] = i0(Me.ppitch, Me.pitch) + Uf, B[6] = -i0(Me.proll, Me.roll),
                B[7] = C0, B[24] = Yf, B[25] = Uf, p0 && (B[4] = i0(p0.pyaw, p0.yaw), B[5] = i0(p0.ppitch, p0.pitch),
                B[6] = 0, B[24] = 0, B[25] = 0), B[11] = D0;
                const Xf = (Me.hour0 || 0) + (Me.t - (1 - Re)) / 60 / hl * 6.2831853, Fr = !Le && Ae.id === W0 && !Ae.dead && !fe.story.opening && w0(fe) === "inTime", Jf = Fr ? 1.33 : Xf + .25 * Math.sin(2 * Xf), Zf = Math.sin(Jf) * .86, Qf = Math.cos(Jf) * .8, e1 = .38, qr = Math.hypot(Zf, Qf, e1);
                B[8] = Zf / qr, B[9] = Qf / qr, B[10] = e1 / qr, Fr && (kt = [ 1, .56, .18 ]), B[12] = Ce.atmo[0],
                B[13] = Ce.atmo[1], B[14] = Ce.atmo[2], B[15] = Ce.atmo[3], Fr && (B[12] = Ce.atmo[0] * .3 + .85,
                B[13] = Ce.atmo[1] * .45 + .4, B[14] = Ce.atmo[2] * .45 + .08), B[16] = kt[0], B[17] = kt[1],
                B[18] = kt[2], B[19] = Math.max(0, Ce.emissive), B[20] = Math.max(0, 1 - Me.t / 55, Me.pitch > 0 ? (Me.y - Hn + 130) / 130 : 0);
                {
                    const hs = Me.foot || Me, H0 = Ea(fe, Me, hs.x, hs.z);
                    B[23] = H0 ? Ae.dead ? 1 : fe.story.opening || w0(fe) !== "inTime" ? 2 : 3 : 0,
                    B[26] = H0 ? H0[0] : 0, B[27] = H0 ? H0[1] : 0;
                    const In = un(fe, Me);
                    B[30] = In ? Ae.dead ? 1 : fe.story.opening || w0(fe) === "inTime" ? 0 : 2 : 0,
                    In && (B[28] = In[0] + Math.round((hs.x - In[0]) / Ve) * Ve, B[29] = In[1]);
                }
                B[21] = Ce.cloud, B[22] = Le || Ae.traits.life === "none" ? 0 : 1, t.queue.writeBuffer(H, 0, B);
            }
            const Tt = t.createCommandEncoder(), Yt = !!Me && q.covers(fe);
            if (Yt) {
                const Ae = Me.moon >= 0;
                q.draw(Tt, T0, Dn, On, h, ve, fe, Me, Ae ? $o[Me.planet][Me.moon] : sn[Me.planet], B[0], B[2], Ae ? 0 : sn[Me.planet].sea, Ts[Pn.ship], B[8], B[9], B[10], e.quality);
            }
            tn.colorAttachments[0].view = T0, tn.colorAttachments[0].loadOp = Yt ? "load" : "clear";
            const We = Tt.beginRenderPass(tn);
            if (tn.colorAttachments[0].loadOp = "clear", We.setBindGroup(0, h), Me ? Yt || (We.setPipeline(A),
            We.setBindGroup(1, ve), We.draw(3)) : vt ? (We.setPipeline(ee), We.draw(3)) : (We.setPipeline($),
            We.setBindGroup(1, j), We.draw(3), We.setPipeline(ne), We.setBindGroup(1, Y), We.draw(6, Lt.stars.length),
            _s && (We.setPipeline(ce), We.setBindGroup(1, te), We.draw(6, _s, 0, 0)), Ln && (We.setPipeline(pe),
            We.setBindGroup(1, Ie), We.draw(6, Ln)), _s && (We.setPipeline(ce), We.setBindGroup(1, te),
            We.draw(6, _s, 0, wo / 2)), R0 && (We.setPipeline(X), We.setBindGroup(1, Se), We.draw(6, R0))),
            E && !Me && (We.setPipeline(ke), We.setVertexBuffer(0, I), We.draw(6, E)), Nt && !Me) {
                We.setPipeline(Qe), We.setVertexBuffer(0, rt);
                for (let Ae = 0; Ae < ze.length; Ae++) it[Ae] && (We.setBindGroup(1, ze[Ae]), We.draw(6, it[Ae], 0, dt[Ae]));
            }
            return Me || (We.setPipeline(ft), We.setBindGroup(1, at), We.draw(6)), We.end(),
            fs(Tt, e0, Oe, [ cs ]), fs(Tt, N0, he, [ en ]), fs(Tt, e0, he, [ If ]), fs(Tt, e.context.getCurrentTexture().createView(), Ee, [ h, zf ]),
            t.queue.submit([ Tt.finish() ]), st;
        }
    };
}

const vsPlumes = [
    [1.65, .76, .24], [.68, 1.5, 1.2], [1.45, .53, 2], [.42, 1.28, 2.2], [2.3, 1.64, .63]
];
const vsBiomes = ["moon", "living", "ocean", "ice", "lava", "toxic", "desert", "crystal", "rocky"];

function vsWeather(game) {
    const descent = game.descent;
    if (!descent || descent.moon >= 0) return 0;
    const planet = game.system.planets[descent.planet];
    if (planet.traits.atmosphere === "none") return 0;
    const phase = planet.seed % 97 + game.tick / 2700;
    return Math.max(0, Math.min(1, .42 + .42*Math.sin(phase) + .21*Math.sin(phase*2.37)));
}

function vsPackView(buffer, game, gpu, elapsed, exposure, thrust, shipClass) {
    const star = game.system.stars[0];
    const hole = game.system.stars.find(s => s.type === "blackHole");
    const distance = Math.hypot(star.x-game.ship.x, star.y-game.ship.y);
    const proximity = Math.min(1, star.radius * 2 / Math.max(distance, 1));
    const target = game.descent || hole ? 1 : 1 - .31 * proximity * proximity;
    exposure += (target - exposure) * (1 - Math.exp(-elapsed * 1.7));
    const charge = game.near.worm ? Math.min(1, game.ship.heat / xo) : 0;
    const surface = game.descent;
    const biome = surface && surface.moon < 0 ? game.system.planets[surface.planet].type : "moon";
    const sun = mr[star.type];
    buffer.set([gpu.quality, +gpu.smooth, gpu.exposure * exposure, gpu.still ? 0 : 1,
        hole?.x || 0, hole?.y || 0, hole?.radius || 0, charge,
        game.ship.hull, thrust, shipClass, game.jump.worm || 0,
        sun[0], sun[1], sun[2], proximity,
        vsWeather(game), game.tick / 36000, vsBiomes.indexOf(biome), Xn(game)], 28);
    return exposure;
}
