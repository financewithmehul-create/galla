(() => {
  const site = window.SITE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const money = (n, decimals = 0) =>
    new Intl.NumberFormat(site.locale, {
      style: "currency",
      currency: site.currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(n);
  const exact = (n) => money(n, Number.isInteger(n) ? 0 : 2);
  const feeOn = (n) => Math.round(n * site.feePercent) / 100;

  // Brand details
  const workingName = $(".brand [data-brand]").textContent;
  document.title = document.title.replace(workingName, site.brand);
  $$("[data-brand]").forEach((el) => (el.textContent = site.brand));
  $$("[data-fee]").forEach((el) => (el.textContent = `${site.feePercent}%`));
  $$("[data-email]").forEach((el) => {
    el.textContent = site.email;
    el.href = `mailto:${site.email}`;
  });
  const symbol = new Intl.NumberFormat(site.locale, { style: "currency", currency: site.currency })
    .formatToParts(0)
    .find((p) => p.type === "currency").value;
  $$("[data-symbol]").forEach((el) => (el.textContent = symbol));

  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // Mobile menu
  const toggle = $(".menu-toggle");
  const nav = $(".site-nav");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "Close" : "Menu";
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Hero: build a payment page and pay for it
  const kinds = {
    course: {
      title: "Watercolour skies in six lessons", price: 1499, photo: "assets/images/creator-painter.webp",
      offer: "Video lessons you can start as soon as you pay, and keep for good.",
      pass: "Every lesson is unlocked. Lesson one is ready to play.",
    },
    telegram: {
      title: "Daily Kannada, ten minutes a day", price: 299, photo: "assets/images/creator-accounts.webp",
      offer: "One month in the private Telegram channel. Renew it whenever you like.",
      pass: "Here is your invite. It works once, and only for you.",
    },
    session: {
      title: "Fix my portfolio, 45 minutes", price: 1200, photo: "assets/images/creator-designer.webp",
      offer: "A private video call. Pick a time that suits you after you pay.",
      pass: "Choose your time. The call link arrives with your booking.",
    },
    file: {
      title: "Wedding budget spreadsheet", price: 249, photo: "assets/images/creator-career.webp",
      offer: "One file, ready to use. Download it as soon as you pay.",
      pass: "Your file is ready to download. We have emailed you the link too.",
    },
  };
  const builder = $("#builder");
  let loadExample = () => {};
  if (builder) {
    const till = $("#till");
    const title = $("#item-title");
    const price = $("#item-price");
    const hero = $(".hero");
    const door = $("#door");
    let touched = false;

    // A new product: the shutter comes down, the photo changes, the shutter goes up
    let onShow = $("img", door).getAttribute("src");
    const setDoor = (src) => {
      if (src === onShow) return;
      onShow = src;
      const next = new Image(824, 824);
      next.alt = "";
      next.src = src;
      door.classList.add("shut");
      const down = new Promise((done) => setTimeout(done, still.matches ? 0 : 420));
      Promise.all([down, next.decode().catch(() => {})]).then(() => {
        if (src !== onShow) return;
        $("img", door).replaceWith(next);
        door.classList.remove("shut");
      });
    };
    // Grow the sign with its text
    const fit = () => {
      title.style.height = "auto";
      title.style.height = `${title.scrollHeight}px`;
    };
    addEventListener("resize", fit);
    document.fonts?.ready.then(fit);

    const render = () => {
      const kind = kinds[builder.elements.kind.value];
      const amount = Math.min(Math.max(Math.round(Number(price.value) || 0), 0), 999999);
      $("#slip-offer").textContent = kind.offer;
      $("#slip-amount").textContent = money(amount);
      $("#pay").textContent = amount ? `Pay ${money(amount)}` : "Get it free";
      $("#yours-paid").textContent = money(amount);
      $("#yours-fee").textContent = exact(feeOn(amount));
      $("#yours-total").textContent = exact(amount - feeOn(amount));
      $("#pass-text").textContent = kind.pass;
      fit();
    };
    let tour;
    const endTour = () => clearInterval(tour);
    const setPaid = (paid) => {
      till.classList.toggle("paid", paid);
      $("#pay").disabled = paid;
      $("#pay-status").textContent = paid ? "Paid. Showing your copy and the buyer’s pass." : "";
    };
    const load = (kind, itemTitle, itemPrice, src) => {
      setDoor(src);
      builder.elements.kind.value = kind;
      title.value = itemTitle;
      price.value = itemPrice;
      setPaid(false);
      render();
    };

    builder.addEventListener("submit", (e) => e.preventDefault());
    title.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); title.blur(); }
    });
    builder.addEventListener("input", (e) => {
      if (e.target === title) title.value = title.value.replace(/\s*\n\s*/g, " ");
      if (e.target.name === "kind") {
        const k = kinds[e.target.value];
        if (!touched) return load(e.target.value, k.title, k.price, k.photo);
        setDoor(k.photo);
      } else {
        touched = true;
      }
      setPaid(false);
      render();
    });
    $("#pay").addEventListener("click", () => {
      endTour();
      setPaid(true);
      $("#again").focus({ preventScroll: true });
    });
    $("#again").addEventListener("click", () => {
      setPaid(false);
      $("#pay").focus({ preventScroll: true });
    });
    render();

    // Show each kind once, then stop. Any interaction stops it sooner.
    const order = ["telegram", "session", "file", "course"];
    if (!still.matches) {
      tour = setInterval(() => {
        if (document.hidden) return;
        const kind = order.shift();
        const k = kinds[kind];
        load(kind, k.title, k.price, k.photo);
        if (!order.length) endTour();
      }, 4500);
      ["pointerdown", "focusin", "keydown"].forEach((type) => hero.addEventListener(type, endTour));
      builder.addEventListener("pointerenter", endTour);
    }

    loadExample = (...args) => {
      endTour();
      touched = true;
      load(...args);
      $("#top").scrollIntoView();
      title.focus({ preventScroll: true });
    };
  }

  // What you can sell: hover, click, tap or arrow keys all open an item
  const tabs = $$("[role=tab]");
  const pick = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
  };
  // The short wait lets the mouse cross other items on its way to the panel
  let hovered, hoverWait, mouseAt;
  const stopHover = () => { clearTimeout(hoverWait); hovered = null; };
  if (tabs.length) {
    addEventListener("pointermove", (e) => (mouseAt = `${e.screenX},${e.screenY}`), { passive: true });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => { stopHover(); pick(tab); });
    tab.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || hovered === tab) return;
      // Same spot as before means the page scrolled under a still mouse
      if (mouseAt === `${e.screenX},${e.screenY}`) return;
      stopHover();
      hovered = tab;
      hoverWait = setTimeout(() => pick(tab), 90);
    });
    tab.addEventListener("pointerleave", stopHover);
    tab.addEventListener("keydown", (e) => {
      const next = {
        ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1,
        Home: 0, End: tabs.length - 1,
      }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      pick(tabs[(next + tabs.length) % tabs.length], true);
    });
  });

  // Anything with a sample page can be opened in the builder
  const tickets = $$(".ticket");
  $$(".ticket, .maker").forEach((el) => ($("strong, .use b", el).textContent = money(Number(el.dataset.price))));
  document.addEventListener("click", (e) => {
    const el = e.target.closest(".use")?.closest(".ticket, .maker");
    if (el) loadExample(el.dataset.kind, $("h3", el).textContent, el.dataset.price, $("img", el).getAttribute("src"));
  });

  // Wall of creators. Wide screens: hover opens a photo. Small screens: a looping carousel.
  const wall = $("#wall");
  if (wall) {
    const small = matchMedia("(max-width: 1024px)");
    const real = $$(".maker", wall);
    const count = real.length;
    const copies = () => real.map((m) => {
      const c = m.cloneNode(true);
      c.classList.add("clone");
      c.classList.remove("open");
      c.setAttribute("aria-hidden", "true");
      $$("button", c).forEach((b) => (b.tabIndex = -1));
      return c;
    });
    wall.prepend(...copies());
    wall.append(...copies());
    const all = $$(".maker", wall); // three sets; the middle one is real

    // Wide screens keep one shop open in each row; the carousel has one in total
    const open = (maker) =>
      (small.matches ? all : $$(".maker", maker.parentElement)).forEach((m) => {
        m.classList.toggle("open", m === maker);
        $(".maker-photo", m).setAttribute("aria-expanded", m === maker);
      });

    let hoverTimer;
    wall.addEventListener("pointerover", (e) => {
      if (small.matches || e.pointerType !== "mouse") return;
      const maker = e.target.closest(".maker");
      clearTimeout(hoverTimer);
      if (maker && !maker.classList.contains("open")) hoverTimer = setTimeout(() => open(maker), 50);
    });
    wall.addEventListener("pointerleave", () => clearTimeout(hoverTimer));
    wall.addEventListener("focusin", (e) => {
      if (!small.matches && e.target.matches(".maker-photo:focus-visible")) open(e.target.closest(".maker"));
    });

    const leftOf = (i) => all[i].offsetLeft - wall.offsetLeft - (wall.clientWidth - all[i].offsetWidth) / 2;
    const nearest = () => {
      let best = 0;
      all.forEach((_, i) => { if (Math.abs(leftOf(i) - wall.scrollLeft) < Math.abs(leftOf(best) - wall.scrollLeft)) best = i; });
      return best;
    };
    const go = (i) => wall.scrollTo({ left: leftOf(i), behavior: still.matches ? "instant" : "smooth" });
    const play = $("#wall-play");
    let playing = !still.matches, inView = false, holdUntil = 0, settle;
    const hold = () => (holdUntil = Date.now() + 5000);
    const label = () => (play.textContent = playing ? "Pause" : "Play");
    label();

    wall.addEventListener("click", (e) => {
      const maker = e.target.closest(".maker-photo")?.closest(".maker");
      if (!maker) return;
      if (small.matches) { hold(); go(all.indexOf(maker)); } else open(maker);
    });
    // Once a swipe or step has settled, move back to the matching photo in the middle set
    wall.addEventListener("scroll", () => {
      if (!small.matches) return;
      clearTimeout(settle);
      settle = setTimeout(() => {
        let i = nearest();
        if (i < count || i >= count * 2) {
          const home = (i % count) + count;
          wall.scrollTo({ left: wall.scrollLeft + leftOf(home) - leftOf(i), behavior: "instant" });
          i = home;
        }
        open(all[i]);
      }, 110);
    }, { passive: true });
    ["pointerdown", "touchmove", "wheel", "focusin"].forEach((type) => wall.addEventListener(type, hold, { passive: true }));
    $$("[data-step]").forEach((b) => b.addEventListener("click", () => { hold(); go(nearest() + Number(b.dataset.step)); }));
    play.addEventListener("click", () => { playing = !playing; holdUntil = 0; label(); });
    new IntersectionObserver(([entry]) => (inView = entry.isIntersecting), { threshold: 0.3 }).observe(wall);
    setInterval(() => {
      if (small.matches && playing && inView && !document.hidden && Date.now() > holdUntil) go(nearest() + 1);
    }, 2800);

    const setup = () => {
      if (small.matches) wall.scrollTo({ left: leftOf(count), behavior: "instant" });
      else wall.scrollLeft = 0;
      if (small.matches) open(all[count]);
      else [real[0], real[8]].forEach(open);
    };
    small.addEventListener("change", setup);
    setup();
  }

  $$(".filters button").forEach((btn) =>
    btn.addEventListener("click", () => {
      $$(".filters button").forEach((b) => b.setAttribute("aria-pressed", b === btn));
      $(".tickets").classList.toggle("filtered", btn.dataset.kind !== "all");
      tickets.forEach((t) => (t.hidden = btn.dataset.kind !== "all" && t.dataset.kind !== btn.dataset.kind));
    }));

  // Shutters below the fold stay down until you reach them, then go up once
  $$(".maker:not(.clone) .maker-view").forEach((view, i) => {
    const shutter = document.createElement("i");
    shutter.className = "shutter";
    shutter.style.setProperty("--n", (i % 6) + Math.floor(i / 6) * 2);
    view.append(shutter);
  });
  if (!still.matches) {
    const watch = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("waiting");
      watch.unobserve(entry.target);
    }), { threshold: 0.25 });
    $$("[data-shutter]").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add("waiting");
      watch.observe(el);
    });
  }

  // Fee calculator
  const calc = $("#calc");
  if (calc) {
    const update = () => {
      const price = Number(calc.elements.price.value);
      const sales = Number(calc.elements.sales.value);
      const gross = price * sales;
      $("#calc-price").textContent = money(price);
      $("#calc-sales").textContent = sales;
      $("#calc-gross").textContent = money(gross);
      $("#calc-fee").textContent = exact(feeOn(gross));
      $("#calc-net").textContent = exact(gross - feeOn(gross));
    };
    calc.addEventListener("input", update);
    calc.addEventListener("submit", (e) => e.preventDefault());
    update();
  }

  // Customer quotes, only when there are real ones
  const quotes = $("#quotes");
  if (quotes && site.testimonials.length) {
    site.testimonials.forEach(({ quote, name, role }) => {
      const figure = document.createElement("figure");
      const block = document.createElement("blockquote");
      const caption = document.createElement("figcaption");
      block.textContent = quote;
      caption.textContent = role ? `${name}, ${role}` : name;
      figure.append(block, caption);
      $(".quotes", quotes).append(figure);
    });
    quotes.hidden = false;
  }

  // Sign in: front end only. Connect your auth provider here.
  const signIn = $("#sign-in");
  if (signIn) {
    signIn.addEventListener("submit", (e) => {
      e.preventDefault();
      $("#sign-in-status").hidden = false;
    });
  }
})();
