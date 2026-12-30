// Invented records for the admin preview. Replace with calls to your backend.
window.SAMPLE = (() => {
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const daysAgo = (n, hour = 0) => {
    const d = new Date();
    d.setHours(hour, Math.floor(rand() * 60), 0, 0);
    d.setDate(d.getDate() - n);
    return d;
  };

  const sellers = [
    ["Ira Deshmukh", "Painter", "painter", "active", 210, [["course", "Watercolour skies in six lessons", 1499], ["file", "Brush and paper checklist", 149]]],
    ["Nandini Rao", "Dancer", "dancer", "active", 164, [["course", "Hand gestures, slowly explained", 1200]]],
    ["Kabir Sen", "Product designer", "designer", "active", 98, [["session", "Fix my portfolio, 45 minutes", 1200], ["file", "Portfolio outline", 299]]],
    ["Usha Pillai", "Accounts teacher", "accounts", "active", 301, [["course", "Read a balance sheet in a weekend", 850]]],
    ["Arjun Gill", "Strength coach", "coach", "active", 77, [["telegram", "Three kettlebell sessions a week", 399]]],
    ["Mohan Bhat", "Nutritionist", "nutritionist", "waiting", 2, [["session", "Plan my week of meals", 700]]],
    ["Savita Kulkarni", "Home cook", "cook", "active", 133, [["course", "Ten breads my mother made", 650]]],
    ["Tara Menon", "Makeup artist", "makeup", "active", 54, [["session", "Find my everyday shades", 500]]],
    ["Farid Ansari", "Sitar player", "sitar", "active", 187, [["course", "A first raga for the evening", 2200]]],
    ["Leela Thomas", "Career coach", "career", "active", 45, [["session", "Practise my interview", 1500], ["webinar", "Write a one-page résumé", 349]]],
    ["Dev Naik", "Yoga teacher", "yoga", "paused", 120, [["telegram", "Twenty quiet minutes, every morning", 299]]],
    ["Rohan Dutta", "Photographer", "photographer", "waiting", 1, [["file", "Edit list for wedding photographers", 249]]],
  ].map(([name, craft, photo, status, joined, items], i) => ({
    id: i + 1, name, craft, status, items, joined: daysAgo(joined),
    photo: `../assets/images/creator-${photo}.webp`,
    email: `${name.split(" ")[0].toLowerCase()}@example.com`,
  }));

  const pages = sellers.flatMap((s) =>
    s.items.map(([kind, title, price]) => ({ sellerId: s.id, kind, title, price, status: s.status === "active" ? "live" : "down" })));
  pages.forEach((p, i) => (p.id = i + 1));

  const fee = window.SITE.feePercent;
  const buyers = ["Asha M.", "Bilal K.", "Chitra V.", "Deepak S.", "Esha P.", "Gaurav T.", "Hema L.", "Imran Q.", "Jaya N.", "Kiran B.", "Lata R.", "Manav C.", "Neha J.", "Omkar D.", "Priya F.", "Ritu A."];
  const live = pages.filter((p) => p.status === "live");
  const sales = [];
  for (let day = 29; day >= 0; day--) {
    const weekend = [0, 6].includes(daysAgo(day).getDay());
    const count = 4 + Math.floor(rand() * 5) + (weekend ? 4 : 0);
    const hours = Array.from({ length: count }, () => 7 + Math.floor(rand() * 15)).sort((a, b) => a - b);
    for (const hour of hours) {
      const page = pick(live);
      sales.push({
        id: 4100 + sales.length, date: daysAgo(day, day ? hour : Math.min(hour, new Date().getHours())), day,
        pageId: page.id, sellerId: page.sellerId, buyer: pick(buyers), amount: page.price,
        fee: Math.round(page.price * fee) / 100, status: rand() < 0.03 ? "refunded" : "paid", clawback: false,
      });
    }
  }
  const reasons = ["Bought it twice by mistake.", "Can’t make the time I booked.", "Thought it was a live class."];
  sales.filter((s) => s.day > 0 && s.day < 7 && s.status === "paid").slice(3, 30).filter((_, i) => i % 9 === 0)
    .forEach((s, i) => { s.status = "asked"; s.reason = reasons[i % reasons.length]; });

  // Last week is waiting to go out. Everything before it has been paid.
  const payouts = sellers.filter((s) => sales.some((x) => x.sellerId === s.id)).flatMap((s) => [
    { sellerId: s.id, from: 7, to: 1, status: s.id === 5 ? "held" : "waiting" },
    { sellerId: s.id, from: 29, to: 8, status: "paid", sent: daysAgo(7) },
  ]);
  payouts.forEach((p, i) => (p.id = 700 + i));

  const reports = [
    { id: 1, pageId: 7, reason: "Misleading claim", detail: "Says I will lose 10 kg in a month.", date: daysAgo(1, 11), status: "open" },
    { id: 2, pageId: 13, reason: "Not what was sold", detail: "The résumé template was missing from the webinar.", date: daysAgo(2, 16), status: "open" },
    { id: 3, pageId: 9, reason: "Copied content", detail: "Two recipes look like ones from my blog.", date: daysAgo(6, 9), status: "closed", outcome: "No action needed" },
  ];
  return { sellers, pages, sales, payouts, reports };
})();
