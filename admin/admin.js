// Front-end preview only. Before launch, put this folder behind a real sign-in
// and check permissions on the server for every action below.
(() => {
  const { sellers, pages, sales, payouts, reports } = window.SAMPLE;
  const site = window.SITE;
  const view = document.getElementById("view");
  const dialog = document.getElementById("dialog");
  const toastBox = document.getElementById("toast");
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const money = (n) => new Intl.NumberFormat(site.locale, {
    style: "currency", currency: site.currency, maximumFractionDigits: 2, minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  }).format(n);
  const round = (n) => Math.round(n * 100) / 100;
  const day = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const total = (list, f) => round(list.reduce((n, x) => n + f(x), 0));
  const seller = (id) => sellers.find((s) => s.id === id);
  const page = (id) => pages.find((p) => p.id === id);
  const kindName = { course: "Course", session: "1:1 session", telegram: "Telegram channel", file: "File", webinar: "Webinar" };

  const states = {
    active: ["done", "Active"], waiting: ["wait", "Waiting"], paused: ["stop", "Paused"],
    live: ["done", "Live"], down: ["stop", "Taken down"],
    paid: ["done", "Paid"], asked: ["wait", "Refund asked"], refunded: ["stop", "Refunded"],
    held: ["stop", "On hold"],
  };
  const state = (s) => `<span class="state ${states[s][0]}">${states[s][1]}</span>`;
  const button = (act, id, label, plain) => `<button type="button" class="button small${plain ? " plain" : ""}" data-act="${act}" data-id="${id}">${label}</button>`;

  // Money. A payout is what buyers paid in its period, minus fees and earlier refunds.
  const net = (s) => s.amount - s.fee;
  const inPeriod = (p) => sales.filter((s) => s.sellerId === p.sellerId && s.day <= p.from && s.day >= p.to);
  const owed = (p) => p.status === "paid" ? p.amount
    : round(total(inPeriod(p).filter((s) => s.status === "paid"), net) - total(sales.filter((s) => s.sellerId === p.sellerId && s.clawback), net));
  payouts.filter((p) => p.status === "paid").forEach((p) => (p.amount = total(inPeriod(p).filter((s) => s.status === "paid"), net)));

  const waiting = {
    sales: () => sales.filter((s) => s.status === "asked").length,
    sellers: () => sellers.filter((s) => s.status === "waiting").length,
    payouts: () => payouts.filter((p) => p.status === "waiting").length,
    reports: () => reports.filter((r) => r.status === "open").length,
  };
  const filters = {};
  const filter = (name) => (filters[name] ??= { q: "", status: "all", shown: 25 });

  // Tables
  const cell = (label, html, cls = "") => `<td data-label="${label}" class="${cls}">${html}</td>`;
  const who = (s, sub) => `<div class="who"><img src="${s.photo}" alt=""><div><button type="button" class="link" data-act="seller" data-id="${s.id}">${esc(s.name)}</button><small>${esc(sub)}</small></div></div>`;
  const tables = {
    sales: {
      search: "Search buyer, page or number", statuses: ["paid", "asked", "refunded"], heads: ["Page", "Buyer", "Date", "Paid", "Fee", "Status", ""], nums: [3, 4],
      rows: () => [...sales].reverse(),
      text: (s) => `${s.id} ${s.buyer} ${page(s.pageId).title} ${seller(s.sellerId).name}`,
      row: (s) => cell("Page", `<div>${esc(page(s.pageId).title)}<small>Sale ${s.id}, ${esc(seller(s.sellerId).name)}</small></div>`, "lead")
        + cell("Buyer", esc(s.buyer)) + cell("Date", day(s.date)) + cell("Paid", money(s.amount), "num") + cell("Fee", money(s.fee), "num")
        + cell("Status", state(s.status)) + cell("", s.status === "refunded" ? "" : button("refund", s.id, "Refund", s.status !== "asked"), "act"),
    },
    sellers: {
      search: "Search name or craft", statuses: ["active", "waiting", "paused"], heads: ["Seller", "Joined", "Pages", "Sales, 30 days", "Status", ""], nums: [2, 3],
      rows: () => sellers, text: (s) => `${s.name} ${s.craft} ${s.email}`,
      row: (s) => cell("Seller", who(s, s.craft), "lead") + cell("Joined", day(s.joined)) + cell("Pages", pages.filter((p) => p.sellerId === s.id).length, "num")
        + cell("Sales, 30 days", money(total(sales.filter((x) => x.sellerId === s.id && x.status !== "refunded"), (x) => x.amount)), "num")
        + cell("Status", state(s.status))
        + cell("", s.status === "waiting" ? button("approve", s.id, "Approve") : s.status === "active" ? button("pause", s.id, "Pause", true) : button("resume", s.id, "Resume", true), "act"),
    },
    pages: {
      search: "Search page or seller", statuses: ["live", "down"], heads: ["Page", "Type", "Price", "Sold", "Status", ""], nums: [2, 3],
      rows: () => pages, text: (p) => `${p.title} ${seller(p.sellerId).name} ${kindName[p.kind]}`,
      row: (p) => cell("Page", `<div>${esc(p.title)}<small>${esc(seller(p.sellerId).name)}</small></div>`, "lead") + cell("Type", kindName[p.kind]) + cell("Price", money(p.price), "num")
        + cell("Sold", sales.filter((s) => s.pageId === p.id && s.status !== "refunded").length, "num") + cell("Status", state(p.status))
        + cell("", p.status === "live" ? button("take-down", p.id, "Take down", true) : seller(p.sellerId).status === "active" ? button("restore", p.id, "Put back", true) : "", "act"),
    },
    payouts: {
      search: "Search seller", statuses: ["waiting", "held", "paid"], heads: ["Seller", "Sales from", "Amount", "Status", ""], nums: [2],
      rows: () => [...payouts].sort((a, b) => (a.status === "paid") - (b.status === "paid")), text: (p) => `${p.id} ${seller(p.sellerId).name}`,
      row: (p) => {
        const list = inPeriod(p);
        const span = list.length ? `${day(list[0].date)} to ${day(list.at(-1).date)}` : "No sales";
        return cell("Seller", who(seller(p.sellerId), `Payout ${p.id}`), "lead") + cell("Sales from", span) + cell("Amount", money(owed(p)), "num")
          + cell("Status", p.status === "paid" ? `${state("paid")}<small>${day(p.sent)}</small>` : state(p.status))
          + cell("", p.status === "paid" ? "" : `<span class="row">${owed(p) > 0 ? button("pay", p.id, "Mark as paid") : ""}${p.status === "waiting" ? button("hold", p.id, "Hold", true) : button("release", p.id, "Release", true)}</span>`, "act");
      },
    },
  };
  const matching = (name) => {
    const t = tables[name], f = filter(name), q = f.q.trim().toLowerCase();
    return t.rows().filter((r) => (f.status === "all" || r.status === f.status) && t.text(r).toLowerCase().includes(q));
  };
  const drawRows = (name) => {
    const t = tables[name], f = filter(name), rows = matching(name);
    view.querySelector(".grid").innerHTML = rows.length
      ? `<table><thead><tr>${t.heads.map((h, i) => `<th scope="col"${t.nums.includes(i) ? ' class="num"' : ""}>${h || '<span class="unseen">Action</span>'}</th>`).join("")}</tr></thead>
         <tbody>${rows.slice(0, f.shown).map((r) => `<tr>${t.row(r)}</tr>`).join("")}</tbody></table>
         ${rows.length > f.shown ? `<p class="more"><button type="button" class="link" data-act="more">Show 25 more of ${rows.length}</button></p>` : ""}`
      : `<p class="empty">Nothing matches. Clear the search or choose another status.</p>`;
  };
  const tableView = (name, title, extra = "") => {
    const t = tables[name], f = filter(name);
    view.innerHTML = `<div class="head"><h1>${title}</h1></div>
      <div class="tools"><label>Search<input type="search" id="q" placeholder="${t.search}" value="${esc(f.q)}"></label>
      <label>Status<select id="status"><option value="all">All</option>${t.statuses.map((s) => `<option value="${s}"${s === f.status ? " selected" : ""}>${states[s][1]}</option>`).join("")}</select></label>${extra}</div>
      <div class="grid"></div>`;
    drawRows(name);
  };

  // Daily chart
  let measure = "amount", asTable = false;
  const days = () => Array.from({ length: 30 }, (_, i) => {
    const list = sales.filter((s) => s.day === 29 - i && s.status !== "refunded");
    const date = new Date(); date.setDate(date.getDate() - 29 + i);
    return { date, count: list.length, value: total(list, (s) => s[measure]) };
  });
  const chart = () => {
    const data = days();
    if (asTable) return `<div class="chart-table" tabindex="0" role="region" aria-label="Daily figures"><table><thead><tr><th scope="col">Day</th><th scope="col" class="num">Sales</th><th scope="col" class="num">Amount</th></tr></thead><tbody>${[...data].reverse().map((d) => `<tr><td>${day(d.date)}</td><td class="num">${d.count}</td><td class="num">${money(d.value)}</td></tr>`).join("")}</tbody></table></div>`;
    const max = Math.max(...data.map((d) => d.value), 1);
    const unit = 10 ** Math.floor(Math.log10(max / 2));
    const step = [1, 2, 2.5, 5, 10].map((n) => n * unit).find((n) => n * 3 >= max) || max / 2;
    const W = Math.max(300, (view.querySelector(".chart")?.clientWidth || 640)), H = 250, left = 66, base = 218, top = 12;
    const y = (v) => base - (v / (step * 3)) * (base - top), slot = (W - left) / 30, bar = Math.min(slot - 3, 18);
    const grid = [0, 1, 2, 3].map((n) => `<line x1="${left}" x2="${W}" y1="${y(n * step)}" y2="${y(n * step)}"/><text x="${left - 10}" y="${y(n * step) + 5}" text-anchor="end">${money(n * step)}</text>`).join("");
    const bars = data.map((d, i) => {
      const x = left + i * slot + (slot - bar) / 2, h = base - y(d.value), r = Math.min(4, h, bar / 2);
      return `<g data-tip="${esc(day(d.date))}|${esc(money(d.value))}|${d.count}" data-x="${x + bar / 2}"><rect x="${left + i * slot}" y="${top}" width="${slot}" height="${base - top}" fill="transparent"/>${h > 0 ? `<path class="bar" d="M${x} ${base}V${base - h + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${base}z"/>` : ""}</g>`;
    }).join("");
    const labels = [0, 7, 14, 21, 29].map((i) => `<text x="${left + i * slot + slot / 2}" y="${H - 8}" text-anchor="${i === 29 ? "end" : i ? "middle" : "start"}">${day(data[i].date)}</text>`).join("");
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart of the last 30 days. The table has every figure.">${grid}${bars}${labels}</svg><div class="tip" hidden></div>`;
  };
  const drawChart = () => (view.querySelector(".chart").innerHTML = chart());

  const plural = (n, one, many) => (n === 1 ? one : many);
  const views = {
    today() {
      const good = sales.filter((s) => s.status !== "refunded");
      const due = payouts.filter((p) => p.status !== "paid");
      const todo = [
        ["payouts", waiting.payouts(), (n) => plural(n, "payout to send", "payouts to send")],
        ["sales", waiting.sales(), (n) => plural(n, "refund to decide", "refunds to decide")],
        ["reports", waiting.reports(), (n) => plural(n, "reported page to check", "reported pages to check")],
        ["sellers", waiting.sellers(), (n) => plural(n, "new seller to approve", "new sellers to approve")],
      ].filter(([, n]) => n);
      view.innerHTML = `<div class="head"><div><h1>Today</h1><p>${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p></div></div>
        <dl class="sums"><div><dt>Buyers paid, last 30 days</dt><dd>${money(total(good, (s) => s.amount))}</dd></div><div><dt>Your fees, last 30 days</dt><dd>${money(total(good, (s) => s.fee))}</dd></div><div><dt>Owed to sellers</dt><dd>${money(total(due, owed))}</dd></div></dl>
        <div class="today"><section class="sheet"><div class="head"><h2>Day by day</h2><div class="row"><div class="switch" role="group" aria-label="Measure"><button type="button" data-act="measure" data-id="amount" aria-pressed="${measure === "amount"}">Sales</button><button type="button" data-act="measure" data-id="fee" aria-pressed="${measure === "fee"}">Fees</button></div><button type="button" class="link" data-act="as-table">${asTable ? "Show chart" : "Show table"}</button></div></div><div class="chart"></div></section>
        <section class="sheet todo"><h2>Needs you</h2>${todo.length ? todo.map(([to, n, label]) => `<a href="#${to}" data-act="open-waiting" data-id="${to}"><b>${n}</b><span>${label(n)}</span></a>`).join("") : "<p>Nothing is waiting. New requests appear here.</p>"}</section></div>`;
      drawChart();
    },
    sales: () => tableView("sales", "Sales", `<button type="button" class="button plain push" data-act="export">Download as CSV</button>`),
    sellers: () => tableView("sellers", "Sellers"),
    pages: () => tableView("pages", "Pages"),
    payouts: () => tableView("payouts", "Payouts"),
    reports() {
      const list = [...reports].sort((a, b) => (a.status === "closed") - (b.status === "closed"));
      view.innerHTML = `<div class="head"><h1>Reports</h1></div>${list.map((r) => {
        const p = page(r.pageId);
        return `<article class="sheet report"><div><h2>${esc(r.reason)}</h2><blockquote>“${esc(r.detail)}”</blockquote><p>${esc(p.title)}, by ${esc(seller(p.sellerId).name)}. Reported ${day(r.date)}.</p></div>
          <div class="row">${r.status === "open" ? (p.status === "live" ? button("report-down", r.id, "Take page down") : button("report-keep-down", r.id, "Keep it down")) + button("report-close", r.id, "No action needed", true) : `<span class="state done">${esc(r.outcome)}</span>`}</div></article>`;
      }).join("")}`;
    },
    settings() {
      view.innerHTML = `<div class="head"><div><h1>Settings</h1><p>Download the file and replace <b>js/config.js</b> to update the website.</p></div></div>
        <form class="sheet settings" id="settings"><label>Brand name<input name="brand" required maxlength="40" value="${esc(site.brand)}"></label><label>Contact email<input name="email" type="email" required value="${esc(site.email)}"></label><label>Fee on each sale, %<input name="fee" type="number" min="0" max="50" step="0.1" required value="${site.feePercent}"></label><button class="button" type="submit">Download config.js</button></form>`;
    },
  };
  const names = { today: "Today", sales: "Sales", sellers: "Sellers", pages: "Pages", payouts: "Payouts", reports: "Reports", settings: "Settings" };
  const route = () => (Object.hasOwn(views, location.hash.slice(1)) ? location.hash.slice(1) : "today");
  const draw = () => {
    const now = route();
    document.getElementById("nav").innerHTML = Object.entries(names).map(([key, label]) => {
      const n = waiting[key]?.();
      return `<a href="#${key}"${key === now ? ' aria-current="page"' : ""}>${label}${n ? `<b>${n}<span class="unseen"> waiting</span></b>` : ""}</a>`;
    }).join("");
    document.title = `${names[now]} | ${site.brand} admin`;
    views[now]();
  };

  let toastTimer;
  const toast = (text) => {
    toastBox.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastBox.textContent = ""), 4000);
  };
  const ask = (title, body, yes, then) => {
    dialog.innerHTML = `<h2 id="dialog-title">${esc(title)}</h2><p>${esc(body)}</p><div class="row"><button type="button" class="button" id="yes">${esc(yes)}</button><button type="button" class="button plain" data-close>Cancel</button></div>`;
    dialog.querySelector("#yes").onclick = () => { dialog.close(); toast(then()); draw(); view.focus({ preventScroll: true }); };
    dialog.showModal();
  };
  const download = (name, text, type) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const takeDown = (p) => { p.status = "down"; };

  const actions = {
    more: () => { filter(route()).shown += 25; drawRows(route()); },
    measure: (id) => { measure = id; draw(); view.querySelector(`[data-act="measure"][data-id="${id}"]`).focus(); },
    "as-table": () => { asTable = !asTable; draw(); view.querySelector('[data-act="as-table"]').focus(); },
    "open-waiting": (id) => { if (tables[id]) Object.assign(filter(id), { q: "", status: id === "sales" ? "asked" : "waiting" }); },
    refund: (id) => {
      const s = sales.find((x) => x.id === id);
      ask(`Refund ${money(s.amount)} to ${s.buyer}?`, `${s.reason ? `They said: “${s.reason}” ` : ""}Their access to “${page(s.pageId).title}” ends, and the seller’s next payout goes down.`, "Refund", () => {
        s.clawback = payouts.some((p) => p.status === "paid" && p.sellerId === s.sellerId && s.day <= p.from && s.day >= p.to);
        s.status = "refunded";
        return `Refunded ${money(s.amount)} to ${s.buyer}`;
      });
    },
    approve: (id) => { const s = seller(id); s.status = "active"; pages.filter((p) => p.sellerId === id).forEach((p) => (p.status = "live")); toast(`${s.name} approved`); draw(); },
    pause: (id) => { const s = seller(id); ask(`Pause ${s.name}?`, "Their pages stop taking payments. People who already bought keep their access.", "Pause", () => { s.status = "paused"; pages.filter((p) => p.sellerId === id).forEach(takeDown); return `${s.name} paused`; }); },
    resume: (id) => { const s = seller(id); s.status = "active"; toast(`${s.name} resumed. Put their pages back from Pages.`); draw(); },
    "take-down": (id) => { const p = page(id); ask(`Take down “${p.title}”?`, "New buyers can’t open it. People who already bought keep their access.", "Take down", () => { takeDown(p); return "Page taken down"; }); },
    restore: (id) => { page(id).status = "live"; toast("Page put back"); draw(); },
    pay: (id) => { const p = payouts.find((x) => x.id === id), amount = owed(p); ask(`Mark ${money(amount)} to ${seller(p.sellerId).name} as paid?`, "This only records the payout. Send the money through your payment provider.", "Mark as paid", () => { sales.filter((s) => s.sellerId === p.sellerId).forEach((s) => (s.clawback = false)); Object.assign(p, { amount, status: "paid", sent: new Date() }); return "Payout marked as paid"; }); },
    hold: (id) => { payouts.find((p) => p.id === id).status = "held"; toast("Payout on hold"); draw(); },
    release: (id) => { payouts.find((p) => p.id === id).status = "waiting"; toast("Payout released"); draw(); },
    "report-down": (id) => { const r = reports.find((x) => x.id === id); ask(`Take down “${page(r.pageId).title}”?`, "New buyers can’t open it, and this report is closed.", "Take down", () => { takeDown(page(r.pageId)); Object.assign(r, { status: "closed", outcome: "Page taken down" }); return "Page taken down"; }); },
    "report-keep-down": (id) => { Object.assign(reports.find((x) => x.id === id), { status: "closed", outcome: "Page kept down" }); toast("Report closed"); draw(); },
    "report-close": (id) => { Object.assign(reports.find((x) => x.id === id), { status: "closed", outcome: "No action needed" }); toast("Report closed"); draw(); },
    seller: (id) => {
      const s = seller(id), mine = sales.filter((x) => x.sellerId === id && x.status !== "refunded");
      dialog.innerHTML = `<div class="who"><img src="${s.photo}" alt=""><div><h2 id="dialog-title">${esc(s.name)}</h2><p>${esc(s.craft)}</p><p>${esc(s.email)}</p></div></div>
        <dl><div><dt>Status</dt><dd>${state(s.status)}</dd></div><div><dt>Buyers paid, last 30 days</dt><dd>${money(total(mine, (x) => x.amount))}</dd></div><div><dt>Fees</dt><dd>${money(total(mine, (x) => x.fee))}</dd></div><div><dt>Owed now</dt><dd>${money(total(payouts.filter((p) => p.sellerId === id && p.status !== "paid"), owed))}</dd></div></dl>
        <ul>${pages.filter((p) => p.sellerId === id).map((p) => `<li><span>${esc(p.title)}</span>${state(p.status)}</li>`).join("")}</ul><button type="button" class="button plain" data-close>Close</button>`;
      dialog.showModal();
    },
    export: () => {
      const safe = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
      const rows = matching("sales").map((s) => [s.id, s.date.toISOString(), page(s.pageId).title, seller(s.sellerId).name, s.buyer, s.amount, s.fee, states[s.status][1]]);
      download("sales.csv", "\ufeff" + [["Sale", "Date", "Page", "Seller", "Buyer", "Paid", "Fee", "Status"], ...rows].map((r) => r.map(safe).join(",")).join("\r\n"), "text/csv");
      toast(`${rows.length} sales downloaded`);
    },
  };

  view.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (el) actions[el.dataset.act](/^\d+$/.test(el.dataset.id) ? Number(el.dataset.id) : el.dataset.id);
  });
  view.addEventListener("input", (e) => {
    if (e.target.id !== "q" && e.target.id !== "status") return;
    Object.assign(filter(route()), { [e.target.id]: e.target.value, shown: 25 });
    drawRows(route());
  });
  view.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target.elements;
    const next = { ...site, brand: f.brand.value.trim(), email: f.email.value.trim(), feePercent: Number(f.fee.value) };
    download("config.js", `// Everything brand-specific lives here. Edit this file, then reload.\nwindow.SITE = ${JSON.stringify(next, null, 2)};\n`, "text/javascript");
    toast("config.js downloaded");
  });
  view.addEventListener("pointermove", (e) => {
    const tip = view.querySelector(".tip");
    if (!tip) return;
    const g = e.target.closest("[data-tip]");
    tip.hidden = !g;
    if (!g) return;
    const [when, value, count] = g.dataset.tip.split("|");
    tip.innerHTML = `<b>${value}</b>${when}, ${count} ${plural(Number(count), "sale", "sales")}`;
    const half = tip.offsetWidth / 2, width = tip.parentElement.clientWidth;
    tip.style.left = `${Math.min(Math.max(Number(g.dataset.x), half), width - half)}px`;
  });
  dialog.addEventListener("click", (e) => (e.target === dialog || e.target.closest("[data-close]")) && dialog.close());
  addEventListener("hashchange", () => { draw(); scrollTo(0, 0); view.focus({ preventScroll: true }); });
  addEventListener("resize", () => route() === "today" && drawChart());

  document.getElementById("brand").textContent = site.brand;
  draw();
})();
