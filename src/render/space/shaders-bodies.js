/**
 * Voidstruck module: next/src/render/space
 * Part: shaders-bodies (inner scope, inside the game closure)
 * 2D space renderer: starfield, nebula, suns, rings, planets and their texture bakes, ship designs and ship bake, raiders, particles and shapes, plus the space camera and the per-frame space renderer (ih).
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
const vsEarthRows = [0,0,535805952,393216,536344576,986112,534773752,4294967288,866123768,4294967294,2151481264,536870910,3229613568,301989887,8387584,33554431,3222273024,50331069,2148006912,58720243,3221483520,4194303,3758256128,4194303,3759005696,3073023,3758325760,7234047,3225288704,4604415,16515072,1966588,33292288,129761532,66846720,102236412,66846720,62915068,33030144,132120956,16252928,267387196,7864320,267386936,3670016,2264924160,1572864,1140850688,1835008,0,1572864,0,0,0,3145728,67108352,3225157632,1073741823,4162846688,536870911,4294967295,4294967295,4294967295,4294967295];
// Only the title camera tilts the gas giant and its rings. The two passes
// keep the same planet-local coordinates for shading and front/back masks.
const vsTiltOffset = `
fn tiltOffset(v:vec2f)->vec2f {
    let c = cos(G.planetTilt);
    let s = sin(G.planetTilt);
    return vec2f(c*v.x - s*v.y, s*v.x + c*v.y);
}
`;
var W1=n0+`struct Sun{pos:vec2f,radius:f32,kind:f32,color:vec4f};@group(1)@binding(0)var<uniform>suns:array<Sun,${wc}>;struct VOut{@builtin(position)pos:vec4f,@location(0)uv:vec2f,@location(1)@interpolate(flat)idx:u32};@vertex fn vs(@builtin(vertex_index)vi:u32,@builtin(instance_index)ii:u32)->VOut{var o:VOut;let s=suns[ii];let c=corner(vi)*s.color.a;o.pos=toClip(s.pos+c*s.radius);o.uv=c;o.idx=ii;return o;}@fragment fn fs(v:VOut)->@location(0)vec4f{let s=suns[v.idx];let d=length(v.uv);let fwUV=max(fwidth(v.uv.x),.00001);let dir=v.uv/max(d,.0001);let ext=s.color.a;let edge=ss(ext,ext*.7,d);let c=s.color.rgb;let kind=i32(s.kind+.5);let x=d-1.;let white=vec3f(1.,.96,.9);if(kind==7){let q=vec2f(v.uv.x,v.uv.y/.33);let rq=length(q);let around=atan2(q.y,q.x)+rq*.55-G.time*.3;let swirl=noise2(vec2f(cos(around),sin(around))*2.3+vec2f(rq*1.3,7.-rq*.9));let band=ss(1.5,2.,rq)*ss(5.2,2.6,rq);let doppler=.55+.75*ss(.6,-.6,dir.x);let orbit=around-G.time*.87/max(1.,rq);
let filament=noise2(vec2f(rq*43.+swirl*3.,cos(orbit)*4.));
let knot=pow(max(0.,cos(orbit*5.+rq*2.)),16.)*swirl;
let disc=band*(.22+.58*swirl+.42*filament+.52*knot)*doppler;let warm=mix(vec3f(1.,.55,.2),white,ss(3.6,1.6,rq));let front=ss(-.12,.12,v.uv.y);let arc=ss(1.12,1.3,d)*ss(1.75,1.4,d)*ss(.25,-.3,dir.y)*(.5+.5*swirl)*1.3;let ring=ss(.98,1.03,d)*ss(1.12,1.05,d)*1.6;let haze=c*.1*exp(-x*.5);if(d<1.){return vec4f(warm*(disc*front)*1.5,1.);}let photon=exp(-abs(d-1.035)*96.);
let backArc=exp(-abs(length(vec2f(v.uv.x*.72,v.uv.y))-1.17)*22.)*(1.-front);
let light=disc*mix(1.,.75,1.-front)+arc*(.52+.54*filament)+ring*.48+photon*1.35+backArc;return vec4f((warm*light*1.45+haze)*edge,0.);}if(kind==6){if(d<1.){return vec4f(mix(white,c,.25)*2.4,1.);}let ang=atan2(dir.y,dir.x)-G.time*2.6;let beam=pow(abs(cos(ang)),140.)*exp(-d*.09)*1.1*ss(1.,3.,d);let pulse=pow(.5+.5*sin(d*.7-G.time*7.),12.)*exp(-d*.16)*.4;let glow=exp(-x*1.1)*1.1+.25/(d*d);return vec4f(c*(glow+beam+pulse)*edge,0.);}if(kind==5){if(d<1.){return vec4f(mix(white,c,.2)*2.2,1.);}let shimmer=.85+.15*sin(G.time*3.1);let cross=(exp(-abs(v.uv.y)*6.)*exp(-abs(v.uv.x)*.4)+exp(-abs(v.uv.x)*6.)*exp(-abs(v.uv.y)*.4))*shimmer;let glow=exp(-x*1.)*.9+.2/(d*d);return vec4f(c*(glow+cross*.7)*edge,0.);}if(d<1.){let sp=v.uv/(.6+.4*sqrt(1.-d*d));let fsp=fwUV/(.6+.4*sqrt(1.-d*d));let tier=min(i32(G.optics.x),2);let flow=vec2f(fbm2(sp*2.1+vec2f(G.time*.03,s.kind*5.),2),fbm2(sp*2.1+vec2f(7.3+s.kind*3.,-G.time*.025),2))-.5;let cells=fbm2(sp*3.6+flow*2.2+vec2f(G.time*.02,G.time*.013)+s.kind*9.,min(3+tier,i32(clamp(log2(.5/(fsp*3.6)),1.,5.))));let threads=1.-abs(fbm2(sp*9.+flow*4.-vec2f(G.time*.035,0.),min(2+tier,i32(clamp(log2(.5/(fsp*9.)),1.,4.))))*2.-1.);let spot=ss(.34,.24,fbm2(sp*1.7+flow+vec2f(s.kind*11.,G.time*.004),2));let heat=clamp(ss(.25,.8,cells)*.62+pow(threads,4.)*.5,0.,1.);var body=mix(c*.86,mix(c,vec3f(1.,.97,.88),.62),heat);body=mix(body,c*.5,spot*.55);body=mix(body,c*.74,ss(.6,1.,d)*.55);return vec4f(body*1.25,1.);}let n1=noise2(dir*3.+vec2f(G.time*.04,s.kind*3.));let n2=noise2(dir*9.+vec2f(5.,G.time*.09));let rays=(pow(n1,4.)*1.3+pow(n2,6.)*1.1)*exp(-x*.55)*ss(0.,.25,x);let glow=exp(-x*2.6)*.75+.035/(d*d);let rim=exp(-x*9.)*.5;return vec4f((c*(glow+rays*.5)+white*rim)*edge,0.);}`,K1=`struct Body{pos:vec2f,radius:f32,layer:f32,rot:f32,cloud:f32,emissive:f32,row:f32,atmo:vec4f};@group(1)@binding(0)var<uniform>bodies:array<Body,${gc}>;`,X1=n0+vsTiltOffset+K1+`@group(1)@binding(1)var surface:texture_2d_array<f32>;@group(1)@binding(2)var palette:texture_2d<f32>;@group(1)@binding(3)var linSamp:sampler;@group(1)@binding(4)var nearSamp:sampler;const EXTENT=1.4;struct VOut{@builtin(position)pos:vec4f,@location(0)uv:vec2f,@location(1)@interpolate(flat)idx:u32};@vertex fn vs(@builtin(vertex_index)vi:u32,@builtin(instance_index)ii:u32)->VOut{var o:VOut;let b=bodies[ii];let reach=select(0.,min(2.1*G.lens.z/b.radius,8.),behindLens(b.pos));
let c=corner(vi)*(EXTENT+reach);o.pos=toClip(b.pos+tiltOffset(c)*b.radius);o.uv=c;o.idx=ii;return o;}@fragment fn fs(v:VOut)->@location(0)vec4f{let b=bodies[v.idx];var local=v.uv;
if(behindLens(b.pos)){
    let world=b.pos+v.uv*b.radius;
    local-=bend(world)/b.radius;
    if(distance(world,G.lens.xy)<G.lens.z){discard;}
}
let r=length(local);let px=fwidth(r);let toStar=normalize(G.lightPos-b.pos+vec2f(.0001,0.));if(r>1.){let side=dot(local/r,toStar);let altitude=max(0.,r-1.);
    let glow=b.atmo.a*exp(-altitude*13.)*(.08+.42*ss(-.65,.35,side));
    let limb=pow(max(0.,1.-altitude*11.),4.);
    let tint=mix(b.atmo.rgb,vec3f(1.,.43,.16),exp(-abs(side)*6.)*.75);
    return vec4f(tint*glow*(1.+limb),0.);}let n=vec3f(local,sqrt(max(0.,1.-r*r)));let lon=atan2(n.x,n.z)/6.2831853+b.rot;let lat=asin(clamp(n.y,-1.,1.))/3.14159265+.5;let layer=i32(b.layer);let sea=fract(b.layer)/.9;let t=textureSampleLevel(surface,linSamp,vec2f(lon,lat),layer,0.);let zoomed=ss(.004,.0008,px);let fine=(fbm2(vec2f(lon*2.,lat)*190.,3)-.5)*.05*zoomed;let row0=(b.row+.5)/${M0}.0;let hh0=t.r+fine;let wet=hh0<sea;var col=vec3f();var total=0.;for(var i=-2;i<=2;i++){let hi=hh0+f32(i)*.016;if((hi<sea)!=wet&&sea>.001&&sea<.99){continue;}let wgt=.34-.07*abs(f32(i));col+=textureSampleLevel(palette,nearSamp,vec2f(clamp(hi,.01,.99),row0),0.).rgb*wgt;total+=wgt;}col/=total;let glowing=max(b.emissive,0.)*ss(.45,.8,max(col.r,max(col.g,col.b)));let towns=step(b.emissive,-.5)*step(sea,t.r)*ss(.9,.62,t.r)*ss(.56,.7,fbm2(vec2f(lon*2.,lat)*70.,3));var cl=textureSampleLevel(surface,linSamp,vec2f(lon+b.rot*.6+.37,lat),layer,0.).g;
    if (G.optics.x>0. && b.cloud>.01) {
        let center=vec2f(fract(lon+G.time*.002)-.5,lat-.34);
        let vortex=exp(-dot(center,center)*185.)*.08;
        let uv2=vec2f(lon*2.-G.time*.001,lat*.96)+vortex*vec2f(-center.y,center.x)*19.;
        let cirrus=textureSampleLevel(surface,linSamp,uv2,layer,0.).g;
        let polar=ss(.33,.5,abs(lat-.5));
        cl=max(cl,cirrus*.78+polar*.16);
    }let cover=mix(.9,.56,b.cloud);col=mix(col,vec3f(.96,.97,1.),ss(cover-.015,cover+.06,cl)*.94*step(.01,b.cloud));let L=normalize(vec3f(toStar,.36));let d=dot(n,L);let giant=sea>.99;if(giant){let streak=textureSampleLevel(surface,linSamp,vec2f(lon*5.,lat+t.r*.08),layer,0.).b-.5;let hh=t.r+streak*.09;let row=(b.row+.5)/${M0}.0;col=vec3f();for(var i=-2;i<=2;i++){col+=textureSampleLevel(palette,linSamp,vec2f(clamp(hh+f32(i)*.022,.01,.99),row),0.).rgb*(.3-.05*abs(f32(i)));}col*=.86+.3*t.b;let storm=ss(.74,.9,t.g)*ss(.5,.3,abs(lat-.5));col=mix(col,col*1.2+vec3f(.1),storm*.7);}var band=0.;if(giant){band=(.08+.92*ss(-.2,.55,d))*(.5+.5*pow(n.z,.45));}else{band=(.1+.9*ss(-.22,.5,d))*(.66+.34*pow(n.z,.5));}let e=vec2f(1.6/${xs}.0,0.);let hx=textureSampleLevel(surface,linSamp,vec2f(lon+e.x,lat),layer,0.).r-textureSampleLevel(surface,linSamp,vec2f(lon-e.x,lat),layer,0.).r;let hy=textureSampleLevel(surface,linSamp,vec2f(lon,lat+e.x*2.),layer,0.).r-textureSampleLevel(surface,linSamp,vec2f(lon,lat-e.x*2.),layer,0.).r;let east=normalize(vec3f(n.z+.0001,0.,-n.x));let north=cross(n,east);let land=step(sea,t.r);let slope=-(hx*dot(east,L)+hy*dot(north,L))*6.*land;col*=1.+clamp(slope,-.2,.24);col*=.93+.14*t.b;let shade=textureSampleLevel(surface,linSamp,vec2f(lon+b.rot*.6+.37+L.x*.012,lat+L.y*.012),layer,0.).g;col*=1.-.3*ss(cover,cover+.03,shade)*step(.01,b.cloud)*(1.-ss(cover,cover+.02,cl));let glint=pow(max(dot(reflect(-L,n),vec3f(0.,0.,1.)),0.),26.)*(1.-land)*step(.001,sea)*step(sea,.99);col+=vec3f(1.,.95,.85)*glint*.7*(1.-ss(cover,cover+.02,cl)*step(.01,b.cloud));let night=1.-ss(-.24,.18,d);
    let air=b.atmo.a*pow(1.-n.z,1.7)*(.87+.065*G.optics.x);
    let sunset=exp(-abs(d)*12.)*b.atmo.a;
    var lit=col*band+vec3f(.018,.018,.052)*(1.-band);
    lit+=sunset*vec3f(.24,.087,.02)+air*b.atmo.rgb*(.08+.19*band);
    let shelf=ss(.052,0.,abs(hh0-sea))*step(.02,sea)*step(sea,.97);
    lit+=vec3f(.06,.16,.16)*shelf*band;
    if (wet) { lit*=mix(vec3f(1.04,1.1,1.07),vec3f(.62,.72,1.),clamp((sea-hh0)/.18,0.,1.)); }
    let polar=ss(.29,.43,abs(lat-.5));
    if (b.atmo.a>.01 && G.optics.x>0.) {
        let lights=max(0.,sin(lon*83.+G.time*.62+t.g*7.));
        lit+=vec3f(.09,.65,.48)*night*polar*lights*ss(.96,.5,b.atmo.r)*.36;
        let storm=pow(max(0.,sin(G.time*1.75+floor(lon*8.)*8.)),30.);
        if (giant) {
            let cell=vec2f(fract(lon-G.time*.005)-.35,(lat-.62)*1.9);
            let eye=length(cell);
            let spiral=.55+.45*sin(atan2(cell.y,cell.x)*3.+eye*225.-G.time*.6);
            lit+=vec3f(.42,.17,.078)*spiral*ss(.082,.01,eye)*(.48+band+storm*.3);
        }
        lit+=vec3f(.55,.68,1.)*storm*night*ss(.81,.98,cl)*G.optics.w*step(.38,b.cloud);
    }lit+=col*glowing*(1.-band)*1.3;let roads=ss(.035,0.,abs(fract(lon*67.+t.b*2.)-.5));
    lit+=vec3f(1.,.78,.42)*towns*night*(.78+roads*.7)*(.81+.19*cos(G.climate.w*.03));lit+=b.atmo.rgb*b.atmo.a*pow(max(0.,1.-n.z),2.4)*.6*band;return vec4f(clamp(lit,vec3f(),vec3f(8.)),1.);}`,J1=n0+vsTiltOffset+`struct Ring{pos:vec2f,radius:f32,side:f32,color:vec4f};@group(1)@binding(0)var<uniform>rings:array<Ring,${wo}>;const EXTENT=2.4;struct VOut{@builtin(position)pos:vec4f,@location(0)uv:vec2f,@location(1)@interpolate(flat)idx:u32};@vertex fn vs(@builtin(vertex_index)vi:u32,@builtin(instance_index)ii:u32)->VOut{var o:VOut;let g=rings[ii];let reach=select(0.,min(2.1*G.lens.z/g.radius,8.),behindLens(g.pos));
let c=corner(vi)*(EXTENT+reach);o.pos=toClip(g.pos+tiltOffset(c)*g.radius);o.uv=c;o.idx=ii;return o;}@fragment fn fs(v:VOut)->@location(0)vec4f{let g=rings[v.idx];var local=v.uv;
if(behindLens(g.pos)){
    let world=g.pos+v.uv*g.radius;
    local-=bend(world)/g.radius;
    if(distance(world,G.lens.xy)<G.lens.z){discard;}
}
let q=vec2f(local.x,local.y/.3);let rr=length(q);if(local.y*g.side<0.||rr<1.3||rr>2.36){discard;}let x=(rr-1.3)/1.06;let lane=hash21(vec2f(floor(rr*46.),g.color.a*91.));let grain=hash21(vec2f(floor(rr*210.),g.color.a*17.));let sweep=.5+.5*sin(x*9.+g.color.a*20.);let gap=ss(.012,.03,abs(x-(.5+g.color.a*.22)));var a=ss(0.,.05,x)*ss(1.,.93,x)*gap*(.22+.45*lane+.3*sweep)*(.78+.22*grain);let sun=normalize(G.lightPos-g.pos+vec2f(.0001,0.));let behind=step(0.,-dot(q,sun))*ss(1.03,.9,abs(q.x*sun.y-q.y*sun.x));let lit=(.62+.38*lane)*(.85+.2*dot(q/rr,sun))*(1.-.88*behind);a=clamp(a,0.,.94);return vec4f(g.color.rgb*lit*a,a);}`,Z1=n0+g0+`struct Bake{seed:vec3f,freq:f32,warp:f32,bands:f32,ridged:f32,turb:f32};@group(1)@binding(0)var<uniform>B:Bake;const EARTH=array<u32,64>(${vsEarthRows.join("u,")}u);fn earthBit(c:i32,r:i32)->f32{let cc=((c%64)+64)%64;let rr=clamp(r,0,31);return f32((EARTH[rr*2+cc/32]>>u32(cc%32))&1u);}/**How much this place on Earth is land,0..1,smoothed between the squares. u runs west to east,v north to south.*/fn earthLand(u:f32,v:f32)->f32{let x=u*64.-.5;let y=v*32.-.5;let i=i32(floor(x));let j=i32(floor(y));let fx=ss(0.,1.,fract(x));let fy=ss(0.,1.,fract(y));return mix(mix(earthBit(i,j),earthBit(i+1,j),fx),mix(earthBit(i,j+1),earthBit(i+1,j+1),fx),fy);}@fragment fn fs(@builtin(position)pos:vec4f)->@location(0)vec4f{let lon=pos.x/${xs}.0*6.2831853;let lat=(pos.y/${ws}.0-.5)*3.14159265;let p=vec3f(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon));let q=p*B.freq+B.seed;let w=vec3f(fbm3(q+3.1,4),fbm3(q+17.7,4),fbm3(q+41.3,4))-.5;var h=fbm3(q+w*B.warp,6);var lie=clamp((h-.5)*2.1+.5,0.,1.);if(B.ridged>.5){let crack=clamp(abs(h-.5)*9.,0.,1.);let rough=fbm3(q*3.+9.,4)*.3;h=select(1.-crack*(.75+rough),.25+crack*(.55+rough),B.ridged>1.5);lie=lie*.75+.14+(ss(0.,1.,crack)-.5)*.07;}else{h=clamp((h-.5)*2.1+.5,0.,1.);}if(B.bands>0.){let swirl=(fbm3(q*vec3f(.5,2.2,.5)+w*B.warp,5)-.5)*B.turb;h=1.-abs(fract((p.y*.5+.5)*B.bands*.5+swirl*.5)*2.-1.);h=mix(h,fbm3(q*2.,4),.12);}let cloud=fbm3(p*vec3f(3.2,5.,3.2)+B.seed.zxy+w*2.6,6);let detail=fbm3(p*9.+B.seed.yzx,4);let form=select(B.turb,0.,B.bands>0.);if(form>2.5){let m=earthLand(fract(pos.x/${xs}.0+w.x*.03),clamp(pos.y/${ws}.0+w.z*.03,0.,1.));let s=ss(.15,.85,m+(h-.5)*.75+(detail-.5)*.35+(fbm3(p*21.+B.seed,4)-.5)*.25);let inland=clamp(s*2.-1.,0.,1.);let offshore=clamp(s*2.,0.,1.);let eu=pos.x/${xs}.0;let ev=pos.y/${ws}.0;let broad=(earthLand(fract(eu+.02),ev)+earthLand(fract(eu-.02+1.),ev)+earthLand(fract(eu),clamp(ev+.04,0.,1.))+earthLand(fract(eu),clamp(ev-.04,0.,1.))+m)*.2;let high=.53+inland*.012+ss(.45,1.,broad)*inland*(.02+h*.2);lie=select(mix(.45,.53,offshore),high,s>.5);h=select(mix(.1,.53,pow(offshore,1.6)),high,s>.5);h=mix(h,.93,step(.5,s)*ss(.72,.86,abs(pos.y/${ws}.0-.5)*2.));}if(form>.5&&form<1.5){let t=lie*4.;let table=(floor(t)+ss(.3,.7,fract(t)))/4.;let high=ss(.46,.6,lie);lie=mix(lie+.02*abs(sin(dot(p,vec3f(34.,9.,21.))+w.x*6.+w.z*4.))*(1.-high),table,high);}else if(form>1.5&&form<2.5){for(var s=0;s<2;s++){let scale=select(7.,19.,s>0);let q3=p*scale+B.seed;let cell=floor(q3);for(var i=-1;i<=1;i++){for(var j=-1;j<=1;j++){for(var k=-1;k<=1;k++){let c3=cell+vec3f(f32(i),f32(j),f32(k));let has=hash31(c3+5.7);if(has<.55){continue;}let at=c3+vec3f(hash31(c3),hash31(c3+13.1),hash31(c3+29.3));let r=.2+.25*hash31(c3+41.9);let x=length(q3-at)/r;if(x<1.7){let pit=(-(1.-ss(0.,1.,x*x))*.5+exp(-(x-1.)*(x-1.)*26.)*.16)*r*select(.75,.32,s>0);lie+=pit;h=clamp(h+pit*.9,0.,1.);}}}}}lie=clamp(lie,.02,.98);}if(B.bands>0.){lie=h;}
if(form>.5 && form<2.5){
    let contour=abs(detail-.5);
    let canyon=ss(.044,.003,contour)*ss(.38,.69,lie);
    let ridge=ss(.18,.012,abs(w.y))*ss(.53,.82,lie);
    let cone=ss(.67,.83,detail);
    let rim=cone*(1.-ss(.81,.87,detail));
    let delta=.058*ridge-.064*canyon+.084*rim-.042*ss(.84,.91,detail);
    lie=clamp(lie+delta,0.,1.);
    h=mix(h,lie,.74);
}
if(B.bands<=0.&&form<2.5){
let lie0=lie;
let glacial=step(1.5,B.ridged);
var rm=0.;var amp=.5;var fq=3.6;var wgt=1.;
for(var o=0;o<4;o++){var rr=1.-abs(noise3(p*fq+B.seed.zxy+f32(o)*7.3)*2.-1.);rr=rr*rr*wgt;wgt=clamp(rr*2.,0.,1.);rm+=rr*amp;amp*=.5;fq*=2.07;}
let mtn=ss(.56,.8,lie)*(.7+.6*detail);
lie+=(rm-.3)*.12*mtn;
let vn=abs(fbm3(p*3.3+B.seed.yzx+w*.6,3)-.5);
let vw=mix(.03,.055,glacial);
let vp=select(ss(vw,0.,vn),1.-pow(clamp(vn/vw,0.,1.),4.),glacial>.5);
lie-=vp*.05*ss(.53,.62,lie)*(1.-ss(.86,.96,lie));
let gully=pow(1.-abs(noise3(p*vec3f(30.,11.,30.)+B.seed*1.3+w*2.)*2.-1.),6.);
lie-=gully*.012*mtn;
let rift=ss(.02,.002,abs(fbm3(p*1.6+B.seed.zyx+w*.4,3)-.5))*ss(.56,.66,lie0)*(1.-glacial);
lie-=rift*.065;
if(form>.5&&form<1.5){
let ph=dot(p,vec3f(.8,.1,.59))*150.+fbm3(p*6.+B.seed,3)*9.;
let fd=fract(ph/6.2831853);
let dune=select(fd/.72,(1.-fd)/.28,fd>.72);
lie+=(ss(0.,1.,dune)-.5)*.012*(1.-ss(.5,.62,lie0))*ss(.4,.6,fbm3(p*4.+B.seed.zxy,2));
}
if((form>.5&&form<1.5)||B.ridged>.5){
let q4=p*4.+B.seed.zxy;let c4=floor(q4);
for(var i=-1;i<=1;i++){for(var j=-1;j<=1;j++){for(var k=-1;k<=1;k++){let c3=c4+vec3f(f32(i),f32(j),f32(k));if(hash31(c3+8.1)<.86){continue;}let at=c3+vec3f(hash31(c3+1.7),hash31(c3+4.4),hash31(c3+9.9));let r=.22+.2*hash31(c3+2.2);let x=length(q4-at)/r;if(x<1.8){lie+=(-(1.-ss(0.,1.,x*x))*.45+exp(-(x-1.)*(x-1.)*22.)*.18)*r*.5;}}}}
}
if(B.ridged>.5&&B.ridged<1.5){
let q5=p*2.6+B.seed.yzx;let c5=floor(q5);
for(var i=-1;i<=1;i++){for(var j=-1;j<=1;j++){for(var k=-1;k<=1;k++){let c3=c5+vec3f(f32(i),f32(j),f32(k));if(hash31(c3+3.3)<.72){continue;}let at=c3+vec3f(hash31(c3+6.1),hash31(c3+2.9),hash31(c3+7.7));let r=.3+.18*hash31(c3+5.5);let x=length(q5-at)/r;if(x<2.2){lie+=(exp(-x*x*1.3)*.16-ss(.45,.22,x)*.11)*r;}}}}
}
let crop=ss(.74,.9,fbm3(p*22.+B.seed.yxz,2))*ss(.55,.62,lie);
lie+=crop*.012;
lie=clamp(lie,.02,.98);
h=clamp(h+(lie-lie0)*.8,0.,1.);
}
return vec4f(h,clamp((cloud-.5)*2.+.5,0.,1.),detail,lie);}`;
