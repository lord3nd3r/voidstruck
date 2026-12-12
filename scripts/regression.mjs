#!/usr/bin/env node
// Exercise the assembled game closure directly, without a browser or a test API in production.
import vm from "node:vm";
import assert from "node:assert/strict";
import { build } from "./build.mjs";

const { js } = build();
const end = js.lastIndexOf("Pf(location.hash");
assert.ok(end > 0, "missing game entry point");
const checks = function () {
    for (const seed of [0,1,42,4294967295]) {
        const game = Tl(seed,0,true);
        const input = h1();
        input.thrust = 1;
        input.aimX = -1;
        for(let tick=0; tick<4000 && game.story.opening; tick++){
            V1(game,input);
            input.jump = !game.near.drop;
        }
        assert.equal(game.story.opening,0);
        assert.equal(game.systemRef.id,Tl(seed).systemRef.id);
        assert.equal(Eh(Rh(Eh(game))),Eh(game));
        assert.deepEqual(game.log.route,[game.systemRef.id]);
    }
    console.log("PASS seeded opening, first jump and save round trips");
    const game = Tl(42);
    const original = Eh(game);
    const sol = jt(42,"sol");
    const plan = vsCourse(game,sol);
    assert.equal(Eh(game),original);
    assert.equal(plan.course.at(-1).id,"sol");
    assert.equal(plan.years,(plan.course.length-1)*Ra);
    let fuel = game.ship.fuel;
    for(let n=1;n<plan.course.length;n++){
        const here = plan.course[n-1];
        if(plan.stops.includes(here)){
            assert.ok(here.scoopable || js(game.seed,here));
            fuel = 1;
        }
        const distance = q0(here,plan.course[n]);
        assert.ok(distance<=Q0(game));
        fuel -= yo(distance,Q0(game));
        assert.ok(fuel>=0);
    }
    console.log("PASS route preview, fuel, range and Earth years");
    const legacy = JSON.parse(original);
    delete legacy.log.slingOrigins;
    delete legacy.log.transmissions;
    delete legacy.log.route;
    vsSling(game,plan.course[0],sol,"neutron");
    legacy.log.slings=game.log.slings.slice();
    const migrated=Rh(JSON.stringify(legacy));
    assert.equal(vsSling(migrated,plan.course[0],sol,"neutron").r,0);
    for(const star of plan.course.slice(1,50)) vsSling(game,star,sol,"blackHole");
    assert.equal(game.log.slings.length,40);
    assert.ok(!game.log.slings.some(entry=>entry.f===plan.course[0].id));
    const reloaded = Rh(Eh(game));
    assert.equal(vsSling(reloaded,plan.course[0],sol,"blackHole").r,0);
    assert.equal(vsSling(reloaded,plan.course[51],sol,"blackHole").r,1);
    console.log("PASS legacy migration and rewards after map eviction and reload");
    for(const failure of [br,Fo,null]) for(const settings of [null,'{"music":0.33}']){
        const values = new Map([[Fo,original],[nf,"1"]]);
        if(settings) values.set(br,settings);
        const store = Ph({
            getItem: key=>values.get(key)??null,
            setItem(key,value){
                if(key===failure) throw Error("Storage write failed");
                values.set(key,value);
            },
            removeItem:key=>values.delete(key)
        });
        const replacement=Eh(Tl(1));
        const message = store.importBackup(JSON.stringify({format:"voidstruck-backup",version:1,
            save:replacement,settings:{music:.2,graphics:"ultra"}}));
        assert.equal(message===true,!failure);
        assert.equal(values.get(Fo),failure?original:replacement);
        if(failure) assert.equal(values.get(br)??null,settings);
        else assert.equal(store.loadSettings().graphics,"ultra");
    }
    console.log("PASS backup with settings and journey write failures");
    for (const tier of [0,3]) {
        const pilot=Tl(42);
        pilot.ship.up[1]=tier;
        const preview=vsCourse(pilot,sol);
        for (const star of preview.course.slice(1)){
            pilot.ship.fuel=1;
            pilot.near.drop=false;
            const input=h1();
            input.targetId=star.id;
            input.jump=true;
            G1(pilot,input);
            input.jump=false;
            input.targetId=null;
            for(let tick=0;tick<1000 && pilot.jump.phase!=="idle";tick++) G1(pilot,input);
            assert.equal(pilot.systemRef.id,star.id);
            if(K0(pilot,"shards")) break;
        }
        assert.ok(K0(pilot,"shards"));
        assert.equal(pilot.log.transmissions[Gt.findIndex(beat=>beat.quest==="shards")],Xn(pilot));
        assert.deepEqual(Rh(Eh(pilot)).log.route,pilot.log.route);
        console.log("PASS drive tier",tier,"first shard request on jump",pilot.log.jumps);
    }
    for(const tasks of [0,1,3]){
        const pilot=Tl(42);
        if(tasks) for(const type of Ns) pilot.story.shards[type]=1;
        if(tasks===3) for(const star of plan.course.slice(0,At)){
            pilot.story.holes[star.id]=1;
            pilot.log.bases[star.id+"/0"]=[1,2];
        }
        bo(pilot,sol,"arrive");
        b1(pilot);
        assert.equal(pilot.fate.kind,["tooLate","early",null,"inTime"][tasks]);
        assert.equal(!!pilot.story.done,tasks===3);
    }
    console.log("PASS all three Earth outcomes");
    const globals=new Float32Array(xc);
    for(const tier of [0,1,2,3]){
        vsPackView(globals,game,{quality:tier,smooth:true,exposure:1,still:true},1/60,1,1,0);
        assert.equal(globals[28],tier);
        assert.equal(globals[31],0);
        assert.ok(globals.every(Number.isFinite));
    }
    for(const world of ["living","desert","rocky","crystal","ice"]){
        for(const [,meshes] of vsHabitatMeshes(world,world==="living",false))
            for(const model of meshes) {
                assert.ok(model.mesh.length>0 && model.mesh.length%27===0);
                assert.ok(model.mesh.every(Number.isFinite));
            }
    }
    console.log("PASS view uniforms and procedural mesh buffers");
    const texel=(arr,ix,iy)=>{ix=((ix%xs)+xs)%xs;const m=((iy%(2*ws))+2*ws)%(2*ws);return arr[(m<ws?m:2*ws-1-m)*xs+ix];};
    const gpuSample=(arr,u,v)=>{const x=u*xs-.5,y=v*ws-.5,ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
        return (texel(arr,ix,iy)*(1-fx)+texel(arr,ix+1,iy)*fx)*(1-fy)+(texel(arr,ix,iy+1)*(1-fx)+texel(arr,ix+1,iy+1)*fx)*fy;};
    const gpuCurved=(arr,u,v)=>{
        const sx=u*xs-.5,sy=v*ws-.5,ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy;
        const w=f=>{const f2=f*f,f3=f2*f,w0=(1-3*f+3*f2-f3)/6,w1=(4-6*f2+3*f3)/6,w3=f3/6;return [w0,w1,1-w0-w1-w3,w3];};
        const [x0,x1,x2,x3]=w(fx),[y0,y1,y2,y3]=w(fy),gx0=x0+x1,gx1=x2+x3,gy0=y0+y1,gy1=y2+y3;
        const ax=(ix-.5+x1/gx0)/xs,bx=(ix+1.5+x3/gx1)/xs,ay=(iy-.5+y1/gy0)/ws,by=(iy+1.5+y3/gy1)/ws;
        return gy0*(gx0*gpuSample(arr,ax,ay)+gx1*gpuSample(arr,bx,ay))+gy1*(gx0*gpuSample(arr,ax,by)+gx1*gpuSample(arr,bx,by));};
    const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
    let rng=12345;const rnd=()=>(rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296;
    for(const [world,sea] of [["rocky",0],["desert",0],["ocean",.53],["ice",.31],["lava",0],["living",.47]]){
        const st=new Float32Array(xs*ws),vt=new Float32Array(xs*ws),phase=rnd()*6;
        for(let y=0;y<ws;y++) for(let x=0;x<xs;x++){
            const i=y*xs+x;
            st[i]=Math.min(.98,Math.max(.02,.5+.26*Math.sin(x*.013+phase)*Math.cos(y*.021)+.08*Math.sin((x+y)*.07+phase)+.04*Math.max(0,Math.sin(x*.19)*Math.sin(y*.23))+(rnd()-.5)*.015));
            vt[i]=.5+.3*Math.sin(x*.9+phase)*Math.sin(y*.7)+(rnd()-.5)*.1;
        }
        const terrain=vsTerrainSampler(st,vt,sea);
        const gpuGround=(u,v)=>{const r=gpuCurved(st,u,v);return Math.max(sea,r+(gpuSample(vt,u*P0,v*P0)-.5)*Gs*smooth(sea,sea+Nn,r));};
        const game={terrain};
        let worst=0;
        for(let n=0;n<500;n++){
            const u=rnd(),v=.02+rnd()*.96,cpu=terrain(u,v);
            assert.ok(Number.isFinite(cpu)&&cpu>=sea);
            worst=Math.max(worst,Math.abs(cpu-gpuGround(u,v)));
            assert.ok(Math.abs(terrain(u+3,v)-cpu)<1e-6);
            const x=u*Ve,z=v*Ve/2;
            assert.equal(xt(game,x,z),terrain(x/Ve,z/(Ve/2))*Et);
            assert.ok(Math.abs(xt(game,x-7*Ve,z)-xt(game,x,z))<1e-3);
        }
        assert.ok(worst*Et<.01,world+" CPU terrain drifts from the GPU ground by "+(worst*Et).toFixed(4)+" m");
        for(const far of [-1e6,-12345.6,0,9e5]) assert.ok(Number.isFinite(xt(game,far,far*.37)));
        const height=(x,z)=>xt(game,x,z),seaY=sea*Et,placed=[];
        const groups=world==="living"?[{family:"nurseLog"},{family:"spores"},{family:"plant",sway:0}]:[{family:"arch"}];
        for(const [cx,cz] of [[600,900],[2400,1500],[5100,2300]])
            vsHabitat(groups,(group,x,y,z)=>placed.push([group.family,x,y,z]),height,()=>false,77,cx,cz,seaY,2);
        assert.ok(placed.length>0,world+" placed nothing");
        for(const [family,x,y,z] of placed){
            assert.ok(Number.isFinite(y)&&y>=seaY);
            if(family==="arch"){
                const feet=[height(x,z),height(x-6,z),height(x+6,z),height(x,z-6),height(x,z+6)];
                assert.ok(y<=Math.min(...feet)+1e-9&&Math.max(...feet)-y<3,"arch floats or is buried");
            } else if(family==="plant") assert.ok(Math.abs(y+.04-height(x,z))<1e-9);
            else assert.ok(Math.abs(y-height(x,z))<1e-9,family+" floats or sinks");
        }
    }
    console.log("PASS terrain heights agree across GPU ground, collisions, placement and landing");
    {
        const sea=5, height=(x,z)=>Math.max(sea,sea+.2*(x+60)+3*Math.sin(z*.03)+2*Math.sin(x*.05));
        const land=(i,j)=>i%3===0||j%3===0?"s":{district:(i+j)&3,v:1,big:1,shape:0};
        const realDl=vsDl;
        vsDl=(l,i,j)=>l(i,j);
        const families=["plinth","retain","seawall","crane","lamp","relay","tanks","viaduct","port","shuttle","tall"];
        const groups=families.map(family=>({family}));
        const placed=[];
        try{ vsCityDetails(groups,(g,x,y,z,s,a)=>placed.push([g.family,x,y,z,s,a]),height,[0,0],land,42,2,sea,0,0); }
        finally{ vsDl=realDl; }
        const count=f=>placed.filter(p=>p[0]===f).length;
        for(const p of placed) assert.ok(p.slice(1).every(Number.isFinite),p[0]+" has a non-finite placement");
        for(const [f,x,y,z] of placed.filter(p=>p[0]==="plinth")){
            const site=vsBlockSite(height,x,z);
            assert.equal(y,site.pad);
            for(const [dx,dz] of [[0,0],[-10,-10],[10,-10],[-10,10],[10,10]]) assert.ok(height(x+dx,z+dz)<=y+1e-9,"buried pad corner");
            const carried=site.depth<=8 || placed.some(p=>p[0]==="retain"&&p[1]===x&&p[3]===z);
            assert.ok(carried && site.depth<34,"pad corner floats above its foundation");
        }
        for(const [f,x,y,z] of placed.filter(p=>p[0]==="viaduct")){
            const gap=y-height(x,z);
            assert.ok(gap>=-.01 && gap<=30.5,"viaduct deck buried or pier floats: "+gap.toFixed(2));
        }
        for(const [f,x,y,z] of placed.filter(p=>p[0]==="seawall")) assert.ok(y===sea+1 && (height(x-13,z)<sea+.5||height(x+13,z)<sea+.5||height(x,z-13)<sea+.5||height(x,z+13)<sea+.5),"seawall off the shoreline");
        assert.ok(count("plinth")>0&&count("retain")>0&&count("seawall")>0&&count("viaduct")>=100,"missing city infrastructure "+JSON.stringify(Object.fromEntries(families.map(f=>[f,count(f)]))));
        for(const [,meshes] of vsHabitatMeshes("living",true,false)) for(const model of meshes) assert.ok(model.mesh.every(Number.isFinite));
        for(const [,meshes] of vsHabitatMeshes("living",true,true)) for(const model of meshes) assert.ok(model.mesh.every(Number.isFinite));
        console.log("PASS city pads, foundations, ring highway, bridges and coastal infrastructure grounded");
    }
};
vm.runInNewContext(js.slice(0,end)+"("+checks.toString()+")();})();",
    {console,window:{},TextEncoder,assert},{timeout:90000,filename:"voidstruck-regressions.js"});

