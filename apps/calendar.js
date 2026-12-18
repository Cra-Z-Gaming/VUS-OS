// VUS-OS native app: Calendar.
// Views: month, week, day, year and agenda, plus a search box. Any year works (1 to 270000).
// An entry ("event") has a date, an optional time and end, notes, a colour, an optional repeat and any number of notifications. There is no limit on how many entries there are or how long the text is.
// The date maths, the repeat rules and the notification times live in index.html and come in as os.cal. The OS shows the notifications itself, so they work while this window is closed.
// Contract: export default { open(root, os) }. os.day(date) gives { holidays: [], birthday: bool }.

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WDS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const VIEWS = ["month", "week", "day", "year", "agenda"];
const HOUR = 44; // pixels per hour in the week and day views
const COLORS = { blue: "#2f7de1", green: "#1f9d55", red: "#d9363e", orange: "#e8710a", purple: "#8e44c9", pink: "#d6409f", teal: "#0f9aa8", gray: "#6b7280" };

export default {
  open(root, os) {
    const K = os.cal;
    if (!K) { root.innerHTML = '<div style="padding:16px;font:13px system-ui,sans-serif;color:var(--fg)">This Calendar needs a newer VUS-OS. Update VUS-OS (the Updates app), then open the Calendar again.</div>'; return; }
    const loadPrefs = () => { const v = os.storage.get("prefs", {}) || {}; return { view: VIEWS.includes(v.view) ? v.view : "month", first: v.first === 1 ? 1 : 0, wk: v.wk === true, hol: v.hol !== false }; };
    let pr = loadPrefs(), sel = K.today(), view = pr.view, q = "", agendaN = 60, gs = null, E = [], undoT = 0;
    const savePrefs = () => os.storage.set("prefs", pr);
    const raw = () => { const v = os.storage.get("events", []); return Array.isArray(v) ? v : []; };
    const load = () => { E = raw().map(K.norm).filter(Boolean); };
    const scope = css => css.replace(/(^|\})\s*([^{}]+)\{/g, (m, a, sel) => a + "\n" + sel.split(",").map(x => { x = x.trim(); return /^\.cal(?![\w-])/.test(x) ? x : ".cal " + x; }).join(",") + "{"); // every style rule only applies inside this window (the OS has classes with the same names)
    const MIN = K.from(1, 0, 1), MAX = K.from(K.maxYear, 11, 31);
    const lim = n => Math.max(MIN, Math.min(MAX, n));
    const addMonths = (n, k) => { const p = K.parts(n), mi = p.y * 12 + p.m + k, y = Math.floor(mi / 12), m = mi - y * 12; return lim(K.from(y, m, Math.min(p.d, K.from(y, m + 1, 1) - K.from(y, m, 1)))); };
    const D = (n, o) => K.date(n, o);
    const info = new Map(); // holidays and the birthday of a day (worked out once per day)
    const dayInfo = n => { if (info.has(n)) return info.get(n); const p = K.parts(n); let r = { holidays: [], birthday: false }; if (p.y >= 1583 && p.y <= 9999) { try { r = os.day(new Date(p.y, p.m, p.d, 12)); } catch { /* keep the empty answer */ } } info.set(n, r); return r; };
    const isoWeek = n => { const th = n + 4 - (K.parts(n).wd || 7), y = K.parts(th).y; return Math.floor((th - K.from(y, 0, 1)) / 7) + 1; };
    const plural = (n, w, p) => n + " " + (n === 1 ? w : p || w + "s");
    const relText = d => { const a = Math.abs(d), t = a <= 60 ? plural(a, "day") : a < 730 ? plural(Math.round(a / 30.44), "month") : plural(Math.round(a / 365.2425), "year"); return d === 0 ? "Today" : d === 1 ? "Tomorrow" : d === -1 ? "Yesterday" : d > 0 ? "In " + t : t + " ago"; };
    const tshort = t => { const s = K.fmt(t); return /[AP]M$/.test(s) ? s.replace(":00", "").replace(" ", "").toLowerCase() : s; };
    const tk = x => x.e.time && x.i === 0 ? K.min(x.e.time) : -1;
    const cmp = (a, b) => tk(a) - tk(b) || a.e.title.localeCompare(b.e.title);
    const label = x => { const e = x.e; if (e.len && x.i > 0) return x.last && e.end && e.time ? "until " + tshort(e.end) : ""; return e.time ? tshort(e.time) : ""; };
    const when = x => { const e = x.e; let s; if (e.len && x.i > 0) s = x.last && e.end && e.time ? "Until " + K.fmt(e.end) : "All day"; else s = e.time ? K.fmt(e.time) + (!e.len && e.end ? " – " + K.fmt(e.end) : "") : "All day"; return e.len ? s + " · day " + (x.i + 1) + " of " + (e.len + 1) : s; };
    const repText = e => {
      const r = e.rep; if (!r) return "";
      const U = { d: "day", w: "week", m: "month", y: "year" }[r.u]; let s = r.n === 1 ? (r.u === "d" ? "Every day" : "Every " + U) : "Every " + r.n + " " + U + "s";
      if (r.u === "w" && r.wd.length) s = r.n === 1 && r.wd.join() === "1,2,3,4,5" ? "Every weekday" : s + " on " + r.wd.map(d => WDS[d]).join(", ");
      if (r.until !== null) s += " until " + D(r.until, { month: "short", day: "numeric", year: "numeric" }); else if (r.count) s += ", " + plural(r.count, "time");
      return s;
    };
    const remText = e => !e.rem.length ? "" : e.rem.length === 1 ? "🔔" : "🔔 ×" + e.rem.length;
    const nextOcc = e => { const t = K.today(), o = K.occurs(e, t - e.len, t + 36525).filter(s => s + e.len >= t); return o.length ? { s: o[0], future: true } : e.rep ? null : { s: e.s, future: false }; };
    const chip = x => `<div class="ch c-${x.e.color}" data-e="${esc(x.e.id)}" data-o="${x.s}" ${x.e.rep || x.e.len ? "" : 'draggable="true"'} title="${esc(x.e.title || "(no title)")}">${label(x) ? `<i>${esc(label(x))}</i> ` : ""}${esc(x.e.title || "(no title)")}</div>`;
    const span = x => { const e = x.e, a = e.time ? K.min(e.time) : null; if (!e.len) { if (a === null) return null; let b = e.end ? K.min(e.end) : a + 30; if (b <= a) b = a + 30; return [a, Math.min(b, 1440)]; } if (x.i === 0 && a !== null) return [a, 1440]; if (x.last && e.end && e.time) return [0, K.min(e.end)]; return null; };

    root.innerHTML = `<style>
.cal{position:relative;height:100%;display:flex;flex-direction:column;background:var(--el);color:var(--fg);font:13px 'Segoe UI',system-ui,sans-serif;overflow:hidden}
.cal [hidden]{display:none!important}
.cal button,.cal input,.cal select,.cal textarea{font:inherit;color:var(--fg);background:rgba(128,128,128,.12);border:1px solid var(--bd);padding:5px 9px;box-sizing:border-box}
.cal button{cursor:pointer}.cal button:hover{background:rgba(128,128,128,.28)}
.cal textarea{width:100%;resize:vertical}
.cal .pri{background:var(--ac);border-color:var(--ac);color:#fff}.cal .pri:hover{filter:brightness(1.12);background:var(--ac)}
.cal .dng{color:var(--danger);border-color:var(--danger)}
.cal-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--bd)}
.cal-bar .sp{flex:1}.cal-title{font-size:16px;font-weight:600;background:transparent!important;border-color:transparent!important;min-width:120px;text-align:left}
.cal-title:hover{background:rgba(128,128,128,.2)!important}
.vseg{display:flex}.vseg button{border-right-width:0}.vseg button:last-child{border-right-width:1px}.vseg button.on{background:var(--ac);border-color:var(--ac);color:#fff}
.cal-q{width:150px}
.pop{position:absolute;z-index:5;top:46px;left:80px;background:var(--card);border:1px solid var(--bd);padding:10px;box-shadow:0 6px 20px rgba(0,0,0,.4);display:flex;flex-direction:column;gap:8px;min-width:230px}
.pop.prefs{left:auto;right:100px}.pop label{display:flex;gap:8px;align-items:center}
.cal-body{flex:1;min-height:0;display:flex}
.cal-main{flex:1;min-width:0;min-height:0;overflow:auto;display:flex;flex-direction:column}
.cal-side{width:280px;flex:none;border-left:1px solid var(--bd);overflow:auto;padding:12px;box-sizing:border-box}
.cal.narrow .cal-body{flex-direction:column}.cal.narrow .cal-side{width:auto;border-left:0;border-top:1px solid var(--bd);max-height:45%}
.cal.noside .cal-side{display:none}
.mh,.mg{display:grid;grid-template-columns:repeat(7,1fr)}.cal.wk .mh,.cal.wk .mg{grid-template-columns:30px repeat(7,1fr)}
.mh div{padding:6px 6px;text-align:center;color:var(--mute);font-size:12px;border-bottom:1px solid var(--bd)}
.mg{flex:1;min-height:360px;grid-template-rows:repeat(6,minmax(min-content,1fr))}
.wn{display:flex;align-items:flex-start;justify-content:center;padding-top:6px;color:var(--mute);font-size:11px;border-bottom:1px solid var(--bd)}
.cd{border-right:1px solid var(--bd);border-bottom:1px solid var(--bd);padding:3px;overflow:hidden;cursor:pointer;min-width:0;display:flex;flex-direction:column;gap:2px}
.cd:hover{background:rgba(128,128,128,.12)}.cd.out{opacity:.5}.cd.on{outline:2px solid var(--ac);outline-offset:-2px}
.cd .dn{font-size:12px;display:flex;justify-content:space-between}.cd.today .dn span{background:var(--ac);color:#fff;border-radius:10px;padding:0 6px}
.cd .hl{font-size:10px;color:#e0a800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cd.we .dn{color:var(--mute)}
.ch{font-size:11px;color:#fff;padding:1px 5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;line-height:1.35}.ch i{font-style:normal;opacity:.85}
.mo{font-size:11px;color:var(--mute);padding:0 4px}.mo:hover{text-decoration:underline}
${Object.entries(COLORS).map(([k, c]) => `.c-${k}{background:${c}}`).join("")}
.cal-side h3{margin:0 0 2px;font-size:15px}.cal-side .rl,.dim{color:var(--mute);font-size:12px}
.hol{color:#e0a800;margin:3px 0;font-size:12px}
.ev{margin:8px 0;padding:6px 8px;border-left:4px solid;cursor:pointer;background:rgba(128,128,128,.12)}
.ev:hover{background:rgba(128,128,128,.24)}.ev .et{font-size:12px;color:var(--mute)}.ev .ti{font-weight:600;word-break:break-word}
.ev .no{font-size:12px;color:var(--mute);white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ev .ic{font-size:11px;color:var(--mute)}
${Object.entries(COLORS).map(([k, c]) => `.ev.c-${k}{border-color:${c};background:rgba(128,128,128,.12)}`).join("")}
.qa{width:100%;margin:8px 0 4px}
.tg{display:flex;flex-direction:column;flex:1;min-height:0}
.tgh{display:flex;border-bottom:1px solid var(--bd);flex:none}.tgh>div{flex:1;min-width:0}.tgh .g,.tgb .g{flex:none;width:46px}
.dh{padding:5px;text-align:center;border-left:1px solid var(--bd);cursor:pointer}.dh:hover{background:rgba(128,128,128,.15)}.dh b{display:block;font-size:16px}.dh.today b{color:var(--ac)}.dh.on{outline:2px solid var(--ac);outline-offset:-2px}
.tgb{display:flex;flex:none;border-bottom:1px solid var(--bd)}.tgb>div:not(.g){flex:1;min-width:0;border-left:1px solid var(--bd);padding:2px;display:flex;flex-direction:column;gap:2px;min-height:6px}
.tgs{flex:1;min-height:0;overflow:auto;position:relative}.tgi{display:flex;position:relative}
.hrs{flex:none;width:46px}.hrs div{height:${HOUR}px;box-sizing:border-box;font-size:11px;color:var(--mute);text-align:right;padding-right:6px;transform:translateY(-7px);white-space:nowrap}
.tc{flex:1;min-width:0;position:relative;border-left:1px solid var(--bd);background:repeating-linear-gradient(to bottom,var(--bd) 0,var(--bd) 1px,transparent 1px,transparent ${HOUR}px);cursor:pointer}
.tc .ch{position:absolute;box-sizing:border-box;border:1px solid var(--el);overflow:hidden;white-space:normal;padding:2px 4px}
.now{position:absolute;left:0;right:0;height:2px;background:var(--danger);pointer-events:none}
.yv{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;padding:12px}
.ym b{display:block;margin-bottom:3px;cursor:pointer}.ym b:hover{color:var(--ac)}
.yg{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:11px}.yg span{color:var(--mute)}
.yg div{padding:3px 0;cursor:pointer;position:relative}.yg div:hover{background:rgba(128,128,128,.25)}.yg .out{visibility:hidden}.yg .today{background:var(--ac);color:#fff}.yg .on{outline:1px solid var(--ac)}.yg .hl{color:#e0a800}.yg .has::after{content:"";position:absolute;left:50%;bottom:0;width:4px;height:4px;margin-left:-2px;background:var(--ac2);border-radius:2px}
.av{padding:10px 14px}.av h4{margin:14px 0 4px;font-size:13px;border-bottom:1px solid var(--bd);padding-bottom:3px}.av h4.today{color:var(--ac)}
.ar{display:flex;gap:8px;align-items:baseline;padding:4px 6px;cursor:pointer}.ar:hover{background:rgba(128,128,128,.2)}.ar .t{width:140px;flex:none;color:var(--mute);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ar .dot{width:8px;height:8px;flex:none;border-radius:4px}
.ar .ax{flex:1;min-width:0;word-break:break-word}.ar small{color:var(--mute)}
.cal-undo{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:var(--card);border:1px solid var(--bd);padding:7px 12px;display:flex;gap:12px;align-items:center;z-index:6;box-shadow:0 4px 16px rgba(0,0,0,.4)}
.ed{position:absolute;inset:0;background:rgba(0,0,0,.55);z-index:8;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:14px}
.ed-p{background:var(--el);border:1px solid var(--bd);width:100%;max-width:520px;max-height:100%;overflow:auto;box-sizing:border-box;padding:14px 16px 0;display:flex;flex-direction:column;gap:9px;box-shadow:0 10px 36px rgba(0,0,0,.6)}
.ed-p h3{margin:0;font-size:16px}.f{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}.f>span{color:var(--mute);font-size:12px}.f input,.f select{width:100%}
.fr{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}.fr input[type=number]{width:80px}
.chk{display:flex;gap:6px;align-items:center;white-space:nowrap}.chk input{width:auto}
.rr{display:flex;gap:6px;align-items:center;margin:4px 0;flex-wrap:wrap}.rr input{width:80px}.rr select{width:auto}
.cws{display:flex;gap:6px;flex-wrap:wrap}.cws .s{width:24px;height:24px;padding:0;border:2px solid transparent}.cws .s.on{border-color:var(--fg);outline:2px solid var(--el);outline-offset:-4px}${Object.entries(COLORS).map(([k, c]) => `.cws .s.c-${k}{background:${c}}`).join("")}
.err{color:var(--danger);min-height:1em}.ed-b{display:flex;gap:8px;flex-wrap:wrap;position:sticky;bottom:0;background:var(--el);border-top:1px solid var(--bd);padding:10px 0 14px}.ed-b .sp{flex:1}
.dc{border:1px solid var(--danger);padding:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
</style><div class="cal">
<div class="cal-bar"><button data-a="prev" title="Previous">‹</button><button data-a="today">Today</button><button data-a="next" title="Next">›</button><button class="cal-title" data-a="jump" title="Go to any month or year"></button><span class="sp"></span>
<div class="vseg">${VIEWS.map(v => `<button data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join("")}</div><input class="cal-q" type="search" placeholder="Search events" autocomplete="off"><button data-a="prefs" title="Calendar settings">⚙</button><button class="pri" data-a="new">+ New event</button></div>
<div class="pop jump" hidden><b>Go to</b><div class="fr"><label class="f"><span>Month</span><select name="jm">${MON.map((m, i) => `<option value="${i}">${m}</option>`).join("")}</select></label><label class="f"><span>Year (1 to ${K.maxYear})</span><input type="number" name="jy" min="1" max="${K.maxYear}"></label></div><div class="fr"><button class="pri" data-a="go">Go</button><button data-a="today">Today</button></div></div>
<div class="pop prefs" hidden><label><input type="checkbox" name="pf"> Week starts on Monday</label><label><input type="checkbox" name="pw"> Show week numbers</label><label><input type="checkbox" name="ph"> Show holidays</label></div>
<div class="cal-body"><div class="cal-main"></div><div class="cal-side"></div></div>
<div class="cal-undo" hidden></div><div class="ed" hidden></div></div>`;
    { const st = root.querySelector("style"); st.textContent = scope(st.textContent); }
    const cal = root.querySelector(".cal"), main = root.querySelector(".cal-main"), side = root.querySelector(".cal-side"), edBox = root.querySelector(".ed"), undoBox = root.querySelector(".cal-undo"), qBox = root.querySelector(".cal-q"), jump = root.querySelector(".jump"), prefsBox = root.querySelector(".prefs");

    // ---------- the views ----------
    const monthView = () => {
      const p = K.parts(sel), m1 = K.from(p.y, p.m, 1), start = m1 - (K.parts(m1).wd - pr.first + 7) % 7, sp = K.spread(E, start, start + 41), td = K.today();
      let h = `<div class="mh">${pr.wk ? "<div></div>" : ""}${[0, 1, 2, 3, 4, 5, 6].map(i => `<div>${WDS[(i + pr.first) % 7]}</div>`).join("")}</div><div class="mg">`;
      for (let r = 0; r < 6; r++) {
        if (pr.wk) h += `<div class="wn">${isoWeek(start + r * 7 + (4 - pr.first + 7) % 7)}</div>`;
        for (let c = 0; c < 7; c++) {
          const n = start + r * 7 + c, q2 = K.parts(n), items = (sp.get(n) || []).sort(cmp), inf = dayInfo(n), hl = pr.hol ? [...(inf.birthday ? ["Happy birthday!"] : []), ...inf.holidays] : inf.birthday ? ["Happy birthday!"] : [];
          const room = hl.length ? 2 : 3;
          h += `<div class="cd${q2.m !== p.m ? " out" : ""}${n === td ? " today" : ""}${n === sel ? " on" : ""}${q2.wd === 0 || q2.wd === 6 ? " we" : ""}" data-d="${n}" tabindex="${n === sel ? 0 : -1}"><div class="dn"><span>${q2.d === 1 ? MON[q2.m].slice(0, 3) + " " : ""}${q2.d}</span></div>${hl.length ? `<div class="hl" title="${esc(hl.join(" · "))}">${esc(hl[0])}</div>` : ""}${items.slice(0, room).map(chip).join("")}${items.length > room ? `<div class="mo" data-more="${n}">+${items.length - room} more</div>` : ""}</div>`;
        }
      }
      return h + "</div>";
    };
    const layout = items => { // side by side columns for entries that overlap in time
      const out = []; let group = [], lanes = [], gEnd = -1;
      const flush = () => { const n = lanes.length || 1; for (const g of group) { g.w = 1 / n; g.l = g.lane / n; } out.push(...group); group = []; lanes = []; gEnd = -1; };
      for (const it of items.sort((a, b) => a.a - b.a || b.b - a.b)) { if (group.length && it.a >= gEnd) flush(); let li = lanes.findIndex(end => end <= it.a); if (li < 0) { li = lanes.length; lanes.push(0); } lanes[li] = it.b; it.lane = li; group.push(it); gEnd = Math.max(gEnd, it.b); }
      flush(); return out;
    };
    const gridView = days => {
      const a = days[0], b = days[days.length - 1], sp = K.spread(E, a, b), td = K.today(), nowM = new Date().getHours() * 60 + new Date().getMinutes();
      let head = `<div class="tgh"><div class="g"></div>${days.map(n => `<div class="dh${n === td ? " today" : ""}${n === sel ? " on" : ""}" data-day="${n}">${WDS[K.parts(n).wd]}<b>${K.parts(n).d}</b>${days.length === 1 ? D(n, { month: "long", year: "numeric" }) : ""}</div>`).join("")}</div>`;
      let band = `<div class="tgb"><div class="g"></div>`, cols = "";
      let firstMin = 1440;
      for (const n of days) {
        const items = (sp.get(n) || []).sort(cmp), allDay = [], timed = [];
        for (const x of items) { const s2 = span(x); if (s2) { x.a = s2[0]; x.b = s2[1]; timed.push(x); firstMin = Math.min(firstMin, x.a); } else allDay.push(x); }
        band += `<div data-day="${n}">${allDay.map(chip).join("")}</div>`;
        cols += `<div class="tc" data-day="${n}" style="height:${24 * HOUR}px">${layout(timed).map(x => `<div class="ch c-${x.e.color}" data-e="${esc(x.e.id)}" data-o="${x.s}" style="top:${x.a * HOUR / 60}px;height:${Math.max(20, (x.b - x.a) * HOUR / 60) - 2}px;left:${x.l * 100}%;width:calc(${x.w * 100}% - 2px)" title="${esc(x.e.title || "(no title)")}">${label(x) ? `<i>${esc(label(x))}</i> ` : ""}${esc(x.e.title || "(no title)")}</div>`).join("")}${n === td ? `<div class="now" style="top:${nowM * HOUR / 60}px"></div>` : ""}</div>`;
      }
      band += "</div>";
      if (gs === null) gs = Math.max(0, (firstMin < 1440 ? firstMin - 60 : 420) * HOUR / 60);
      return `<div class="tg">${head}${band}</div><div class="tgs"><div class="tgi"><div class="hrs">${Array.from({ length: 24 }, (_, h) => `<div>${h ? tshort(String(h).padStart(2, "0") + ":00") : ""}</div>`).join("")}</div>${cols}</div></div>`.replace('<div class="tg">', '<div class="tg" style="flex:none">');
    };
    const yearView = () => {
      const y = K.parts(sel).y, a = K.from(y, 0, 1), b = K.from(y, 11, 31), sp = K.spread(E, a, b), td = K.today();
      let h = '<div class="yv">';
      for (let m = 0; m < 12; m++) {
        const m1 = K.from(y, m, 1), lead = (K.parts(m1).wd - pr.first + 7) % 7, dim = K.from(y, m + 1, 1) - m1;
        h += `<div class="ym"><b data-month="${m1}">${MON[m]}</b><div class="yg">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span>${WDS[(i + pr.first) % 7][0]}</span>`).join("")}${"<div class='out'></div>".repeat(lead)}`;
        for (let d = 0; d < dim; d++) { const n = m1 + d, hol = pr.hol && dayInfo(n).holidays.length; h += `<div data-d="${n}" class="${n === td ? "today " : ""}${n === sel ? "on " : ""}${hol ? "hl " : ""}${sp.has(n) ? "has" : ""}">${d + 1}</div>`; }
        h += "</div></div>";
      }
      return h + "</div>";
    };
    const row = (x, dateLine) => `<div class="ar" data-e="${esc(x.e.id)}" data-o="${x.s}"><span class="t">${esc(when(x))}</span><span class="dot c-${x.e.color}"></span><span class="ax">${esc(x.e.title || "(no title)")}${x.e.rep ? ` <small>↻ ${esc(repText(x.e))}</small>` : ""} <small>${remText(x.e)}</small></span></div>`;
    const agendaView = () => {
      const b = Math.min(MAX, sel + agendaN - 1), sp = K.spread(E, sel, b), td = K.today();
      let h = '<div class="av">', any = false;
      for (let n = sel; n <= b; n++) {
        const items = (sp.get(n) || []).sort(cmp), inf = dayInfo(n), hl = [...(inf.birthday ? ["Happy birthday!"] : []), ...(pr.hol ? inf.holidays : [])];
        if (!items.length && !hl.length) continue;
        any = true; h += `<h4 class="${n === td ? "today" : ""}">${esc(D(n, { weekday: "long", month: "long", day: "numeric", year: "numeric" }))} <span class="dim">· ${relText(n - td)}</span></h4>${hl.map(t => `<div class="hol">${esc(t)}</div>`).join("")}${items.map(x => row(x)).join("")}`;
      }
      return h + (any ? "" : `<p class="dim">Nothing from ${esc(D(sel, { month: "long", day: "numeric", year: "numeric" }))} for the next ${plural(agendaN, "day")}.</p>`) + `<p><button data-a="more">Show ${agendaN} more days</button></p></div>`;
    };
    const searchView = () => {
      const t = q.toLowerCase(), hits = E.filter(e => (e.title + "\n" + e.notes).toLowerCase().includes(t)).map(e => ({ e, n: nextOcc(e) })).sort((a, b) => (b.n && b.n.future ? 1 : 0) - (a.n && a.n.future ? 1 : 0) || (a.n ? a.n.s : 1e9) - (b.n ? b.n.s : 1e9));
      return `<div class="av"><h4>${plural(hits.length, "match", "matches")} for “${esc(q)}”, in every year</h4>${hits.map(({ e, n }) => `<div class="ar" data-e="${esc(e.id)}" data-o="${n ? n.s : e.s}"><span class="t">${n ? esc(D(n.s, { month: "short", day: "numeric", year: "numeric" })) : "Ended"}</span><span class="dot c-${e.color}"></span><span class="ax">${esc(e.title || "(no title)")} <small>${e.time ? esc(K.fmt(e.time)) : "All day"}${e.rep ? " · ↻ " + esc(repText(e)) : ""}${n && !n.future ? " · past" : n ? "" : ""}</small>${e.notes ? `<br><small>${esc(e.notes.slice(0, 160))}</small>` : ""}</span></div>`).join("") || '<p class="dim">Nothing found.</p>'}</div>`;
    };
    const dayPanel = () => {
      const sp = K.spread(E, sel, sel), list = (sp.get(sel) || []).sort(cmp), inf = dayInfo(sel), td = K.today();
      const hl = [...(inf.birthday ? ["Happy birthday!"] : []), ...(pr.hol ? inf.holidays : [])];
      return `<h3>${esc(D(sel, { weekday: "long", month: "long", day: "numeric", year: "numeric" }))}</h3><div class="rl">${relText(sel - td)}${pr.wk ? " · week " + isoWeek(sel) : ""}</div>${hl.map(t => `<div class="hol">${esc(t)}</div>`).join("")}<input class="qa" placeholder="Quick add, for example: Dentist 3pm (Enter)" autocomplete="off">` +
        list.map(x => `<div class="ev c-${x.e.color}" data-e="${esc(x.e.id)}" data-o="${x.s}" tabindex="0"><div class="et">${esc(when(x))}</div><div class="ti">${esc(x.e.title || "(no title)")}</div>${x.e.notes ? `<div class="no">${esc(x.e.notes)}</div>` : ""}<div class="ic">${x.e.rep ? "↻ " + esc(repText(x.e)) + " " : ""}${remText(x.e)}</div></div>`).join("") +
        (list.length || hl.length ? "" : '<p class="dim">Nothing on this day.</p>') + `<p><button class="pri" data-a="new">+ New event</button></p>`;
    };
    const title = () => {
      const p = K.parts(sel);
      if (q) return "Search";
      if (view === "month") return MON[p.m] + " " + p.y;
      if (view === "year") return String(p.y);
      if (view === "day") return D(sel, { weekday: "short", month: "long", day: "numeric", year: "numeric" });
      if (view === "week") { const a = sel - (p.wd - pr.first + 7) % 7, o = { month: "short", day: "numeric" }; return D(a, o) + " – " + D(a + 6, { ...o, year: "numeric" }); }
      return "From " + D(sel, { month: "short", day: "numeric", year: "numeric" });
    };
    const draw = () => {
      load();
      const refocus = root.contains(document.activeElement) && document.activeElement.classList && document.activeElement.classList.contains("cd");
      root.querySelector(".cal-title").textContent = title();
      root.querySelectorAll("[data-v]").forEach(b => b.classList.toggle("on", !q && b.dataset.v === view));
      cal.classList.toggle("wk", pr.wk); cal.classList.toggle("noside", !!q || !(view === "month" || view === "day"));
      if (q) main.innerHTML = searchView();
      else if (view === "month") main.innerHTML = monthView();
      else if (view === "week") { const a = sel - (K.parts(sel).wd - pr.first + 7) % 7; main.innerHTML = gridView([0, 1, 2, 3, 4, 5, 6].map(i => a + i)); }
      else if (view === "day") main.innerHTML = gridView([sel]);
      else if (view === "year") main.innerHTML = yearView();
      else main.innerHTML = agendaView();
      side.innerHTML = !q && (view === "month" || view === "day") ? dayPanel() : "";
      const sc = main.querySelector(".tgs"); if (sc) { sc.scrollTop = gs; sc.onscroll = () => { gs = sc.scrollTop; }; }
      if (refocus) { const c = main.querySelector(`.cd[data-d="${sel}"]`); if (c) c.focus(); }
    };
    const go = (n, v) => { sel = lim(n); if (v) { view = v; if (!q) { pr.view = v; savePrefs(); } } draw(); };
    const move = k => { // previous / next for the current view
      if (view === "month") sel = addMonths(sel, k); else if (view === "year") sel = addMonths(sel, 12 * k); else if (view === "week") sel = lim(sel + 7 * k); else if (view === "day") sel = lim(sel + k); else sel = lim(sel + 7 * k);
      draw();
    };

    // ---------- saving ----------
    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const put = list => os.storage.set("events", list.filter(r => K.norm(r)));
    const showUndo = (text, before) => {
      clearTimeout(undoT); undoBox.hidden = false; undoBox.innerHTML = `<span>${esc(text)}</span><button data-a="undo">Undo</button>`; undoBox._before = before;
      undoT = setTimeout(() => { undoBox.hidden = true; }, 12000);
    };
    const remove = (id, occ) => { // occ = a day number: leave out only that day of a repeating entry
      const before = raw(), list = before.map(r => ({ ...r })), i = list.findIndex(r => r.id === id); if (i < 0) return;
      const t = list[i].title || "(no title)";
      if (occ !== undefined) list[i].skip = [...(Array.isArray(list[i].skip) ? list[i].skip : []), K.str(occ)]; else list.splice(i, 1);
      put(list); showUndo(occ !== undefined ? `Left out “${t}” on ${D(occ, { month: "short", day: "numeric", year: "numeric" })}.` : `Deleted “${t}”.`, before); draw();
    };

    // ---------- the editor ----------
    const REP = { none: null, d: { n: 1, u: "d" }, wk: { n: 1, u: "w", wd: [1, 2, 3, 4, 5] }, w: { n: 1, u: "w" }, m: { n: 1, u: "m" }, y: { n: 1, u: "y" } };
    const presetOf = r => { if (!r) return "none"; if (r.n === 1 && r.count === 0 && !r.wd.length && r.u !== "w") return r.u; if (r.n === 1 && r.u === "w" && !r.wd.length) return "w"; if (r.n === 1 && r.u === "w" && r.wd.join() === "1,2,3,4,5") return "wk"; return "c"; };
    const remRow = m => { const u = m && m % 10080 === 0 ? 10080 : m && m % 1440 === 0 ? 1440 : m && m % 60 === 0 ? 60 : 1; return `<div class="rr"><input type="number" class="rv" min="0" value="${m / u}"><select class="rs">${[[1, "minutes"], [60, "hours"], [1440, "days"], [10080, "weeks"]].map(([k, t]) => `<option value="${k}" ${k === u ? "selected" : ""}>${t}</option>`).join("")}</select><span>before it starts</span><button type="button" data-a="rdel" title="Remove this notification">✕</button></div>`; };
    const openEd = o => {
      const src = o.id ? E.find(x => x.id === o.id) : null;
      if (o.id && !src) return;
      const v = src ? { id: o.copy ? "" : src.id, title: src.title, notes: src.notes, date: src.date, time: src.time, end: src.end, endDate: src.len ? K.str(src.s + src.len) : "", color: src.color, rep: src.rep, rem: src.rem, occ: o.occ }
        : { id: "", title: o.title || "", notes: "", date: K.str(o.date === undefined ? sel : o.date), time: o.time || "", end: "", endDate: "", color: "blue", rep: null, rem: [0] };
      const pre = presetOf(v.rep), r = v.rep || { n: 1, u: "d", wd: [], until: null, count: 0 };
      edBox.hidden = false; edBox._id = v.id; edBox._occ = v.occ; edBox._color = v.color; edBox._skip = src && !o.copy ? [...src.skip].map(K.str) : [];
      edBox.innerHTML = `<div class="ed-p"><h3>${v.id ? "Edit event" : "New event"}</h3>
<label class="f"><span>Title</span><input name="t" value="${esc(v.title)}" placeholder="What is it?" autocomplete="off"></label>
<label class="f"><span>Notes</span><textarea name="n" rows="3" placeholder="Anything else you want to remember">${esc(v.notes)}</textarea></label>
<div class="fr"><label class="f"><span>Date</span><input type="date" name="d" value="${v.date}"></label><label class="chk"><input type="checkbox" name="ad" ${v.time ? "" : "checked"}> All day</label></div>
<div class="fr tmr" ${v.time ? "" : "hidden"}><label class="f"><span>Starts at</span><input type="time" name="st" value="${v.time}"></label><label class="f"><span>Ends at (optional)</span><input type="time" name="et" value="${v.end}"></label></div>
<div class="fr"><label class="f"><span>Ends on another day (optional, for several days)</span><input type="date" name="ed" value="${v.endDate}"></label></div>
<div class="fr"><label class="f"><span>Repeat</span><select name="rep">${[["none", "Does not repeat"], ["d", "Every day"], ["wk", "Every weekday (Mon to Fri)"], ["w", "Every week"], ["m", "Every month"], ["y", "Every year"], ["c", "Custom..."]].map(([k, t]) => `<option value="${k}" ${k === pre ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
<div class="fr rc" hidden><span>Every</span><input type="number" name="rn" min="1" value="${r.n}"><select name="ru">${[["d", "days"], ["w", "weeks"], ["m", "months"], ["y", "years"]].map(([k, t]) => `<option value="${k}" ${k === r.u ? "selected" : ""}>${t}</option>`).join("")}</select></div>
<div class="fr rw" hidden>${WDS.map((w, i) => `<label class="chk"><input type="checkbox" data-wd="${i}" ${r.wd && r.wd.includes(i) ? "checked" : ""}>${w}</label>`).join("")}</div>
<div class="fr re" hidden><label class="f"><span>Repeating ends</span><select name="ends"><option value="never">Never</option><option value="on" ${r.until !== null ? "selected" : ""}>On a date</option><option value="after" ${r.count ? "selected" : ""}>After a number of times</option></select></label><input type="date" name="eu" value="${r.until !== null ? K.str(r.until) : ""}"><span class="ec"><input type="number" name="ec" min="1" value="${r.count || 10}"> times</span></div>
<div class="f"><label class="chk"><input type="checkbox" name="nb" ${v.rem.length ? "checked" : ""}> Notify me</label><div class="rl" ${v.rem.length ? "" : "hidden"}>${v.rem.map(remRow).join("")}<button type="button" data-a="radd">+ Add another notification</button><div class="dim">0 = at the start. An all-day event notifies at 9:00.</div></div></div>
<div class="f"><span>Colour</span><div class="cws">${K.colors.map(c => `<button type="button" class="s c-${c} ${c === v.color ? "on" : ""}" data-col="${c}" title="${c}"></button>`).join("")}</div></div>
<div class="err"></div>
<div class="dc" hidden><span>Delete:</span><button data-a="delone">Only ${v.occ !== undefined ? esc(D(v.occ, { month: "short", day: "numeric", year: "numeric" })) : "this day"}</button><button class="dng" data-a="delall">Every repeat</button><button data-a="delno">Keep it</button></div>
<div class="ed-b"><button class="pri" data-a="save">Save</button><button data-a="cancel">Cancel</button><span class="sp"></span>${v.id ? '<button data-a="copy">Duplicate</button><button class="dng" data-a="del">Delete</button>' : ""}</div></div>`;
      syncEd(); edBox.querySelector("[name=t]").focus();
    };
    const syncEd = () => {
      const g = n => edBox.querySelector(`[name=${n}]`), rep = g("rep").value, ends = g("ends").value;
      edBox.querySelector(".tmr").hidden = g("ad").checked;
      edBox.querySelector(".rc").hidden = rep !== "c"; edBox.querySelector(".rw").hidden = !(rep === "c" && g("ru").value === "w"); edBox.querySelector(".re").hidden = rep === "none";
      g("eu").hidden = ends !== "on"; edBox.querySelector(".ec").hidden = ends !== "after";
      edBox.querySelector(".rl").hidden = !g("nb").checked;
    };
    const closeEd = () => { edBox.hidden = true; edBox.innerHTML = ""; };
    const saveEd = () => {
      const g = n => edBox.querySelector(`[name=${n}]`), err = m => { edBox.querySelector(".err").textContent = m; };
      const day = K.dn(g("d").value); if (day === null) return err(`Pick a date that exists (the year can be 1 to ${K.maxYear}).`);
      const allday = g("ad").checked, st = allday ? "" : g("st").value, et = allday ? "" : g("et").value;
      if (!allday && K.min(st) === null) return err("Pick a start time, or tick All day.");
      let len = 0; if (g("ed").value) { const e2 = K.dn(g("ed").value); if (e2 === null || e2 < day) return err("The last day can't be before the first day."); len = e2 - day; }
      if (et) { if (K.min(et) === null) return err("That end time is not valid."); if (!len && K.min(et) <= K.min(st)) return err("The end time must be after the start time."); }
      let rep = null, date = day; const pre = g("rep").value;
      if (pre !== "none") {
        rep = pre === "c" ? { n: Math.max(1, Math.floor(+g("rn").value) || 1), u: g("ru").value } : { ...REP[pre] };
        if (rep.u === "w") { const wd = pre === "c" ? [...edBox.querySelectorAll("[data-wd]")].filter(c => c.checked).map(c => +c.dataset.wd) : rep.wd || []; if (wd.length) { rep.wd = wd.sort(); let k = 0; while (!wd.includes(K.parts(date).wd) && k++ < 7) date++; } else delete rep.wd; }
        const ends = g("ends").value;
        if (ends === "on") { const u = K.dn(g("eu").value); if (u === null || u < date) return err("The repeating can't end before it starts."); rep.until = g("eu").value; }
        if (ends === "after") { const c = Math.floor(+g("ec").value); if (!(c >= 1)) return err("Say how many times (1 or more)."); rep.count = c; }
      }
      let rem = [];
      if (g("nb").checked) { rem = [...new Set([...edBox.querySelectorAll(".rr")].map(r => Math.round(+r.querySelector(".rv").value * +r.querySelector(".rs").value)).filter(x => Number.isFinite(x) && x >= 0))]; if (!rem.length) rem = [0]; }
      const obj = { id: edBox._id || newId(), title: g("t").value.trim(), date: K.str(date), color: edBox._color };
      if (g("n").value) obj.notes = g("n").value; if (st) obj.time = st; if (et) obj.end = et; if (len) obj.len = len; if (rep) obj.rep = rep; if (edBox._skip.length) obj.skip = edBox._skip; obj.rem = rem; obj.made = Date.now();
      const list = raw().map(r => r), i = list.findIndex(r => r && r.id === obj.id); if (i >= 0) list[i] = obj; else list.push(obj);
      put(list); closeEd(); sel = date; draw();
    };
    const parseQuick = s => {
      let t = s.trim(), time = "", m = /(^|\s)(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?(?=\s|$)/i.exec(t);
      if (m) { const h = +m[2] % 12 + (m[4].toLowerCase() === "p" ? 12 : 0), mi = +(m[3] || 0); if (+m[2] >= 1 && +m[2] <= 12 && mi < 60) { time = String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0"); t = t.replace(m[0], m[1]).trim(); } }
      else if ((m = /(^|\s)(?:at\s+)?(\d{1,2}):(\d{2})(?=\s|$)/.exec(t)) && +m[2] < 24 && +m[3] < 60) { time = String(+m[2]).padStart(2, "0") + ":" + m[3]; t = t.replace(m[0], m[1]).trim(); }
      return { title: t, time };
    };
    const quickAdd = s => { const p = parseQuick(s); if (!p.title && !p.time) return; put([...raw(), { id: newId(), title: p.title, date: K.str(sel), ...(p.time ? { time: p.time } : {}), color: "blue", rem: [0], made: Date.now() }]); draw(); const qa = side.querySelector(".qa"); if (qa) qa.focus(); };

    // ---------- clicks, keys, drag ----------
    root.addEventListener("click", e => {
      const t = e.target;
      if (!t.closest(".pop") && !t.closest("[data-a=jump]") && !t.closest("[data-a=prefs]")) { jump.hidden = true; prefsBox.hidden = true; }
      const b = t.closest("button");
      if (b && b.dataset.v) { q = ""; qBox.value = ""; return go(sel, b.dataset.v); }
      if (b && b.dataset.col) { edBox._color = b.dataset.col; edBox.querySelectorAll("[data-col]").forEach(x => x.classList.toggle("on", x === b)); return; }
      if (b && b.dataset.a) {
        const a = b.dataset.a, p = K.parts(sel);
        if (a === "prev") return move(-1);
        if (a === "next") return move(1);
        if (a === "today") { jump.hidden = true; return go(K.today()); }
        if (a === "jump") { jump.querySelector("[name=jm]").value = p.m; jump.querySelector("[name=jy]").value = p.y; jump.hidden = !jump.hidden; prefsBox.hidden = true; return; }
        if (a === "go") { const y = Math.floor(+jump.querySelector("[name=jy]").value); if (!(y >= 1 && y <= K.maxYear)) { jump.querySelector("[name=jy]").focus(); return; } jump.hidden = true; return go(addMonths(K.from(y, +jump.querySelector("[name=jm]").value, 1), 0) + Math.min(p.d - 1, 27)); }
        if (a === "prefs") { prefsBox.querySelector("[name=pf]").checked = pr.first === 1; prefsBox.querySelector("[name=pw]").checked = pr.wk; prefsBox.querySelector("[name=ph]").checked = pr.hol; prefsBox.hidden = !prefsBox.hidden; jump.hidden = true; return; }
        if (a === "new") return openEd({ date: sel });
        if (a === "more") { agendaN += 60; return draw(); }
        if (a === "undo") { clearTimeout(undoT); undoBox.hidden = true; os.storage.set("events", undoBox._before); return draw(); }
        if (a === "save") return saveEd();
        if (a === "cancel") return closeEd();
        if (a === "radd") { b.insertAdjacentHTML("beforebegin", remRow(10)); return; }
        if (a === "rdel") { b.closest(".rr").remove(); return; }
        if (a === "copy") return openEd({ id: edBox._id, copy: true });
        if (a === "del") { if (!edBox.querySelector("[name=rep]").value || edBox.querySelector("[name=rep]").value === "none") { const id = edBox._id; closeEd(); return remove(id); } edBox.querySelector(".dc").hidden = false; return; }
        if (a === "delone") { const id = edBox._id, o = edBox._occ; closeEd(); return remove(id, o); }
        if (a === "delall") { const id = edBox._id; closeEd(); return remove(id); }
        if (a === "delno") { edBox.querySelector(".dc").hidden = true; return; }
      }
      if (edBox.hidden === false && t === edBox) return; // a click on the dark background keeps the editor open (nothing is lost by accident)
      const more = t.closest("[data-more]"); if (more) return go(+more.dataset.more, "day");
      const ev = t.closest("[data-e]"); if (ev) { if (!ev.closest(".ed")) { sel = +ev.dataset.o || sel; return openEd({ id: ev.dataset.e, occ: +ev.dataset.o }); } }
      const dh = t.closest(".dh[data-day]"); if (dh) return go(+dh.dataset.day, "day");
      const mb = t.closest("[data-month]"); if (mb) return go(+mb.dataset.month, "month");
      const tc = t.closest(".tc[data-day]"); if (tc) { const y = e.clientY - tc.getBoundingClientRect().top, mins = Math.min(23 * 60 + 30, Math.floor(y / HOUR * 2) * 30); sel = +tc.dataset.day; return openEd({ date: sel, time: String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0") }); }
      const cd = t.closest("[data-d]"); if (cd && !cd.closest(".ed")) { const n = +cd.dataset.d; if (view === "year") return go(n, "month"); sel = n; draw(); const c = main.querySelector(`.cd[data-d="${n}"]`); if (c) c.focus(); }
    });
    root.addEventListener("dblclick", e => { const cd = e.target.closest(".cd"); if (cd && !e.target.closest("[data-e]")) openEd({ date: +cd.dataset.d }); });
    root.addEventListener("change", e => {
      const t = e.target;
      if (!edBox.hidden && edBox.contains(t)) return syncEd();
      if (prefsBox.contains(t)) { pr.first = prefsBox.querySelector("[name=pf]").checked ? 1 : 0; pr.wk = prefsBox.querySelector("[name=pw]").checked; pr.hol = prefsBox.querySelector("[name=ph]").checked; savePrefs(); draw(); }
    });
    qBox.addEventListener("input", () => { q = qBox.value.trim(); draw(); });
    root.addEventListener("input", e => { if (e.target.classList.contains("qa") || !edBox.contains(e.target)) return; if (e.target.name === "ad" || e.target.name === "rep" || e.target.name === "ru" || e.target.name === "ends" || e.target.name === "nb") syncEd(); });
    root.addEventListener("keydown", e => {
      const t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if (e.key === "Escape") { if (!edBox.hidden) { closeEd(); e.preventDefault(); return; } if (!jump.hidden || !prefsBox.hidden) { jump.hidden = true; prefsBox.hidden = true; return; } if (q) { q = ""; qBox.value = ""; draw(); } return; }
      if (!edBox.hidden) { if (e.key === "Enter" && typing && t.tagName !== "TEXTAREA" && t.type !== "date") { e.preventDefault(); saveEd(); } return; }
      if (e.key === "Enter" && t.classList.contains("qa")) { const v = t.value; t.value = ""; return quickAdd(v); }
      if (e.key === "Enter" && t.name === "jy") { e.preventDefault(); return jump.querySelector("[data-a=go]").click(); }
      if (typing) return;
      if (t.dataset && t.dataset.e && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return openEd({ id: t.dataset.e, occ: +t.dataset.o }); }
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if ((view === "month" || view === "day") && step) { e.preventDefault(); sel = lim(sel + (view === "day" ? step / Math.abs(step) : step)); draw(); const c = main.querySelector(`.cd[data-d="${sel}"]`); if (c) c.focus(); return; }
      if (e.key === "PageUp" || e.key === "PageDown") { e.preventDefault(); return move(e.key === "PageUp" ? -1 : 1); }
      if (e.key === "t") return go(K.today());
      if (e.key === "n") { e.preventDefault(); return openEd({ date: sel }); }
      if (e.key === "Enter" && t.classList.contains("cd")) { e.preventDefault(); openEd({ date: +t.dataset.d }); }
    });
    root.addEventListener("dragstart", e => { const c = e.target.closest && e.target.closest(".ch[draggable]"); if (c) { e.dataTransfer.setData("text/plain", c.dataset.e); e.dataTransfer.effectAllowed = "move"; } });
    root.addEventListener("dragover", e => { if (e.target.closest && e.target.closest(".cd")) e.preventDefault(); });
    root.addEventListener("drop", e => {
      const cd = e.target.closest && e.target.closest(".cd"), id = e.dataTransfer.getData("text/plain"); if (!cd || !id) return; e.preventDefault();
      const list = raw().map(r => r), i = list.findIndex(r => r && r.id === id); if (i < 0) return;
      list[i] = { ...list[i], date: K.str(+cd.dataset.d), made: Date.now() }; put(list); sel = +cd.dataset.d; draw();
    });
    // a reminder that was clicked asks this window to show its day
    const gotoDay = () => { if (!root.isConnected) { window.removeEventListener("cal-goto", gotoDay); return; } const g = os.storage.get("goto", null); if (typeof g === "string") { os.storage.set("goto", null); const n = K.dn(g); if (n !== null) { q = ""; qBox.value = ""; closeEd(); go(n); } } };
    window.addEventListener("cal-goto", gotoDay);
    new ResizeObserver(() => cal.classList.toggle("narrow", cal.clientWidth < 700)).observe(cal);
    gotoDay(); draw();
  }
};
