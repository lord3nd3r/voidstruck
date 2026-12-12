/**
 * Voidstruck module: next/src/ui/settings
 * Part: rows (inner scope, inside the game closure)
 * Settings helpers and rows: text scale, volumes, mute keys, galaxy seed input, now-playing toggle, high contrast and save backup rows.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function vsVolumeRows(settings, onChange) {
    const rows = _t(`
        <div class="volume-controls">
            <label class="row">Music <input type="range" min="0" max="1" step=".05" data-vol="music"></label>
            <label class="row">Sound <input type="range" min="0" max="1" step=".05" data-vol="sfx"></label>
        </div>`);
    function refresh() {
        for (const slider of rows.querySelectorAll("[data-vol]")) {
            slider.value = settings[slider.dataset.vol];
        }
    }
    rows.addEventListener("input", event => {
        const channel = event.target.dataset.vol;
        settings[channel] = +event.target.value;
        settings[channel === "music" ? "muteMusic" : "muteSfx"] = false;
        document.dispatchEvent(new Event("vssettings"));
        onChange();
    });
    document.addEventListener("vssettings", refresh);
    refresh();
    return rows;
}

function vsA11yRows(e,t){const n=_t(`<div class="vsa11y"><div class="row"><label>MUTE</label><label class="tick"><input type="checkbox" data-mute="muteMusic"> Music <b class="vskey">U</b></label><label class="tick"><input type="checkbox" data-mute="muteSfx"> Sound effects <b class="vskey">O</b></label></div><div class="row"><label>TEXT</label>${VS_UI_SCALES.map(o=>`<button data-uis="${o}">${Math.round(o*100)}%</button>`).join("")}</div><div class="row"><label>VIEW</label><label class="tick"><input type="checkbox" data-hc> High contrast</label></div></div>`),o=()=>{for(const s of n.querySelectorAll("[data-mute]"))s.checked=e[s.dataset.mute]===!0;for(const s of n.querySelectorAll("[data-uis]"))s.classList.toggle("on",Math.abs(+s.dataset.uis-vsScaleOf(e.uiScale))<.001);n.querySelector("[data-hc]").checked=e.contrast===!0};return n[$m]("change",s=>{const a=s.target;a.dataset.mute?e[a.dataset.mute]=a.checked:a.dataset.hc!==void 0&&(e.contrast=a.checked),document.dispatchEvent(new Event("vssettings")),t()}),n[$m]("click",s=>{const a=s.target.closest("[data-uis]");a&&(e.uiScale=vsScaleOf(+a.dataset.uis),document.dispatchEvent(new Event("vssettings")),t())}),document[$m]("vssettings",o),o(),n}function vsSeedInput(e){const t=_t('<div class="vsseed"><div class="row"><label>GALAXY</label><input type="text" maxlength="64" spellcheck="false" autocomplete="off" placeholder="Seed for a new journey: blank = random, 1 = classic" aria-label="Galaxy seed for a new journey"><button data-sd="rand">Random</button><button data-sd="copy">Copy</button></div><p class="note vsseednote"></p></div>'),n=t.querySelector("input"),o=t.querySelector(".vsseednote"),s=()=>{const a=vsParseSeed(n.value),r=n.value.trim(),c=e();o[$p]=(a===null?"New journey: a random galaxy.":"New journey: galaxy "+a+(r!==String(a)?" (from \""+r+"\")":"")+".")+(Number.isInteger(c)?" Current journey: galaxy "+c+".":"")};return n[$m]("input",s),t[$m]("click",a=>{const r=a.target.closest("[data-sd]");if(!r)return;if(r.dataset.sd==="rand"){n.value=String(vsRandomSeed()),s();return}const c = vsParseSeed(n.value) ?? e();
const i = String(c ?? vsRandomSeed());
if (c == null) n.value = i;
vsCopy(i).then(l=>{o[$p]=l?"Seed "+i+" copied.":"Seed "+i+" (select and copy it from the box above)."})}),{el:t,refresh:s,value(){const a=vsParseSeed(n.value);return a===null?vsRandomSeed():a}}}function vsSeedRow(e){const t=_t('<div class="row vsseedrow"><label>GALAXY</label><b class="vsseedval"></b><button data-sd="copy">Copy seed</button><small></small></div>'),n=t.querySelector("b"),o=t.querySelector("small"),s=()=>{const a=e();n[$p]=Number.isInteger(a)?String(a):"-",o[$p]=""};return t.querySelector("button")[$m]("click",()=>{const a=String(e());vsCopy(a).then(r=>{o[$p]=r?"copied":"select the number to copy it"})}),{el:t,refresh:s}}function vsNowPlayingUi(e){const t=_t('<div class="vsnp" aria-live="polite"><i>NOW PLAYING</i><b></b></div>');e.appendChild(t);const n=t.querySelector("b");let o="",s=0;return{element:t,update(a,r){const c=a?a.text:"",i=performance.now(),l=r==="flight"||r==="pause";c!==o&&(o=c,n[$p]=c,t.classList.toggle("star",!!a&&a.kind==="star"),s=c?i+(a.kind==="piece"?9e3:5e3):0);const f=l&&!!c&&(r==="pause"||i<s);f!==t.classList.contains("on")&&t.classList.toggle("on",f)}}}function vsBackupRow(e){const t=_t('<div class="backup"><div class="row"><label>BACKUP</label><button data-bk="out">Export save</button><button data-bk="in">Import save</button><input type="file" accept=".json,application/json" hidden></div><p class="note" hidden></p></div>'),n=t.querySelector("input"),o=t.querySelector(".note"),s=a=>{o.hidden=!a,o[$p]=a||""};return t.querySelector("[data-bk=out]")[$m]("click",()=>{try{const a=new Blob([e.save()],{type:"application/json"}),r=URL.createObjectURL(a),c=document.createElement("a");c.href=r,c.download="voidstruck-backup-"+new Date().toISOString().slice(0,10)+".json",document.body.appendChild(c),c.click(),c.remove(),setTimeout(()=>URL.revokeObjectURL(r),4e3),s("Backup saved to your downloads.")}catch(a){s("Could not export a backup: "+(a&&a.message||a))}}),t.querySelector("[data-bk=in]")[$m]("click",()=>{n.value="",n.click()}),n[$m]("change",async()=>{const a=n.files&&n.files[0];if(!a)return;let r;try{if(a.size>4194304)throw new Error("that file is too large to be a backup");r=e.load(await a.text())}catch(c){r="Could not read that file: "+(c&&c.message||c)}r===!0?(s("Backup restored. Reloading…"),setTimeout(()=>location.reload(),700)):s(r)}),t}