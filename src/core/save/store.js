/**
 * Voidstruck module: next/src/core/save
 * Part: store (inner scope, inside the game closure)
 * Save codec/validation (serialize, deserialize, backup import) and the localStorage save/settings store.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
function Ph(e) {
    let t = null, n = !1, vsBackupLock = !1;
    Dh(e);
    const o = () => {
        n || (n = !0, t = of);
    };
    return {
        load() {
            let s;
            try {
                s = e.getItem(Fo);
            } catch {
                return n = !0, {
                    game: null,
                    notice: of
                };
            }
            if (s == null) return {
                game: null,
                notice: null
            };
            const a = Rh(s);
            return a ? {
                game: a,
                notice: null
            } : {
                game: null,
                notice: Oh
            };
        },
        save(s) {
            if (vsBackupLock) return !0;
            try {
                return e.setItem(Fo, Eh(s)), !0;
            } catch {
                return o(), !1;
            }
        },
        takeNotice() {
            const s = t;
            return t = null, s;
        },
        clear() {
            if (vsBackupLock) return;
            try {
                e.removeItem(Fo);
            } catch {
                o();
            }
        },
        loadSettings() {
            let s = null;
            try {
                s = JSON.parse(e.getItem(br));
            } catch {}
            const a = Lh, r = s !== null && typeof s == "object" && !Array.isArray(s), c = r && s.seen !== null && typeof s.seen == "object" && !Array.isArray(s.seen) ? s.seen : {};
            return {
                won: r && s.won === 1 ? 1 : 0,
                ship: r && Number.isInteger(s.ship) && s.ship >= 0 && s.ship <= (s.won === 1 ? 4 : 3) ? s.ship : a.ship,
                music: r ? af(s.music, a.music) : a.music,
                sfx: r ? af(s.sfx, a.sfx) : a.sfx,
                hardcore: r && s.hardcore === !0,
                tutorial: !r || s.tutorial !== !1,
                muteMusic: r && s.muteMusic === !0,
                muteSfx: r && s.muteSfx === !0,
                uiScale: r ? vsScaleOf(s.uiScale) : 1,
                contrast: r && s.contrast === !0,
                graphics: r && Object.hasOwn(vsProfiles, s.graphics) ? s.graphics : "auto",
                antialias: !r || s.antialias !== false,
                reduceMotion: r && s.reduceMotion === true,
                seen: Object.fromEntries(Object.entries(c).filter(([i, l]) => l === 1 || i === "dock3" && (l === 2 || l === 3)))
            };
        },
        saveSettings(s) {
            if (vsBackupLock) return !0;
            try {
                return e.setItem(br, JSON.stringify(s)), !0;
            } catch {
                return !1;
            }
        },
        exportBackup() {
            let s = null, a = null;
            try {
                s = e.getItem(Fo);
            } catch {}
            try {
                a = e.getItem(br);
            } catch {}
            return JSON.stringify({
                format: "voidstruck-backup",
                version: 1,
                exported: (new Date).toISOString(),
                save: s,
                settings: a
            }, null, 2);
        },
        importBackup(s) {
            let a;
            try {
                a = JSON.parse(s);
            } catch {
                return "That file is not valid JSON, so nothing was changed.";
            }
            if (a === null || typeof a != "object" || Array.isArray(a) || a.format !== "voidstruck-backup") return "That file is not a Voidstruck backup, so nothing was changed.";
            const r = typeof a.save == "string" ? a.save : null, c = typeof a.settings == "string" ? a.settings : a.settings !== null && typeof a.settings == "object" ? JSON.stringify(a.settings) : null;
            if (r === null && c === null) return "That backup holds no journey and no settings.";
            let g = null;
            if (r !== null) {
                try {
                    g = Rh(r);
                } catch {
                    g = null;
                }
                if (!g) return "The journey in that backup could not be read, so nothing was changed.";
            }
            let i = null;
            if (c !== null) {
                try {
                    const l = JSON.parse(c);
                    if (l === null || typeof l != "object" || Array.isArray(l)) throw 0;
                } catch {
                    return "The settings in that backup could not be read, so nothing was changed.";
                }
                i = Ph({
                    getItem: l => l === br ? c : l === nf ? "1" : null,
                    setItem() {},
                    removeItem() {}
                }).loadSettings();
            }
            // Commit the journey last. A failed settings write cannot replace it.
            let priorSettings;
            let changed = false;
            try {
                if (i !== null) {
                    priorSettings = e.getItem(br);
                    e.setItem(br, JSON.stringify(i));
                    changed = true;
                }
                if (r !== null) e.setItem(Fo, r);
            } catch {
                if (changed) {
                    try {
                        if (priorSettings === null) e.removeItem(br);
                        else e.setItem(br, priorSettings);
                    } catch {
                        return "Journey preserved. Browser storage failed while restoring your previous settings.";
                    }
                }
                return "The browser could not store this backup. Your previous journey and settings are intact.";
            }
            return vsBackupLock = !0, !0;
        }
    };
}
