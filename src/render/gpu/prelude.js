/**
 * Voidstruck module: next/src/render/gpu
 * Part: prelude (inner scope, inside the game closure)
 * WebGPU adapter/device bootstrap, the async pipeline helper (vsPipe) and the WGSL prelude (Globals struct + fullscreen vertex) shared by every pass.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Jt();// Globals occupies 12 aligned vec4 blocks. The first seven retain camera,
// lighting, ship, timing and input values. The last five are packed in
// vsPackView. Projection and lens positions are in the same world plane.
var xc=48,n0=/*wgsl*/`struct Globals{cam:vec2f,viewScale:vec2f,res:vec2f,time:f32,planetTilt:f32,lightPos:vec2f,hue:f32,seed:f32,ship:vec4f,fx:vec4f,pad:vec4f,motion:vec4f,
    optics: vec4f,  // detail tier, edge filter, exposure, motion intensity
    lens: vec4f,    // black hole world position, radius, charge
    hull: vec4f,    // health, engine output, class, in slingshot transit
    sun: vec4f,     // primary color, ambient daylight
    climate: vec4f, // local surface weather, seasonal phase, biome, Earth years
};
@group(0)@binding(0)var<uniform>G:Globals;

// Inverse thin lens mapping. Outside the hole's influence the shift
// vanishes. Ship, overlays and foreground bodies bypass it entirely.
fn bend(world:vec2f)->vec2f {
    if (G.lens.z <= 0.) { return vec2f(0.); }
    let delta = world - G.lens.xy;
    let r = length(delta) / G.lens.z;
    let falloff = 1. - smoothstep(3., 5.+min(3.,G.optics.x*1.5), r);
    let strength = 1.45 + .5*G.lens.w*G.optics.w;
    return delta * (strength*falloff / max(1.,r*r));
}
fn behindLens(body:vec2f)->bool {
    return G.lens.z > 0. && distance(body,G.ship.xy) > distance(G.lens.xy,G.ship.xy);
}
fn ss(a:f32,b:f32,x:f32)->f32{return smoothstep(a,b,x);}fn hash21(p:vec2f)->f32{var q=fract(p*vec2f(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}fn hash31(p:vec3f)->f32{var q=fract(p*vec3f(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}fn noise2(p:vec2f)->f32{let i=floor(p);let f=fract(p);let u=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2f(1,0)),u.x),mix(hash21(i+vec2f(0,1)),hash21(i+vec2f(1,1)),u.x),u.y);}fn noise3(p:vec3f)->f32{let i=floor(p);let f=fract(p);let u=f*f*(3.-2.*f);return mix(mix(mix(hash31(i),hash31(i+vec3f(1,0,0)),u.x),mix(hash31(i+vec3f(0,1,0)),hash31(i+vec3f(1,1,0)),u.x),u.y),mix(mix(hash31(i+vec3f(0,0,1)),hash31(i+vec3f(1,0,1)),u.x),mix(hash31(i+vec3f(0,1,1)),hash31(i+vec3f(1,1,1)),u.x),u.y),u.z);}fn fbm2(p0:vec2f,octaves:i32)->f32{var p=p0;var s=0.;var a=.5;var n=0.;for(var i=0;i<octaves;i++){s+=a*noise2(p);n+=a;p=p*2.03+vec2f(17.1,9.2);a*=.5;}return s/n;}fn fbm3(p0:vec3f,octaves:i32)->f32{var p=p0;var s=0.;var a=.5;var n=0.;for(var i=0;i<octaves;i++){s+=a*noise3(p);n+=a;p=p*2.03+vec3f(17.1,9.2,4.7);a*=.5;}return s/n;}fn hsv(h:f32,s:f32,v:f32)->vec3f{let k=vec3f(1.,2./3.,1./3.);let p=abs(fract(vec3f(h)+k)*6.-3.);return v*mix(vec3f(1.),clamp(p-1.,vec3f(),vec3f(1.)),s);}fn corner(i:u32)->vec2f{let c=array<vec2f,6>(vec2f(-1,-1),vec2f(1,-1),vec2f(-1,1),vec2f(-1,1),vec2f(1,-1),vec2f(1,1));return c[i];}fn toClip(world:vec2f)->vec4f{let p=(world-G.cam)*G.viewScale;return vec4f(p.x,-p.y,0.,1.);}`,g0="@vertex fn vs(@builtin(vertex_index)i:u32)->@builtin(position)vec4f{return vec4f(f32((i<<1u)&2u)*2.-1.,f32(i&2u)*2.-1.,0.,1.);}",wc=2,gc=40,wo=16,Mc=8,Za=12,kc=8,xs=1024,ws=512,M0=64;
