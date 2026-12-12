/**
 * Voidstruck module: next/src/render/gpu
 * Part: device (inner scope, inside the game closure)
 * WebGPU adapter/device bootstrap, the async pipeline helper (vsPipe) and the WGSL prelude (Globals struct + fullscreen vertex) shared by every pass.
 *
 * Code below this header is copied verbatim into play/index.html by scripts/build.mjs,
 * in the order listed in src/modules.json. Modules share one script scope (like the
 * esbuild-bundled gen/* and rules/* modules), so top-level names are visible across
 * parts; do not rename them without updating every user. Edit, then rebuild.
 */
vs(), Mt();

var $1 = 1920, Y1 = 1080;

function vc(e) {
    const t = new Error(e);
    return t.userFacing = !0, t;
}

function vsPipe(e, t, n) {
    return e.createRenderPipelineAsync(t).catch(async o => {
        let a = "";
        for (const r of n) try {
            for (const c of (await r.getCompilationInfo()).messages) c.type === "error" && (a += " · " + t.label + ":" + c.lineNum + ": " + c.message);
        } catch {}
        throw vc("Voidstruck could not build its graphics (" + t.label + "): " + (o && o.message ? o.message : o) + a);
    });
}

var bc = "Voidstruck needs WebGPU. Please open it in a current version of Chrome or Edge on a desktop computer.";

async function U1(e) {
    if (!navigator.gpu) throw vc(bc);
    const t = await navigator.gpu.requestAdapter({
        powerPreference: "high-performance"
    });
    if (!t) throw vc(bc);
    const n = await t.requestDevice(), o = e.getContext("webgpu"), s = navigator.gpu.getPreferredCanvasFormat();
    o.configure({
        device: n,
        format: s,
        alphaMode: "opaque"
    });
    const a = {
        device: n,
        context: o,
        format: s,
        canvas: e,
        width: 0,
        height: 0,
        quality: 2,
        lost: !1,
        onResize: null,
        resize() {
            const r = window.devicePixelRatio || 1;
            let c = Math.max(1, Math.round(e.clientWidth * r)), i = Math.max(1, Math.round(e.clientHeight * r));
            const limit = n.limits.maxTextureDimension2D;
            const cap = a.quality === 3 ? 1 : Math.min(1, $1 / c, Y1 / i);
            const l = Math.min(cap * [.62, .8, 1, 1][a.quality], limit / c, limit / i);
            return c = Math.max(2, Math.round(c * l) & -2), i = Math.max(2, Math.round(i * l) & -2),
            c === a.width && i === a.height ? !1 : (a.width = e.width = c, a.height = e.height = i,
            a.onResize && a.onResize(), !0);
        }
    };
    return n.lost.then(() => {
        a.lost = !0;
    }), a.resize(), a;
}
