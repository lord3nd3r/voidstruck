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
};
vm.runInNewContext(js.slice(0,end)+"("+checks.toString()+")();})();",
    {console,window:{},TextEncoder,assert},{timeout:90000,filename:"voidstruck-regressions.js"});

