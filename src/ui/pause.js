/**
 * Voidstruck module: next/src/ui/pause
 * Part: pause (inner scope, inside the game closure)
 * Pause menu.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function lu(e,t,n){const o=_t(`<div class="screen" hidden><div class="sheet"><h2>PAUSED</h2><div class="row"><label>MUSIC</label><input type="range" min="0" max="1" step="0.05" data-vol="music"></div><div class="row"><label>SOUND</label><input type="range" min="0" max="1" step="0.05" data-vol="sfx"></div><div class="row center"><button class="big" data-do="resume">Resume</button><button data-do="restart" class="danger">Start over</button></div></div></div>`),s=o.firstElementChild,a=o.querySelector("[data-do=restart]"),r=o.querySelector("[data-do=resume]"),c=Df(s,t,n.change),vsSR=vsSeedRow(n.gameSeed||(()=>null));s.insertBefore(s.lastElementChild,s.children[1]),s.insertBefore(vsSR.el,s.querySelector(".row.center")),s.classList.add("broad"),s.insertBefore(vsA11yRows(t,n.change),s.querySelector(".row.center")),s.appendChild(vsBackupRow(n.backup)),s.appendChild(_t(Sf)),s.appendChild(_t(Tf)),s.appendChild(_t(Rf));for(const l of o.querySelectorAll("[data-vol]"))l[$m]("input",()=>{t[l.dataset.vol]=+l.value,t[l.dataset.vol==="music"?"muteMusic":"muteSfx"]=!1,document.dispatchEvent(new Event("vssettings")),n.change()});let i=!1;return a[$m]("click",()=>{if(!i){i=!0,a[$p]="Really abandon this journey?";return}n.restart()}),r[$m]("click",()=>n.resume()),e.appendChild(o),{show(){i=!1,a[$p]="Start over",vsSR.refresh();for(const l of o.querySelectorAll("[data-vol]"))l.value=t[l.dataset.vol];c(),o.hidden=!1,r.focus()},hide(){o.hidden=!0}}}