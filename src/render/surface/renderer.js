/**
 * Voidstruck module: next/src/render/surface
 * Part: renderer (inner scope, inside the game closure)
 * Descent raymarch + 3D surface/city renderer (Kd), procedural surface meshes, city districts, terrain heightfield readback and the adaptive descent quality governor.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Mt();

var B0 = 64, zd = 7, Vc = 1, E0 = 1e3, Rs = 6.25, A0 = 300, _d = 340, jd = 190, ss = 70, $c = 40, Bd = 3, Cs = 4096, Po = 120, Io = 600, o0 = 5200, qt = 8, Yc = 40, Gd = 126, Fd = "fn toScreen(w:vec3f)->vec4f{let cy=cos(D.dir.x);let sy=sin(D.dir.x);let cp=cos(D.dir.y);let sp=sin(D.dir.y);let fwd=vec3f(cp*cy,sp,cp*sy);let right=vec3f(-sy,0.,cy);let up=cross(right,fwd);let d=w-D.pos.xyz;let ahead=dot(d,fwd);let a=dot(d,right);let b=dot(d,up);let cr=cos(D.dir.z);let sr=sin(D.dir.z);return vec4f((a*cr+b*sr)/.8/(G.res.x/G.res.y),(-a*sr+b*cr)/.8,(ahead-.6)*7000./6999.4,ahead);}", Ds = `const SEAT = false;\n` + Sc + Fd, qd = Ds + g0 + "@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{" + er + sr + "var col=sky;let hit=false;let t=5000.;" + Mo + "return vec4f(grade(col),1.);}", Nd = Ds + `struct GV{@builtin(position)pos:vec4f,@location(0)w:vec3f,@location(1)@interpolate(flat)level:f32};fn seen(p:vec2f,gap:f32)->f32{let o=gap*.5;var r=curved(p);if(gap>12.){r=.25*(curved(p+vec2f(o,o))+curved(p+vec2f(-o,o))+curved(p+vec2f(o,-o))+curved(p+vec2f(-o,-o)));}var d=tex(p*${P0}.0).b;if(gap>3.){d=.25*(tex((p+vec2f(o,o))*${P0}.0).b+tex((p+vec2f(-o,o))*${P0}.0).b+tex((p+vec2f(o,-o))*${P0}.0).b+tex((p+vec2f(-o,-o))*${P0}.0).b);}return max(r+(d-.5)*${Gs}*land(r),D.sun.w)*${Et}.0;}@vertex fn vs(@location(0)g:vec2f,@builtin(instance_index)ii:u32)->GV{let gap=${Vc}.0*exp2(f32(ii));let xz=floor(D.pos.xz/(2.*gap))*2.*gap+g*gap;var h=seen(xz,gap);let melt=ss(.45,.9,max(abs(g.x),abs(g.y))/${B0}.0);let odd=abs(g)-2.*floor(abs(g)*.5);if(melt>0.){var coarse=0.;if(odd.x+odd.y>.5){let off=select(odd*gap,vec2f(gap,-gap),odd.x+odd.y>1.5);coarse=.5*(seen(xz-off,gap*2.)+seen(xz+off,gap*2.));}else{coarse=seen(xz,gap*2.);}h=mix(h,coarse,melt);}var o:GV;o.w=vec3f(xz.x,h-gap*.05*mix(min(1.,f32(ii)),2.,melt),xz.y);o.pos=toScreen(o.w);o.level=f32(ii);return o;}@fragment fn fs(inp:GV)->@location(0)vec4f{if(inp.level>.5){let fine=${Vc}.0*exp2(inp.level)*.5;let q=abs(inp.w.xz-floor(D.pos.xz/(2.*fine))*2.*fine);if(max(q.x,q.y)<${B0 - 1.5}*fine){discard;}}let pos=inp.pos;let ro=D.pos.xyz;let t=length(inp.w-ro);let rd=(inp.w-ro)/t;let p=vec3f(inp.w.x,ground(inp.w.xz,t),inp.w.z);` + sr + "var col=vec3f();let hit=true;{" + Tc + "}let solid=true;let far=t;" + go + Mo + "return vec4f(grade(col),1.);}", Hd = Ds + `struct TV{@builtin(position)pos:vec4f,@location(0)w:vec3f,@location(1)n:vec3f,@location(2)c:vec3f,@location(3)show:f32,@location(4)leafy:f32,@location(5)own:vec3f,@location(6)@interpolate(flat)shade:f32,@location(7)since:f32};@vertex fn vs(@location(0)p:vec3f,@location(1)n:vec3f,@location(2)c:vec3f,@location(3)at:vec4f,@location(4)how:vec4f)->TV{var l=p*at.w;var base=at.xyz;var turn=how.x;var sway=max(0.,how.z);var thin=1.;
if(how.z>212.5){
    sway=0.;
}else if(how.z>211.5){
    sway=0.;
    let phase=G.time*.12+how.w*13.;
    base+=vec3f(sin(phase)*138.,22.+18.*cos(phase*2.),cos(phase)*89.);
    turn=atan2(-89.*sin(phase),138.*cos(phase));
}else if(how.z>210.5){
    sway=0.;
    let phase=G.time*.145+how.w*13.;
    base.x+=sin(phase)*147.;
    base.y=ground(base.xz,0.)+.14;
    turn=select(3.14159,0.,cos(phase)>0.);
}else if(how.z>209.5){
    sway=0.;
    let phase=G.time*.55+how.w*47.+p.y;
    base+=vec3f(sin(phase)*1.3,1.+cos(phase*.73),cos(phase))*(.5+G.climate.x);
    thin=1.-G.climate.x*.82;
}else if(how.z>202.5){sway=0.;let to=D.pos.xz-at.xz;let far=max(length(to),.01);let out=clamp(70.-far,0.,max(far-2.5,0.))*step(D.pos.y-ground(D.pos.xz,0.),9.);let xz=at.xz+to/far*out;base=vec3f(xz.x,ground(xz,0.),xz.y);turn=select(turn,atan2(to.x,-to.y),out>.01);l.z+=sin(G.time*11.+sign(l.x)*1.5708)*.3*at.w*ss(.85*at.w,0.,l.y)*step(.01,out)*step(out,far-2.6);}else if(how.z>200.){sway=0.;let alongX=how.z<201.5;let ph=G.time*.11*(.7+how.w*.6)+how.x*7.;let go=sin(ph)*10.;let xz=at.xz+select(vec2f(0.,go),vec2f(go,0.),alongX);base=vec3f(xz.x,ground(xz,0.),xz.y);turn=select(0.,1.5708,alongX)+select(3.14159265,0.,cos(ph)>0.);l.z+=sin(G.time*5.+how.x*9.+sign(l.x)*1.5708)*.2*at.w*ss(.85*at.w,0.,l.y);}else if(how.z>150.){sway=0.;let day=ss(-.2,.1,D.sun.y);
let awake=mix(day,1.-day,step(.74,how.w));
let group=dot(at.xz,vec2f(.012,.021));
let phase=G.time*.045+group;
let heading=vec2f(cos(phase),sin(phase*1.3));
let offset=vec2f(cos(how.x),sin(how.x))*(4.+13.*how.w);
let herd=at.xz+heading*18.+offset;
let delta=herd-D.pos.xz;
let flee=ss(60.,8.,length(delta))*ss(48.,4.,D.pos.y-at.y);
let goal=herd+delta*(flee*.7);
let y=ground(goal,0.);
let water=D.sun.w*${Et}.0;
let xz=mix(at.xz,goal,ss(water,water+1.,y));
base=vec3f(xz.x,ground(xz,0.),xz.y);
turn=atan2(1.3*cos(phase*1.3),-sin(phase));
let feeding=ss(.2,.9,sin(G.time*.53+how.x)+ss(water+9.,water,base.y))*(1.-flee);
l.y*=1.-.28*feeding*ss(.15,1.,p.x)-.21*(1.-awake)*(1.-flee);
l.x+=sin(G.time*2.4+how.x*9.+sign(l.x)*sign(l.z)*1.5708)*(.11+awake*.1+flee*.14)*at.w*ss(.95*at.w,0.,l.y);
}else if(how.z>50.){sway=0.;let puff=floor(p.y/.5+.5);let own=p-vec3f(0.,puff*.5,0.);let rise=fract(puff/12.+G.time*.11+how.w);l=(own*(1.+4.5*rise)+vec3f(sin(rise*6.+puff)*.7*rise,rise*7.5,cos(rise*5.+puff*2.)*.7*rise))*at.w;thin=(1.-rise)*ss(0.,.1,rise)*.8;}let bend=(sin(G.time*.6+at.x*.21+at.z*.17)+.4*sin(G.time*1.3+at.z*.4))*(.55+G.climate.x*1.6);l.x+=bend*sway*l.y*l.y*.0045/at.w;l.z+=bend*sway*l.y*l.y*.0026/at.w;let cs=cos(turn);let sn=sin(turn);var o:TV;o.w=base+vec3f(l.x*cs-l.z*sn,l.y,l.x*sn+l.z*cs);o.n=vec3f(n.x*cs-n.z*sn,n.y,n.x*sn+n.z*cs);o.c=c*(.82+.36*how.w)*mix(vec3f(1.),mix(vec3f(1.07,.99,.9),vec3f(.93,1.02,1.08),fract(how.w*7.3)),step(.5,sway)*step(sway,50.));if(how.z<0.){
    let colors=array<vec3f,5>(vec3f(.9,1.08,1.3),vec3f(1.23,1.,.77),vec3f(1.22,.78,1.31),vec3f(.91,.76,.62),vec3f(1.3,.86,.48));
    o.c*=colors[clamp(i32(-how.z)-1,0,4)];
}
if(how.z>212.5 && c.r>1.){o.c*=.72+.28*sin(G.time*2.+how.w*6.);}
if(sway>.5){o.c*=mix(vec3f(.87,1.,.96),vec3f(1.22,.83,.68),.5+.5*sin(G.climate.y));}
let code=floor(how.y/${Cs}.0);let reach=floor(how.y)-code*${Cs}.0;let away=length(select(at.xz,base.xz,code>.5)-D.pos.xz);o.show=ss(reach,reach*.72,away)*thin;let inner=select(select(select(${ss}.0,${Po}.0,code>1.5),${Io}.0,code>2.5),${$c}.0,code>3.5);o.since=select(0.,ss(inner,inner*.72,away),code>.5);o.leafy=step(.5,sway);o.own=p*at.w;o.shade=fract(how.y)/.9;o.pos=toScreen(o.w);if(o.show<=0.||o.since>=1.){o.pos=vec4f(2.,2.,2.,1.);}return o;}@fragment fn fs(inp:TV,@builtin(front_facing)front:bool)->@location(0)vec4f{let pos=inp.pos;let grainy=fract(52.9829189*fract(dot(pos.xy+fract(floor(G.time*60.)*.6180339)*97.,vec2f(.06711056,.00583715))));if((inp.show<.999&&grainy>=inp.show)||grainy<inp.since){discard;}let ro=D.pos.xyz;let t=length(inp.w-ro);let rd=(inp.w-ro)/t;` + tr + `let both=dot(inp.n,inp.n)>2.;let close=inp.leafy*ss(300.,50.,t)*select(1.,0.,both);var leaf=vec3f();var fleck=.5;if(close>.01){leaf=vec3f(noise3(inp.own*2.3),noise3(inp.own*2.3+19.),noise3(inp.own*2.3+43.))-.5;fleck=noise3(inp.own*5.5);}let n=normalize(normalize(inp.n)*select(-1.,1.,front||both)+leaf*1.5*close);let tint=inp.c*mix(1.,.5+1.*fleck,close);var light=max(dot(n,D.sun.xyz),0.)*sunUp;let shade=inp.shade;light*=.12+.88*shade;let under=.45+.55*clamp(n.y*.5+.5,0.,1.);let through=max(dot(-n,D.sun.xyz),0.)*sunUp*mix(.22,.42,inp.leafy)*shade*(.5+.5*pow(max(dot(rd,D.sun.xyz),0.),3.)*inp.leafy);var col=max(tint-vec3f(1.),vec3f(0.))*.65+tint*(.2*under*skyTint+light*sunTint+through*sunTint*mix(vec3f(1.),vec3f(1.05,1.12,.6),inp.leafy))+tint*vec3f(.55,.68,1.)*(1.-sunUp)*.2*under+tint*D.star.w*ss(.3,.7,max(tint.r,max(tint.g,tint.b)))*(1.-light)*.7${zt ? `\n          // (with the new large things) and the light the sunlit ground throws back up onto the sides and the undersides\n          // of what stands on it: on a world of thin air there is little else to light the side away from the star\n          + tint * sunTint * max(D.sun.y, 0.0) * sunUp * shade * 0.32 * clamp(0.5 - 0.5 * n.y, 0.0, 1.0)` : ""};\n  // what is brighter than white is a light: a lamp, a time shard and its column glow by themselves, day and night\n  col = mix(col, tint * 0.62, step(1.5, max(tint.r, max(tint.g, tint.b))));\n  let hit = true; let solid = true; let far = t;\n` + go + Mo + "return vec4f(grade(col),1.);}", Vd = Ds + `struct SV{@builtin(position)pos:vec4f,@location(0)uv:vec2f,@location(1)dark:f32};@vertex fn vs(@builtin(vertex_index)vi:u32,@location(0)at:vec4f,@location(1)lie:vec4f)->SV{let c=array<vec2f,6>(vec2f(-1.,-1.),vec2f(1.,-1.),vec2f(-1.,1.),vec2f(1.,-1.),vec2f(1.,1.),vec2f(-1.,1.))[vi];let n=normalize(lie.xyz);let tx=normalize(cross(n,vec3f(0.,0.,1.)));let tz=cross(tx,n);let fall=-D.sun.xz/max(D.sun.y,.35)*at.w*.5;var o:SV;o.pos=toScreen(at.xyz+n*.3+vec3f(fall.x,0.,fall.y)+(tx*c.x+tz*c.y)*at.w*1.25);o.uv=c;o.dark=ss(${E0}.0,${E0 * .72},length(at.xz-D.pos.xz))*clamp(D.sun.y*4.,0.,1.);return o;}@fragment fn fs(inp:SV)->@location(0)vec4f{let a=ss(1.,.25,length(inp.uv))*.5*inp.dark;return vec4f(0.,0.,0.,a);}`, $d = Ds + `struct BV{@builtin(position)pos:vec4f,@location(0)w:vec3f,@location(1)lit:f32};@vertex fn vs(@builtin(vertex_index)vi:u32,@builtin(instance_index)ii:u32)->BV{let id=f32(ii);let flock=floor(id/${Yc / 2}.0);let home=(floor(D.pos.xz/520.+vec2f(.5*flock,0.))+vec2f(.5-.5*flock,.5))*520.;let turn=G.time*(.11+.03*flock)*(1.-2.*flock)+flock*2.4+hash21(vec2f(id,3.))*.5;let wide=90.+50.*flock+26.*hash21(vec2f(id,7.));let centre=home+vec2f(cos(turn),sin(turn))*wide;let head=vec2f(-sin(turn),cos(turn))*(1.-2.*flock);let high=max(ground(home,2000.),D.sun.w*${Et}.0)+55.+30.*flock+14.*hash21(vec2f(id,11.))+3.*sin(G.time*.7+id);let effort=ss(-.3,.5,sin(G.time*.45+id*1.7));let phase=G.time*(5.+2.*hash21(vec2f(id,5.)))+id*2.1;let span=3.6+1.8*hash21(vec2f(id,13.));let wrist=sin(phase)*.55*effort+.12;let tip=sin(phase-.9)*.9*effort+.05;var l=vec3f();var lit=.35;let side=select(-1.,1.,vi>=15u);let rootF=vec3f(.45,0.,side*.12);let rootB=vec3f(-.35,0.,side*.12);let mid=vec3f(.3,wrist*span*.5,side*span*.5);let end=vec3f(-.45,tip*span,side*span);switch(vi){case 0u{l=vec3f(1.,0.,0.);}case 1u{l=vec3f(0.,0.,.16);}case 2u{l=vec3f(0.,0.,-.16);}case 3u{l=vec3f(-.8,0.,0.);}case 4u{l=vec3f(0.,0.,-.16);}case 5u{l=vec3f(0.,0.,.16);}case 6u{l=vec3f(-.7,0.,0.);}case 7u{l=vec3f(-1.35,.03,.3);}case 8u{l=vec3f(-1.35,.03,-.3);}case 9u,15u{l=rootF;lit=.5;}case 10u,16u{l=rootB;lit=.5;}case 11u,17u{l=mid;lit=.75;}case 12u,18u{l=rootB;lit=.5;}case 13u,19u{l=end;lit=1.;}default{l=mid;lit=.75;}}var o:BV;o.w=vec3f(centre.x,high,centre.y)+vec3f(head.x*l.x-head.y*l.z,l.y,head.y*l.x+head.x*l.z);o.pos=toScreen(o.w);o.lit=lit;return o;}@fragment fn fs(inp:BV)->@location(0)vec4f{let pos=inp.pos;let ro=D.pos.xyz;let t=length(inp.w-ro);let rd=(inp.w-ro)/t;` + tr + "var col=vec3f(.035,.035,.045)+tone*(.03+.2*inp.lit*inp.lit)*mix(vec3f(1.),hsv(fract(D.dir.w*.618+.15),.75,1.6),.7*inp.lit);let hit=true;let solid=true;let far=t;" + go + "return vec4f(col,1.);}", Yd = Ds + `struct FV{@builtin(position)pos:vec4f,@location(0)w:vec3f,@location(1)fade:f32};@vertex fn vs(@builtin(vertex_index)vi:u32,@builtin(instance_index)ii:u32)->FV{let id=f32(ii);let k=floor(id/14.);let square=floor(D.pos.xz/150.)+vec2f(k%3.-1.,floor(k/3.)-1.);let shoal=hash21(square+17.)*50.;let home=(square+.2+.6*vec2f(hash21(square+1.3),hash21(square+2.7)))*150.;let turn=G.time*(.25+.1*hash21(vec2f(shoal,3.)))+shoal*1.9;let wide=16.+9.*hash21(vec2f(shoal,4.));let lag=hash21(vec2f(id,5.))*1.1;let centre=home+vec2f(cos(turn-lag),sin((turn-lag)*1.3))*wide+(vec2f(hash21(vec2f(id,6.)),hash21(vec2f(id,7.)))-.5)*9.;let ahead=normalize(vec2f(-sin(turn-lag),1.3*cos((turn-lag)*1.3)));let long=1.4+1.5*hash21(vec2f(shoal,8.));let wag=sin(G.time*9.+id)*.35;var l=vec2f();switch(vi){case 0u,3u{l=vec2f(1.,0.);}case 1u{l=vec2f(0.,.28);}case 2u,4u,6u{l=vec2f(-.75,wag*.3);}case 5u{l=vec2f(0.,-.28);}case 7u{l=vec2f(-1.3,wag+.3);}default{l=vec2f(-1.3,wag-.3);}}let at=centre+(ahead*l.x+vec2f(-ahead.y,ahead.x)*l.y)*long;var o:FV;o.w=vec3f(at.x,D.sun.w*${Et}.0+.12,at.y);o.fade=step(raw(at),D.sun.w-.004)*step(.001,D.sun.w)*ss(215.,150.,length(at-D.pos.xz));o.pos=toScreen(o.w);return o;}@fragment fn fs(inp:FV)->@location(0)vec4f{let a=.55*inp.fade;return vec4f(vec3f(.01,.03,.05)*a,a);}`, Ud = Ds + g0 + "@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{" + er + "let day=clamp(D.sun.y*2.6+.3,0.,1.);var col=mix(vec3f(1.,.82,.6),D.air.rgb,.4)*1.6*D.misc.x;var cover=D.misc.x;" + Rc + "return vec4f(col,1.-(1.-cover)*(1.-frame));}", pr = e => {
    const t = Math.hypot(e[0], e[1], e[2]) || 1;
    return [ e[0] / t, e[1] / t, e[2] / t ];
}, Wd = (e, t, n) => {
    const o = Math.max(e, t, n), s = Math.min(e, t, n), a = o - s || 1;
    return ((o === e ? (t - n) / a : o === t ? 2 + (n - e) / a : 4 + (e - t) / a) * 60 + 360) % 360;
};

async function Kd(e, t, n, o) {
    const s = GPUBufferUsage, a = e.createPipelineLayout({
        bindGroupLayouts: [ t, n ]
    }), r = {
        color: {
            srcFactor: "one",
            dstFactor: "one-minus-src-alpha"
        },
        alpha: {
            srcFactor: "one",
            dstFactor: "one-minus-src-alpha"
        }
    }, c = {
        color: {
            srcFactor: "zero",
            dstFactor: "one-minus-src-alpha"
        },
        alpha: {
            srcFactor: "zero",
            dstFactor: "one"
        }
    };
    function i(A, q, B, H, ue) {
        const X = e.createShaderModule({
            label: A,
            code: q
        });
        return X.getCompilationInfo().then(ee => {
            for (const ge of ee.messages) ge.type === "error" && console.error(`shader ${A}:${ge.lineNum}: ${ge.message}`);
        }), vsPipe(e, {
            label: A,
            layout: a,
            vertex: {
                module: X,
                entryPoint: "vs",
                buffers: B
            },
            fragment: {
                module: X,
                entryPoint: "fs",
                targets: [ {
                    format: o,
                    blend: ue
                } ]
            },
            primitive: {
                cullMode: "none"
            },
            depthStencil: {
                format: "depth24plus",
                depthWriteEnabled: H === "write",
                depthCompare: H ? "less-equal" : "always"
            }
        }, [ X ]);
    }
    const l = (A, q) => ({
        arrayStride: 32,
        stepMode: "instance",
        attributes: Array.from({
            length: q
        }, (B, H) => ({
            shaderLocation: A + H,
            offset: H * 16,
            format: "float32x4"
        }))
    }), [f, d, h, p, u, m, b] = await Promise.all([ i("sky3d", qd, [], null), i("ground3d", Nd, [ {
        arrayStride: 8,
        attributes: [ {
            shaderLocation: 0,
            offset: 0,
            format: "float32x2"
        } ]
    } ], "write"), i("things3d", Hd, [ {
        arrayStride: _0 * 4,
        attributes: [ 0, 1, 2 ].map(A => ({
            shaderLocation: A,
            offset: A * 12,
            format: "float32x3"
        }))
    }, l(3, 2) ], "write"), i("shadow3d", Vd, [ l(0, 2) ], "test", c), i("birds3d", $d, [], "write"), i("fish3d", Yd, [], "test", r), i("cockpit3d", Ud, [], null, r) ]), v = B0 * 2 + 1, x = new Float32Array(v * v * 2), y = new Uint32Array(B0 * 2 * B0 * 2 * 6);
    for (let A = 0, q = 0; A < v; A++) for (let B = 0; B < v; B++) x[q++] = B - B0,
    x[q++] = A - B0;
    for (let A = 0, q = 0; A < B0 * 2; A++) for (let B = 0; B < B0 * 2; B++) {
        const H = A * v + B;
        y[q++] = H, y[q++] = H + v, y[q++] = H + 1, y[q++] = H + 1, y[q++] = H + v, y[q++] = H + v + 1;
    }
    const g = (A, q) => {
        const B = e.createBuffer({
            size: A.byteLength,
            usage: q | s.COPY_DST
        });
        return e.queue.writeBuffer(B, 0, A), B;
    }, k = g(x, s.VERTEX), z = g(y, s.INDEX);
    let F = null, I = null, S = "", w = [], O = "", E = null;
    const T = new Float32Array(o0 * qt), Q = e.createBuffer({
        size: T.byteLength,
        usage: s.VERTEX | s.COPY_DST
    });
    let J = 0, K = null, _ = 0, Z = "", de = !1, C = 0, se = 0;
    function ie(A, q, B) {
        const H = A.system.planets[q.planet], ue = q.moon >= 0, X = ue || H.id !== W0 ? "" : H.dead ? "tooLate" : A.story.opening || w0(A) !== "inTime" ? "early" : "inTime", ee = X ? H.dead ? "burned" : A.story.opening || w0(A) === "inTime" ? "house" : "pad" : "";
        se = ee !== "house" ? 0 : A.story.opening ? 1 : 2;
        const ge = A[$w].id + "/" + q.planet + "/" + q.moon + X + ee;
        if (O === ge) return;
        for (const j of w) j.buf.destroy(), j.inst.destroy();
        _ = ue ? H.moons[q.moon].seed : H.seed, Z = ue ? "moon" : H.dead ? "rocky" : H.type,
        de = !!H.dead, C = X === "inTime" ? 3 : X === "early" ? 1 : 0;
        const Ee = B.colors[Math.min(B.colors.length - 1, 3)], ae = B.colors[B.colors.length - 1], Oe = (ae[1] + ae[2] + ae[3]) / 3;
        K = Od(_, Z, Wd(Ee[1], Ee[2], Ee[3]), [ Oe * .72 + ae[1] * .3, Oe * .7 + ae[2] * .3, Oe * .68 + ae[3] * .3 ], !ue && H.id === W0 && !H.dead),
        w = [];
        for (const [j, Y] of [ ...vsHabitatMeshes(Z,X,de), [ "tall", K.tall ], [ "plant", K.plants ], [ "stone", K.stones ], [ "node", [ K.node ] ], [ "base", [ K.base ] ], [ "shard", [ K.shard ] ], [ "plume", K.plume ? [ K.plume ] : [] ], [ "herd", K.herd ], [ "stack", K.stacks || [] ] ]) for (const te of Y) w.push({
            family: j,
            reach: te.reach,
            sway: te.sway,
            grow: te.grow || 1,
            pack: te.pack || [ 4, 9 ],
            vent: te.vent || 0,
            shore: !!te.shore,
            carpet: !!te.carpet,
            fine: !!te.fine,
            verts: te.mesh.length / _0,
            buf: g(te.mesh, s.VERTEX),
            data: new Float32Array(o0 * qt),
            inst: e.createBuffer({
                size: o0 * qt * 4,
                usage: s.VERTEX | s.COPY_DST
            }),
            count: 0
        });
        if (X) {
            const j = hr(X, ee), Y = Mn && X !== "tooLate" ? hr(X, ee, !0).blocks : [], te = ks && X !== "tooLate" ? hr(X, ee, "tower").blocks : [];
            for (const [ye, Se] of [ [ "block", j.blocks ], [ "blockfar", Y ], [ "blockfarthest", te ], [ "home", [ j.home ] ], [ "person", j.people ], [ "lamp", Mn ? [ j.lamp ] : [] ] ]) for (const ve of Se) w.push({
                family: ye,
                reach: 0,
                sway: 0,
                grow: 1,
                pack: [ 4, 9 ],
                vent: 0,
                shore: !1,
                verts: ve.mesh.length / _0,
                buf: g(ve.mesh, s.VERTEX),
                data: new Float32Array(o0 * qt),
                inst: e.createBuffer({
                    size: o0 * qt * 4,
                    usage: s.VERTEX | s.COPY_DST
                }),
                count: 0
            });
        }
        const he = w.filter(j => j.family === "tall");
        K.far.forEach((j, Y) => {
            const te = {
                family: "far",
                reach: j.reach,
                sway: j.sway,
                grow: j.grow || 1,
                vent: 0,
                shore: !1,
                verts: j.mesh.length / _0,
                buf: g(j.mesh, s.VERTEX),
                data: new Float32Array(o0 * qt),
                inst: e.createBuffer({
                    size: o0 * qt * 4,
                    usage: s.VERTEX | s.COPY_DST
                }),
                count: 0
            };
            w.push(te), he[Y].far = te;
        });
        const W = w.filter(j => j.family === "herd");
        (K.herdFar || []).forEach((j, Y) => {
            const te = {
                family: "herdfar",
                reach: j.reach,
                sway: j.sway,
                grow: W[Y].grow,
                pack: W[Y].pack,
                vent: 0,
                shore: !1,
                verts: j.mesh.length / _0,
                buf: g(j.mesh, s.VERTEX),
                data: new Float32Array(o0 * qt),
                inst: e.createBuffer({
                    size: o0 * qt * 4,
                    usage: s.VERTEX | s.COPY_DST
                }),
                count: 0
            };
            w.push(te), W[Y].far = te;
        });
        const D = w.filter(j => j.family === "plant");
        (K.farPlants || []).forEach((j, Y) => {
            const te = {
                family: "plantfar",
                reach: j.reach,
                sway: j.sway,
                grow: 1,
                vent: 0,
                shore: D[Y].shore,
                verts: j.mesh.length / _0,
                buf: g(j.mesh, s.VERTEX),
                data: new Float32Array(o0 * qt),
                inst: e.createBuffer({
                    size: o0 * qt * 4,
                    usage: s.VERTEX | s.COPY_DST
                }),
                count: 0
            };
            w.push(te), D[Y].far = te;
        }), O = ge, E = null, me = null, be = 0;
    }
    let me = null, be = 0, quality = 2;
    const L = [ 0, 1, 0 ];
    function R(A, q, B, H, ue) {
        const X = q.mined || {}, ee = A.log.bases[Us(A, q)], ge = hn(A, q), Ee = un(A, q), ae = quality + "/" + Object.keys(X).length + (ee ? "/b" : "") + (ge ? "/s" : "") + (Ee ? "/h" : "") + "/" + Math.floor(q.t / 240), Oe = !E;
        if (!me && (Oe || E.changed !== ae || Math.abs(E.x - B) > 40 || Math.abs(E.z - H) > 40) && (E = {
            x: B,
            z: H,
            changed: ae
        }, me = V(A, q, B, H, ue, X, ee, ge, Ee)), !me) return;
        const he = performance.now() + (Oe ? 1e9 : 2.5);
        for (;!me.next().done; ) if (performance.now() > he) return;
        me = null;
    }
    function* V(A, q, B, H, ue, X, ee, ge, Ee) {
        const ae = _, Oe = ue * Et + .7, he = w.filter(P => P.family === "tall"), W = w.filter(P => P.family === "plant"), D = w.filter(P => P.family === "stone");
        for (const P of w) P.count = 0;
        J = 0;
        const j = w.find(P => P.family === "node"), Y = w.find(P => P.family === "base"), te = w.find(P => P.family === "plume"), ye = w.filter(P => P.family === "herd"), Se = w.filter(P => P.family === "stack"), ve = W.filter(P => P.shore), Ie = W.filter(P => !P.shore && !P.carpet), G = W.filter(P => P.carpet), re = (P, Pe, Te) => {
            if (L[1] <= .02) return 1;
            let je = 1, ot = 0, ft = P, at = Pe + 3, Ge = Te;
            for (let qe = 0; qe < 4 + quality && je > 0; qe++) {
                const dt = 7 + qe * 11;
                ft += L[0] * dt, at += L[1] * dt, Ge += L[2] * dt, ot += dt, je = Math.min(je, Math.max(0, Math.min(1, .5 + (at - xt(A, ft, Ge)) / (ot * .11))));
            }
            return je;
        }, le = (P, Pe, Te, je, ot, ft, at, Ge, qe) => {
            if (P.count >= o0) return;
            const dt = Math.floor(at) + re(Pe, Te, je) * .9, it = P.count++ * qt, rt = P.data;
            rt[it] = Pe, rt[it + 1] = Te, rt[it + 2] = je, rt[it + 3] = ot, rt[it + 4] = ft,
            rt[it + 5] = dt, rt[it + 6] = Ge, rt[it + 7] = qe;
        }, xe = (P, Pe, Te, je, ot, ft, at) => {
            const Ge = Math.hypot(Pe - B, je - H);
            if (!P.fine || !P.far) {
                le(Ge > _d && P.far ? P.far : P, Pe, Te, je, ot, ft, E0, P.sway, at);
                return;
            }
            Ge < ss + 40 && le(P, Pe, Te, je, ot, ft, ss, P.sway, at), Ge > ss * .72 - 40 && le(P.far, Pe, Te, je, ot, ft, Cs + E0, P.sway, at);
        }, De = (P, Pe, Te, je, ot, ft, at, Ge) => {
            if (!P.far) {
                le(P, Pe, Te, je, ot, ft, A0, P.sway, at);
                return;
            }
            const qe = Math.hypot(Pe - B, je - H), dt = P.carpet ? $c : ss;
            qe < dt + 40 && le(P, Pe, Te, je, ot, ft, dt, P.sway, at), !Ge && qe > dt * .72 - 40 && qe < (P.carpet ? 160 : A0) && le(P.far, Pe, Te, je, ot, ft, Cs * (P.carpet ? 4 : 1) + (P.carpet ? 160 : A0), P.sway, at);
        }, tt = (ka(A, q) || []).map(P => [ P[0] + Math.round((B - P[0]) / Ve) * Ve, P[1], P[2] ]), Fe = (P, Pe, Te = 1) => tt.some(je => Math.hypot(P - je[0], Pe - je[1]) < (x0 + Te) * b0), lt = Ee && [ Ee[0] + Math.round((B - Ee[0]) / Ve) * Ve, Ee[1] ], pt = Ve / Bt, ct = Ve / Rs, ht = (P, Pe) => xt(A, P, Pe);
        for (let P = Math.floor((H - E0) / Bt); P <= (H + E0) / Bt; P++) {
            yield;
            for (let Pe = Math.floor((B - E0) / Bt); Pe <= (B + E0) / Bt; Pe++) {
                const Te = (Pe % pt + pt) % pt;
                if (ye.length && Ke(ae, Te, P, 40) < .022 && !Fe((Pe + .5) * Bt, (P + .5) * Bt, 3)) {
                    const Qe = (Pe + .5) * Bt, ze = (P + .5) * Bt, wt = xt(A, Qe, ze), St = ye[Ke(ae, Te, P, 41) * ye.length | 0], zs = St.pack[0] + (Ke(ae, Te, P, 42) * (St.pack[1] - St.pack[0] + 1) | 0), T0 = Math.hypot(Qe - B, ze - H);
                    if (wt > Oe + 2 && T0 < 560) for (let e0 = 0; e0 < zs; e0++) {
                        if (e0===0 && T0<130 && quality>0) {
                            const prints=w.find(group=>group.family==="prints");
                            const phase=A.tick/60*.045+Qe*.012+ze*.021;
                            const angle=Ke(ae, Te, P, 60)*6.283;
                            const spread=4+13*Ke(ae, Te, P, 70);
                            if(prints) for(let step=1;step<9;step++) {
                                const past=phase-step*.066;
                                const dx=Qe+Math.cos(past)*18+spread*Math.cos(angle), dz=ze+Math.sin(past*1.3)*18+spread*Math.sin(angle);
                                const level=ht(dx,dz);
                                if(level>Oe) le(prints,dx,level+.025,dz,1,past,96,0,.4);
                            }
                        }
                        const N0 = (1.5 + 1.3 * Ke(ae, Te, P, 50 + e0)) * St.grow, cs = Ke(ae, Te, P, 60 + e0) * 6.283, en = Ke(ae, Te, P, 70 + e0);
                        if (!St.far) {
                            le(St, Qe, wt, ze, N0, cs, 520, 200, en);
                            continue;
                        }
                        T0 < ss + 40 + 42 && le(St, Qe, wt, ze, N0, cs, ss, 200, en), le(St.far, Qe, wt, ze, N0, cs, Cs + 520, 200, en);
                    }
                }
                if (Se.length && Ke(ae, Te, P, 90) < .05) {
                    const Qe = (Pe + .5) * Bt, ze = (P + .5) * Bt;
                    Math.hypot(Qe - B, ze - H) < E0 && xt(A, Qe, ze) < Oe && (xt(A, Qe + 60, ze) > Oe + 1 || xt(A, Qe - 60, ze) > Oe + 1 || xt(A, Qe, ze + 60) > Oe + 1 || xt(A, Qe, ze - 60) > Oe + 1) && le(Se[Ke(ae, Te, P, 91) * Se.length | 0], Qe, Oe - 1.5, ze, 1.6 + 2.2 * Ke(ae, Te, P, 92), Ke(ae, Te, P, 93) * 6.283, E0, 0, Ke(ae, Te, P, 94));
                }
                const je = Bl(ae, Z, ht, Oe, Pe, P, B, H, E0);
                if (je && (Fe(je.px, je.pz) || lt && Math.hypot(je.px - lt[0], je.pz - lt[1]) < 36) || !je) continue;
                const ot = je.px, ft = je.py, at = je.pz, Ge = je.nx, qe = je.nz;
                let dt = ((Ba(ae, Te * .05 + 40, P * .05) * 1.5 * he.length | 0) + (Ke(ae, Te, P, 4) < .2 ? 1 : 0)) % he.length;
                dt === K.rare && Ke(ae, Te, P, 8) > .03 && (dt = 0);
                const it = he[dt], rt = je.size * it.grow;
                if (xe(it, ot, ft - .3, at, rt, Ke(ae, Te, P, 6) * 6.283, Ke(ae, Te, P, 7)), it.vent && te && Math.hypot(ot - B, at - H) < 560 && le(te, ot, ft - .3 + it.vent * rt, at, rt * 1.3, 0, 520, 100, Ke(ae, Te, P, 9)),
                J < o0) {
                    const Qe = J++ * qt;
                    T[Qe] = ot, T[Qe + 1] = ft, T[Qe + 2] = at, T[Qe + 3] = it.reach * rt, T[Qe + 4] = Ge,
                    T[Qe + 5] = 4, T[Qe + 6] = qe, T[Qe + 7] = 0;
                }
            }
        }
        for (let P = Math.floor((H - A0) / Rs); P <= (H + A0) / Rs; P++) {
            yield;
            for (let Pe = Math.floor((B - A0) / Rs); Pe <= (B + A0) / Rs; Pe++) {
                const Te = (Pe % ct + ct) % ct, je = Ke(ae, Te, P, 11);
                if (oo(ae, Pe, P)) {
                    const Qe = (Pe + .5) * Zt, ze = (P + .5) * Zt, wt = xt(A, Qe, ze);
                    !X[Pe + "," + P] && wt >= Oe && Math.hypot(Qe - B, ze - H) < A0 && le(j, Qe, wt - .1, ze, 1, Ke(ae, Te, P, 15) * 6.283, A0, 0, .5);
                    continue;
                }
                const ot = je > K.smallChance;
                if (ot && !(es && je < Math.min(.8, K.smallChance * Bd))) continue;
                const ft = (Pe + Ke(ae, Te, P, 12)) * Rs, at = (P + Ke(ae, Te, P, 13)) * Rs;
                if (Math.hypot(ft - B, at - H) > (ot ? ss + 40 : A0)) continue;
                const Ge = xt(A, ft, at);
                if (Ge < Oe || ks && tt.length && Fe(ft, at, 0)) continue;
                const qe = Ba(ae, Te * .04 + 9, P * .04 + 9), dt = Ke(ae, Te, P, 14), it = Ke(ae, Te, P, 15) * 6.283, rt = Ke(ae, Te, P, 16);
                if (!W.length || je < K.smallChance * K.stoneShare && !(ve.length && Ge < Oe + 4.5) || Ge > Et * .86) le(D[Ke(ae, Te, P, 17) * D.length | 0], ft, Ge - .15, at, .5 + 2.6 * dt * dt, it, A0, 0, rt); else if (ve.length && Ge < Oe + 4.5) {
                    const Qe = ve[rt * ve.length | 0];
                    De(Qe, ft, Ge - .05, at, .6 + .9 * dt, it, rt, ot);
                } else if (qe > .35 && Ie.length) {
                    const Qe = Ie[(qe * 2.2 * Ie.length | 0) % Ie.length];
                    De(Qe, ft, Ge - .05, at, .6 + .9 * dt, it, rt, ot);
                } else G.length && Ke(ae, Te, P, 18) < (qe - .05) / .2 && De(G[rt * G.length | 0], ft, Ge - .05, at, .5 + .7 * dt, it, rt, ot);
            }
        }
        if (ee && le(Y, ee[0], xt(A, ee[0], ee[1]), ee[1], 1, 0, 4e3, 0, .5), lt) {
            const P = ht(lt[0], lt[1]), Pe = w.filter(Te => Te.family === "person");
            le(w.find(Te => Te.family === "home"), lt[0], P, lt[1], 1, .7854, 4e3, 0, .5), se && [ [ 0, 12, .94, 9 ], [ ...Kn, .62, 1 ] ].forEach(([Te, je, ot, ft], at) => le(Pe[ft], lt[0] + Te, ht(lt[0] + Te, lt[1] + je), lt[1] + je, ot, 3.14159, 900, at && se === 2 ? 203 : 0, .5));
        }
        vsHabitat(w, le, ht, Fe, ae, B, H, Oe, quality);
        for (const P of tt) {
            if (Math.hypot(P[0] - B, P[1] - H) > 3200) continue;
            const Pe = w.find(Ge => Ge.family === "lamp"), Te = w.filter(Ge => Ge.family === "block"), je = w.filter(Ge => Ge.family === "blockfar"), ot = w.filter(Ge => Ge.family === "blockfarthest"), ft = w.filter(Ge => Ge.family === "person"), at = La(A, q, P);
            vsCityDetails(w, le, ht, P, at, ae, C, Oe, B, H);
            for (let Ge = -x0; Ge <= x0; Ge++) for (let qe = -x0; qe <= x0; qe++) {
                const dt = vsDl(at, qe, Ge);
                if (!dt) continue;
                const it = P[0] + qe * b0, rt = P[1] + Ge * b0, Qe = ht(it, rt), Pad = dt === "s" ? Qe : vsBlockSite(ht, it, rt).pad;
                if (!(Qe < Oe)) if (dt === "s") {
                    if (Pe && (qe % 3 !== 0 || Ge % 3 !== 0) && Math.hypot(it - B, rt - H) < 420) {
                        const ze = Ge % 3 !== 0, wt = qe + Ge & 1 ? 1 : -1, St = ze ? 8.2 * wt : 0, zs = ze ? 0 : 8.2 * wt;
                        if (le(Pe, it + St, ht(it + St, rt + zs), rt + zs, 1, ze ? wt > 0 ? 3.14159 : 0 : wt > 0 ? -1.5708 : 1.5708, 900, 0, .5),
                        !de && he.length && (qe * 7 + Ge * 13 & 3) < 2) {
                            const T0 = it - St, e0 = rt - zs, N0 = he.find(cs => cs.sway === 1) || he[0];
                            xe(N0, T0, ht(T0, e0) - .3, e0, .55 + .25 * Ke(ae, qe, Ge, 41), Ke(ae, qe, Ge, 42) * 6.283, Ke(ae, qe, Ge, 43));
                        }
                    }
                    for (let ze = 0; ze < C; ze++) Math.hypot(it - B, rt - H) < 260 && le(ft[Ke(ae, qe + ze * 3, Ge, 99) * ft.length | 0], it + (Ke(ae, qe, Ge, 60 + ze) - .5) * (Ge % 3 ? 9 : 4), Qe, rt + (Ke(ae, qe, Ge, 70 + ze) - .5) * (Ge % 3 ? 4 : 9), .95 + Ke(ae, qe, Ge, 80 + ze) * .2, Ke(ae, qe, Ge, 90 + ze) * 6.283, 400, Ge % 3 ? 202 : 201, Ke(ae, qe + ze * 7, Ge, 95));
                } else if (ks && ot.length) {
                    const ze = Math.hypot(it - B, rt - H), wt = dt.v * 5 + dt.shape, St = .3 + Ke(ae, qe, Ge, 97) * .4;
                    ze < Po + 40 && le(Te[wt], it, Pad, rt, dt.big, .7854, Po, -1-dt.district, St), ze > Po * .72 - 40 && ze < Io + 40 && le(je[wt], it, Pad, rt, dt.big, .7854, Cs * 2 + Io, -1-dt.district, St),
                    ze > Io * .72 - 40 && le(ot[wt], it, Pad, rt, dt.big, .7854, Cs * 3 + 4e3, -1-dt.district, St);
                } else le((je.length && Math.hypot(it - B, rt - H) > jd ? je : Te)[dt.v * 5 + dt.shape], it, Pad, rt, dt.big, .7854, 4e3, -1-dt.district, .3 + Ke(ae, qe, Ge, 97) * .4);
            }
        }
        if (ge) {
            const P = ge[0] + Math.round((B - ge[0]) / Ve) * Ve;
            le(w.find(Pe => Pe.family === "shard"), P, xt(A, P, ge[1]), ge[1], 1, 0, 4e3, 0, .5);
        }
        for (const P of w) P.count && e.queue.writeBuffer(P.inst, 0, P.data, 0, P.count * qt),
        P.shown = P.count;
        J && e.queue.writeBuffer(Q, 0, T, 0, J * qt), be = J;
    }
    let N = null, U = "";
    const $ = e.createBuffer({
        size: qt * 4,
        usage: s.VERTEX | s.COPY_DST
    }), ne = new Float32Array(qt), ce = 4.6, pe = .33 * ce;
    function ke(A) {
        if (U === A.name) return;
        N && N.buf.destroy();
        const q = [], B = (he, W, D) => q.push(he[0], he[1], he[2], W[0], W[1], W[2], D[0], D[1], D[2]), H = (he, W, D, j) => ((W[1] - he[1]) * (D[2] - he[2]) - (W[2] - he[2]) * (D[1] - he[1])) * j[0] + ((W[2] - he[2]) * (D[0] - he[0]) - (W[0] - he[0]) * (D[2] - he[2])) * j[1] + ((W[0] - he[0]) * (D[1] - he[1]) - (W[1] - he[1]) * (D[0] - he[0])) * j[2] >= 0, ue = (he, W, D, j, Y) => {
            const te = H(he, W, D, j);
            B(he, j, Y), B(te ? W : D, j, Y), B(te ? D : W, j, Y);
        }, X = (he, W, D, j) => {
            const Y = H(he[0], W[0], D[0], he[1]), te = Y ? W : D, ye = Y ? D : W;
            B(he[0], he[1], j), B(te[0], te[1], j), B(ye[0], ye[1], j);
        }, ee = he => Lo(A, he).map(W => Math.min(1, W * 2.6 + .06)), ge = (he, W) => {
            let D = 1e9, j = -1e9;
            for (let Y = 0; Y < he.length; Y++) {
                const te = he[Y], ye = he[(Y + 1) % he.length];
                if ((te[0] - W) * (ye[0] - W) <= 0 && te[0] !== ye[0]) {
                    const Se = te[1] + (ye[1] - te[1]) * (W - te[0]) / (ye[0] - te[0]);
                    D = Math.min(D, Se), j = Math.max(j, Se);
                }
            }
            return j >= D ? [ D, j ] : null;
        }, Ee = (he, W, D, j, Y, te = 1) => {
            const ye = he.map(le => le[0]), Se = Math.min(...ye), ve = Math.max(...ye), Ie = [], G = 12, re = 12;
            for (let le = 0; le <= G; le++) {
                const xe = Se + (ve - Se) * (.004 + .992 * le / G), De = ge(he, xe);
                if (!De) continue;
                const tt = (De[0] + De[1]) / 2, Fe = Math.max(.004, (De[1] - De[0]) / 2 * te), lt = Math.min(Fe * W, D), pt = [];
                for (let ct = 0; ct < re; ct++) {
                    const ht = ct / re * 6.2831853, P = Math.cos(ht), Pe = Math.sin(ht);
                    pt.push([ [ xe * ce, pe + j * ce + Pe * lt * ce, (tt + P * Fe) * ce ], pr([ 0, Pe / lt, P / Fe ]) ]);
                }
                Ie.push(pt);
            }
            for (let le = 0; le + 1 < Ie.length; le++) for (let xe = 0; xe < re; xe++) {
                const De = Ie[le][xe], tt = Ie[le][(xe + 1) % re], Fe = Ie[le + 1][xe], lt = Ie[le + 1][(xe + 1) % re], pt = Y.map(ct => ct * (.75 + .35 * Math.max(0, De[1][1])));
                X(De, Fe, tt, pt), X(lt, tt, Fe, pt);
            }
            for (const [le, xe] of [ [ Ie[0], -1 ], [ Ie[Ie.length - 1], 1 ] ]) for (let De = 1; De + 1 < re; De++) ue(le[0][0], le[De][0], le[De + 1][0], [ xe, 0, 0 ], Y.map(tt => tt * .6));
        }, ae = (he, W, D, j) => {
            const Y = he.map(Se => [ Se[0] * ce, Se[1] * ce ]), te = pe + W * ce, ye = pe + D * ce;
            for (let Se = 1; Se + 1 < Y.length; Se++) ue([ Y[0][0], ye, Y[0][1] ], [ Y[Se][0], ye, Y[Se][1] ], [ Y[Se + 1][0], ye, Y[Se + 1][1] ], [ 0, 1, 0 ], j),
            ue([ Y[0][0], te, Y[0][1] ], [ Y[Se][0], te, Y[Se][1] ], [ Y[Se + 1][0], te, Y[Se + 1][1] ], [ 0, -1, 0 ], j.map(ve => ve * .5));
            for (let Se = 0; Se < Y.length; Se++) {
                const ve = Y[Se], Ie = Y[(Se + 1) % Y.length], G = pr([ Ie[1] - ve[1], 0, ve[0] - Ie[0] ]), re = j.map(le => le * .7);
                ue([ ve[0], te, ve[1] ], [ Ie[0], te, Ie[1] ], [ ve[0], ye, ve[1] ], G, re), ue([ ve[0], ye, ve[1] ], [ Ie[0], te, Ie[1] ], [ Ie[0], ye, Ie[1] ], G, re);
            }
        };
        for (const he of A.parts) for (const W of he.mirror ? [ 1, -1 ] : [ 1 ]) {
            const D = he.p.map(([Y, te]) => [ Y, te * W ]), j = ee(he.c);
            he.kind === "hull" ? Ee(D, .8, .15, 0, j) : he.kind === "engine" ? Ee(D, 1, .14, 0, j) : he.kind === "glass" ? Ee(D, 1.1, .1, .085, [ .03, .045, .07 ]) : he.kind === "panel" ? ae(D, -.03, .03, j) : he.kind === "edge" && !he.mirror ? Ee(D, .8, .15, 0, j, 1.06) : (he.kind === "edge" || he.kind === "line" && he.mirror) && ae(D, .03, .042, j);
        }
        for (const [he, W] of [ [ .42, 0 ], [ -.5, .26 ], [ -.5, -.26 ] ]) {
            const D = he * ce, j = W * ce, Y = [ .2, .21, .25 ], te = .07, ye = pe - .08 * ce;
            for (let Se = 0; Se < 6; Se++) {
                const ve = Se / 6 * 6.2831853, Ie = (Se + 1) / 6 * 6.2831853, G = pr([ Math.cos(ve + .5), 0, Math.sin(ve + .5) ]), re = (le, xe, De) => [ D + Math.cos(le) * xe, De, j + Math.sin(le) * xe ];
                ue(re(ve, te, .12), re(Ie, te, .12), re(ve, te, ye), G, Y), ue(re(ve, te, ye), re(Ie, te, .12), re(Ie, te, ye), G, Y),
                ue([ D, .13, j ], re(ve, .42, .1), re(Ie, .42, .1), [ 0, 1, 0 ], Y), ue(re(ve, .42, .1), re(Ie, .42, .1), re(ve, .42, 0), G, Y.map(le => le * .6)),
                ue(re(ve, .42, 0), re(Ie, .42, .1), re(Ie, .42, 0), G, Y.map(le => le * .6));
            }
        }
        const Oe = new Float32Array(q);
        N = {
            buf: g(Oe, s.VERTEX),
            verts: Oe.length / _0
        }, U = A.name;
    }
    return {
        covers(A) {
            return !!A.terrain;
        },
        standing: () => w,
        busy: () => !!me,
        draw(A, q, B, H, ue, X, ee, ge, Ee, ae, Oe, he, W, D, j, Y, tier) {
            quality = tier;
            L[0] = D, L[1] = j, L[2] = Y, S !== B + "x" + H && (F && F.destroy(), F = e.createTexture({
                size: [ B, H ],
                format: "depth24plus",
                usage: GPUTextureUsage.RENDER_ATTACHMENT
            }), I = F.createView(), S = B + "x" + H), ie(ee, ge, Ee), R(ee, ge, ae, Oe, he);
            const te = A.beginRenderPass({
                colorAttachments: [ {
                    view: q,
                    loadOp: "clear",
                    storeOp: "store",
                    clearValue: {
                        r: 0,
                        g: 0,
                        b: 0,
                        a: 1
                    }
                } ],
                depthStencilAttachment: {
                    view: I,
                    depthClearValue: 1,
                    depthLoadOp: "clear",
                    depthStoreOp: "discard"
                }
            });
            te.setBindGroup(0, ue), te.setBindGroup(1, X), te.setPipeline(f), te.draw(3), te.setPipeline(d),
            te.setVertexBuffer(0, k), te.setIndexBuffer(z, "uint32"), te.drawIndexed(y.length, zd),
            be && (te.setPipeline(p), te.setVertexBuffer(0, Q), te.draw(6, be)), te.setPipeline(h);
            for (const ye of w) ye.shown && (te.setVertexBuffer(0, ye.buf), te.setVertexBuffer(1, ye.inst),
            te.draw(ye.verts, ye.shown));
            Z === "living" ? (te.setPipeline(u), te.draw(21, Yc)) : Z === "ocean" && !de && (te.setPipeline(m),
            te.draw(9, Gd)), ge.foot ? (ke(W), ne.set([ ge.x, xt(ee, ge.x, ge.z), ge.z, 1, ge.yaw, 4000.9, 0, .5 ]),
            e.queue.writeBuffer($, 0, ne), te.setPipeline(h), te.setVertexBuffer(0, N.buf),
            te.setVertexBuffer(1, $), te.draw(N.verts, 1)) : (te.setPipeline(b), te.draw(3)),
            te.end();
        }
    };
}
