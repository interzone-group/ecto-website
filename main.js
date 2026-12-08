// Ecto concept 2: separate terminals come together into one Ecto workspace.
// The visitor drives it: the bracket control, the card chip or scrolling the pinned opening.
// Selecting an agent (rail radio, pane, sidebar row or keys 1–4) brings its pane forward.
(() => {
  const stage = document.getElementById("stage");
  const area = document.getElementById("demo-area");
  const ecto = document.getElementById("ecto");
  const track = document.querySelector(".hero-track");
  const toggle = document.getElementById("toggle");
  const chip = document.getElementById("chip-toggle");
  const directing = document.getElementById("directing");
  const goButtons = document.querySelectorAll("[data-go]");
  const radios = [...document.querySelectorAll('input[name="agent"]')];
  const agents = [...stage.querySelectorAll(".agent")];
  const rows = [...stage.querySelectorAll(".ecto-row[data-agent]")];
  const names = agents.map((a) => a.dataset.agent);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  let mode = "separate";
  let selected = "claude";
  let order = names.slice(); // bottom → top for the separate windows

  // Separate windows, as fractions of the demo area: x, y. Width and height are shared.
  const LOOSE = {
    wide: { w: 0.44, h: 0.34, maxH: 214, at: { claude: [0.01, 0.03], codex: [0.41, 0.17], opencode: [0.06, 0.5], pi: [0.5, 0.64] } },
    narrow: { w: 0.86, h: 0.34, maxH: 9999, at: { claude: [0, 0], codex: [0.14, 0.215], opencode: [0.03, 0.43], pi: [0.14, 0.645] } },
  };

  const isNarrow = () => stage.clientWidth < 640;

  function box(el, r) {
    el.style.left = `${Math.round(r.x)}px`;
    el.style.top = `${Math.round(r.y)}px`;
    el.style.width = `${Math.round(r.w)}px`;
    el.style.height = `${Math.round(r.h)}px`;
  }

  function areaRect() {
    return { x: area.offsetLeft, y: area.offsetTop, w: area.offsetWidth, h: area.offsetHeight };
  }

  function looseRects(a) {
    const set = isNarrow() ? LOOSE.narrow : LOOSE.wide;
    const w = Math.min(a.w * set.w, 420);
    const h = Math.min(a.h * set.h, set.maxH);
    const out = {};
    for (const n of names) {
      const [fx, fy] = set.at[n];
      out[n] = { x: a.x + Math.min(fx * a.w, a.w - w), y: a.y + fy * a.h, w, h };
    }
    return out;
  }

  // Panes inside the Ecto window: a fixed 2 × 2 split. Selection never resizes the dividers.
  function paneRects(a) {
    const narrow = isNarrow();
    const titleH = narrow ? 24 : 38;
    const tabsH = narrow ? 24 : 32;
    const sideW = narrow ? 0 : 190;
    const g = narrow ? 4 : 6; // gutter to the window edge
    const d = 2; // divider
    const px = a.x + sideW + (narrow ? g : 1);
    const py = a.y + titleH + tabsH + 1;
    const pw = a.x + a.w - g - px;
    const ph = a.y + a.h - g - py;
    const i = names.indexOf(selected);
    const out = {};

    if (narrow) {
      const big = 0.33;
      const small = (1 - big) / 3;
      let y = py;
      names.forEach((n, k) => {
        const h = (k === i ? big : small) * (ph - d * 3);
        out[n] = { x: px, y, w: pw, h };
        y += h + d;
      });
      return out;
    }

    const leftW = (pw - d) / 2;
    const topH = (ph - d) / 2;
    const colX = [px, px + leftW + d];
    names.forEach((n, k) => {
      const col = k % 2;
      const row = Math.floor(k / 2);
      out[n] = {
        x: colX[col],
        y: row === 0 ? py : py + topH + d,
        w: leftW,
        h: topH,
      };
    });
    return out;
  }

  function layout() {
    const a = areaRect();
    box(ecto, a);
    const rects = mode === "together" ? paneRects(a) : looseRects(a);
    agents.forEach((el) => box(el, rects[el.dataset.agent]));
    agents.forEach((el) => {
      el.style.setProperty("--z", mode === "together" ? 0 : order.indexOf(el.dataset.agent));
    });
  }

  // on: a mode change (stagger the travel). Panes take Ecto's colours as they land; going apart they
  // regain paper colours first. Selection changes apply at once.
  function setDelays(on) {
    const still = !on || reduce.matches;
    agents.forEach((el) => {
      const i = Number(el.dataset.i);
      el.style.setProperty("--delay", still ? "0ms" : `${i * 70}ms`);
      el.style.setProperty("--tint", still || mode !== "together" ? "0ms" : "520ms");
    });
  }

  function setMode(next) {
    if (next === mode) return;
    mode = next;
    setDelays(true);
    stage.dataset.mode = mode;
    stage.classList.toggle("is-together", mode === "together");
    const together = mode === "together";
    toggle.setAttribute("aria-pressed", String(together));
    toggle.setAttribute("aria-label", together ? "Separate the terminals" : "Bring the terminals together");
    chip.querySelector(".chip").textContent = together ? "Separate them again" : "Bring them together";
    goButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.go === mode)));
    layout();
  }

  function select(name) {
    if (!names.includes(name)) return;
    selected = name;
    order = order.filter((n) => n !== name).concat(name);
    setDelays(false);
    radios.forEach((r) => { r.checked = r.value === name; });
    agents.forEach((el) => el.classList.toggle("is-selected", el.dataset.agent === name));
    rows.forEach((el) => el.classList.toggle("is-selected", el.dataset.agent === name));
    directing.innerHTML = `You’re directing <b>${name}</b>`;
    layout();
  }

  // Controls
  toggle.addEventListener("click", () => setMode(mode === "together" ? "separate" : "together"));
  chip.addEventListener("click", () => setMode(mode === "together" ? "separate" : "together"));
  goButtons.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.go)));
  radios.forEach((r) => r.addEventListener("change", () => r.checked && select(r.value)));
  agents.forEach((el) => el.addEventListener("click", () => select(el.dataset.agent)));
  rows.forEach((el) => el.addEventListener("click", () => select(el.dataset.agent)));

  document.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest("input[type=text], textarea, [contenteditable]")) return;
    const k = Number(e.key);
    if (k >= 1 && k <= 4 && track.getBoundingClientRect().bottom > 0) {
      select(names[k - 1]);
      const radio = radios[k - 1];
      if (document.activeElement && document.activeElement.name === "agent") radio.focus();
    }
  });

  // Scrolling the pinned opening also brings the terminals together, and back at the top separates them.
  let zone = "top";
  function onScroll() {
    const r = track.getBoundingClientRect();
    const span = Math.max(1, r.height - window.innerHeight);
    const p = -r.top / span;
    const next = p > 0.16 ? "down" : p < 0.04 ? "top" : zone;
    if (next !== zone) {
      zone = next;
      setMode(zone === "down" ? "together" : "separate");
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  // Resize without travel
  let resizeTimer;
  window.addEventListener("resize", () => {
    stage.classList.add("no-anim");
    setDelays(false);
    layout();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => stage.classList.remove("no-anim"), 60);
  });

  // First paint: lay out without transitions
  stage.classList.add("no-anim");
  select(selected);
  onScroll();
  requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove("no-anim")));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
})();
