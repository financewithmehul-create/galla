// Replaces the page scrollbar on mouse devices. The page still scrolls natively,
// so the wheel, keyboard and touch behave as usual.
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const root = document.documentElement;
  const rail = document.createElement("div");
  const thumb = document.createElement("i");
  const label = document.createElement("b");
  rail.className = "scroller";
  rail.setAttribute("aria-hidden", "true");
  thumb.append(label);
  rail.append(thumb);
  document.body.append(rail);
  root.classList.add("own-scroll");

  const parts = [...document.querySelectorAll("[data-part]")];
  let size = 0, room = 0, range = 0, idle;
  const place = () => {
    range = root.scrollHeight - innerHeight;
    rail.hidden = range < 2;
    if (rail.hidden) return;
    size = Math.max(56, (rail.clientHeight * innerHeight) / root.scrollHeight);
    room = rail.clientHeight - size;
    thumb.style.height = `${size}px`;
    thumb.style.transform = `translateY(${(scrollY / range) * room}px)`;
    const atEnd = scrollY >= range - 2;
    const part = atEnd ? parts.at(-1) : parts.findLast((p) => p.getBoundingClientRect().top <= innerHeight * 0.4);
    label.textContent = part ? part.dataset.part : "";
  };
  addEventListener("scroll", () => {
    place();
    rail.classList.add("moving");
    clearTimeout(idle);
    idle = setTimeout(() => rail.classList.remove("moving"), 900);
  }, { passive: true });
  addEventListener("resize", place);
  new ResizeObserver(place).observe(document.body);

  let grab = null;
  const drag = (y) => scrollTo({ top: ((y - rail.getBoundingClientRect().top - grab) / room) * range, behavior: "instant" });
  rail.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    const box = thumb.getBoundingClientRect();
    grab = e.clientY >= box.top && e.clientY <= box.bottom ? e.clientY - box.top : size / 2;
    rail.setPointerCapture(e.pointerId);
    rail.classList.add("dragging");
    drag(e.clientY);
  });
  rail.addEventListener("pointermove", (e) => grab !== null && drag(e.clientY));
  ["pointerup", "pointercancel"].forEach((type) => rail.addEventListener(type, () => {
    grab = null;
    rail.classList.remove("dragging");
  }));
  place();
})();
