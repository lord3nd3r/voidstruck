const vsProfiles = Object.freeze({auto: -1, low: 0, medium: 1, high: 2, ultra: 3});
const vsReduced = typeof matchMedia === "undefined" ? { matches: false } : matchMedia("(prefers-reduced-motion: reduce)");

function vsGraphicsRows(settings, change) {
    const view = _t(`<div class="graphics">
        <div class="row"><label>VIDEO</label>
          <select aria-label="Graphics quality">
            <option value="auto">Auto</option><option value="low">Low · 62%</option>
            <option value="medium">Medium · 80%</option><option value="high">High · 100%</option>
            <option value="ultra">Ultra · native</option>
          </select>
          <label class="tick"><input type="checkbox" name="antialias"> Smooth edges</label>
          <label class="tick"><input type="checkbox" name="reduceMotion"> Reduce motion</label>
        </div>
    </div>`);
    const quality = view.querySelector("select");
    function refresh() {
        quality.value = settings.graphics;
        for (const option of view.querySelectorAll("input")) option.checked = settings[option.name];
    }
    view.addEventListener("change", ({target}) => {
        if (target === quality) settings.graphics = target.value;
        else settings[target.name] = target.checked;
        document.dispatchEvent(new Event("vssettings"));
        change();
    });
    document.addEventListener("vssettings", refresh);
    refresh();
    return view;
}

function vsPhotoMode(root, canvas, close) {
    const panel = _t(`<div class="photo-controls" hidden>
        <label>Zoom <input name="zoom" type="range" min="1" max="3" step=".05" value="1"></label>
        <label>Exposure <input name="light" type="range" min=".5" max="2" step=".05" value="1"></label>
        <button>Save PNG</button><button>Exit · P</button>
        <span role="status"></span>
    </div>`);
    root.append(panel);
    const [save, exit] = panel.querySelectorAll("button");
    const [zoom, light] = panel.querySelectorAll("input");
    const status = panel.querySelector("span");
    let capture = false;
    zoom.oninput = () => { canvas.style.transform = "scale(" + zoom.value + ")"; };
    save.onclick = () => { capture = true; };
    exit.onclick = close;
    return {
        show(active) {
            panel.hidden = !active;
            if (!active) return;
            zoom.value = light.value = "1";
            status.textContent = "";
            save.focus();
        },
        get exposure() { return panel.hidden ? 1 : Number(light.value); },
        finishFrame() {
            if (panel.hidden || !capture) return;
            capture = false;
            const photo = document.createElement("canvas");
            photo.width = canvas.width;
            photo.height = canvas.height;
            const width = canvas.width / Number(zoom.value);
            const height = canvas.height / Number(zoom.value);
            photo.getContext("2d").drawImage(canvas, (canvas.width-width)/2, (canvas.height-height)/2,
                width, height, 0, 0, photo.width, photo.height);
            photo.toBlob(blob => {
                if (!blob) { status.textContent = "Capture failed"; return; }
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = "Voidstruck-" + Date.now() + ".png";
                link.click();
                setTimeout(() => URL.revokeObjectURL(link.href), 5000);
            });
        }
    };
}
