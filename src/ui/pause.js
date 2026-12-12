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
function lu(root, settings, actions) {
    const screen = _t(`
        <div class="screen" hidden>
            <div class="sheet broad">
                <header class="pause-heading"><h2>PAUSED</h2></header>
                <div class="row center">
                    <button class="big" data-do="resume">Resume</button>
                    <button data-do="restart" class="danger">Start over</button>
                </div>
            </div>
        </div>`);
    const sheet = screen.firstElementChild;
    const restart = screen.querySelector("[data-do=restart]");
    const resume = screen.querySelector("[data-do=resume]");
    const refreshShip = Df(sheet, settings, actions.change);
    const seed = vsSeedRow(actions.gameSeed);
    sheet.append(seed.el, vsVolumeRows(settings, actions.change),
        vsGraphicsRows(settings, actions.change), vsA11yRows(settings, actions.change), vsBackupRow(actions.backup),
        _t(Sf), _t(Tf), _t(Rf));

    let confirming = false;
    restart.addEventListener("click", () => {
        if (confirming) {
            actions.restart();
            return;
        }
        confirming = true;
        restart.textContent = "Really abandon this journey?";
    });
    resume.addEventListener("click", actions.resume);
    root.appendChild(screen);
    return {
        show() {
            confirming = false;
            restart.textContent = "Start over";
            seed.refresh();
            refreshShip();
            sheet.querySelector(".pause-heading").append(actions.track);
            screen.hidden = false;
            sheet.scrollTop = 0;
            resume.focus({ preventScroll: true });
        },
        hide() {
            if (!screen.hidden) root.append(actions.track);
            screen.hidden = true;
        }
    };
}
