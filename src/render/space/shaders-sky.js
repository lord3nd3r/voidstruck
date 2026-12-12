/**
 * Voidstruck module: next/src/render/space
 * Part: shaders-sky (inner scope, inside the game closure)
 * 2D space renderer: starfield, nebula, suns, rings, planets and their texture bakes, ship designs and ship bake, raiders, particles and shapes, plus the space camera and the per-frame space renderer (ih).
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
Mt();var id=n0+g0+"fn cloudAt(p:vec2f)->vec3f{let warp=vec2f(fbm2(p+3.1,4),fbm2(p+11.7,4))-.5;let a=fbm2(p+warp*2.2,7);let b=fbm2(p*1.3+31.-warp*1.8,7);let wisps=1.-abs(fbm2(p*2.1+warp*3.+80.,6)*2.-1.);let dust=fbm2(p*2.6+57.+warp,6);let ca=hsv(G.hue,.8,1.);let cb=hsv(fract(G.hue+.38),.75,1.);var col=vec3f(.018,.016,.05);col+=ca*ss(.5,.85,a)*(.2+.25*pow(wisps,4.));col+=cb*ss(.54,.88,b)*(.14+.2*pow(wisps,5.));col*=1.-ss(.44,.85,dust)*.63;return col;}const TILE=4.;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let uv=pos.xy/1024.;let p=uv*TILE+vec2f(G.seed*7.31,G.seed*3.17);let w=uv*uv*(3.-2.*uv);let col=mix(mix(cloudAt(p),cloudAt(p-vec2f(TILE,0.)),w.x),mix(cloudAt(p-vec2f(0.,TILE)),cloudAt(p-vec2f(TILE,TILE)),w.x),w.y);return vec4f(col,1.);}",ld=n0+g0+/*wgsl*/`@group(1)@binding(0)var nebula:texture_2d<f32>;@group(1)@binding(1)var samp:sampler;fn starLayer(q:vec2f,density:f32,size:f32,cellPx:f32)->vec3f{let cell=floor(q);let f=fract(q)-.5;let h=hash21(cell);if(h>density){return vec3f();}let off=(vec2f(hash21(cell+7.7),hash21(cell+3.3))-.5)*.7;var d=f-off;let tw=.7+.3*sin(G.time*(1.+h*40.)+h*300.);let tint=mix(vec3f(.75,.85,1.),vec3f(1.,.85,.7),hash21(cell+1.9));let bright=(.35+.65*fract(h*91.7))*tw;let r=length(d)/size;return tint*bright*(exp(-r*r*2.2)+.25*exp(-r*.9));}@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let view=(pos.xy-G.res*.5)/G.res.y;
    let units=2./G.viewScale.y;
    let p=view-bend(G.cam+view*units)/units;
    let drift=p*.6+G.cam*.00005+.5;
    let neb=textureSampleLevel(nebula,samp,drift,0.).rgb;
    // Feather only the obscuring dust. Keep the foreground starlight sharp.
    let uv=drift*1.81+.53;
    let stepUV=vec2f(4./1024.,0.);
    var dust=textureSampleLevel(nebula,samp,uv,0.).rgb;
    dust=(dust*2.+
        textureSampleLevel(nebula,samp,uv+stepUV,0.).rgb+
        textureSampleLevel(nebula,samp,uv-stepUV,0.).rgb+
        textureSampleLevel(nebula,samp,uv+stepUV.yx,0.).rgb+
        textureSampleLevel(nebula,samp,uv-stepUV.yx,0.).rgb)/6.;
    let clear=1.-smoothstep(.038,.32,dust.r+dust.g);
    var col=neb*(.39+.71*clear);
    let stars=p*40.+G.cam*.004;
    let speed=G.motion.z;
    var nearStars=starLayer(stars,.22,.045,G.res.y/40.);
    if (speed>.001) {
        var streak=nearStars;
        for (var i=1;i<5;i++) {
            streak+=starLayer(stars+G.motion.xy*speed*f32(i)*.48,.22,.045,G.res.y/40.)*(1.-f32(i)*.17);
        }
        nearStars=mix(nearStars,streak/3.3,smoothstep(0.,.08,speed));
    }
    col+=nearStars*1.3;
    col+=starLayer(p*85.+G.cam*.002+40.,.3,.06,G.res.y/85.)*.7;
    if (G.optics.x>=1.) {
        let far=p+G.cam*.00045+G.seed;
        let cluster=smoothstep(.3,.85,noise2(far*6.));
        col+=starLayer(far*157.,.12+.48*cluster,.073,1.)*(.12+.36*cluster)*clear;
        let tile=far*3.;
        let key=floor(tile);
        let offset=fract(tile)-.5;
        let chance=hash21(key);
        if (chance>.93 && G.optics.x>=2.) {
            let galaxy=vec2f(offset.x,offset.y*2.+offset.x);
            let radius=length(galaxy);
            let arms=cos(atan2(galaxy.y,galaxy.x)*2.+radius*54.);
            col+=vec3f(.47,.6,1.)*exp(-radius*23.)*(.32+.13*arms);
        }
        if (chance<.24) {
            let rays=exp(-abs(offset)*780.)*exp(-abs(offset.yx)*32.);
            col+=vec3f(.62,.78,1.)*(exp(-length(offset)*165.)+dot(rays,vec2f(.35)));
        }
    }
    return vec4f(col,1.);
}`,ko=8,cd=n0+"struct VOut{@builtin(position)pos:vec4f,@location(0)uv:vec2f,@location(1)color:vec4f};@vertex fn vs(@builtin(vertex_index)vi:u32,@location(0)at:vec4f,@location(1)color:vec4f)->VOut{var o:VOut;let c=corner(vi);o.pos=toClip(at.xy+c*at.z);o.uv=c;o.color=vec4f(color.rgb,at.w);return o;}@fragment fn fs(v:VOut)->@location(0)vec4f{let r=length(v.uv);let a=exp(-r*r*3.5)*step(r,1.);return vec4f(v.color.rgb*a*v.color.a,0.);}",Eo=1.3,gs=512,fd=`struct VOut{@builtin(position)pos:vec4f,@location(0)color:vec3f};@vertex fn vs(@location(0)p:vec2f,@location(1)color:vec3f)->VOut{var o:VOut;o.pos=vec4f(p.x/${Eo},-p.y/${Eo},0.,1.);o.color=color;return o;}@fragment fn fs(v:VOut)->@location(0)vec4f{return vec4f(v.color,1.);}`,dd=g0+"@group(0)@binding(0)var src:texture_2d<f32>;@group(0)@binding(1)var samp:sampler;@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{return textureSampleLevel(src,samp,pos.xy/(vec2f(textureDimensions(src))*.5),0.);}",hd=n0+`@group(1)@binding(0)var sprite:texture_2d<f32>;@group(1)@binding(1)var samp:sampler;struct VOut{@builtin(position)pos:vec4f,@location(0)uv:vec2f};@vertex fn vs(@builtin(vertex_index)vi:u32,@location(0)at:vec4f)->VOut{var o:VOut;let c=corner(vi);let p=c*${Eo}*at.w;let ca=cos(at.z);let sa=sin(at.z);o.pos=toClip(at.xy+vec2f(p.x*ca-p.y*sa,p.x*sa+p.y*ca));o.uv=c*.5+.5;return o;}@fragment fn fs(v:VOut)->@location(0)vec4f{return textureSample(sprite,samp,v.uv);}`,ud=n0+`@group(1)@binding(0)var sprite:texture_2d<f32>;@group(1)@binding(1)var samp:sampler;struct VOut{@builtin(position)pos:vec4f,@location(0)uv:vec2f};@vertex fn vs(@builtin(vertex_index)vi:u32)->VOut{var o:VOut;let c=corner(vi);let p=c*${Eo}*G.ship.w;let ca=cos(G.ship.z);let sa=sin(G.ship.z);o.pos=toClip(G.ship.xy+vec2f(p.x*ca-p.y*sa,p.x*sa+p.y*ca));o.uv=c*.5+.5;return o;}@fragment fn fs(v:VOut)->@location(0)vec4f{let c=textureSample(sprite,samp,v.uv);let uv=v.uv-.5;
    let heading=vec2f(cos(G.ship.z),sin(G.ship.z));
    let sun=normalize(G.lightPos-G.ship.xy+vec2f(.001));
    let light=dot(uv.x*heading+uv.y*vec2f(-heading.y,heading.x),sun);
    let rim=smoothstep(-.04,.38,light);
    let heat=vec3f(1.,.3,.07)*G.fx.x*G.fx.x;
    let nav=select(vec3f(.18,1.,.55),vec3f(1.,.12,.08),uv.y<0.);
    let lamp=exp(-length(vec2f(uv.x+.14,abs(uv.y)-.23))*58.);
    let wear=step(G.hull.x,hash21(floor(v.uv*27.)));
    let exhaust=hsv(fract(.56+G.hull.z*.17),.6,1.)*G.hull.y*max(-uv.x,0.);
    let lit=c.rgb*(.84+.8*rim)*(1.-.65*wear);
    return vec4f(lit+(heat+rim*G.sun.rgb*.19+exhaust+nav*lamp*3.)*c.a,c.a);}`;
