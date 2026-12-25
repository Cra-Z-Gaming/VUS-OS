// VUS Gallery: photos, videos and music from your Files (native app, uses os.sys). Media inside program and website folders is kept in its own section.
export default {
  open(root, os) {
    const IC = (n, s, pos, t) => os.icon ? os.icon(n, s, pos) : t || ""; // a small SVG icon from the OS (an older VUS-OS has none: the old text symbol t is shown instead)

    const sys = os.sys;
    root.innerHTML = `<style>
.gal{position:relative;display:flex;flex-direction:column;width:100%;height:100%;font-size:13px}
.gal button{background:rgba(128,128,128,.2);border:1px solid rgba(128,128,128,.5);color:inherit;padding:4px 12px;cursor:pointer;font:inherit}.gal button:hover{background:rgba(128,128,128,.35)}.gal button.on{background:var(--ac);border-color:var(--ac);color:#fff}
.gt{display:flex;gap:6px;padding:8px;align-items:center;background:rgba(128,128,128,.14)}.gtabs{display:flex;gap:4px;flex:1;flex-wrap:wrap}
.gq{width:150px;height:28px;padding:0 8px;border:1px solid rgba(128,128,128,.5);background:rgba(128,128,128,.1);color:inherit;outline:0}.gq:focus{border-color:var(--ac)}
.gs{height:28px;max-width:180px;padding:0 6px;border:1px solid rgba(128,128,128,.5);background:rgba(128,128,128,.1);color:inherit;outline:0;font:inherit}.gs:focus{border-color:var(--ac)}.gs option{background:var(--el,#2b2b2b);color:var(--fg,#eee)}
.gg{flex:1;overflow:auto;padding:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;align-content:start;grid-auto-rows:max-content}/* rows are as tall as their tiles: without this a long list is squeezed into the window height and the tiles pile on top of each other */
.gi{position:relative;aspect-ratio:1;background:rgba(128,128,128,.18);overflow:hidden;cursor:pointer}.gi img,.gi video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.gi:hover,.gi.cur{outline:2px solid var(--ac)}.gi.au{background:linear-gradient(135deg,#7b4397,#dc2430)}
.gi .nm{position:absolute;left:0;right:0;bottom:0;padding:3px 6px;font-size:11px;background:rgba(0,0,0,.6);color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gi .ic{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.7);pointer-events:none}.gi .ic svg{filter:drop-shadow(0 1px 4px rgba(0,0,0,.7))}
.gempty{grid-column:1/-1;text-align:center;opacity:.6;padding:40px}
.gtabs{gap:6px 12px}.gsrc,.gk{display:flex;gap:4px;flex-wrap:wrap}
.gp{display:none;align-items:center;gap:8px;padding:6px 8px;background:rgba(128,128,128,.14)}.gp.show{display:flex}.gp span{width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gp audio{flex:1;height:32px;min-width:0}
.gv{display:none;position:absolute;inset:0;background:rgba(0,0,0,.93);color:#fff;flex-direction:column;z-index:5;outline:0}.gv.show{display:flex}
.gvt{display:flex;gap:6px;align-items:center;padding:8px;flex-wrap:wrap}.gvt span{flex:1;min-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gvb{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:0 8px 8px}.gvb img,.gvb video{max-width:100%;max-height:100%;object-fit:contain}
</style><div class="gal"><div class="gt"><div class="gtabs"></div><select class="gs" title="Show files from one folder, or from everywhere"></select><input class="gq" placeholder="Search" autocomplete="off"><button data-a="refresh" title="Refresh">${IC("ui_refresh", 16, "o", "↻")}</button></div><div class="gg"></div><div class="gp"><button data-a="pprev">${IC("ui_prev", 16, "o", "⏮")}</button><button data-a="pnext">${IC("ui_next", 16, "o", "⏭")}</button><span></span><audio controls></audio></div><div class="gv" tabindex="0"><div class="gvt"><span></span><button data-v="prev">${IC("ui_chev_l", 16, "o", "◀")}</button><button data-v="next">${IC("ui_chev_r", 16, "o", "▶")}</button><button data-v="slide">Slideshow</button><button data-v="bg">Set as background</button><button data-v="close">${IC("ui_x", 16, "o", "✕")}</button></div><div class="gvb"></div></div></div>`;
    const $ = s => root.querySelector(s), grid = $(".gg"), gv = $(".gv"), gvb = $(".gvb"), gp = $(".gp"), audio = $("audio"), sel = $(".gs");
    const esc = s => (s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", bmp: "image/bmp", mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", m4a: "audio/mp4", flac: "audio/flac", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime" };
    const TABS = [["all", "All"], ["image", "Photos"], ["video", "Videos"], ["audio", "Music"]];
    const CODE = /\.(?:html?|js|mjs|cjs|css|wasm|py|php|ts|tsx|jsx|vue)$|^(?:site|vexe|package)\.json$/i; // files that make a folder a program or website
    let items = [], tab = "all", q = "", place = "", src = "mine", sig = "", vlist = [], vi = 0, slide = null, queue = [], qi = 0, curAudio = "";
    const urls = new Map(), byId = id => items.find(f => f.id === id);
    const url = async f => { // blob URL, made once per file (and fixed up when a file was saved without a type)
      if (urls.has(f.id)) return urls.get(f.id);
      const b = await sys.blob(f.id); if (!b) return "";
      const u = URL.createObjectURL(b.type ? b : new Blob([b], { type: MIME[f.name.split(".").pop().toLowerCase()] || "" })); urls.set(f.id, u); return u;
    };
    // Every photo, video and song in Files is listed, whatever folder it is in (Desktop, Downloads, Documents, any sub-folder). Each one remembers its folder path in loc.
    const scan = () => {
      const fm = new Map(sys.folders().map(f => [f.id, f])), memo = new Map();
      const where = id => { // folder path like "Documents / Holiday", or Desktop for loose files
        if (!id) return "Desktop"; if (memo.has(id)) return memo.get(id);
        const out = []; let c = id, n = 0; while (c && fm.has(c) && n++ < 20) { out.unshift(fm.get(c).name); c = fm.get(c).parent; }
        const p = out.join(" / ") || "Desktop"; memo.set(id, p); return p;
      };
      // A folder that holds a page, script or style file is a program or website (a game, a downloaded site). Everything inside it, in any sub-folder, is "from programs and websites" and is kept apart from your own pictures. Loose files on the Desktop never count, even though the Desktop holds pages.
      const all = sys.files(), codeDir = new Set(all.filter(f => f.parent && CODE.test(f.name)).map(f => f.parent)), pm = new Map();
      const isProg = id => { // true when this folder, or a folder above it, holds a program or website
        if (!id) return false; if (pm.has(id)) return pm.get(id);
        let r = false, c = id, n = 0; while (c && fm.has(c) && n++ < 20) { if (codeDir.has(c)) { r = true; break; } c = fm.get(c).parent; }
        pm.set(id, r); return r;
      };
      items = all.filter(f => ["image", "audio", "video"].includes(sys.kind(f.name))).map(f => ({ ...f, k: sys.kind(f.name), loc: where(f.parent), prog: isProg(f.parent) })).sort((a, b) => (b.mod || 0) - (a.mod || 0));
      sig = items.map(f => f.id + f.name + f.loc + (f.prog ? "p" : "")).join("|");
    };
    const inSrc = f => src === "prog" ? f.prog : !f.prog; // the open section: your own files, or the ones from programs and websites
    const shown = () => items.filter(f => inSrc(f) && (tab === "all" || f.k === tab) && (!place || f.loc === place) && f.name.toLowerCase().includes(q));
    const io = new IntersectionObserver(es => es.forEach(async e => { // thumbnails load only when they scroll into view
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const f = byId(e.target.dataset.id), m = e.target.querySelector(".mm"); if (!f || !m) return;
      const u = await url(f); m.src = f.k === "video" ? u + "#t=0.5" : u;
    }), { root: grid });
    const draw = () => {
      const nProg = items.filter(f => f.prog).length; if (!nProg) src = "mine"; // nothing from programs or websites: no switch, everything is your files
      const pool = items.filter(inSrc), locs = [...new Set(pool.map(f => f.loc))].sort((a, b) => a.localeCompare(b));
      if (place && !locs.includes(place)) place = ""; // that folder has no media any more
      sel.innerHTML = `<option value="">All locations (${pool.length})</option>` + locs.map(l => `<option value="${esc(l)}">${esc(l)} (${pool.filter(f => f.loc === l).length})</option>`).join(""); sel.value = place;
      const inP = pool.filter(f => !place || f.loc === place);
      $(".gtabs").innerHTML = (nProg ? `<div class="gsrc"><button data-s="mine" class="${src === "mine" ? "on" : ""}" title="Pictures, videos and music in your own files and folders">Your files (${items.length - nProg})</button><button data-s="prog" class="${src === "prog" ? "on" : ""}" title="Pictures, videos and music inside folders that hold a program or website (games, downloaded sites)">Programs and websites (${nProg})</button></div>` : "") + `<div class="gk">` + TABS.map(([k, l]) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${l} (${k === "all" ? inP.length : inP.filter(f => f.k === k).length})</button>`).join("") + `</div>`;
      const list = shown();
      grid.innerHTML = list.length ? list.map(f => `<div class="gi ${f.k === "audio" ? "au" : ""} ${f.id === curAudio ? "cur" : ""}" data-id="${f.id}" title="${esc(f.loc + " / " + f.name)}">${f.k === "image" ? '<img class="mm" alt="">' : f.k === "video" ? '<video class="mm" muted preload="metadata"></video><div class="ic">' + IC("ui_play", 34, "o", "▶") + '</div>' : '<div class="ic">' + IC("ui_note", 34, "o", "♪") + '</div>'}<div class="nm">${esc(f.name)}</div></div>`).join("") : '<div class="gempty">No photos, videos or music here yet.<br>Add files in File Explorer and they show up automatically.</div>';
      grid.querySelectorAll(".gi:not(.au)").forEach(el => io.observe(el));
    };
    const refresh = () => { scan(); draw(); };
    // photo and video viewer
    const showV = async () => {
      const f = vlist[vi]; if (!f) return;
      const u = await url(f);
      $(".gvt span").textContent = `${f.name}  (${vi + 1} / ${vlist.length})  ·  ${f.loc}`;
      gvb.innerHTML = f.k === "video" ? `<video controls autoplay src="${u}"></video>` : `<img src="${u}" alt="">`;
      gv.querySelector("[data-v=bg]").style.display = gv.querySelector("[data-v=slide]").style.display = f.k === "image" ? "" : "none";
    };
    const stopSlide = () => { clearInterval(slide); slide = null; gv.querySelector("[data-v=slide]").textContent = "Slideshow"; };
    const step = d => { vi = (vi + d + vlist.length) % vlist.length; showV(); };
    const closeV = () => { stopSlide(); gv.classList.remove("show"); gvb.innerHTML = ""; };
    // music: plays in the bar at the bottom, keeps going while you browse, then moves to the next song
    const playAudio = async id => {
      queue = shown().filter(f => f.k === "audio").map(f => f.id); qi = Math.max(0, queue.indexOf(id)); curAudio = id;
      const f = byId(id); if (!f) return;
      audio.src = await url(f); audio.play().catch(() => {}); $(".gp span").textContent = f.name; gp.classList.add("show");
      grid.querySelectorAll(".gi").forEach(el => el.classList.toggle("cur", el.dataset.id === id));
    };
    const stepAudio = d => { if (queue.length) playAudio(queue[(qi + d + queue.length) % queue.length]); };
    audio.onended = () => stepAudio(1);
    grid.onclick = e => {
      const el = e.target.closest(".gi"); if (!el) return; const f = byId(el.dataset.id); if (!f) return;
      if (f.k === "audio") return playAudio(f.id);
      vlist = shown().filter(x => x.k !== "audio"); vi = Math.max(0, vlist.findIndex(x => x.id === f.id));
      gv.classList.add("show"); gv.focus(); showV();
    };
    $(".gt").onclick = e => { const t = e.target.closest("[data-t]"), s = e.target.closest("[data-s]"); if (t) { tab = t.dataset.t; draw(); } else if (s) { src = s.dataset.s; place = ""; draw(); } else if (e.target.dataset.a === "refresh") refresh(); };
    sel.onchange = () => { place = sel.value; draw(); };
    $(".gq").oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
    gp.onclick = e => { const a = e.target.dataset.a; if (a === "pprev") stepAudio(-1); else if (a === "pnext") stepAudio(1); };
    gv.onclick = e => {
      const a = e.target.dataset.v; if (!a) return;
      if (a === "close") closeV(); else if (a === "prev") step(-1); else if (a === "next") step(1);
      else if (a === "slide") { if (slide) return stopSlide(); slide = setInterval(() => step(1), 4000); e.target.textContent = "Stop"; }
      else if (a === "bg") { const f = vlist[vi]; sys.setBackground(f.id); os.notify("Background set", f.name); }
    };
    gv.onkeydown = e => { if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1); else if (e.key === "Escape") closeV(); };
    const timer = setInterval(() => { // notices new files, and cleans up after the window is closed
      if (!root.isConnected) { clearInterval(timer); stopSlide(); audio.pause(); urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); io.disconnect(); return; }
      const old = sig; scan(); if (sig !== old) draw();
    }, 2000);
    os.setTitle("Gallery"); refresh();
  }
};
