// VUS-OS native app: Calendar.
// Views: month, week, day, year and agenda, plus a search box. Any year works (1 to 270000).
// An entry ("event") has a date, an optional time and end, notes, a colour, an optional repeat (also "the 2nd Tuesday") and any number of notifications. There is no limit on how many entries there are or how long the text is.
// More: tick an event as done, a countdown, a time zone, links and files of VUS-OS, a reminder sound, birthdays, a filter by colour, drag in the week and day views, and .ics / .vcf import and .ics export.
// The date maths, the repeat rules, the time zones and the notification times live in index.html and come in as os.cal. The OS shows the notifications itself, so they work while this window is closed.
// Contract: export default { open(root, os) }. os.day(date) gives { holidays: [], birthday: bool }.

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WDS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WDL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const NTHW = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" };
const VIEWS = ["month", "week", "day", "year", "agenda"];
const HOUR = 44; // pixels per hour in the week and day views
const COLORS = { blue: "#2f7de1", green: "#1f9d55", red: "#d9363e", orange: "#e8710a", purple: "#8e44c9", pink: "#d6409f", teal: "#0f9aa8", gray: "#6b7280" };
const SNDN = { chime: "Chime", bell: "Bell", beep: "Beeps", rise: "Rising notes", soft: "Soft note" };
const ZONES_FALLBACK = ["UTC", "America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Anchorage", "Pacific/Honolulu", "America/Toronto", "America/Mexico_City", "America/Sao_Paulo", "America/Argentina/Buenos_Aires", "Europe/London", "Europe/Dublin", "Europe/Paris", "Europe/Berlin", "Europe/Madrid", "Europe/Rome", "Europe/Athens", "Europe/Moscow", "Africa/Cairo", "Africa/Johannesburg", "Africa/Lagos", "Asia/Dubai", "Asia/Karachi", "Asia/Kolkata", "Asia/Dhaka", "Asia/Bangkok", "Asia/Shanghai", "Asia/Hong_Kong", "Asia/Singapore", "Asia/Tokyo", "Asia/Seoul", "Australia/Perth", "Australia/Sydney", "Pacific/Auckland"];
const ZONE_NEW = { "Asia/Calcutta": "Asia/Kolkata", "Asia/Katmandu": "Asia/Kathmandu", "Asia/Saigon": "Asia/Ho_Chi_Minh", "Asia/Rangoon": "Asia/Yangon", "Asia/Thimbu": "Asia/Thimphu", "Asia/Ulan_Bator": "Asia/Ulaanbaatar", "Asia/Macao": "Asia/Macau", "America/Buenos_Aires": "America/Argentina/Buenos_Aires", "America/Godthab": "America/Nuuk", "America/Indianapolis": "America/Indiana/Indianapolis", "America/Louisville": "America/Kentucky/Louisville", "Europe/Kiev": "Europe/Kyiv", "Atlantic/Faeroe": "Atlantic/Faroe", "Africa/Asmera": "Africa/Asmara", "Pacific/Truk": "Pacific/Chuuk", "Pacific/Ponape": "Pacific/Pohnpei" }; // some browsers still list the old names of these zones (Chrome says Asia/Calcutta); people look for the new ones
let zoneNames = null;
const zoneList = () => { if (zoneNames) return zoneNames; try { const l = Intl.supportedValuesOf("timeZone"); if (l && l.length) return zoneNames = [...new Set((l.includes("UTC") ? l : ["UTC", ...l]).map(z => ZONE_NEW[z] || z))].sort((a, b) => a === "UTC" ? -1 : b === "UTC" ? 1 : a.localeCompare(b)); } catch { /* an older browser: the short list is used */ } return zoneNames = ZONES_FALLBACK; };
const zname = z => String(z).replace(/_/g, " ");
const zshort = z => zname(String(z).split("/").pop());
// names Outlook uses in .ics files, and the zone each one means
const WINZ = { "Eastern Standard Time": "America/New_York", "Central Standard Time": "America/Chicago", "Mountain Standard Time": "America/Denver", "Pacific Standard Time": "America/Los_Angeles", "Alaskan Standard Time": "America/Anchorage", "Hawaiian Standard Time": "Pacific/Honolulu", "GMT Standard Time": "Europe/London", "Greenwich Standard Time": "Atlantic/Reykjavik", "W. Europe Standard Time": "Europe/Berlin", "Central Europe Standard Time": "Europe/Budapest", "Romance Standard Time": "Europe/Paris", "Central European Standard Time": "Europe/Warsaw", "E. Europe Standard Time": "Europe/Chisinau", "FLE Standard Time": "Europe/Kiev", "GTB Standard Time": "Europe/Bucharest", "Russian Standard Time": "Europe/Moscow", "Turkey Standard Time": "Europe/Istanbul", "Israel Standard Time": "Asia/Jerusalem", "Arabian Standard Time": "Asia/Dubai", "India Standard Time": "Asia/Kolkata", "China Standard Time": "Asia/Shanghai", "Tokyo Standard Time": "Asia/Tokyo", "Korea Standard Time": "Asia/Seoul", "Singapore Standard Time": "Asia/Singapore", "AUS Eastern Standard Time": "Australia/Sydney", "E. Australia Standard Time": "Australia/Brisbane", "W. Australia Standard Time": "Australia/Perth", "New Zealand Standard Time": "Pacific/Auckland", "SA Pacific Standard Time": "America/Bogota", "E. South America Standard Time": "America/Sao_Paulo", "Canada Central Standard Time": "America/Regina", "Atlantic Standard Time": "America/Halifax", "Newfoundland Standard Time": "America/St_Johns", "Mexico Standard Time": "America/Mexico_City", "South Africa Standard Time": "Africa/Johannesburg", "Egypt Standard Time": "Africa/Cairo", "UTC": "UTC" };
const ICS_DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

export default {
  open(root, os) {
    const IC = (n, s, pos, t) => os.icon ? os.icon(n, s, pos) : t || ""; // a small SVG icon from the OS (an older VUS-OS has none: the old text symbol t is shown instead)
    const K = os.cal;
    if (!K || !K.zms) { root.innerHTML = '<div style="padding:16px;font:13px system-ui,sans-serif;color:var(--fg)">This Calendar needs a newer VUS-OS. Update VUS-OS (the Updates app), then open the Calendar again.</div>'; return; }
    const loadPrefs = () => { const v = os.storage.get("prefs", {}) || {}; return { view: VIEWS.includes(v.view) ? v.view : "month", first: v.first === 1 ? 1 : 0, wk: v.wk === true, hol: v.hol !== false, hd: v.hd === true, hc: Array.isArray(v.hc) ? v.hc.filter(c => K.colors.includes(c)) : [], snd: v.snd === "off" || K.sounds.includes(v.snd) ? v.snd : "off", vol: Number.isFinite(v.vol) ? Math.max(0, Math.min(100, v.vol)) : 60 }; };
    let pr = loadPrefs(), sel = K.today(), view = pr.view, q = "", agendaN = 60, gs = null, EA = [], E = [], undoT = 0, swallow = false;
    const savePrefs = () => os.storage.set("prefs", pr);
    const raw = () => { const v = os.storage.get("events", []); return Array.isArray(v) ? v : []; };
    const load = () => { EA = raw().map(K.norm).filter(Boolean); E = pr.hc.length ? EA.filter(e => !pr.hc.includes(e.color)) : EA; }; // EA = every event, E = the ones the colour filter lets through
    const spread = (a, b) => { const m = K.spread(E, a, b); if (pr.hd) for (const [d, rows] of [...m]) { const k = rows.filter(x => !x.e.done.has(x.o)); if (k.length) m.set(d, k); else m.delete(d); } return m; }; // day -> rows, without the done ones when they are hidden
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
    const nthOf = n => { const p = K.parts(n), dim = K.from(p.y, p.m + 1, 1) - K.from(p.y, p.m, 1); return { nth: Math.ceil(p.d / 7), last: p.d + 7 > dim }; }; // which weekday of its month a day is: the 3rd Friday; last = it is the last such weekday of the month
    const tk = x => x.e.time && x.i === 0 ? K.min(x.e.time) : -1;
    const cmp = (a, b) => tk(a) - tk(b) || a.e.title.localeCompare(b.e.title);
    const isDone = x => x.e.done.has(x.o);
    const ttl = x => K.title(x.e, x.o); // the title, with the age for a birthday
    const label = x => { const e = x.e; if (e.len && x.i > 0) return x.last && e.end && e.time ? "until " + tshort(e.end) : ""; return e.time ? tshort(e.time) : ""; };
    const when = x => { const e = x.e; let s; if (e.len && x.i > 0) s = x.last && e.end && e.time ? "Until " + K.fmt(e.end) : "All day"; else s = e.time ? K.fmt(e.time) + (!e.len && e.end ? " – " + K.fmt(e.end) : "") : "All day"; if (e.src) s += " (" + K.fmt(e.src.time) + " " + zshort(e.tz) + ")"; return e.len ? s + " · day " + (x.i + 1) + " of " + (e.len + 1) : s; };
    const repText = e => {
      const r = e.rep; if (!r) return "";
      const U = { d: "day", w: "week", m: "month", y: "year" }[r.u]; let s = r.n === 1 ? (r.u === "d" ? "Every day" : "Every " + U) : "Every " + r.n + " " + U + "s";
      if (r.u === "w" && r.wd.length) s = r.n === 1 && r.wd.join() === "1,2,3,4,5" ? "Every weekday" : s + " on " + r.wd.map(d => WDS[d]).join(", ");
      if (r.nth) s += " on the " + (r.nth < 0 ? "last" : NTHW[r.nth]) + " " + WDL[r.nd] + (r.u === "y" ? " of " + MON[K.parts(e.s).m] : "");
      if (r.until !== null) s += " until " + D(r.until, { month: "short", day: "numeric", year: "numeric" }); else if (r.count) s += ", " + plural(r.count, "time");
      return s;
    };
    const remText = e => !e.rem.length ? "" : IC("ui_bell", 12, "", "🔔") + (e.rem.length === 1 ? "" : "×" + e.rem.length);
    const nextOcc = e => { const t = K.today(), o = K.occurs(e, t - e.len - 2, t + 36525).filter(s => K.local(e, s).d + e.len >= t); return o.length ? { s: o[0], d: K.local(e, o[0]).d, future: true } : e.rep ? null : { s: e.s, d: K.local(e, e.s).d, future: false }; };
    const chip = x => { const e = x.e; return `<div class="ch c-${e.color}${isDone(x) ? " dd" : ""}" data-e="${esc(e.id)}" data-o="${x.o}" data-s="${x.s}" ${e.rep || e.len || e.tz ? "" : 'draggable="true"'} title="${esc(ttl(x))}">${label(x) ? `<i>${esc(label(x))}</i> ` : ""}${esc(ttl(x))}</div>`; };
    const span = x => { const e = x.e, a = e.time ? K.min(e.time) : null; if (!e.len) { if (a === null) return null; let b = e.end ? K.min(e.end) : a + 30; if (b <= a) b = a + 30; return [a, Math.min(b, 1440)]; } if (x.i === 0 && a !== null) return [a, 1440]; if (x.last && e.end && e.time) return [0, K.min(e.end)]; return null; };
    const links = e => (e.links.length || e.files.length) ? `<div class="lk">${e.links.map(l => `<a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer">${esc(l.t || l.u)}</a>`).join(" ")}${e.files.map(f => `<a href="#" data-file="${esc(f.id)}">${IC("ui_clip", 12, "", "📎 ")}${esc(f.name || "file")}</a>`).join(" ")}</div>` : "";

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
.cal-q{width:150px}.cal-bar button.on{border-color:var(--ac2);outline:1px solid var(--ac2)}
.pop{position:absolute;z-index:5;top:46px;left:80px;background:var(--card);border:1px solid var(--bd);padding:10px;box-shadow:0 6px 20px rgba(0,0,0,.4);display:flex;flex-direction:column;gap:8px;min-width:230px;max-height:calc(100% - 56px);overflow:auto}
.pop.prefs{left:auto;right:10px;min-width:290px}.pop.filt{left:auto;right:130px}.pop label{display:flex;gap:8px;align-items:center}.pop hr{width:100%;border:0;border-top:1px solid var(--bd);margin:2px 0}
.csw{display:inline-block;width:12px;height:12px;border-radius:6px;flex:none}
.cdn{display:flex;flex-wrap:wrap;gap:6px;padding:6px 10px;border-bottom:1px solid var(--bd)}.cdp{padding:2px 10px;border-radius:12px;font-size:12px;color:#fff;border-color:transparent}.cdp:hover{filter:brightness(1.15)}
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
.dd{text-decoration:line-through;opacity:.55}
.mo{font-size:11px;color:var(--mute);padding:0 4px}.mo:hover{text-decoration:underline}
${Object.entries(COLORS).map(([k, c]) => `.c-${k}{background:${c}}`).join("")}
.cal-side h3{margin:0 0 2px;font-size:15px}.cal-side .rl,.dim{color:var(--mute);font-size:12px}
.hol{color:#e0a800;margin:3px 0;font-size:12px}
.ev{margin:8px 0;padding:6px 8px 6px 30px;border-left:4px solid;cursor:pointer;background:rgba(128,128,128,.12);position:relative}
.ev:hover{background:rgba(128,128,128,.24)}.ev .et{font-size:12px;color:var(--mute)}.ev .ti{font-weight:600;word-break:break-word}.ev.dd{text-decoration:none;opacity:.6}.ev.dd .ti{text-decoration:line-through}
.ev .no{font-size:12px;color:var(--mute);white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ev .ic{font-size:11px;color:var(--mute)}
.ev .lk{font-size:12px;display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:2px}.ev .lk a,.ar .lk a{color:var(--ac2);text-decoration:underline}
.dk{position:absolute;left:7px;top:8px;width:16px;height:16px;margin:0;padding:0;cursor:pointer}.ar .dk{position:static;flex:none;margin:0}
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
.tc .ch[data-mv]{cursor:grab;touch-action:none}.tc .ch.mvd{cursor:grabbing;opacity:.8;z-index:3;box-shadow:0 2px 10px rgba(0,0,0,.5)}
.grip{position:absolute;left:0;right:0;bottom:0;height:6px;cursor:ns-resize;background:rgba(255,255,255,.25)}
.now{position:absolute;left:0;right:0;height:2px;background:var(--danger);pointer-events:none}
.yv{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;padding:12px}
.ym b{display:block;margin-bottom:3px;cursor:pointer}.ym b:hover{color:var(--ac)}
.yg{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:11px}.yg span{color:var(--mute)}
.yg div{padding:3px 0;cursor:pointer;position:relative}.yg div:hover{background:rgba(128,128,128,.25)}.yg .out{visibility:hidden}.yg .today{background:var(--ac);color:#fff}.yg .on{outline:1px solid var(--ac)}.yg .hl{color:#e0a800}.yg .has::after{content:"";position:absolute;left:50%;bottom:0;width:4px;height:4px;margin-left:-2px;background:var(--ac2);border-radius:2px}
.av{padding:10px 14px}.av h4{margin:14px 0 4px;font-size:13px;border-bottom:1px solid var(--bd);padding-bottom:3px}.av h4.today{color:var(--ac)}
.ar{display:flex;gap:8px;align-items:baseline;padding:4px 6px;cursor:pointer}.ar:hover{background:rgba(128,128,128,.2)}.ar .t{width:140px;flex:none;color:var(--mute);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ar .dot{width:8px;height:8px;flex:none;border-radius:4px}
.ar .ax{flex:1;min-width:0;word-break:break-word}.ar small{color:var(--mute)}
.cal-undo{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:var(--card);border:1px solid var(--bd);padding:7px 12px;display:flex;gap:12px;align-items:center;z-index:6;box-shadow:0 4px 16px rgba(0,0,0,.4);max-width:calc(100% - 24px)}
.ed{position:absolute;inset:0;background:rgba(0,0,0,.55);z-index:8;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:14px}
.ed-p{background:var(--el);border:1px solid var(--bd);width:100%;max-width:520px;max-height:100%;overflow:auto;box-sizing:border-box;padding:14px 16px 0;display:flex;flex-direction:column;gap:9px;box-shadow:0 10px 36px rgba(0,0,0,.6)}
.ed-p h3{margin:0;font-size:16px}.f{display:flex;flex-direction:column;gap:3px;flex:1;min-width:0}.f>span{color:var(--mute);font-size:12px}.f input,.f select{width:100%}
.fr{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}.fr input[type=number]{width:80px}
.chk{display:flex;gap:6px;align-items:center;white-space:nowrap}.chk input{width:auto}
.rr,.sdr,.fil{display:flex;gap:6px;align-items:center;margin:4px 0;flex-wrap:wrap}.rr input{width:80px}.rr select,.sdr select{width:auto}
.lnr{display:flex;gap:6px;align-items:center;margin:4px 0}.lnr .lt{width:30%}.lnr .lu{flex:1;min-width:0}
.cws{display:flex;gap:6px;flex-wrap:wrap}.cws .s{width:24px;height:24px;padding:0;border:2px solid transparent}.cws .s.on{border-color:var(--fg);outline:2px solid var(--el);outline-offset:-4px}${Object.entries(COLORS).map(([k, c]) => `.cws .s.c-${k}{background:${c}}`).join("")}
.err{color:var(--danger);min-height:1em}.ed-b{display:flex;gap:8px;flex-wrap:wrap;position:sticky;bottom:0;background:var(--el);border-top:1px solid var(--bd);padding:10px 0 14px}.ed-b .sp{flex:1}
.dc{border:1px solid var(--danger);padding:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.tzh,.bdh{color:var(--mute);font-size:12px}
</style><div class="cal">
<div class="cal-bar"><button data-a="prev" title="Previous">${IC("ui_chev_l", 16, "o", "‹")}</button><button data-a="today">Today</button><button data-a="next" title="Next">${IC("ui_chev_r", 16, "o", "›")}</button><button class="cal-title" data-a="jump" title="Go to any month or year"></button><span class="sp"></span>
<div class="vseg">${VIEWS.map(v => `<button data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join("")}</div><input class="cal-q" type="search" placeholder="Search events" autocomplete="off"><button data-a="filt" title="Show only some colours">Colours</button><button data-a="prefs" title="Calendar settings, import and export">${IC("settings", 16, "o", "⚙")}</button><button class="pri" data-a="new">+ New event</button></div>
<div class="pop jump" hidden><b>Go to</b><div class="fr"><label class="f"><span>Month</span><select name="jm">${MON.map((m, i) => `<option value="${i}">${m}</option>`).join("")}</select></label><label class="f"><span>Year (1 to ${K.maxYear})</span><input type="number" name="jy" min="1" max="${K.maxYear}"></label></div><div class="fr"><button class="pri" data-a="go">Go</button><button data-a="today">Today</button></div></div>
<div class="pop filt" hidden><b>Show these colours</b>${K.colors.map(c => `<label><input type="checkbox" data-hc="${c}"><span class="csw c-${c}"></span>${c[0].toUpperCase() + c.slice(1)}</label>`).join("")}<button data-a="fall">Show all colours</button></div>
<div class="pop prefs" hidden><label><input type="checkbox" name="pf"> Week starts on Monday</label><label><input type="checkbox" name="pw"> Show week numbers</label><label><input type="checkbox" name="ph"> Show holidays</label><label><input type="checkbox" name="pd"> Hide events that are done</label><hr>
<label>Reminder sound <select name="ps"><option value="off">Off</option>${K.sounds.map(s => `<option value="${s}">${SNDN[s] || s}</option>`).join("")}</select> <button data-a="stest">Test</button></label><label>Volume <input type="range" name="pv" min="0" max="100" step="5"></label><hr>
<button data-a="imp">Import events or birthdays (.ics, .vcf)…</button><button data-a="exp">Export all events (.ics)</button><input class="imf" type="file" accept=".ics,.vcf,text/calendar,text/vcard,text/x-vcard" multiple hidden></div>
<div class="cdn" hidden></div>
<div class="cal-body"><div class="cal-main"></div><div class="cal-side"></div></div>
<div class="cal-undo" hidden></div><div class="ed" hidden></div></div>`;
    { const st = root.querySelector("style"); st.textContent = scope(st.textContent); }
    const cal = root.querySelector(".cal"), main = root.querySelector(".cal-main"), side = root.querySelector(".cal-side"), edBox = root.querySelector(".ed"), undoBox = root.querySelector(".cal-undo"), qBox = root.querySelector(".cal-q"), jump = root.querySelector(".jump"), prefsBox = root.querySelector(".prefs"), filtBox = root.querySelector(".filt"), cdnBox = root.querySelector(".cdn"), impBox = root.querySelector(".imf");
    const shut = () => { jump.hidden = true; prefsBox.hidden = true; filtBox.hidden = true; };

    // ---------- the views ----------
    const monthView = () => {
      const p = K.parts(sel), m1 = K.from(p.y, p.m, 1), start = m1 - (K.parts(m1).wd - pr.first + 7) % 7, sp = spread(start, start + 41), td = K.today();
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
    const timedChip = x => { // a block in the week and day grids. One-day entries (no time zone) can be dragged to move them and by their bottom edge to change the end
      const e = x.e, mv = !e.len && e.time && !e.tz;
      return `<div class="ch c-${e.color}${isDone(x) ? " dd" : ""}" data-e="${esc(e.id)}" data-o="${x.o}" data-s="${x.s}" ${mv ? `data-mv="1" data-a="${x.a}" data-b="${x.b}"` : ""} style="top:${x.a * HOUR / 60}px;height:${Math.max(20, (x.b - x.a) * HOUR / 60) - 2}px;left:${x.l * 100}%;width:calc(${x.w * 100}% - 2px)" title="${esc(ttl(x))}">${label(x) ? `<i>${esc(label(x))}</i> ` : ""}${esc(ttl(x))}${mv ? '<span class="grip"></span>' : ""}</div>`;
    };
    const gridView = days => {
      const a = days[0], b = days[days.length - 1], sp = spread(a, b), td = K.today(), nowM = new Date().getHours() * 60 + new Date().getMinutes();
      let head = `<div class="tgh"><div class="g"></div>${days.map(n => `<div class="dh${n === td ? " today" : ""}${n === sel ? " on" : ""}" data-day="${n}">${WDS[K.parts(n).wd]}<b>${K.parts(n).d}</b>${days.length === 1 ? D(n, { month: "long", year: "numeric" }) : ""}</div>`).join("")}</div>`;
      let band = `<div class="tgb"><div class="g"></div>`, cols = "";
      let firstMin = 1440;
      for (const n of days) {
        const items = (sp.get(n) || []).sort(cmp), allDay = [], timed = [];
        for (const x of items) { const s2 = span(x); if (s2) { x.a = s2[0]; x.b = s2[1]; timed.push(x); firstMin = Math.min(firstMin, x.a); } else allDay.push(x); }
        band += `<div data-day="${n}">${allDay.map(chip).join("")}</div>`;
        cols += `<div class="tc" data-day="${n}" style="height:${24 * HOUR}px">${layout(timed).map(timedChip).join("")}${n === td ? `<div class="now" style="top:${nowM * HOUR / 60}px"></div>` : ""}</div>`;
      }
      band += "</div>";
      if (gs === null) gs = Math.max(0, (firstMin < 1440 ? firstMin - 60 : 420) * HOUR / 60);
      return `<div class="tg">${head}${band}</div><div class="tgs"><div class="tgi"><div class="hrs">${Array.from({ length: 24 }, (_, h) => `<div>${h ? tshort(String(h).padStart(2, "0") + ":00") : ""}</div>`).join("")}</div>${cols}</div></div>`.replace('<div class="tg">', '<div class="tg" style="flex:none">');
    };
    const yearView = () => {
      const y = K.parts(sel).y, a = K.from(y, 0, 1), b = K.from(y, 11, 31), sp = spread(a, b), td = K.today();
      let h = '<div class="yv">';
      for (let m = 0; m < 12; m++) {
        const m1 = K.from(y, m, 1), lead = (K.parts(m1).wd - pr.first + 7) % 7, dim = K.from(y, m + 1, 1) - m1;
        h += `<div class="ym"><b data-month="${m1}">${MON[m]}</b><div class="yg">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span>${WDS[(i + pr.first) % 7][0]}</span>`).join("")}${"<div class='out'></div>".repeat(lead)}`;
        for (let d = 0; d < dim; d++) { const n = m1 + d, hol = pr.hol && dayInfo(n).holidays.length; h += `<div data-d="${n}" class="${n === td ? "today " : ""}${n === sel ? "on " : ""}${hol ? "hl " : ""}${sp.has(n) ? "has" : ""}">${d + 1}</div>`; }
        h += "</div></div>";
      }
      return h + "</div>";
    };
    const row = x => `<div class="ar${isDone(x) ? " dd" : ""}" data-e="${esc(x.e.id)}" data-o="${x.o}" data-s="${x.s}"><input type="checkbox" class="dk" data-id="${esc(x.e.id)}" data-o="${x.o}" ${isDone(x) ? "checked" : ""} title="Done"><span class="t">${esc(when(x))}</span><span class="dot c-${x.e.color}"></span><span class="ax">${esc(ttl(x))}${x.e.rep ? ` <small>${IC("ui_refresh", 11, "", "↻ ")}${esc(repText(x.e))}</small>` : ""} <small>${remText(x.e)}</small>${links(x.e)}</span></div>`;
    const agendaView = () => {
      const b = Math.min(MAX, sel + agendaN - 1), sp = spread(sel, b), td = K.today();
      let h = '<div class="av">', any = false;
      for (let n = sel; n <= b; n++) {
        const items = (sp.get(n) || []).sort(cmp), inf = dayInfo(n), hl = [...(inf.birthday ? ["Happy birthday!"] : []), ...(pr.hol ? inf.holidays : [])];
        if (!items.length && !hl.length) continue;
        any = true; h += `<h4 class="${n === td ? "today" : ""}">${esc(D(n, { weekday: "long", month: "long", day: "numeric", year: "numeric" }))} <span class="dim">· ${relText(n - td)}</span></h4>${hl.map(t => `<div class="hol">${esc(t)}</div>`).join("")}${items.map(x => row(x)).join("")}`;
      }
      return h + (any ? "" : `<p class="dim">Nothing from ${esc(D(sel, { month: "long", day: "numeric", year: "numeric" }))} for the next ${plural(agendaN, "day")}.</p>`) + `<p><button data-a="more">Show ${agendaN} more days</button></p></div>`;
    };
    const searchView = () => {
      const t = q.toLowerCase(), hits = EA.filter(e => (e.title + "\n" + e.notes).toLowerCase().includes(t)).map(e => ({ e, n: nextOcc(e) })).sort((a, b) => (b.n && b.n.future ? 1 : 0) - (a.n && a.n.future ? 1 : 0) || (a.n ? a.n.d : 1e9) - (b.n ? b.n.d : 1e9));
      return `<div class="av"><h4>${plural(hits.length, "match", "matches")} for “${esc(q)}”, in every year</h4>${hits.map(({ e, n }) => `<div class="ar${n && e.done.has(n.s) ? " dd" : ""}" data-e="${esc(e.id)}" data-o="${n ? n.s : e.s}" data-s="${n ? n.d : e.s}"><span class="t">${n ? esc(D(n.d, { month: "short", day: "numeric", year: "numeric" })) : "Ended"}</span><span class="dot c-${e.color}"></span><span class="ax">${esc(K.title(e, n ? n.s : e.s))} <small>${e.time ? esc(K.fmt(e.time)) : "All day"}${e.tz ? " " + esc(zshort(e.tz)) : ""}${e.rep ? " · " + IC("ui_refresh", 11, "", "↻ ") + esc(repText(e)) : ""}${n && !n.future ? " · past" : ""}</small>${e.notes ? `<br><small>${esc(e.notes.slice(0, 160))}</small>` : ""}${links(e)}</span></div>`).join("") || '<p class="dim">Nothing found.</p>'}</div>`;
    };
    const dayPanel = () => {
      const sp = spread(sel, sel), list = (sp.get(sel) || []).sort(cmp), inf = dayInfo(sel), td = K.today();
      const hl = [...(inf.birthday ? ["Happy birthday!"] : []), ...(pr.hol ? inf.holidays : [])];
      return `<h3>${esc(D(sel, { weekday: "long", month: "long", day: "numeric", year: "numeric" }))}</h3><div class="rl">${relText(sel - td)}${pr.wk ? " · week " + isoWeek(sel) : ""}</div>${hl.map(t => `<div class="hol">${esc(t)}</div>`).join("")}<input class="qa" placeholder="Quick add, for example: Dentist 3pm (Enter)" autocomplete="off">` +
        list.map(x => `<div class="ev c-${x.e.color}${isDone(x) ? " dd" : ""}" data-e="${esc(x.e.id)}" data-o="${x.o}" data-s="${x.s}" tabindex="0"><input type="checkbox" class="dk" data-id="${esc(x.e.id)}" data-o="${x.o}" ${isDone(x) ? "checked" : ""} title="Done"><div class="et">${esc(when(x))}</div><div class="ti">${esc(ttl(x))}</div>${x.e.notes ? `<div class="no">${esc(x.e.notes)}</div>` : ""}${links(x.e)}<div class="ic">${x.e.rep ? IC("ui_refresh", 12, "", "↻ ") + esc(repText(x.e)) + " " : ""}${remText(x.e)}${x.e.cd ? " " + IC("ui_hourglass", 12, "o", "⏳") : ""}</div></div>`).join("") +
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
    const countdowns = () => { const t = K.today(), now = new Date(); return E.filter(e => e.cd).map(e => { const n = K.next(e, t, now); return n && { e, ...n, text: K.left(n.d, n.m, now) }; }).filter(Boolean).sort((a, b) => a.d - b.d || (a.m === null ? -1 : a.m) - (b.m === null ? -1 : b.m)).slice(0, 8); };
    const draw = () => {
      load();
      const refocus = root.contains(document.activeElement) && document.activeElement.classList && document.activeElement.classList.contains("cd");
      root.querySelector(".cal-title").textContent = title();
      root.querySelectorAll("[data-v]").forEach(b => b.classList.toggle("on", !q && b.dataset.v === view));
      root.querySelector("[data-a=filt]").classList.toggle("on", pr.hc.length > 0);
      root.querySelector("[data-a=filt]").textContent = pr.hc.length ? `Colours (${K.colors.length - pr.hc.length} of ${K.colors.length})` : "Colours";
      const cds = countdowns(); cdnBox.hidden = !cds.length; cdnBox.innerHTML = cds.map(x => `<button class="cdp c-${x.e.color}" data-go="${x.d}" title="${esc(D(x.d, { weekday: "long", month: "long", day: "numeric", year: "numeric" }))}">${esc(K.title(x.e, x.o))} · ${esc(x.text)}</button>`).join("");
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
      clearTimeout(undoT); undoBox.hidden = false; undoBox.innerHTML = `<span>${esc(text)}</span>${before ? '<button data-a="undo">Undo</button>' : '<button data-a="okmsg">OK</button>'}`; undoBox._before = before;
      undoT = setTimeout(() => { undoBox.hidden = true; }, before ? 12000 : 9000);
    };
    const remove = (id, occ) => { // occ = a day number: leave out only that day of a repeating entry
      const before = raw(), list = before.map(r => ({ ...r })), i = list.findIndex(r => r.id === id); if (i < 0) return;
      const t = list[i].title || "(no title)";
      if (occ !== undefined) list[i].skip = [...(Array.isArray(list[i].skip) ? list[i].skip : []), K.str(occ)]; else list.splice(i, 1);
      put(list); showUndo(occ !== undefined ? `Left out “${t}” on ${D(occ, { month: "short", day: "numeric", year: "numeric" })}.` : `Deleted “${t}”.`, before); draw();
    };
    const toggleDone = (id, occ, on) => { // tick one day of an event off (or back on)
      const list = raw().map(r => r), i = list.findIndex(r => r && r.id === id); if (i < 0) return;
      const d = new Set(Array.isArray(list[i].done) ? list[i].done : []), s = K.str(occ); if (on) d.add(s); else d.delete(s);
      list[i] = { ...list[i], done: [...d].sort() }; if (!list[i].done.length) delete list[i].done;
      put(list); draw();
    };

    // ---------- the editor ----------
    const REP = { none: null, d: { n: 1, u: "d" }, wk: { n: 1, u: "w", wd: [1, 2, 3, 4, 5] }, w: { n: 1, u: "w" }, m: { n: 1, u: "m" }, y: { n: 1, u: "y" } };
    const presetOf = r => {
      if (!r) return "none";
      if (r.n === 1 && r.count === 0 && !r.wd.length && r.u !== "w") return r.nth ? (r.u === "m" ? (r.nth < 0 ? "ml" : "mn") : (r.nth < 0 ? "yl" : "yn")) : r.u;
      if (r.n === 1 && r.u === "w" && !r.wd.length) return "w"; if (r.n === 1 && r.u === "w" && r.wd.join() === "1,2,3,4,5") return "wk"; return "c";
    };
    const repChoices = dstr => { // the repeat choices that depend on the date: "Every month on the 3rd Friday" and so on
      const n = K.dn(dstr); if (n === null) return null;
      const p = K.parts(n), q = nthOf(n), wd = WDL[p.wd], nw = q.nth <= 4 ? NTHW[q.nth] : "";
      return { hasNth: !!nw, hasLast: q.last, wd, m: `Every month on day ${p.d}`, mn: `Every month on the ${nw} ${wd}`, ml: `Every month on the last ${wd}`, y: `Every year on ${MON[p.m]} ${p.d}`, yn: `Every year on the ${nw} ${wd} of ${MON[p.m]}`, yl: `Every year on the last ${wd} of ${MON[p.m]}`, rn: `on the ${nw} ${wd}`, rl: `on the last ${wd}` };
    };
    const REPL = { none: "Does not repeat", d: "Every day", wk: "Every weekday (Mon to Fri)", w: "Every week", m: "Every month", mn: "Every month on the 2nd Tuesday", ml: "Every month on the last Friday", y: "Every year", yn: "Every year on the 2nd Tuesday", yl: "Every year on the last Friday", c: "Custom..." };
    const remRow = m => { const u = m && m % 10080 === 0 ? 10080 : m && m % 1440 === 0 ? 1440 : m && m % 60 === 0 ? 60 : 1; return `<div class="rr"><input type="number" class="rv" min="0" value="${m / u}"><select class="rs">${[[1, "minutes"], [60, "hours"], [1440, "days"], [10080, "weeks"]].map(([k, t]) => `<option value="${k}" ${k === u ? "selected" : ""}>${t}</option>`).join("")}</select><span>before it starts</span><button type="button" data-a="rdel" title="Remove this notification">${IC("ui_x", 12, "o", "✕")}</button></div>`; };
    const lnRow = (u, t) => `<div class="lnr"><input class="lt" placeholder="Name (optional)" value="${esc(t || "")}" autocomplete="off"><input class="lu" placeholder="https://example.com" value="${esc(u || "")}" autocomplete="off"><button type="button" data-a="ldel" title="Remove this link">${IC("ui_x", 12, "o", "✕")}</button></div>`;
    const sysFiles = () => { // the files of VUS-OS, with their folder names, for "attach a file"
      try {
        const fs = os.sys.files(), fo = new Map(os.sys.folders().map(f => [f.id, f]));
        const path = f => { const out = []; let p = f.parent, g = 0; while (p && fo.has(p) && g++ < 30) { out.unshift(fo.get(p).name); p = fo.get(p).parent; } return out.concat(f.name).join(" / "); };
        return fs.map(f => ({ id: f.id, name: f.name, path: path(f) })).sort((a, b) => a.path.localeCompare(b.path));
      } catch { return []; }
    };
    const fileRows = () => edBox.querySelector(".fls").innerHTML = edBox._files.map((f, i) => `<div class="fil"><span>${IC("ui_clip", 12, "", "📎 ")}${esc(f.name || "file")}</span><button type="button" data-a="fdel" data-i="${i}" title="Take this file off">${IC("ui_x", 12, "o", "✕")}</button></div>`).join("");
    const openEd = o => {
      const src = o.id ? EA.find(x => x.id === o.id) : null;
      if (o.id && !src) return;
      const v = src ? { id: o.copy ? "" : src.id, title: src.title, notes: src.notes, date: src.date, time: src.time, end: src.end, endDate: src.len ? K.str(src.s + src.len) : "", color: src.color, rep: src.rep, rem: src.rem, occ: o.copy ? undefined : o.occ, done: !o.copy && o.occ !== undefined && src.done.has(o.occ), cd: src.cd, tz: src.tz, links: src.links, files: src.files, snd: src.snd, bd: src.bd, by: src.by }
        : { id: "", title: o.title || "", notes: "", date: K.str(o.date === undefined ? sel : o.date), time: o.time || "", end: "", endDate: "", color: "blue", rep: null, rem: [0], links: [], files: [], snd: "", tz: "", by: 0 };
      const pre = presetOf(v.rep), r = v.rep || { n: 1, u: "d", wd: [], until: null, count: 0 }, rk = r.nth ? (r.nth < 0 ? "last" : "nth") : "same", zs = zoneList();
      edBox.hidden = false; edBox._id = v.id; edBox._occ = v.occ; edBox._color = v.color; edBox._skip = src && !o.copy ? [...src.skip].map(K.str) : []; edBox._files = v.files.map(f => ({ ...f }));
      edBox.innerHTML = `<div class="ed-p"><h3>${v.id ? "Edit event" : "New event"}</h3>
<label class="f"><span>Title</span><input name="t" value="${esc(v.title)}" placeholder="What is it?" autocomplete="off"></label>
<label class="f"><span>Notes</span><textarea name="n" rows="3" placeholder="Anything else you want to remember">${esc(v.notes)}</textarea></label>
<div class="fr"><label class="f"><span>Date</span><input type="date" name="d" value="${v.date}"></label><label class="chk"><input type="checkbox" name="ad" ${v.time ? "" : "checked"}> All day</label></div>
<div class="fr tmr" ${v.time ? "" : "hidden"}><label class="f"><span>Starts at</span><input type="time" name="st" value="${v.time}"></label><label class="f"><span>Ends at (optional)</span><input type="time" name="et" value="${v.end}"></label></div>
<div class="f tzr" ${v.time ? "" : "hidden"}><span>Time zone</span><select name="tz"><option value="">My time zone</option>${(v.tz && !zs.includes(v.tz) ? [v.tz, ...zs] : zs).map(z => `<option value="${esc(z)}" ${z === v.tz ? "selected" : ""}>${esc(zname(z))}</option>`).join("")}</select><div class="tzh"></div></div>
<div class="fr"><label class="f"><span>Ends on another day (optional, for several days)</span><input type="date" name="ed" value="${v.endDate}"></label></div>
<div class="fr"><label class="f"><span>Repeat</span><select name="rep">${Object.entries(REPL).map(([k, t]) => `<option value="${k}" ${k === pre ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
<div class="fr rc" hidden><span>Every</span><input type="number" name="rn" min="1" value="${r.n}"><select name="ru">${[["d", "days"], ["w", "weeks"], ["m", "months"], ["y", "years"]].map(([k, t]) => `<option value="${k}" ${k === r.u ? "selected" : ""}>${t}</option>`).join("")}</select><select name="rk"><option value="same" ${rk === "same" ? "selected" : ""}>on the same date</option><option value="nth" ${rk === "nth" ? "selected" : ""}>on the 2nd Tuesday</option><option value="last" ${rk === "last" ? "selected" : ""}>on the last Friday</option></select></div>
<div class="fr rw" hidden>${WDS.map((w, i) => `<label class="chk"><input type="checkbox" data-wd="${i}" ${r.wd && r.wd.includes(i) ? "checked" : ""}>${w}</label>`).join("")}</div>
<div class="fr re" hidden><label class="f"><span>Repeating ends</span><select name="ends"><option value="never">Never</option><option value="on" ${r.until !== null ? "selected" : ""}>On a date</option><option value="after" ${r.count ? "selected" : ""}>After a number of times</option></select></label><input type="date" name="eu" value="${r.until !== null ? K.str(r.until) : ""}"><span class="ec"><input type="number" name="ec" min="1" value="${r.count || 10}"> times</span></div>
<div class="f"><label class="chk"><input type="checkbox" name="nb" ${v.rem.length ? "checked" : ""}> Notify me</label><div class="rl" ${v.rem.length ? "" : "hidden"}>${v.rem.map(remRow).join("")}<button type="button" data-a="radd">+ Add another notification</button><div class="dim">0 = at the start. An all-day event notifies at 9:00.</div><div class="sdr"><span>Sound</span><select name="sn"><option value="" ${v.snd === "" ? "selected" : ""}>The Calendar's sound (see the gear button)</option><option value="off" ${v.snd === "off" ? "selected" : ""}>No sound</option>${K.sounds.map(s => `<option value="${s}" ${v.snd === s ? "selected" : ""}>${SNDN[s] || s}</option>`).join("")}</select><button type="button" data-a="stest2">Test</button></div></div></div>
<div class="fr"><label class="chk"><input type="checkbox" name="cd" ${v.cd ? "checked" : ""}> Show a countdown (“12 days left”)</label>${v.occ !== undefined ? `<label class="chk"><input type="checkbox" name="dn" ${v.done ? "checked" : ""}> Done (${esc(D(v.occ, { month: "short", day: "numeric", year: "numeric" }))})</label>` : ""}</div>
<div class="f"><label class="chk"><input type="checkbox" name="bd" ${v.bd ? "checked" : ""}> Birthday (all day, repeats every year, shows the age)</label><div class="bdr" ${v.bd ? "" : "hidden"}><label class="f"><span>Born in (year, optional, to show the age)</span><input type="number" name="by" min="1" max="${K.maxYear}" value="${v.by || ""}"></label></div></div>
<div class="f"><span>Links</span><div class="lns">${v.links.map(l => lnRow(l.u, l.t)).join("")}</div><div><button type="button" data-a="ladd">+ Add a link</button></div></div>
<div class="f"><span>Files in VUS-OS</span><div class="fls"></div><div><button type="button" data-a="fadd">+ Attach a file</button></div><div class="fpick fr" hidden></div><div class="dim">Only the link to the file is kept, not a copy, so backups stay small.</div></div>
<div class="f"><span>Colour</span><div class="cws">${K.colors.map(c => `<button type="button" class="s c-${c} ${c === v.color ? "on" : ""}" data-col="${c}" title="${c}"></button>`).join("")}</div></div>
<div class="err"></div>
<div class="dc" hidden><span>Delete:</span><button data-a="delone">Only ${v.occ !== undefined ? esc(D(v.occ, { month: "short", day: "numeric", year: "numeric" })) : "this day"}</button><button class="dng" data-a="delall">Every repeat</button><button data-a="delno">Keep it</button></div>
<div class="ed-b"><button class="pri" data-a="save">Save</button><button data-a="cancel">Cancel</button><span class="sp"></span>${v.id ? '<button data-a="copy">Duplicate</button><button class="dng" data-a="del">Delete</button>' : ""}</div></div>`;
      fileRows(); syncEd(); edBox.querySelector("[name=t]").focus();
    };
    const syncEd = () => {
      const g = n => edBox.querySelector(`[name=${n}]`); if (!g("rep")) return;
      const rep = g("rep").value, ends = g("ends").value, bd = g("bd").checked, ch = repChoices(g("d").value);
      if (bd) g("ad").checked = true;
      for (const o of g("rep").options) { if (ch && ch[o.value]) o.textContent = ch[o.value]; else o.textContent = REPL[o.value]; o.hidden = !!ch && ((o.value === "mn" || o.value === "yn") && !ch.hasNth || (o.value === "ml" || o.value === "yl") && !ch.hasLast); }
      if (ch) { g("rk").options[1].textContent = ch.hasNth ? ch.rn : "on the last " + ch.wd; g("rk").options[2].textContent = ch.rl; g("rk").options[1].hidden = !ch.hasNth; g("rk").options[2].hidden = !ch.hasLast; }
      edBox.querySelector(".tmr").hidden = g("ad").checked; edBox.querySelector(".tzr").hidden = g("ad").checked;
      edBox.querySelector(".rc").hidden = rep !== "c"; edBox.querySelector(".rw").hidden = !(rep === "c" && g("ru").value === "w"); edBox.querySelector(".re").hidden = rep === "none";
      g("rk").hidden = !(rep === "c" && (g("ru").value === "m" || g("ru").value === "y"));
      g("eu").hidden = ends !== "on"; edBox.querySelector(".ec").hidden = ends !== "after";
      edBox.querySelector(".rl").hidden = !g("nb").checked; edBox.querySelector(".bdr").hidden = !bd;
      const tz = g("tz").value, st = g("st").value, day = K.dn(g("d").value), hint = edBox.querySelector(".tzh");
      if (tz && K.min(st) !== null && day !== null && !g("ad").checked) { const L = K.local({ time: st, tz }, day); hint.textContent = `That is ${K.fmt(K.hm(L.m))} in your time${L.d !== day ? " on " + D(L.d, { weekday: "short", month: "short", day: "numeric" }) : ""}.`; }
      else hint.textContent = tz ? "Pick a start time to see it in your time." : "";
    };
    const closeEd = () => { edBox.hidden = true; edBox.innerHTML = ""; };
    const saveEd = () => {
      const g = n => edBox.querySelector(`[name=${n}]`), err = m => { edBox.querySelector(".err").textContent = m; };
      const day = K.dn(g("d").value); if (day === null) return err(`Pick a date that exists (the year can be 1 to ${K.maxYear}).`);
      const bd = g("bd").checked, allday = bd || g("ad").checked, st = allday ? "" : g("st").value, et = allday ? "" : g("et").value;
      if (!allday && K.min(st) === null) return err("Pick a start time, or tick All day.");
      let len = 0; if (g("ed").value && !bd) { const e2 = K.dn(g("ed").value); if (e2 === null || e2 < day) return err("The last day can't be before the first day."); len = e2 - day; }
      if (et) { if (K.min(et) === null) return err("That end time is not valid."); if (!len && K.min(et) <= K.min(st)) return err("The end time must be after the start time."); }
      let by = 0; if (bd && g("by").value.trim()) { by = Math.floor(+g("by").value); if (!(by >= 1 && by <= K.maxYear)) return err(`Born in: a year from 1 to ${K.maxYear}, or leave it empty.`); }
      let rep = null, date = day; const pre = bd ? "y" : g("rep").value;
      if (pre !== "none") {
        const q = nthOf(day), wdn = K.parts(day).wd;
        if (pre === "c") rep = { n: Math.max(1, Math.floor(+g("rn").value) || 1), u: g("ru").value }; else if (REP[pre]) rep = { ...REP[pre] }; else rep = { n: 1, u: pre[0], nth: pre[1] === "l" || q.nth > 4 ? -1 : q.nth, nd: wdn };
        if (pre === "c" && (rep.u === "m" || rep.u === "y") && g("rk").value !== "same") { rep.nth = g("rk").value === "last" || q.nth > 4 ? -1 : q.nth; rep.nd = wdn; }
        if (rep.nth) { // the first day has to be one of the repeats: the first match that is not before the chosen day
          const p0 = K.parts(day); let y = p0.y, m = p0.m; for (let k = 0; k < 30; k++) { const d2 = K.nthDay(y, m, rep.nth, rep.nd); if (d2 >= day) { date = d2; break; } if (rep.u === "y") y++; else { m++; if (m > 11) { m = 0; y++; } } }
        }
        if (rep.u === "w") { const wd = pre === "c" ? [...edBox.querySelectorAll("[data-wd]")].filter(c => c.checked).map(c => +c.dataset.wd) : rep.wd || []; if (wd.length) { rep.wd = wd.sort(); let k = 0; while (!wd.includes(K.parts(date).wd) && k++ < 7) date++; } else delete rep.wd; }
        const ends = bd ? "never" : g("ends").value;
        if (ends === "on") { const u = K.dn(g("eu").value); if (u === null || u < date) return err("The repeating can't end before it starts."); rep.until = g("eu").value; }
        if (ends === "after") { const c = Math.floor(+g("ec").value); if (!(c >= 1)) return err("Say how many times (1 or more)."); rep.count = c; }
      }
      let rem = [];
      if (g("nb").checked) { rem = [...new Set([...edBox.querySelectorAll(".rr .rv")].map(r => r.closest(".rr")).map(r => Math.round(+r.querySelector(".rv").value * +r.querySelector(".rs").value)).filter(x => Number.isFinite(x) && x >= 0))]; if (!rem.length) rem = [0]; }
      const tz = allday ? "" : g("tz").value; if (tz && !K.zoneOk(tz)) return err("That time zone is not known.");
      const lk = []; for (const r of edBox.querySelectorAll(".lnr")) { let u = r.querySelector(".lu").value.trim(); if (!u) continue; if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u; if (!K.url.test(u)) return err("A link has to start with http://, https:// or mailto:, and have no spaces."); lk.push({ u, t: r.querySelector(".lt").value.trim() }); }
      const old = edBox._id ? raw().find(r => r && r.id === edBox._id) : null, dn = new Set(old && Array.isArray(old.done) ? old.done : []);
      if (edBox._occ !== undefined && g("dn")) { if (g("dn").checked) dn.add(K.str(edBox._occ)); else dn.delete(K.str(edBox._occ)); }
      const obj = { id: edBox._id || newId(), title: g("t").value.trim(), date: K.str(date), color: edBox._color };
      if (g("n").value) obj.notes = g("n").value; if (st) obj.time = st; if (et) obj.end = et; if (len) obj.len = len; if (rep) obj.rep = rep; if (edBox._skip.length) obj.skip = edBox._skip; obj.rem = rem;
      if (dn.size) obj.done = [...dn].sort(); if (g("cd").checked) obj.cd = true; if (tz) obj.tz = tz; if (lk.length) obj.links = lk; if (edBox._files.length) obj.files = edBox._files; if (g("sn").value) obj.snd = g("sn").value; if (bd) { obj.bd = true; if (by) obj.by = by; }
      if (old && old.uid) obj.uid = old.uid; obj.made = Date.now();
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
    const openFile = id => { // a file of VUS-OS attached to an event
      let f = null; try { f = os.sys.files().find(x => x.id === id); } catch { /* no file list */ }
      if (!f) return showUndo("That file is not in VUS-OS any more.", null);
      os.sys.open("file", id);
    };

    // ---------- drag in the week and day views ----------
    // Press on a one-day timed event and drag it to another time or day; drag the strip at its bottom edge to change the end. Steps of 15 minutes.
    let drag = null;
    const moveDone = (r, to) => { if (Array.isArray(r.done) && r.done.includes(r.date)) r.done = r.done.map(x => x === r.date ? to : x); }; // a done tick goes with the event to its new day
    const applyMove = (d, how) => { // how: "all" (the whole series, or a single event) or "one" (only that day of a repeating event)
      const before = raw(), list = before.map(r => ({ ...r })), i = list.findIndex(r => r && r.id === d.id); if (i < 0) return draw();
      const r = list[i], now = Date.now(), endv = d.resize || d.hadEnd ? K.hm(Math.min(1439, d.nb)) : ""; // an end at midnight is kept as 23:59
      if (!r.rep || how === "all") { r.time = K.hm(d.na); if (endv) r.end = endv; else delete r.end; if (!r.rep) { moveDone(r, K.str(d.day)); r.date = K.str(d.day); } r.made = now; }
      else { // only this day: leave that day out of the series and make a single copy
        r.skip = [...(Array.isArray(r.skip) ? r.skip : []), K.str(d.o)];
        const c = { ...r, id: newId(), date: K.str(d.day), time: K.hm(d.na), made: now }; delete c.rep; delete c.skip; delete c.done; delete c.uid; if (endv) c.end = endv; else delete c.end; list.push(c);
      }
      put(list); sel = d.day; showUndo(`Moved “${r.title || "(no title)"}”.`, before); draw();
    };
    const finishDrag = d => {
      if (d.day === d.day0 && d.na === d.a && d.nb === d.b) return draw();
      const r = raw().find(x => x && x.id === d.id); if (!r) return draw();
      d.hadEnd = !!r.end;
      if (!r.rep) return applyMove(d, "all");
      const otherDay = d.day !== d.day0; // a repeating event moved to another day can only move that one day
      edBox.hidden = false; edBox._mv = d; edBox._id = "";
      edBox.innerHTML = `<div class="ed-p"><h3>Move “${esc(r.title || "(no title)")}”?</h3><div>${otherDay ? "This event repeats. Moving it to another day moves only this one." : "This event repeats."}</div><div class="ed-b">${otherDay ? "" : '<button class="pri" data-a="mvall">Every repeat</button>'}<button class="${otherDay ? "pri" : ""}" data-a="mv1">Only this day</button><button data-a="mvno">Cancel</button></div></div>`;
    };
    root.addEventListener("pointerdown", e => {
      const c = e.target.closest && e.target.closest(".tc .ch[data-mv]"); if (!c || e.button !== 0 || !edBox.hidden) return;
      const day = +c.parentElement.dataset.day;
      drag = { c, id: c.dataset.e, o: +c.dataset.o, day0: day, day, a: +c.dataset.a, b: +c.dataset.b, na: +c.dataset.a, nb: +c.dataset.b, resize: !!e.target.closest(".grip"), x0: e.clientX, y0: e.clientY, moved: false, pid: e.pointerId };
      try { c.setPointerCapture(e.pointerId); } catch { /* not capturable: the drag still works while the pointer stays over it */ }
      e.preventDefault();
    });
    root.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.pid) return;
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0; if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true; drag.c.classList.add("mvd");
      const dm = Math.round(dy / (HOUR / 4)) * 15;
      if (drag.resize) { drag.nb = Math.max(drag.a + 15, Math.min(1440, drag.b + dm)); drag.c.style.height = Math.max(20, (drag.nb - drag.a) * HOUR / 60) - 2 + "px"; return; }
      const len = drag.b - drag.a, cols = [...main.querySelectorAll(".tc[data-day]")];
      drag.na = Math.max(0, Math.min(1440 - len, drag.a + dm)); drag.nb = drag.na + len;
      const col = cols.find(k => { const r = k.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right; }); if (col) drag.day = +col.dataset.day;
      const own = drag.c.parentElement.getBoundingClientRect(), tgt = (cols.find(k => +k.dataset.day === drag.day) || drag.c.parentElement).getBoundingClientRect();
      drag.c.style.transform = `translate(${tgt.left - own.left}px, ${(drag.na - drag.a) * HOUR / 60}px)`;
    });
    const endDrag = e => {
      if (!drag || e.pointerId !== drag.pid) return;
      const d = drag; drag = null; try { d.c.releasePointerCapture(d.pid); } catch { /* it was already let go */ }
      if (!d.moved) return;
      swallow = true; setTimeout(() => { swallow = false; }, 60); // the click that follows a drag must not open the editor
      if (e.type === "pointercancel") return draw(); finishDrag(d);
    };
    root.addEventListener("pointerup", endDrag); root.addEventListener("pointercancel", endDrag);
    root.addEventListener("click", e => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);

    // ---------- .ics export ----------
    const p2 = n => String(n).padStart(2, "0");
    const ymd = n => { const p = K.parts(n); return String(p.y).padStart(4, "0") + p2(p.m + 1) + p2(p.d); };
    const hmS = m => p2(Math.floor(m / 60)) + p2(m % 60) + "00";
    const utcStamp = ms => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const icsEsc = s => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const icsFold = line => { // a line is cut at 75 bytes and the rest goes on the next line, which starts with a space
      const enc = new TextEncoder(); if (enc.encode(line).length <= 75) return line;
      const out = []; let cur = "", bytes = 0;
      for (const ch of line) { const n = enc.encode(ch).length; if (bytes + n > 75) { out.push(cur); cur = " "; bytes = 1; } cur += ch; bytes += n; }
      out.push(cur); return out.join("\r\n");
    };
    const icsDur = mins => { const neg = mins < 0, a = Math.abs(mins), d = Math.floor(a / 1440), h = Math.floor(a % 1440 / 60), mi = a % 60; let s = (neg ? "-" : "") + "P" + (d ? d + "D" : ""); if (h || mi || !d) s += "T" + (h ? h + "H" : "") + (mi || (!h && !d) ? mi + "M" : ""); return s; };
    const buildIcs = () => {
      const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//VUS-OS//Calendar//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:VUS-OS Calendar"], stamp = utcStamp(Date.now()); let n = 0, skipped = 0;
      for (const e of EA) {
        if (K.parts(e.s).y > 9999 || K.parts(e.s + e.len + 1).y > 9999 || (e.rep && e.rep.until !== null && K.parts(e.rep.until).y > 9999)) { skipped++; continue; } // .ics only knows the years 1 to 9999
        const zp = e.tz ? ";TZID=" + e.tz : "", dt = (d, m) => ymd(d) + "T" + hmS(m), sm = e.time ? K.min(e.time) : 0;
        const V = ["BEGIN:VEVENT", "UID:" + (e.uid || e.id + "@vus-os"), "DTSTAMP:" + stamp, "SUMMARY:" + icsEsc(e.title)];
        if (e.notes) V.push("DESCRIPTION:" + icsEsc(e.notes));
        if (!e.time) V.push("DTSTART;VALUE=DATE:" + ymd(e.s), "DTEND;VALUE=DATE:" + ymd(e.s + e.len + 1));
        else { V.push("DTSTART" + zp + ":" + dt(e.s, sm)); if (e.end || e.len) V.push("DTEND" + zp + ":" + dt(e.s + e.len, K.min(e.end || e.time))); }
        if (e.rep) {
          const r = e.rep, R = ["FREQ=" + { d: "DAILY", w: "WEEKLY", m: "MONTHLY", y: "YEARLY" }[r.u]];
          if (r.n > 1) R.push("INTERVAL=" + r.n);
          if (r.u === "w" && r.wd.length) R.push("BYDAY=" + r.wd.map(d => ICS_DAYS[d]).join(","));
          if (r.nth) { if (r.u === "y") R.push("BYMONTH=" + (K.parts(e.s).m + 1)); R.push("BYDAY=" + r.nth + ICS_DAYS[r.nd]); }
          if (r.until !== null) R.push("UNTIL=" + (!e.time ? ymd(r.until) : e.tz ? utcStamp(K.zms(e.tz, r.until, 1439)) : ymd(r.until) + "T235959")); else if (r.count) R.push("COUNT=" + r.count);
          V.push("RRULE:" + R.join(";"));
        }
        if (e.skip.size) { const days = [...e.skip].sort((a, b) => a - b); V.push(e.time ? "EXDATE" + zp + ":" + days.map(d => dt(d, sm)).join(",") : "EXDATE;VALUE=DATE:" + days.map(ymd).join(",")); }
        if (e.done.size) V.push("X-VUS-DONE:" + [...e.done].sort((a, b) => a - b).map(ymd).join(","));
        if (e.links.length) V.push("URL:" + e.links[0].u); for (const l of e.links) V.push("X-VUS-LINK:" + icsEsc(JSON.stringify([l.u, l.t])));
        V.push("COLOR:" + e.color); if (e.cd) V.push("X-VUS-COUNTDOWN:1"); if (e.snd) V.push("X-VUS-SOUND:" + e.snd); if (e.bd) { V.push("CATEGORIES:Birthday"); V.push("X-VUS-BDAY:" + e.by); }
        for (const m of e.rem) V.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Reminder", "TRIGGER:" + icsDur(e.time ? -m : 540 - m), "END:VALARM");
        V.push("END:VEVENT"); L.push(...V); n++;
      }
      L.push("END:VCALENDAR");
      return { text: L.map(icsFold).join("\r\n") + "\r\n", n, skipped };
    };
    const download = (name, text, type) => { const a = document.createElement("a"), u = URL.createObjectURL(new Blob([text], { type })); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
    const doExport = () => { const r = buildIcs(); download("VUS-OS-Calendar-" + K.str(K.today()) + ".ics", r.text, "text/calendar"); showUndo(`Saved ${plural(r.n, "event")} to a .ics file.` + (r.skipped ? ` ${plural(r.skipped, "event")} in years after 9999 can't go in an .ics file.` : ""), null); };

    // ---------- .ics and .vcf import ----------
    const localZone = () => { try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return z && K.zoneOk(z) ? z : "UTC"; } catch { return "UTC"; } };
    const zoneFrom = n => { n = String(n || "").trim().replace(/^"|"$/g, ""); if (!n) return ""; if (K.zoneOk(n)) return ZONE_NEW[n] && K.zoneOk(ZONE_NEW[n]) ? ZONE_NEW[n] : n; if (WINZ[n]) return WINZ[n]; const parts = n.split("/"); for (const k of [2, 1]) { const z = parts.slice(-k).join("/"); if (parts.length >= k && z.includes("/") && K.zoneOk(z)) return z; } return ""; };
    const icsLines = text => { const out = []; for (const l of String(text).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split("\n")) { if ((l[0] === " " || l[0] === "\t") && out.length) out[out.length - 1] += l.slice(1); else out.push(l); } return out.filter(l => l.trim() !== ""); };
    const icsProp = line => { // "DTSTART;TZID=Europe/Paris:20261218T090000" -> { name, params, value }
      let qt = false, i = 0; for (; i < line.length; i++) { const c = line[i]; if (c === '"') qt = !qt; else if (c === ":" && !qt) break; }
      const head = line.slice(0, i), parts = head.split(";"), name = parts.shift().trim().toUpperCase().replace(/^.*\./, ""), params = {};
      for (const p of parts) { const k = p.indexOf("="); if (k > 0) params[p.slice(0, k).trim().toUpperCase()] = p.slice(k + 1).replace(/^"|"$/g, ""); }
      return { name, params, value: line.slice(i + 1) };
    };
    const icsUn = s => String(s).replace(/\\(.)/g, (m, c) => c === "n" || c === "N" ? "\n" : c);
    const icsDT = p => { // a date or date-time value -> { d (day number), m (minute or null), utc, tz }
      const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(String(p.value).trim()); if (!m) return null;
      const n = K.dn(`${m[1]}-${m[2]}-${m[3]}`); if (n === null) return null;
      if (m[4] === undefined) return { d: n, m: null, utc: false, tz: "" };
      if (+m[4] > 23 || +m[5] > 59) return null;
      return { d: n, m: +m[4] * 60 + +m[5], utc: !!m[7], tz: p.params.TZID || "" };
    };
    const icsDurMin = v => { const m = /^([+-])?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/i.exec(String(v).trim()); if (!m) return null; const t = (+m[2] || 0) * 10080 + (+m[3] || 0) * 1440 + (+m[4] || 0) * 60 + (+m[5] || 0) + Math.round((+m[6] || 0) / 60); return m[1] === "-" ? -t : t; };
    const zoneDay = (z, ms) => { const q = {}; for (const x of new Intl.DateTimeFormat("en-US", { timeZone: z, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(ms)) q[x.type] = +x.value; return K.from(q.year, q.month - 1, q.day); }; // the day it is in a zone at a moment
    const icsRule = (v, s, tz) => { // a repeat the Calendar can do, or false when the rule is too fancy for it. tz = the zone of the event ("" = the viewer's own)
      const o = {}; for (const kv of v.split(";")) { const i = kv.indexOf("="); if (i > 0) o[kv.slice(0, i).toUpperCase()] = kv.slice(i + 1); }
      const u = { DAILY: "d", WEEKLY: "w", MONTHLY: "m", YEARLY: "y" }[o.FREQ]; if (!u) return false;
      for (const k of Object.keys(o)) if (!["FREQ", "INTERVAL", "COUNT", "UNTIL", "BYDAY", "BYMONTHDAY", "BYMONTH", "WKST"].includes(k)) return false;
      const r = { n: Math.max(1, parseInt(o.INTERVAL, 10) || 1), u }, p = K.parts(s), days = o.BYDAY ? o.BYDAY.split(",") : [];
      if (o.COUNT) { const c = parseInt(o.COUNT, 10); if (c >= 1) r.count = c; }
      if (o.UNTIL && !r.count) {
        const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(o.UNTIL); let n = m ? K.dn(`${m[1]}-${m[2]}-${m[3]}`) : null;
        if (n !== null && m[7] && +m[1] >= 1000) { try { n = zoneDay(tz || localZone(), Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0))); } catch { /* keep the date part */ } } // an end time in UTC is the last day in the zone of the event
        if (n !== null) r.until = K.str(n);
      }
      if (u === "d") { if (o.BYDAY || o.BYMONTHDAY || o.BYMONTH) return false; }
      else if (u === "w") { if (o.BYMONTHDAY || o.BYMONTH || days.some(x => !/^(SU|MO|TU|WE|TH|FR|SA)$/.test(x))) return false; if (days.length) { const wd = [...new Set(days.map(x => ICS_DAYS.indexOf(x)))].sort(); if (!(wd.length === 1 && wd[0] === p.wd)) r.wd = wd; } }
      else {
        if (days.length > 1) return false;
        if (days.length === 1) { const m = /^(-?\d)(SU|MO|TU|WE|TH|FR|SA)$/.exec(days[0]); if (!m || o.BYMONTHDAY || ![1, 2, 3, 4, -1].includes(+m[1])) return false; r.nth = +m[1]; r.nd = ICS_DAYS.indexOf(m[2]); }
        else if (o.BYMONTHDAY && (o.BYMONTHDAY.includes(",") || +o.BYMONTHDAY !== p.d)) return false;
        if (o.BYMONTH && (u !== "y" || o.BYMONTH.includes(",") || +o.BYMONTH !== p.m + 1)) return false;
      }
      return r;
    };
    let seq = 0;
    const keyOf = r => [r.title, r.date, r.time || "", r.tz || ""].join("|");
    const ingestIcs = (text, res, have) => {
      const evs = []; let ev = null, al = null;
      for (const ln of icsLines(text)) {
        const u = ln.trim().toUpperCase();
        if (u === "BEGIN:VEVENT") { ev = { props: [], alarms: [] }; continue; }
        if (u === "END:VEVENT") { if (ev) evs.push(ev); ev = null; al = null; continue; }
        if (!ev) continue;
        if (u === "BEGIN:VALARM") { al = []; continue; }
        if (u === "END:VALARM") { if (al) ev.alarms.push(al); al = null; continue; }
        (al || ev.props).push(icsProp(ln));
      }
      const lz = localZone(), overrides = [], made = [];
      const msOf = p => p.utc ? p.d * 864e5 + p.m * 60000 : K.zms(zoneFrom(p.tz) || lz, p.d, p.m);
      for (const ev2 of evs) {
        const get = n => ev2.props.find(p => p.name === n), all = n => ev2.props.filter(p => p.name === n), val = n => { const p = get(n); return p ? p.value : ""; };
        if (val("STATUS").trim().toUpperCase() === "CANCELLED") { res.cancelled++; continue; }
        const ds = get("DTSTART"), st = ds && icsDT(ds); if (!st) { res.bad++; continue; }
        const uid = val("UID").trim(), rid = get("RECURRENCE-ID"), rr = get("RRULE"), ridT = rid && icsDT(rid);
        let tz = "", d = st.d, m = st.m;
        if (m !== null) {
          if (st.utc) { if (rr) tz = "UTC"; else { const t = new Date(d * 864e5 + m * 60000), L = { d: K.from(t.getFullYear(), t.getMonth(), t.getDate()), m: t.getHours() * 60 + t.getMinutes() }; d = L.d; m = L.m; } }
          else if (st.tz) { const z = zoneFrom(st.tz); if (z && z !== lz) tz = z; }
        }
        let len = 0, end = ""; const de = get("DTEND"), du = get("DURATION"), en = de && icsDT(de);
        if (m === null) { if (en && en.m === null) len = Math.min(36500, Math.max(0, en.d - st.d - 1)); else if (du) { const x = icsDurMin(du.value); if (x > 1440) len = Math.min(36500, Math.ceil(x / 1440) - 1); } }
        else { let dur = 0; if (en && en.m !== null) dur = Math.round((msOf(en) - msOf(st)) / 60000); else if (du) dur = icsDurMin(du.value) || 0; if (dur > 0) { const tot = m + dur; len = Math.min(36500, Math.floor(tot / 1440)); end = K.hm(tot % 1440); } }
        let rep = null; if (rr) { rep = icsRule(rr.value, d, tz); if (rep === false) { rep = null; res.unsup++; } }
        const skip = []; for (const x of all("EXDATE")) for (const v of x.value.split(",")) { const t = icsDT({ value: v, params: x.params }); if (t) skip.push(K.str(t.d)); }
        const rem = []; for (const al2 of ev2.alarms) { const tg = al2.find(p => p.name === "TRIGGER"); if (!tg || String(tg.params.VALUE || "").toUpperCase() === "DATE-TIME") continue; const x = icsDurMin(tg.value); if (x === null) continue; const r = m === null ? 540 - x : -x; if (r >= 0 && r <= 5256000) rem.push(r); }
        let notes = icsUn(val("DESCRIPTION")); const where = icsUn(val("LOCATION")).trim(); if (where) notes = "Where: " + where + (notes ? "\n" + notes : "");
        const lks = []; const addLink = (u, t) => { u = String(u).trim(); if (K.url.test(u) && !lks.some(l => l.u === u)) lks.push({ u, t: t || "" }); };
        for (const x of all("X-VUS-LINK")) { try { const a = JSON.parse(icsUn(x.value)); if (Array.isArray(a)) addLink(a[0], a[1]); } catch { /* not ours */ } }
        if (val("URL")) addLink(val("URL")); for (const x of all("ATTACH")) if (/^https?:/i.test(x.value)) addLink(x.value);
        const col = val("X-VUS-COLOR").toLowerCase() || val("COLOR").toLowerCase(), done = []; for (const v of val("X-VUS-DONE").split(",")) { const t = icsDT({ value: v.trim(), params: {} }); if (t) done.push(K.str(t.d)); }
        const bdy = val("X-VUS-BDAY") !== "" ? Math.floor(+val("X-VUS-BDAY")) : null, isBd = bdy !== null || /birthday/i.test(val("CATEGORIES"));
        const r = { id: newId() + (seq++).toString(36), title: icsUn(val("SUMMARY")).trim(), date: K.str(d), color: K.colors.includes(col) ? col : "blue", rem: [...new Set(rem)].sort((a, b) => a - b), made: Date.now() };
        if (notes) r.notes = notes; if (m !== null) { r.time = K.hm(m); if (end) r.end = end; } if (len) r.len = len; if (tz) r.tz = tz; if (rep) r.rep = rep; if (skip.length) r.skip = skip; if (done.length) r.done = done; if (lks.length) r.links = lks;
        if (val("X-VUS-COUNTDOWN") === "1") r.cd = true; const sn = val("X-VUS-SOUND"); if (sn === "off" || K.sounds.includes(sn)) r.snd = sn; if (isBd) { r.bd = true; if (bdy >= 1 && bdy <= K.maxYear) r.by = bdy; }
        const rec = ridT ? K.str(ridT.d) : ""; if (uid) r.uid = rec ? uid + "#" + rec : uid;
        if ((r.uid && have.uids.has(r.uid)) || have.keys.has(keyOf(r))) { res.dup++; continue; }
        if (r.uid) have.uids.add(r.uid); have.keys.add(keyOf(r)); res.added.push(r); made.push(r);
        if (rec && uid) overrides.push({ uid, day: rec });
      }
      for (const o of overrides) { const mst = made.find(x => x.uid === o.uid && x.rep); if (mst) mst.skip = [...(mst.skip || []), o.day]; } // a changed single day of a repeating event: the original day is left out
    };
    const ingestVcf = (text, res, have) => {
      let card = null;
      const finish = c => {
        const name = (c.fn || c.n || "").trim(); if (!name || !c.bday) return;
        const m = /^(?:(\d{4})-?(\d{2})-?(\d{2})|--(\d{2})-?(\d{2}))/.exec(c.bday); if (!m) return;
        const yr = m[1] ? +m[1] : 0, mo = +(m[2] || m[4]), dy = +(m[3] || m[5]), known = yr >= 1 && yr !== 1604; // 1604 is the "year not known" some address books write
        let date = null; if (known) date = K.dn(`${String(yr).padStart(4, "0")}-${p2(mo)}-${p2(dy)}`); else { const y0 = K.parts(K.today()).y; for (const y of [y0, 2024]) { date = K.dn(`${String(y).padStart(4, "0")}-${p2(mo)}-${p2(dy)}`); if (date !== null) break; } }
        if (date === null) { res.bad++; return; }
        const r = { id: newId() + (seq++).toString(36), title: name + "'s birthday", date: K.str(date), color: "pink", rem: [0], bd: true, rep: { n: 1, u: "y" }, uid: "vcf:" + name + "|" + p2(mo) + "-" + p2(dy), made: Date.now() }; if (known) r.by = yr;
        if (have.uids.has(r.uid)) { res.dup++; return; } have.uids.add(r.uid); res.added.push(r); res.cards++;
      };
      for (const ln of icsLines(text)) {
        const u = ln.trim().toUpperCase();
        if (u === "BEGIN:VCARD") { card = {}; continue; } if (u === "END:VCARD") { if (card) finish(card); card = null; continue; } if (!card) continue;
        const p = icsProp(ln);
        if (p.name === "FN") card.fn = icsUn(p.value); else if (p.name === "N" && !card.n) { const [f, g] = p.value.split(";"); card.n = [g, f].filter(Boolean).map(icsUn).join(" "); } else if (p.name === "BDAY" && !card.bday) card.bday = p.value.trim();
      }
    };
    const importFiles = async files => {
      const res = { added: [], dup: 0, unsup: 0, cancelled: 0, bad: 0, cards: 0 }, have = { uids: new Set(EA.map(e => e.uid || e.id + "@vus-os")), keys: new Set(EA.map(e => [e.title, e.date, e.time, e.tz].join("|"))) };
      for (const f of files) { let text = ""; try { text = await f.text(); } catch { res.bad++; continue; } if (/BEGIN:VCARD/i.test(text) && !/BEGIN:VEVENT/i.test(text)) ingestVcf(text, res, have); else ingestIcs(text, res, have); }
      const bits = []; if (res.dup) bits.push(plural(res.dup, "was", "were") + " already here"); if (res.unsup) bits.push(plural(res.unsup, "repeat") + " too fancy, added as one day"); if (res.cancelled) bits.push(res.cancelled + " cancelled skipped"); if (res.bad) bits.push(res.bad + " could not be read");
      if (!res.added.length) return showUndo("Nothing new to import" + (bits.length ? " (" + bits.join(", ") + ")" : ". Is it an .ics or .vcf file?") + ".", null);
      const before = raw(); put([...before, ...res.added]); draw();
      showUndo(`Imported ${res.cards ? plural(res.cards, "birthday") : plural(res.added.length, "event")}` + (bits.length ? " (" + bits.join(", ") + ")" : "") + ".", before);
    };

    // ---------- clicks, keys, drag ----------
    const syncPrefs = () => { const g = n => prefsBox.querySelector(`[name=${n}]`); g("pf").checked = pr.first === 1; g("pw").checked = pr.wk; g("ph").checked = pr.hol; g("pd").checked = pr.hd; g("ps").value = pr.snd; g("pv").value = pr.vol; };
    const syncFilt = () => { filtBox.querySelectorAll("[data-hc]").forEach(c => { c.checked = !pr.hc.includes(c.dataset.hc); }); };
    root.addEventListener("click", e => {
      const t = e.target;
      if (!t.closest(".pop") && !t.closest("[data-a=jump]") && !t.closest("[data-a=prefs]") && !t.closest("[data-a=filt]")) shut();
      if (t.classList && t.classList.contains("dk")) { return toggleDone(t.dataset.id, +t.dataset.o, t.checked); } // the Done box
      const lnk = t.closest("a"); if (lnk && !lnk.closest(".ed")) { if (lnk.dataset.file !== undefined) { e.preventDefault(); openFile(lnk.dataset.file); } return; } // a link or file of an event does not open the editor
      const gp = t.closest("[data-go]"); if (gp) return go(+gp.dataset.go, view === "year" ? "month" : undefined);
      const b = t.closest("button");
      if (b && b.dataset.v) { q = ""; qBox.value = ""; return go(sel, b.dataset.v); }
      if (b && b.dataset.col) { edBox._color = b.dataset.col; edBox.querySelectorAll("[data-col]").forEach(x => x.classList.toggle("on", x === b)); return; }
      if (b && b.dataset.a) {
        const a = b.dataset.a, p = K.parts(sel);
        if (a === "prev") return move(-1);
        if (a === "next") return move(1);
        if (a === "today") { shut(); return go(K.today()); }
        if (a === "jump") { jump.querySelector("[name=jm]").value = p.m; jump.querySelector("[name=jy]").value = p.y; const o = jump.hidden; shut(); jump.hidden = !o; return; }
        if (a === "go") { const y = Math.floor(+jump.querySelector("[name=jy]").value); if (!(y >= 1 && y <= K.maxYear)) { jump.querySelector("[name=jy]").focus(); return; } jump.hidden = true; return go(addMonths(K.from(y, +jump.querySelector("[name=jm]").value, 1), 0) + Math.min(p.d - 1, 27)); }
        if (a === "prefs") { syncPrefs(); const o = prefsBox.hidden; shut(); prefsBox.hidden = !o; return; }
        if (a === "filt") { syncFilt(); const o = filtBox.hidden; shut(); filtBox.hidden = !o; return; }
        if (a === "fall") { pr.hc = []; savePrefs(); syncFilt(); return draw(); }
        if (a === "stest") { const ok = K.chime(prefsBox.querySelector("[name=ps]").value === "off" ? "chime" : prefsBox.querySelector("[name=ps]").value, +prefsBox.querySelector("[name=pv]").value); if (!ok) showUndo("This browser can't play sounds here.", null); return; }
        if (a === "stest2") { const s = edBox.querySelector("[name=sn]").value; K.chime(s && s !== "off" ? s : pr.snd !== "off" ? pr.snd : "chime", pr.vol); return; }
        if (a === "imp") { shut(); impBox.value = ""; return impBox.click(); }
        if (a === "exp") { shut(); return doExport(); }
        if (a === "okmsg") { clearTimeout(undoT); undoBox.hidden = true; return; }
        if (a === "new") return openEd({ date: sel });
        if (a === "more") { agendaN += 60; return draw(); }
        if (a === "undo") { clearTimeout(undoT); undoBox.hidden = true; os.storage.set("events", undoBox._before); return draw(); }
        if (a === "save") return saveEd();
        if (a === "cancel") return closeEd();
        if (a === "radd") { b.insertAdjacentHTML("beforebegin", remRow(10)); return; }
        if (a === "rdel") { b.closest(".rr").remove(); return; }
        if (a === "ladd") { edBox.querySelector(".lns").insertAdjacentHTML("beforeend", lnRow("", "")); const r = edBox.querySelectorAll(".lnr .lu"); r[r.length - 1].focus(); return; }
        if (a === "ldel") { b.closest(".lnr").remove(); return; }
        if (a === "fadd") {
          const pk = edBox.querySelector(".fpick"), fl = sysFiles().filter(f => !edBox._files.some(x => x.id === f.id)); pk.hidden = false;
          pk.innerHTML = fl.length ? `<select class="fsel">${fl.map(f => `<option value="${esc(f.id)}">${esc(f.path)}</option>`).join("")}</select><button type="button" data-a="fok">Attach</button><button type="button" data-a="fcx">Cancel</button>` : '<span class="dim">There are no more files in VUS-OS to attach.</span> <button type="button" data-a="fcx">OK</button>'; return;
        }
        if (a === "fok") { const s = edBox.querySelector(".fsel"), f = s && sysFiles().find(x => x.id === s.value); if (f && !edBox._files.some(x => x.id === f.id)) { edBox._files.push({ id: f.id, name: f.name }); fileRows(); } edBox.querySelector(".fpick").hidden = true; return; }
        if (a === "fcx") { edBox.querySelector(".fpick").hidden = true; return; }
        if (a === "fdel") { edBox._files.splice(+b.dataset.i, 1); fileRows(); return; }
        if (a === "copy") return openEd({ id: edBox._id, copy: true });
        if (a === "del") { if (!edBox.querySelector("[name=rep]").value || edBox.querySelector("[name=rep]").value === "none") { const id = edBox._id; closeEd(); return remove(id); } edBox.querySelector(".dc").hidden = false; return; }
        if (a === "delone") { const id = edBox._id, o = edBox._occ; closeEd(); return remove(id, o); }
        if (a === "delall") { const id = edBox._id; closeEd(); return remove(id); }
        if (a === "delno") { edBox.querySelector(".dc").hidden = true; return; }
        if (a === "mvall" || a === "mv1") { const d = edBox._mv; closeEd(); return d ? applyMove(d, a === "mvall" ? "all" : "one") : draw(); }
        if (a === "mvno") { closeEd(); return draw(); }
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
      if (t === impBox) { const fl = [...impBox.files]; impBox.value = ""; if (fl.length) importFiles(fl); return; }
      if (filtBox.contains(t) && t.dataset.hc) { pr.hc = [...filtBox.querySelectorAll("[data-hc]")].filter(c => !c.checked).map(c => c.dataset.hc); savePrefs(); return draw(); }
      if (prefsBox.contains(t)) {
        const g = n => prefsBox.querySelector(`[name=${n}]`);
        pr.first = g("pf").checked ? 1 : 0; pr.wk = g("pw").checked; pr.hol = g("ph").checked; pr.hd = g("pd").checked; pr.snd = g("ps").value; pr.vol = Math.max(0, Math.min(100, +g("pv").value || 0));
        if (!K.sounds.includes(pr.snd)) pr.snd = "off"; savePrefs(); if (t.name === "ps" && pr.snd !== "off") K.chime(pr.snd, pr.vol); draw();
      }
    });
    qBox.addEventListener("input", () => { q = qBox.value.trim(); draw(); });
    root.addEventListener("input", e => { if (e.target.classList.contains("qa") || !edBox.contains(e.target)) return; if (["ad", "rep", "ru", "ends", "nb", "tz", "st", "d", "bd", "rk"].includes(e.target.name)) syncEd(); });
    root.addEventListener("keydown", e => {
      const t = e.target, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if (e.key === "Escape") { if (!edBox.hidden) { closeEd(); e.preventDefault(); return; } if (!jump.hidden || !prefsBox.hidden || !filtBox.hidden) { shut(); return; } if (q) { q = ""; qBox.value = ""; draw(); } return; }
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
    // dragging a one-day event to another day in the month view
    root.addEventListener("dragstart", e => { const c = e.target.closest && e.target.closest(".ch[draggable]"); if (c) { e.dataTransfer.setData("text/plain", c.dataset.e); e.dataTransfer.effectAllowed = "move"; } });
    root.addEventListener("dragover", e => { if (e.target.closest && e.target.closest(".cd")) e.preventDefault(); });
    root.addEventListener("drop", e => {
      const cd = e.target.closest && e.target.closest(".cd"), id = e.dataTransfer.getData("text/plain"); if (!cd || !id) return; e.preventDefault();
      const before = raw(), list = before.map(r => r), i = list.findIndex(r => r && r.id === id); if (i < 0) return;
      const to = K.str(+cd.dataset.d); if (list[i].date === to) return;
      const r = { ...list[i] }; moveDone(r, to); r.date = to; r.made = Date.now(); list[i] = r; put(list); sel = +cd.dataset.d; showUndo(`Moved “${r.title || "(no title)"}” to ${D(sel, { month: "short", day: "numeric", year: "numeric" })}.`, before); draw();
    });
    // a reminder that was clicked asks this window to show its day
    const gotoDay = () => { if (!root.isConnected) { window.removeEventListener("cal-goto", gotoDay); return; } const g = os.storage.get("goto", null); if (typeof g === "string") { os.storage.set("goto", null); const n = K.dn(g); if (n !== null) { q = ""; qBox.value = ""; closeEd(); go(n); } } };
    window.addEventListener("cal-goto", gotoDay);
    new ResizeObserver(() => cal.classList.toggle("narrow", cal.clientWidth < 700)).observe(cal);
    gotoDay(); draw();
  }
};
