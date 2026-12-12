/**
 * Voidstruck module: next/src/render/post
 * Part: shaders-warp (inner scope, inside the game closure)
 * Post-processing WGSL: bright pass, separable blur (bloom), final HDR composite, and the jump-warp lanes pass. Pipelines are created by the space renderer (ih) from these sources.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
var bd=n0+g0+"const LANES=96.;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{var p=(pos.xy-G.res*.5)/G.res.y;let bad=max(0.,G.motion.w-1.)*G.optics.w;p.x+=(hash21(vec2f(floor(pos.y/7.),floor(G.time*22.)))-.5)*.5*bad*bad;p+=vec2f(sin(G.time*31.),cos(G.time*27.))*.02*bad;let r=length(p);p+=vec2f(-p.y,p.x)*G.hull.w*G.optics.w*sin(G.motion.w*3.14)*2.;let turn=atan2(p.y,p.x)/6.2831853+.5+sin(r*9.-G.time*6.)*.012*bad;let id=floor(turn*LANES);let h=hash21(vec2f(id,3.));let across=1.-abs(fract(turn*LANES)-.5)*2.;let rush=(1.4+G.motion.w*2.2)*G.optics.w;let v=fract(h*13.+log(r+.02)*.9-G.time*(1.5+h*3.)*rush);let streak=ss(0.,.06,v)*ss(.55,.1,v)*step(.3,h)*ss(.25,.9,across);let tint=mix(hsv(G.hue,.7,1.),hsv(fract(G.hue+.5),.55,1.),h);var col=tint*streak*ss(.02,.3,r)*1.7;col+=vec3f(.65,.82,1.)*.22/(r*12.+.2);col+=hsv(G.hue,.8,.2)*(1.-ss(0.,1.1,r));col=mix(col*(1.+bad*1.6),vec3f(1.7),ss(.3,1.,bad)*ss(1.6-bad*1.6,0.,r));col=mix(col,vec3f(.9,.32,1.)*exp(-r*5.)+col.bgr,G.hull.w*.64);return vec4f(col,1.);}";
