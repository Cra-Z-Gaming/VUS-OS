// VUS-OS native app: Voice Memos (a voice recorder).
// Record from the microphone, pause, stop; every recording is saved as a real file (.weba, .ogg or .m4a, whatever the browser records)
// in a folder called "Voice Memos" in your Files, so File Explorer, the Gallery (Music) and Export / Import see them too.
// The list shows the audio files that are in that folder: move a file in or out of it in File Explorer and the list follows.
// Play, rename, download and delete are here. Closing the window while recording stops and saves what was recorded.
// Contract: export default { open(root, os) }. Needs os.sys.writeBlob (a recent VUS-OS) to save.

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const FOLDER = "Voice Memos", AUDIO = /\.(?:weba|webm|ogg|oga|opus|m4a|mp3|wav|aac|flac)$/i;
const TYPES = [["audio/webm;codecs=opus", "weba"], ["audio/webm", "weba"], ["audio/ogg;codecs=opus", "ogg"], ["audio/mp4", "m4a"]]; // what a browser can record, best first
const clock = s => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, "0"), h = d.getHours() % 12 || 12; return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${h}.${p(d.getMinutes())} ${d.getHours() < 12 ? "AM" : "PM"}`; };
const size = n => n < 1024 ? n + " B" : n < 1048576 ? (n / 1024).toFixed(0) + " KB" : (n / 1048576).toFixed(1) + " MB";

export default {
  open(root, os) {
    const IC = (n, s, pos, t) => os.icon ? os.icon(n, s, pos) : t || "";
    const sys = os.sys;
    const css = `
.vmo{display:flex;height:100%;min-height:0;font:13px system-ui,sans-serif;color:var(--fg)}
.vmo button{border:1px solid var(--bd);background:rgba(128,128,128,.14);color:var(--fg);padding:6px 12px;cursor:pointer;border-radius:0;font:inherit}
.vmo button:hover{background:rgba(128,128,128,.28)}.vmo button:disabled{opacity:.45;cursor:default}
.vmo-l{width:250px;flex-shrink:0;border-right:1px solid var(--bd);display:flex;flex-direction:column;min-height:0}
.vmo-h{padding:10px 12px;font-weight:600;border-bottom:1px solid var(--bd)}
.vmo-list{flex:1;overflow-y:auto}
.vmo-i{padding:8px 12px;border-bottom:1px solid rgba(128,128,128,.18);cursor:pointer}.vmo-i:hover{background:rgba(128,128,128,.14)}.vmo-i.on{background:rgba(128,128,128,.26);box-shadow:inset 3px 0 0 var(--ac)}
.vmo-i b{display:block;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vmo-i small{color:var(--mute,#999);font-size:11px}
.vmo-empty{padding:18px 12px;color:var(--mute,#999)}
.vmo-m{flex:1;min-width:0;display:flex;flex-direction:column;overflow-y:auto}
.vmo-rec{display:flex;flex-direction:column;align-items:center;gap:12px;padding:24px 16px 18px;border-bottom:1px solid var(--bd)}
.vmo-time{font-size:44px;font-weight:300;font-variant-numeric:tabular-nums;letter-spacing:1px}
.vmo-meter{width:min(320px,80%);height:8px;background:rgba(128,128,128,.25);overflow:hidden}.vmo-meter i{display:block;height:100%;width:0;background:var(--ac2,var(--ac));transition:width .06s}
.vmo-btns{display:flex;gap:10px;align-items:center}
.vmo-btns .vmo-r{display:flex;align-items:center;gap:8px;padding:10px 22px;font-size:14px;background:#d13438;border-color:#d13438;color:#fff}.vmo-btns .vmo-r:hover{background:#e04a4e}
.vmo.rec .vmo-time{color:#f1707b}
.vmo-msg{min-height:18px;color:var(--mute,#999);text-align:center;max-width:420px}.vmo-msg.err{color:#f1707b}
.vmo-play{padding:18px 20px;display:flex;flex-direction:column;gap:12px}
.vmo-play[hidden]{display:none}
.vmo-name{font-size:16px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vmo-name input{width:100%;box-sizing:border-box;font:inherit;padding:4px 6px;background:rgba(128,128,128,.18);border:1px solid var(--ac);color:var(--fg);outline:none}
.vmo-pl{display:flex;align-items:center;gap:10px}.vmo-pl input[type=range]{flex:1;accent-color:var(--ac)}.vmo-pl .vmo-t{min-width:92px;text-align:right;font-variant-numeric:tabular-nums;color:var(--mute,#999)}
.vmo-act{display:flex;gap:8px;flex-wrap:wrap}.vmo-act .dng{border-color:#d13438;color:#f1707b}
.vmo-meta{color:var(--mute,#999);font-size:12px}`;
    root.innerHTML = `<style>${css}</style><div class="vmo"><div class="vmo-l"><div class="vmo-h">Recordings</div><div class="vmo-list"></div></div>
<div class="vmo-m"><div class="vmo-rec"><div class="vmo-time">0:00</div><div class="vmo-meter"><i></i></div>
<div class="vmo-btns"><button class="vmo-r" data-a="rec">${IC("ui_rec", 16, "", "●")}<span>Record</span></button><button data-a="pause" hidden>${IC("ui_pause", 14, "", "")}Pause</button><button data-a="cancel" hidden>Discard</button></div>
<div class="vmo-msg">Press Record and speak. Your recordings are saved in the Voice Memos folder.</div></div>
<div class="vmo-play" hidden><div class="vmo-name"></div><div class="vmo-meta"></div>
<div class="vmo-pl"><button data-a="play">${IC("ui_play", 14, "o", "Play")}</button><input type="range" class="vmo-seek" min="0" max="1000" value="0"><span class="vmo-t">0:00 / 0:00</span></div>
<div class="vmo-act"><button data-a="ren">${IC("ui_edit", 14, "", "")}Rename</button><button data-a="dl">${IC("ui_dl", 14, "", "")}Download</button><button data-a="del" class="dng">${IC("ui_trash", 14, "", "")}Delete</button></div></div></div></div>
<audio hidden></audio>`;
    const $ = s => root.querySelector(s), box = $(".vmo"), list = $(".vmo-list"), msg = $(".vmo-msg"), tm = $(".vmo-time"), meter = $(".vmo-meter i"), au = root.querySelector("audio");
    const pane = $(".vmo-play"), nameEl = $(".vmo-name"), meta = $(".vmo-meta"), seek = $(".vmo-seek"), tEl = $(".vmo-t");
    const alive = () => root.isConnected;
    let sel = null, url = null, rec = null, delArm = 0, renaming = false, lastHtml = "";
    const say = (t, err) => { if (!alive()) return; msg.textContent = t; msg.classList.toggle("err", !!err); };
    const durs = () => os.storage.get("dur", {}) || {};

    // ----- the folder and the list -----
    const folderId = () => { const f = sys.folders().find(x => x.name === FOLDER && !x.parent); return f ? f.id : null; };
    const memos = () => { const fid = folderId(); return fid ? sys.files().filter(f => f.parent === fid && AUDIO.test(f.name)).sort((a, b) => (b.mod || 0) - (a.mod || 0)) : []; };
    const base = n => n.replace(/\.[^.]+$/, "");
    const draw = () => {
      if (!alive()) return;
      const ms = memos(), d = durs();
      $(".vmo-h").textContent = "Recordings (" + ms.length + ")";
      if (sel && !ms.some(f => f.id === sel)) { sel = null; stopPlay(); }
      const html = ms.length ? ms.map(f => `<div class="vmo-i" data-id="${esc(f.id)}"><b>${esc(base(f.name))}</b><small>${esc(new Date(f.mod || Date.now()).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}${d[f.id] ? " · " + clock(d[f.id]) : ""} · ${size(f.size || 0)}</small></div>`).join("") : '<div class="vmo-empty">No recordings yet.</div>';
      if (html !== lastHtml) { list.innerHTML = html; lastHtml = html; } // (the rows are only rebuilt when something changed, so a double-click lands on the same row both times)
      list.querySelectorAll(".vmo-i").forEach(e => e.classList.toggle("on", e.dataset.id === sel));
      const f = ms.find(x => x.id === sel);
      pane.hidden = !f;
      if (f && !renaming) { nameEl.textContent = base(f.name); meta.textContent = f.name.split(".").pop().toUpperCase() + " · " + size(f.size || 0) + (d[f.id] ? " · " + clock(d[f.id]) : ""); }
    };

    // ----- playback -----
    const stopPlay = () => { au.pause(); au.removeAttribute("src"); au.load(); if (url) { URL.revokeObjectURL(url); url = null; } seek.value = 0; tEl.textContent = "0:00 / 0:00"; showPlay(false); };
    const showPlay = on => { const b = $('[data-a="play"]'); b.innerHTML = on ? IC("ui_pause", 14, "o", "Pause") : IC("ui_play", 14, "o", "Play"); };
    const total = () => Number.isFinite(au.duration) && au.duration > 0 ? au.duration : (durs()[sel] || 0);
    const paintTime = () => { const t = total(); tEl.textContent = clock(au.currentTime) + " / " + clock(t); if (!seeking && t) seek.value = Math.min(1000, Math.round(au.currentTime / t * 1000)); };
    let seeking = false;
    au.ontimeupdate = paintTime; au.onended = () => { showPlay(false); seek.value = 0; au.currentTime = 0; paintTime(); };
    au.onloadedmetadata = () => { if (au.duration === Infinity) { au.currentTime = 1e101; au.ontimeupdate = () => { au.ontimeupdate = paintTime; au.currentTime = 0; paintTime(); }; } else paintTime(); }; // a recording made by the browser has no length in its header: this makes the browser work it out
    seek.oninput = () => { seeking = true; const t = total(); if (t) tEl.textContent = clock(seek.value / 1000 * t) + " / " + clock(t); };
    seek.onchange = () => { const t = total(); if (t) au.currentTime = seek.value / 1000 * t; seeking = false; };
    let loadP = null; // the recording's bytes being loaded (a double-click can come before they are there)
    const select = async (id, play) => {
      if (renaming) return;
      if (id !== sel) {
        sel = id; stopPlay(); resetDel();
        loadP = (async () => { const b = await sys.blob(id); if (!b || !alive() || sel !== id) return; url = URL.createObjectURL(b); au.src = url; })();
      }
      draw();
      if (play) { await loadP; if (sel === id && au.src) au.play().then(() => showPlay(true)).catch(() => {}); }
    };
    const resetDel = () => { const b = $('[data-a="del"]'); if (b) b.lastChild.textContent = "Delete"; delArm = 0; };

    // ----- recording -----
    let meterRaf = 0;
    const tick = () => {
      if (!rec || !alive()) return;
      const el = (rec.acc + (rec.paused ? 0 : performance.now() - rec.t0)) / 1000; tm.textContent = clock(el); // (the clock counts in milliseconds, clock() wants seconds)
      if (rec.an && !rec.paused) { rec.an.getByteTimeDomainData(rec.buf); let pk = 0; for (const v of rec.buf) pk = Math.max(pk, Math.abs(v - 128)); meter.style.width = Math.min(100, pk / 128 * 140) + "%"; } else meter.style.width = "0";
      meterRaf = requestAnimationFrame(tick);
    };
    const cleanRec = r => { try { r.stream.getTracks().forEach(t => t.stop()); } catch { /* already stopped */ } try { r.ctx && r.ctx.close(); } catch { /* already closed */ } };
    const idleUI = () => { if (!alive()) return; box.classList.remove("rec"); $('[data-a="rec"] span').textContent = "Record"; $('[data-a="pause"]').hidden = true; $('[data-a="cancel"]').hidden = true; meter.style.width = "0"; };
    const recIcon = on => { const b = $('[data-a="rec"]'); const s = b.querySelector("svg"); if (s) s.outerHTML = on ? IC("ui_stop", 16, "", "■") : IC("ui_rec", 16, "", "●"); else if (!os.icon) b.firstChild.textContent = on ? "■" : "●"; };
    const start = async () => {
      if (rec) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") return say("This browser can't record sound.", true);
      if (!sys.writeBlob) return say("Saving recordings needs a newer VUS-OS. Update VUS-OS (the Updates app), then open Voice Memos again.", true);
      say("Waiting for the microphone...");
      let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return say(e && e.name === "NotFoundError" ? "No microphone was found. Plug one in and try again." : "The microphone is blocked. Click the icon next to the web address, allow the microphone for this site, and try again.", true); }
      if (!alive()) { stream.getTracks().forEach(t => t.stop()); return; }
      const ty = TYPES.find(([t]) => MediaRecorder.isTypeSupported(t)) || ["", "weba"];
      let mr; try { mr = new MediaRecorder(stream, ty[0] ? { mimeType: ty[0] } : undefined); } catch { stream.getTracks().forEach(t => t.stop()); return say("This browser can't record sound.", true); }
      const r = rec = { mr, stream, chunks: [], ext: ty[1], acc: 0, t0: performance.now(), paused: false, discard: false, an: null, buf: null, ctx: null };
      try { const AC = window.AudioContext || window.webkitAudioContext; r.ctx = new AC(); const src = r.ctx.createMediaStreamSource(stream); r.an = r.ctx.createAnalyser(); r.an.fftSize = 512; r.buf = new Uint8Array(r.an.fftSize); src.connect(r.an); } catch { r.an = null; } // (no level bar when the browser won't give one)
      mr.ondataavailable = e => { if (e.data && e.data.size) r.chunks.push(e.data); };
      mr.onstop = async () => {
        const secs = (r.acc + (r.paused ? 0 : performance.now() - r.t0)) / 1000; cleanRec(r); if (rec === r) rec = null; cancelAnimationFrame(meterRaf);
        const blob = new Blob(r.chunks, { type: (mr.mimeType || ty[0] || "audio/webm").split(";")[0] });
        if (alive()) { idleUI(); recIcon(false); tm.textContent = "0:00"; }
        if (r.discard || !blob.size) return say(r.discard ? "Recording thrown away." : "Nothing was recorded.");
        const id = await sys.writeBlob("Voice memo " + stamp() + "." + r.ext, blob, (() => { let f = folderId(); if (!f) { sys.mkdir(FOLDER); f = folderId(); } return f; })());
        if (!id) return say("The recording could not be saved (storage may be full).", true);
        const d = durs(); d[id] = Math.round(secs * 10) / 10; os.storage.set("dur", d);
        say("Saved. " + clock(secs) + " recorded.");
        if (alive()) { sel = null; await select(id, false); }
      };
      mr.onerror = () => { say("Recording stopped because of an error.", true); };
      mr.start(1000);
      stopPlay();
      box.classList.add("rec"); $('[data-a="rec"] span').textContent = "Stop"; recIcon(true); $('[data-a="pause"]').hidden = false; $('[data-a="cancel"]').hidden = false;
      $('[data-a="pause"]').lastChild.textContent = "Pause";
      say("Recording... Press Stop to save it.");
      cancelAnimationFrame(meterRaf); tick();
    };
    const stop = (discard) => { if (!rec) return; rec.discard = !!discard; try { rec.mr.state !== "inactive" && rec.mr.stop(); } catch { /* already stopped */ } };
    const pause = () => {
      if (!rec) return; const b = $('[data-a="pause"]');
      if (!rec.paused) { rec.mr.pause(); rec.acc += performance.now() - rec.t0; rec.paused = true; b.innerHTML = IC("ui_play", 14, "", "") + "Resume"; say("Paused."); }
      else { rec.mr.resume(); rec.t0 = performance.now(); rec.paused = false; b.innerHTML = IC("ui_pause", 14, "", "") + "Pause"; say("Recording... Press Stop to save it."); }
    };

    // ----- actions -----
    const rename = () => {
      const f = memos().find(x => x.id === sel); if (!f || renaming) return;
      renaming = true; const ext = f.name.includes(".") ? "." + f.name.split(".").pop() : "";
      nameEl.innerHTML = '<input type="text" maxlength="100" spellcheck="false">'; const inp = nameEl.firstChild; inp.value = base(f.name); inp.focus(); inp.select();
      const done = ok => { if (!renaming) return; renaming = false; const v = inp.value.trim().replace(/[\\/:*?"<>|]/g, "").slice(0, 100); if (ok && v && v !== base(f.name)) { try { sys.rename("file", f.id, v + ext); } catch { /* the name is kept */ } } draw(); };
      inp.onkeydown = e => { if (e.key === "Enter") done(true); else if (e.key === "Escape") done(false); e.stopPropagation(); };
      inp.onblur = () => done(true);
    };
    const download = async () => {
      const f = memos().find(x => x.id === sel); if (!f) return; const b = await sys.blob(f.id); if (!b) return;
      const u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    };
    const del = () => {
      const b = $('[data-a="del"]');
      if (!delArm) { delArm = 1; b.lastChild.textContent = "Click again to delete"; setTimeout(() => { if (alive()) resetDel(); }, 3500); return; }
      const f = sel; resetDel(); stopPlay(); sel = null; const d = durs(); delete d[f]; os.storage.set("dur", d);
      Promise.resolve(sys.remove("file", f)).finally(() => { say("Moved to the Recycle Bin."); setTimeout(draw, 60); }); // (it can be restored from the Recycle Bin)
    };
    root.onclick = e => {
      const it = e.target.closest(".vmo-i"); if (it) return void select(it.dataset.id, e.detail >= 2); // a double-click also plays
      const b = e.target.closest("button[data-a]"); if (!b) return; const a = b.dataset.a;
      if (a === "rec") rec ? stop(false) : start();
      else if (a === "pause") pause();
      else if (a === "cancel") stop(true);
      else if (a === "play") { if (au.paused) au.play().then(() => showPlay(true)).catch(() => {}); else { au.pause(); showPlay(false); } }
      else if (a === "ren") rename();
      else if (a === "dl") download();
      else if (a === "del") del();
    };
    au.onpause = () => showPlay(false); au.onplay = () => showPlay(true);
    os.setTitle("Voice Memos");
    os.guard(() => { if (rec) stop(false); stopPlay(); return true; }); // closing while recording saves what was recorded
    const iv = setInterval(() => { if (!alive()) return clearInterval(iv); if (!rec && !renaming) draw(); }, 2500); // follows a file that was renamed, moved or deleted in File Explorer
    draw();
    const first = memos()[0]; if (first) select(first.id, false);
  }
};
