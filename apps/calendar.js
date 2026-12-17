// VUS-OS native app: Calendar (month view, holidays, your birthday, your own events).
// Reminders are shown by index.html (calRemind), so they work while this window is closed.
// Contract: export default { open(root, os) }. os.day(date) gives { holidays: [], birthday: bool }.

const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const noon = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };

export default {
  open(root, os) {
    let sel = noon();
    // the saved list can come from a backup file, so anything that is not a proper event is left out (the next save drops it for good)
    const events = () => {
      const v = os.storage.get("events", []);
      return (Array.isArray(v) ? v : []).filter(e => e && typeof e === "object" && typeof e.id === "string" && e.id && typeof e.title === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date))
        .map(e => ({ ...e, time: /^\d{2}:\d{2}$/.test(e.time) ? e.time : "" }));
    };
    root.innerHTML = `<style>
.cal{height:100%;overflow:auto;padding:10px;box-sizing:border-box;background:var(--el);color:var(--fg);font:13px 'Segoe UI',system-ui,sans-serif}
.cal button,.cal input{font:inherit;color:var(--fg);background:rgba(128,128,128,.12);border:1px solid var(--bd);padding:5px 8px}
.cal-h,.cal-f,.cal-e{display:flex;gap:6px;align-items:center;margin:5px 0}.cal-h b{flex:1;font-size:16px}
.cal-g{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin:8px 0;text-align:center}
.cal .cal-g button{height:36px;padding:0;background:transparent;cursor:pointer}
.cal .cal-g .out{opacity:.4}.cal .cal-g .hol{color:#e0a800}.cal .cal-g .today{font-weight:700;background:rgba(128,128,128,.3)}.cal .cal-g .on{border-color:var(--ac);outline:1px solid var(--ac)}
.cal-g i{display:block;height:6px;line-height:4px;font-style:normal;color:var(--ac)}
.cal-f input[name=t]{flex:1;min-width:0}.cal-e span{flex:1}
</style><div class="cal"></div>`;
    const box = root.querySelector(".cal");
    const draw = () => {
      const y = sel.getFullYear(), m = sel.getMonth(), ev = events(), today = ymd(new Date()), cur = ymd(sel);
      const first = new Date(y, m, 1, 12).getDay();
      let cells = [..."SMTWTFS"].map(d => `<b>${d}</b>`).join("");
      for (let i = 0; i < 42; i++) {
        const d = new Date(y, m, 1 - first + i, 12), k = ymd(d), x = os.day(d);
        cells += `<button data-d="${k}" class="${d.getMonth() !== m ? "out " : ""}${x.holidays.length || x.birthday ? "hol " : ""}${k === today ? "today " : ""}${k === cur ? "on" : ""}">${d.getDate()}<i>${ev.some(e => e.date === k) ? "•" : ""}</i></button>`;
      }
      const x = os.day(sel), list = ev.filter(e => e.date === cur).sort((a, b) => a.time.localeCompare(b.time));
      box.innerHTML = `<div class="cal-h"><b>${sel.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</b><button data-a="prev">‹</button><button data-a="today">Today</button><button data-a="next">›</button></div><div class="cal-g">${cells}</div><b>${sel.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</b>` +
        [...(x.birthday ? ["Happy birthday!"] : []), ...x.holidays].map(h => `<div class="cal-e">${esc(h)}</div>`).join("") +
        list.map(e => `<div class="cal-e"><span>${esc(e.time || "All day")} · ${esc(e.title)}</span><button data-del="${esc(e.id)}">Delete</button></div>`).join("") +
        `<div class="cal-f"><input name="t" maxlength="100" placeholder="New event"><input name="h" type="time"><button data-a="add">Add</button></div><small>Reminders show while VUS-OS is open. A timed event still rings up to 30 minutes late, and an event with no time reminds at 9:00.</small>`;
    };
    const add = () => {
      const title = box.querySelector("[name=t]").value.trim();
      if (!title) return;
      os.storage.set("events", [...events(), { id: Date.now().toString(36), date: ymd(sel), time: box.querySelector("[name=h]").value, title }]);
      draw();
    };
    box.onclick = e => {
      const b = e.target.closest("button");
      if (!b) return;
      const { a, d, del } = b.dataset;
      if (a === "add") return add();
      if (a === "today") sel = noon();
      else if (a) sel = new Date(sel.getFullYear(), sel.getMonth() + (a === "next" ? 1 : -1), 1, 12);
      else if (d) sel = new Date(d + "T12:00");
      else if (del) os.storage.set("events", events().filter(x => x.id !== del));
      draw();
    };
    box.onkeydown = e => { if (e.key === "Enter" && e.target.name) add(); };
    draw();
  }
};
