// A preview never mutates fuel, staged targets or the player's journal.
// Search small disks along the course and widen at sparse borders.
function vsCourse(game, destination) {
    const range = Q0(game);
    const course = [game.systemRef];
    const stops = [];
    const risks = [];
    let fuel = game.ship.fuel;
    let used = 0;
    while (course.length <= 128) {
        const here = course.at(-1);
        const remaining = q0(here, destination);
        if (remaining === 0) break;
        const refuel = here.scoopable || js(game.seed, here);
        const reach = refuel ? range : Math.min(range, range * 4 * fuel);
        if (reach < .001) return null;
        let next = remaining <= reach ? destination : null;
        for (const fraction of [.23, .55, 1]) {
            if (next) break;
            const lead = (1 - fraction) * reach / remaining;
            const region = O0(game.seed, here.x + (destination.x-here.x)*lead,
                here.y + (destination.y-here.y)*lead, reach * fraction);
            let best = remaining;
            for (const star of region) {
                if (!star.scoopable || q0(star, here) > reach) continue;
                const risk = game.log.cleared[star.id] ? 0 : $n(game.seed, star);
                const score = q0(star, destination) + risk * 2;
                if (score < best) { next = star; best = score; }
            }
        }
        if (!next) return null;
        const cost = yo(q0(here, next), range);
        if (cost > fuel) {
            if (!refuel) return null;
            stops.push(here);
            fuel = 1;
        }
        if ($n(game.seed, next) && !game.log.cleared[next.id]) risks.push(next);
        fuel -= cost;
        used += cost;
        course.push(next);
    }
    if (course.at(-1).id !== destination.id) return null;
    return {course, stops, risks, used, years: (course.length - 1) * Ra};
}

function vsPlanetIcon(planet, size = 38, years = 0) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size * 2;
    canvas.style.width = canvas.style.height = size + "px";
    canvas.title = planet.name + " · " + planet.type;
    canvas.setAttribute("aria-label", canvas.title);
    const ctx = canvas.getContext("2d");
    const palette = Qd(planet).colors;
    const seed = gt(planet.seed);
    ctx.translate(size, size);
    ctx.rotate(-.36);
    ctx.beginPath();
    ctx.arc(0, 0, size*.82, 0, Math.PI*2);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = Cf(palette[1].slice(1));
    ctx.fillRect(-size, -size, size*2, size*2);
    for (let i=0; i<52; i++) {
        const color = palette[Math.floor(seed()*palette.length)];
        ctx.fillStyle = Cf(color.slice(1));
        const band = planet.type.includes("Giant");
        ctx.beginPath();
        ctx.ellipse((seed()*2-1)*size, (seed()*2-1)*size,
            band ? size*2 : size*(seed()*.35+.06), size*(band?.062:.18), 0, 0, Math.PI*2);
        ctx.fill();
    }
    if (planet.id === W0) {
        // Project the same 64 by 32 continental mask used by the orbital bake.
        const radius = size*.82;
        const age = Math.min(1, years/480);
        ctx.fillStyle = planet.dead ? "#282128" : "#194984";
        ctx.fillRect(-size,-size,size*2,size*2);
        for(let y=-size;y<size;y+=2) for(let x=-size;x<size;x+=2) {
            const depth=radius*radius-x*x-y*y;
            if (depth<=0) continue;
            const col=(Math.floor(Math.atan2(x,Math.sqrt(depth))*32/Math.PI)+37)&63;
            const row=Math.min(31,Math.floor((Math.asin(y/radius)/Math.PI+.5)*32));
            const land=(vsEarthRows[row*2+(col>>5)]>>>(col&31))&1;
            if (land) {
                ctx.fillStyle = planet.dead ? "#734f36" : seed()<age*.54 ? "#b89d63" : "#6d995d";
                if (!planet.dead && seed()<age*.1) ctx.fillStyle="#ffdc91";
                ctx.fillRect(x,y,2,2);
            }
            if(!planet.dead && (Math.abs(y/radius)>.88+age*.075 || Math.sin(y*.33+x*.08+age*9)+seed()>1.76)){
                ctx.fillStyle="#e5f6ffee";
                ctx.fillRect(x,y,2,2);
            }
        }
    }
    const light = ctx.createRadialGradient(-size*.42,-size*.48,0,0,0,size);
    light.addColorStop(0,"#eeffff55");
    light.addColorStop(.44,"#13192c11");
    light.addColorStop(.79,"#06081ae6");
    light.addColorStop(1,"#71bbee");
    ctx.fillStyle = light;
    ctx.fillRect(-size,-size,size*2,size*2);
    ctx.restore();
    if (planet.rings) {
        ctx.strokeStyle="#e6d6b6";
        ctx.lineWidth=size*.12;
        ctx.beginPath();
        ctx.ellipse(0,0,size*.99,size*.25,0,0,Math.PI);
        ctx.stroke();
    }
    return canvas;
}

function vsJournal(view, game) {
    const log = game.log;
    const shipMinutes = Math.floor(game.tick / 3600) + log.jumps * 4;
    const earth = $0(game.seed, jt(game.seed, "sol")).planets[2];
    earth.dead = game.fate?.kind === "tooLate" || !!game.system.planets.find(body=>body.id===W0)?.dead;
    const portrait = vsPlanetIcon(earth, 78, Xn(game));
    const ship = document.createElement("canvas");
    au(ship, Ts[vsShipClass], 180);
    ship.className = "journal-ship";
    const clocks = document.createElement("div");
    clocks.className = "clocks";
    clocks.textContent = "Earth  +" + Xn(game) + " years  ·  Ship  " + Math.floor(shipMinutes / 60)
        + "h " + (shipMinutes % 60) + "m";
    const trace = document.createElement("canvas");
    trace.width = 540;
    trace.height = 140;
    const ctx = trace.getContext("2d");
    const route = log.route.map(id => jt(game.seed,id));
    if (route.length > 1) {
        const xs = route.map(point => point.x);
        const ys = route.map(point => point.y);
        const left = Math.min(...xs), top = Math.min(...ys);
        const w = Math.max(...xs)-left, h = Math.max(...ys)-top;
        const scale = Math.min(510/Math.max(.001,w),110/Math.max(.001,h));
        ctx.strokeStyle = "#87e7ff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (const star of route) {
            const x = 270 + (star.x-left-w/2)*scale;
            const y = 70 + (star.y-top-h/2)*scale;
            ctx.lineTo(x,y);
            ctx.fillStyle = star === route.at(-1) ? "#ffd76a" : "#87e7ff";
            ctx.fillRect(x-3,y-3,6,6);
        }
        ctx.stroke();
        trace.title = route.map(star=>star.name).join(" → ");
    } else trace.hidden = true;
    const collection = document.createElement("div");
    collection.className = "collection";
    const types = new Map();
    const systems = new Map();
    for (const id of Object.keys(log.scanned)) {
        const [system, index] = id.split("/");
        if (!systems.has(system)) systems.set(system, $0(game.seed,jt(game.seed,system)));
        const planet = systems.get(system).planets[index];
        if (planet) types.set(planet.type,planet);
    }
    for (const planet of types.values()) collection.append(vsPlanetIcon(planet));
    const journal = _t('<section class="journal"></section>');
    journal.append(portrait, clocks, trace, collection, ship);
    const previous = view.querySelector(".journal");
    if (previous) previous.remove();
    view.querySelector(".totals").prepend(journal);
}
