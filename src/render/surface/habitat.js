// Build once per world through the same mesh and instance buffers as foliage.
// how.z selects the motion in surface/renderer. Negative values tag districts.
function vsHabitatMeshes(type, earth, ruined) {
    const groups = [];
    const add = (family, build) => {
        const mesh = Je();
        const tube = (path, radii, color, sides=6) =>
            mesh.tube(path, radii, sides, () => color);
        const blob = (center, scale, color) =>
            mesh.blob(center, scale, 0, 0, 0, () => color, true);
        build(tube, blob);
        groups.push([family,[Ue(mesh,0)]]);
    };
    if (["rocky","desert","lava","crystal","ice"].includes(type)) {
        const rock = type==="desert" ? [.56,.29,.16] : type==="ice" ? [.48,.65,.8] :
            type==="crystal" ? [.32,.19,.45] : [.19,.16,.15];
        add("arch", (tube,blob) => {
            tube([[-7,-4,0],[-6,5,0],[-4,9,1],[1,10,0],[5,7,-1],[6,-4,0]],
                [4,2.6,2,1.1,2.1,3.3],rock);
            blob([-5,2,1],[5,4,4],oe(rock,.72));
            blob([6,1,-2],[3,5,3],oe(rock,1.18));
        });
    }
    if (type==="living" || type==="ocean") {
        add("nurseLog",(tube,blob)=>{
            tube([[-2,.25,0],[.3,.35,.1],[2,.24,.32]],[.38,.32,.22],[.19,.115,.071]);
            for (let i=0;i<7;i++) blob([i*.48-1.5,.5,.15],[.38,.27,.41],[.12,.29,.1]);
        });
        add("spores",(tube,blob)=>{
            for(let i=0;i<7;i++) blob([Math.sin(i*5)*2,i*.39,Math.cos(i)*2],[.042,.042,.042],
                i%2 ? [1.6,1.3,.46] : [.42,1.5,1.3]);
        });
        add("prints",(tube,blob)=>{
            for (let i=0;i<2;i++) blob([i*.4,.02,i*.36],[.13,.035,.09],[.075,.058,.04]);
        });
    }
    if (!earth) return groups;
    const concrete = ruined ? [.13,.11,.09] : [.27,.31,.36];
    const beacon = ruined ? concrete : [2.7,.31,.1];
    add("plinth",tube=>tube([[0,-8,0],[0,.13,0],[0,.135,0]],[13,13,.01],concrete,4));
    add("relay",(tube,blob)=>{
        tube([[0,-1,0],[0,4,0],[0,17,0]],[.7,.35,.09],concrete);
        blob([0,17,0],[.27,.27,.27],beacon);
        for(let i=1;i<4;i++) tube([[-1,4*i,0],[1,4*i,0]],[.1,.1],concrete);
    });
    add("tanks",(tube,blob)=>{
        for(let x of [-2,2]){
            tube([[x,-3,0],[x,5,0],[x,5.2,0]],[1.8,1.8,.01],concrete,10);
            tube([[x,3.6,0],[x,4,0]],[1.84,1.84],ruined?concrete:[.85,.38,.11],10);
            blob([x,5,0],[1.79,.9,1.79],concrete);
        }
    });
    add("viaduct",(tube,blob)=>{
        tube([[0,-30,0],[0,-.35,0]],[1.4,1.1],concrete);
        tube([[0,-.55,0],[0,0,0],[0,.01,0]],[9.28,9.28,.01],concrete,4);
        for(const side of [-6,6]) blob([0,.22,side],[.19,.2,.2],beacon);
    });
    add("port",(tube,blob)=>{
        tube([[0,-9,0],[0,.25,0],[0,.26,0]],[17,17,.01],concrete,16);
        for(let i=0;i<12;i++){
            const x=Math.cos(i*Math.PI/6), z=Math.sin(i*Math.PI/6);
            blob([x*14,.38,z*14],[.36,.12,.36],ruined?concrete:[.35,1.6,2.1]);
        }
    });
    if(!ruined) add("shuttle",(tube,blob)=>{
        blob([0,.77,0],[2.4,.65,1.1],[.33,.46,.59]);
        blob([.2,1.2,0],[1.25,.44,.96],[.045,.09,.17]);
        for (let z of [-.65,.65]){
            blob([1.85,.72,z],[.25,.2,.23],[2.1,1.95,1.45]);
            blob([-1.85,.73,z],[.25,.21,.22],[2.4,.17,.06]);
        }
    });
    return groups;
}

// Arches stand on their lowest foot so no leg floats; rough ground is skipped so
// the span is never buried. Returns the base height, or null to skip the site.
function vsArchSite(height, x, z, sea) {
    const feet=[height(x,z),height(x-6,z),height(x+6,z),height(x,z-6),height(x,z+6)];
    const low=Math.min(...feet), high=Math.max(...feet);
    return Number.isFinite(low) && low>=sea && high-low<3 ? low : null;
}

// Sampling cells in world coordinates keeps clusters stable as the camera moves.
function vsHabitat(groups, place, height, occupied, seed, x, z, sea, quality) {
    const arch=groups.find(group=>group.family==="arch");
    const log=groups.find(group=>group.family==="nurseLog");
    if (!arch && !log) return;
    const spores=groups.find(group=>group.family==="spores");
    const plants=groups.filter(group=>group.family==="plant");
    const stride=arch ? 130 : 34;
    const radius=arch ? 5 : 6;
    for(let i=-radius;i<=radius;i++) for(let j=-radius;j<=radius;j++) {
        const a=Math.floor(x/stride)+i, b=Math.floor(z/stride)+j;
        const rand=n=>Ke(seed,a,b,122+n);
        const px=(a+rand(1))*stride, pz=(b+rand(2))*stride;
        const y=height(px,pz);
        if(y<sea || occupied(px,pz) || Math.abs(height(px+5,pz)-y)>2) continue;
        const angle=rand(4)*Math.PI*2;
        if(arch){
            if(rand(3)<.095){const site=vsArchSite(height,px,pz,sea);if(site!==null) place(arch,px,site,pz,.68+rand(5),angle,550,0,rand(6));}
            continue;
        }
        if(rand(3)>(y<sea+8?.88:.22)) continue;
        if(rand(5)<.42) place(log,px,y,pz,1,angle,160,0,rand(6));
        if(quality>0) place(spores,px,y,pz,1,angle,90,210,rand(7));
        for(let l=0;plants.length && l<3+quality*3;l++){
            const dx=px+rand(l*3+10)*10-5, dz=pz+rand(l*3+11)*10-5;
            const ground=height(dx,dz);
            const plant=plants[Math.floor(rand(l*3+12)*plants.length)];
            if(ground>sea) place(plant,dx,ground-.04,dz,.5+rand(l+38)*.6,angle+l,166,plant.sway,rand(l+26));
        }
    }
}

function vsCityDetails(groups, place, height, city, land, seed, activity, sea, cameraX, cameraZ) {
    const [x,z]=city;
    if(Math.hypot(cameraX-x,cameraZ-z)>1400) return;
    const parts=Object.fromEntries(groups.map(g=>[g.family,g]));
    const yaw=Math.PI/4;
    for(let i=-x0;i<=x0;i++) for(let j=-x0;j<=x0;j++){
        const block=vsDl(land,i,j);
        const px=x+i*b0,pz=z+j*b0,y=height(px,pz);
        if(!block || y<sea) continue;
        const seedValue=Ke(seed,i,j,117);
        if(block==="s"){
            if(activity && j%3===0 && i===0 && seedValue<activity*.32)
                place(parts.shuttle,px,y,pz+3,1,0,490,211,seedValue);
            continue;
        }
        place(parts.plinth,px,y,pz,1,yaw,660,0,seedValue);
        if(block.district===4 && seedValue<.65)
            place(parts.tanks,px+6,y,pz-5,.78,0,430,-5,seedValue);
        if(block.district===0 || seedValue<.16)
            place(parts.relay,px-7,y,pz+7,.75+seedValue*.6,0,610,213,seedValue);
        if(activity && block.district===1 && parts.tall)
            for(let k=0;k<4;k++) place(parts.tall,px-7,height(px-7,pz+k*4-6),pz+k*4-6,.42,k,360,1,seedValue);
    }
    for (const side of [-1,1]) {
        const start=x+side*x0*b0;
        const target=start+side*13*8;
        const end=Math.max(sea+2,height(target,z));
        const level=height(start,z);
        if (level<sea || Math.abs(level-end)>11) continue;
        for(let step=1;step<8;step++){
            if (!activity && step===5) continue;
            const px=start+side*13*step;
            place(parts.viaduct,px,Math.max(sea+1,level+(end-level)*step/8)+.3,z,1,yaw,1100,0,.6);
        }
        place(parts.port,target,end,z,1,0,1200,0,.72);
        place(parts.relay,target,end,z+13,1,0,1100,213,.6);
        if(activity) {
            place(parts.shuttle,target,end+.3,z,2,0,780,0,.7);
            if(activity>1) place(parts.shuttle,target,end+67,z,2.4,0,1300,212,side*.2+.5);
        }
    }
}
