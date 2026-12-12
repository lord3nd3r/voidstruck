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
var pd=g0+"@group(0)@binding(0)var src:texture_2d<f32>;@group(0)@binding(1)var samp:sampler;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let size=vec2f(textureDimensions(src));let uv=pos.xy*4./size;let o=1./size;var c=textureSampleLevel(src,samp,uv+vec2f(-o.x,-o.y),0.).rgb+textureSampleLevel(src,samp,uv+vec2f(o.x,-o.y),0.).rgb+textureSampleLevel(src,samp,uv+vec2f(-o.x,o.y),0.).rgb+textureSampleLevel(src,samp,uv+vec2f(o.x,o.y),0.).rgb;c=clamp(c*.25,vec3f(),vec3f(32.));let l=max(c.r,max(c.g,c.b));let t=clamp((l-.7)/.6,0.,1.);return vec4f(c*t*t*(3.-2.*t),1.);}",md=g0+"@group(0)@binding(0)var src:texture_2d<f32>;@group(0)@binding(1)var samp:sampler;@group(0)@binding(2)var<uniform>dir:vec4f;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let size=vec2f(textureDimensions(src));let uv=pos.xy/size;let d=dir.xy/size;var c=textureSampleLevel(src,samp,uv,0.).rgb*.2270270;c+=(textureSampleLevel(src,samp,uv+d*1.3846154,0.).rgb+textureSampleLevel(src,samp,uv-d*1.3846154,0.).rgb)*.3162162;c+=(textureSampleLevel(src,samp,uv+d*3.2307692,0.).rgb+textureSampleLevel(src,samp,uv-d*3.2307692,0.).rgb)*.0702703;return vec4f(c,1.);}",yd=n0+g0+/*wgsl*/`fn aaLuma(c:vec3f)->f32{let m=c/(1.+c);return sqrt(dot(m,vec3f(.299,.587,.114)));}
fn ign(p:vec2f)->f32{return fract(52.9829189*fract(dot(p,vec2f(.06711056,.00583715))));}
@group(1)@binding(0)var scene:texture_2d<f32>;@group(1)@binding(1)var glow:texture_2d<f32>;@group(1)@binding(2)var samp:sampler;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let shake=G.lens.w*G.lens.w*G.optics.w;
    let uv=(pos.xy+shake*vec2f(sin(G.time*31.),cos(G.time*37.))*1.4)/G.pad.xy;
    let pixel=1./G.pad.xy;
    var c=textureSampleLevel(scene,samp,uv,0.).rgb;
    if (G.optics.y>.5) {
        // Edge-aware smoothing (FXAA-style, single pass). Edges are found on
        // tone-mapped luma, so a very bright HDR source cannot trigger a blur
        // by itself. Flat or low-contrast texture stays below the threshold.
        // The blend direction comes from the local gradient and the result
        // depends only on the current frame's pixels, so nothing shimmers.
        let lM=aaLuma(c);
        let lN=aaLuma(textureSampleLevel(scene,samp,uv-vec2f(0.,pixel.y),0.).rgb);
        let lS=aaLuma(textureSampleLevel(scene,samp,uv+vec2f(0.,pixel.y),0.).rgb);
        let lW=aaLuma(textureSampleLevel(scene,samp,uv-vec2f(pixel.x,0.),0.).rgb);
        let lE=aaLuma(textureSampleLevel(scene,samp,uv+vec2f(pixel.x,0.),0.).rgb);
        let hi=max(lM,max(max(lN,lS),max(lW,lE)));
        let range=hi-min(lM,min(min(lN,lS),min(lW,lE)));
        let gate=ss(max(.045,hi*.125),max(.045,hi*.125)*2.4,range);
        if (gate>0.) {
            let lNW=aaLuma(textureSampleLevel(scene,samp,uv+vec2f(-pixel.x,-pixel.y),0.).rgb);
            let lNE=aaLuma(textureSampleLevel(scene,samp,uv+vec2f(pixel.x,-pixel.y),0.).rgb);
            let lSW=aaLuma(textureSampleLevel(scene,samp,uv+vec2f(-pixel.x,pixel.y),0.).rgb);
            let lSE=aaLuma(textureSampleLevel(scene,samp,uv+vec2f(pixel.x,pixel.y),0.).rgb);
            let horz=abs(lNW+lSW-2.*lW)+2.*abs(lN+lS-2.*lM)+abs(lNE+lSE-2.*lE);
            let vert=abs(lNW+lNE-2.*lN)+2.*abs(lW+lE-2.*lM)+abs(lSW+lSE-2.*lS);
            let isH=horz>=vert;
            let l1=select(lW,lN,isH);
            let l2=select(lE,lS,isH);
            let side=select(1.,-1.,abs(l1-lM)>=abs(l2-lM));
            let stepv=select(vec2f(pixel.x,0.),vec2f(0.,pixel.y),isH)*side;
            // Sub-pixel term: isolated bright or dark pixels get a stronger blend.
            let low=(2.*(lN+lS+lW+lE)+lNW+lNE+lSW+lSE)/12.;
            let sub=ss(0.,1.,clamp(abs(low-lM)/max(range,.0001),0.,1.));
            let across=textureSampleLevel(scene,samp,uv+stepv*.5,0.).rgb;
            c=mix(c,across,gate*clamp(.4+.6*sub*sub,0.,1.));
        }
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
let q=uv-.5;c*=1.-dot(q,q)*.29;c+=vec3f(.35,.6,1.)*G.fx.y*G.fx.y*dot(q,q)*1.6;c=mix(c,vec3f(1.,.97,.92),clamp(G.fx.w,0.,1.));// Triangular-PDF dither from two interleaved gradient noise taps: spatially
// blue-ish, fixed in screen space (no temporal swim), +-1 LSB so smooth
// sky and road gradients lose their banding without visible grain.
let dp=floor(pos.xy);c+=(ign(dp)+ign(dp+vec2f(5.588238,5.588238))-1.)/255.;
    return vec4f(c,1.);
}`;
