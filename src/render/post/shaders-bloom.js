/**
 * Voidstruck module: next/src/render/post
 * Part: shaders-bloom (inner scope, inside the game closure)
 * Post-processing WGSL: bright pass, separable blur (bloom), final HDR composite, and the jump-warp lanes pass. Pipelines are created by the space renderer (ih) from these sources.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
var pd=g0+"@group(0)@binding(0)var src:texture_2d<f32>;@group(0)@binding(1)var samp:sampler;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let size=vec2f(textureDimensions(src));let uv=pos.xy*4./size;let o=1./size;var c=textureSampleLevel(src,samp,uv+vec2f(-o.x,-o.y),0.).rgb+textureSampleLevel(src,samp,uv+vec2f(o.x,-o.y),0.).rgb+textureSampleLevel(src,samp,uv+vec2f(-o.x,o.y),0.).rgb+textureSampleLevel(src,samp,uv+vec2f(o.x,o.y),0.).rgb;c=clamp(c*.25,vec3f(),vec3f(32.));let l=max(c.r,max(c.g,c.b));let t=clamp((l-.7)/.6,0.,1.);return vec4f(c*t*t*(3.-2.*t),1.);}",md=g0+"@group(0)@binding(0)var src:texture_2d<f32>;@group(0)@binding(1)var samp:sampler;@group(0)@binding(2)var<uniform>dir:vec4f;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let size=vec2f(textureDimensions(src));let uv=pos.xy/size;let d=dir.xy/size;var c=textureSampleLevel(src,samp,uv,0.).rgb*.2270270;c+=(textureSampleLevel(src,samp,uv+d*1.3846154,0.).rgb+textureSampleLevel(src,samp,uv-d*1.3846154,0.).rgb)*.3162162;c+=(textureSampleLevel(src,samp,uv+d*3.2307692,0.).rgb+textureSampleLevel(src,samp,uv-d*3.2307692,0.).rgb)*.0702703;return vec4f(c,1.);}",yd=n0+g0+/*wgsl*/`@group(1)@binding(0)var scene:texture_2d<f32>;@group(1)@binding(1)var glow:texture_2d<f32>;@group(1)@binding(2)var samp:sampler;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let shake=G.lens.w*G.lens.w*G.optics.w;
    let uv=(pos.xy+shake*vec2f(sin(G.time*31.),cos(G.time*37.))*1.4)/G.pad.xy;
    let pixel=1./G.pad.xy;
    var c=textureSampleLevel(scene,samp,uv,0.).rgb;
    if (G.optics.y>.5) {
        let dx=vec2f(pixel.x,0.);
        let dy=vec2f(0.,pixel.y);
        let a=textureSampleLevel(scene,samp,uv-dx,0.).rgb;
        let b=textureSampleLevel(scene,samp,uv+dx,0.).rgb;
        let d=textureSampleLevel(scene,samp,uv-dy,0.).rgb;
        let e=textureSampleLevel(scene,samp,uv+dy,0.).rgb;
        let x=length(a-b);
        let y=length(d-e);
        let along=select((a+b)*.5,(d+e)*.5,x>y);
        c=mix(c,along,smoothstep(.12,.58,x+y)*.38);
    }
    let core=textureSampleLevel(glow,samp,uv,0.).rgb;
    var bloom=core;
    if (G.optics.x>0.) {
        var halo=vec3f(0.);
        let count=select(4,8,G.optics.x>1.);
        for (var i=0;i<count;i++) {
            let a=6.283185*f32(i)/f32(count);
            let dir=vec2f(cos(a),sin(a));
            halo+=textureSampleLevel(glow,samp,uv+dir*pixel*14.,0.).rgb;
            if(G.optics.x>2.) {halo+=.4*textureSampleLevel(glow,samp,uv+dir*pixel*30.,0.).rgb;}
        }
        bloom=.68*core+.32*halo/f32(count);
    }
    let grade=mix(vec3f(1.),clamp(G.sun.rgb,vec3f(.5),vec3f(1.4)),.08);
    c=(c+bloom*.72)*grade*G.optics.z;
    // Smooth highlight compression with unit slope at the knee. Scaling
    // all channels together preserves the hue of very bright sources.
    let peak = max(c.r, max(c.g, c.b));
    let knee = .72;
    if (peak > knee) {
        let headroom = 1. - knee;
        let mapped = knee + headroom * (1. - exp(-(peak - knee) / headroom));
        c *= mapped / peak;
        // Very bright coloured sources (sun glints, star cores, jump
        // flashes) roll toward white instead of clipping to a flat,
        // fully saturated colour; mild highlights keep their hue.
        let spill = 1. - exp(-max(peak - 1., 0.) * .15);
        c = mix(c, vec3f(mapped), spill * .85);
    }
let q=uv-.5;c*=1.-dot(q,q)*.29;c+=vec3f(.35,.6,1.)*G.fx.y*G.fx.y*dot(q,q)*1.6;c=mix(c,vec3f(1.,.97,.92),clamp(G.fx.w,0.,1.));c+=(hash21(floor(pos.xy))-.5)/255.;
    return vec4f(c,1.);
}`;
