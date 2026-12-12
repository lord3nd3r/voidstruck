/**
 * Voidstruck module: next/src/ui/title
 * Part: title (inner scope, inside the game closure)
 * Title menu, new journey, hangar and settings.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function vsHangarPreview(display, design) {
    const canvas = display.querySelector("canvas");
    au(canvas, design, 400);
    const context = canvas.getContext("2d");
    const light = context.createLinearGradient(40, 30, 340, 355);
    light.addColorStop(0, "rgba(204, 232, 255, .55)");
    light.addColorStop(.54, "rgba(123, 183, 222, .09)");
    light.addColorStop(1, "rgba(1, 5, 14, .65)");
    context.save();
    context.globalCompositeOperation = "source-atop";
    context.fillStyle = light;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.restore();

    // Match the ship picker's projection from model space into the canvas.
    display.replaceChildren(canvas);
    for (const [forward, lateral] of design.engines) {
        const jet = document.createElement("i");
        jet.style.left = (50 + lateral * 40) + "%";
        jet.style.top = (50 - forward * 40) + "%";
        display.appendChild(jet);
    }
}

function iu(root, settings, actions) {
    const screen = _t(`
        <div class="screen launch" hidden>
            <main class="launch-home">
                <h1>VOIDSTRUCK</h1>
                <p class="tagline">A long way from Sol.</p>
                <nav aria-label="Main menu">
                    <button data-do="continue">Continue</button>
                    <button data-page="journey">New journey</button>
                    <button data-page="hangar">Ship hangar</button>
                    <button data-page="settings">Settings</button>
                    <button data-page="credits">Credits</button>
                </nav>
                <p class="note" role="status" hidden></p>
            </main>
            <div class="sheet broad launch-panel" hidden>
                <header><button data-do="back">← Back</button><h2></h2></header>
                <section data-view="journey">
                    <div class="row"><label>MODE</label>
                        <button data-mode="0">Normal</button>
                        <button data-mode="1">Hardcore · one life</button>
                    </div>
                    <div class="row"><label>GUIDE</label>
                        <label class="tick"><input type="checkbox" name="tutorial"> Show tutorial tips</label>
                    </div>
                    <button class="big" data-do="fresh">Launch</button>
                </section>
                <section data-view="hangar">
                    <div class="ship-display">
                        <div class="hangar-model" aria-hidden="true"><canvas></canvas></div>
                        <div aria-live="polite"><h3></h3><dl></dl></div>
                    </div>
                </section>
                <section data-view="settings"></section>
                <section data-view="credits">${Rf}${Tf}</section>
            </div>
        </div>`);
    const home = screen.querySelector("main");
    const panel = screen.querySelector(".launch-panel");
    const back = panel.querySelector("[data-do=back]");
    const resume = home.querySelector("[data-do=continue]");
    const notice = home.querySelector(".note");
    const journey = panel.querySelector("[data-view=journey]");
    const hangar = panel.querySelector("[data-view=hangar]");
    const options = panel.querySelector("[data-view=settings]");
    const launch = journey.querySelector("[data-do=fresh]");
    const tutorial = journey.querySelector("[name=tutorial]");
    const seed = vsSeedInput(() => resume.hidden ? null : actions.gameSeed());
    const picker = document.createElement("div");
    const refreshShip = Df(picker, settings, () => {
        updatePreview();
        actions.change();
    });
    journey.insertBefore(seed.el, launch);
    options.append(vsVolumeRows(settings, actions.change), vsGraphicsRows(settings, actions.change), vsA11yRows(settings, actions.change), vsBackupRow(actions.backup), _t(Sf));
    root.appendChild(screen);

    let opener;
    let confirming = false;
    function updatePreview() {
        const ship = vsShip();
        vsHangarPreview(hangar.querySelector(".hangar-model"), Ts[settings.ship]);
        picker.querySelector(".vsshipnote").textContent = ship.why;
        hangar.querySelector("h3").textContent = ship.name + " · " + ship.role;
        const stats = hangar.querySelector("dl");
        stats.replaceChildren();
        for (const [label, value] of [
            ["Thrust", vsPct(ship.thrust)],
            ["Cargo hold", Math.round(y0.hold[0] * ship.hold) + " units"],
            ["Heat taken", vsPct(ship.heat)],
            ["Jump range", +(y0.range[0] * ship.range).toFixed(1) + " ly"]
        ]) {
            const term = document.createElement("dt");
            const detail = document.createElement("dd");
            term.textContent = label;
            detail.textContent = value;
            stats.append(term, detail);
        }
    }

    function showMode() {
        for (const button of journey.querySelectorAll("[data-mode]")) {
            const active = (button.dataset.mode === "1") === settings.hardcore;
            button.classList.toggle("on", active);
            button.setAttribute("aria-pressed", active);
        }
    }

    function openPage(button) {
        opener = button;
        const page = button.dataset.page;
        for (const view of panel.querySelectorAll("[data-view]")) {
            view.hidden = view.dataset.view !== page;
        }
        if (page === "journey") {
            confirming = false;
            launch.classList.remove("danger");
            launch.textContent = "Launch";
            journey.prepend(picker);
            refreshShip();
            tutorial.checked = settings.tutorial;
            showMode();
            seed.refresh();
        } else if (page === "hangar") {
            hangar.append(picker);
            refreshShip();
            updatePreview();
        }
        panel.querySelector("h2").textContent = button.textContent;
        home.hidden = true;
        panel.hidden = false;
        panel.scrollTop = 0;
        back.focus({ preventScroll: true });
    }

    function goBack() {
        panel.hidden = true;
        home.hidden = false;
        opener.focus();
    }

    home.addEventListener("click", event => {
        const button = event.target.closest("[data-page]");
        if (button) openPage(button);
    });
    back.addEventListener("click", goBack);
    screen.addEventListener("keydown", event => {
        if (event.key === "Escape" && !panel.hidden) goBack();
    });
    resume.addEventListener("click", actions.continue);
    journey.addEventListener("click", event => {
        const mode = event.target.closest("[data-mode]");
        if (!mode) return;
        settings.hardcore = mode.dataset.mode === "1";
        showMode();
        actions.change();
    });
    tutorial.addEventListener("change", () => {
        settings.tutorial = tutorial.checked;
        actions.change();
    });
    launch.addEventListener("click", () => {
        if (!resume.hidden && !confirming) {
            confirming = true;
            launch.classList.add("danger");
            launch.textContent = "Replace my journey?";
            return;
        }
        actions.fresh();
    });

    return {
        vsSeed: () => seed.value(),
        show(hasSave, message) {
            screen.hidden = false;
            panel.hidden = true;
            home.hidden = false;
            resume.hidden = !hasSave;
            notice.hidden = !message;
            notice.textContent = message || "";
            const primary = home.querySelector("button:not([hidden])");
            for (const button of home.querySelectorAll("button")) {
                button.classList.toggle("primary", button === primary);
            }
            primary.focus({ preventScroll: true });
        },
        hide() {
            screen.hidden = true;
        }
    };
}
