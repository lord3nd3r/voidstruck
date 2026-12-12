/**
 * Voidstruck module: next/src/ui/home
 * Part: home (inner scope, inside the game closure)
 * Home (ending) screen.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function cu(e,t){const n=_t(`<div class="screen" hidden><div class="sheet"><h1>HOME</h1><p class="tagline">Sol. You made it back.</p><div class="totals"></div><div class="row center"><button class="big">Keep exploring</button></div></div></div>`),o=n.querySelector(".totals"),[s,a]=n.firstElementChild.children,r=n.querySelector("button");return n.querySelector("button")[$m]("click",()=>t.resume()),e.appendChild(n),{show(c,i){const l=i!=="inTime";s[$p]=i==="lost"?"LOST":i==="tooLate"?"TOO LATE":"HOME",a[$p]=i==="lost"?"Your journey ends here.":i==="tooLate"?"Earth, "+c.years.toLocaleString("en-US")+" years on. No one is left.":"You came back in time. It never happened. A new ship is yours: the Dawn.",r[$p]=l?"Begin again":"Keep exploring",o[$p]="";for(const[f,d]of[[c.jumps,"JUMPS"],[c.systems,"SYSTEMS"],[c.planets,"PLANETS SCANNED"],[c.rare,"RARE FINDS"],[c.years,"YEARS ON EARTH"]]){const h=document.createElement("div"),p=document.createElement("b"),u=document.createElement("span");p[$p]=String(f),u[$p]=d,h.append(p,u),o.appendChild(h)}n.hidden=!1,n.querySelector("button").focus()},hide(){n.hidden=!0}}}