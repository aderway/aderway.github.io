(async function () {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const [site, works] = await Promise.all([
    fetch("data/site.json", { cache: "no-cache" }).then((r) => r.json()),
    fetch("data/works.json", { cache: "no-cache" }).then((r) => r.json()),
  ]);

  // Site text
  document.querySelectorAll("[data-site]").forEach((el) => {
    const v = site[el.dataset.site];
    if (v) el.textContent = v;
  });
  document.title = `${site.name} · ${site.tagline}`;
  $(".year").textContent = new Date().getFullYear();

  const aboutImg = $(".about-figure img");
  if (site.about_image) { aboutImg.src = site.about_image; aboutImg.alt = `Work by ${site.name}`; }
  else $(".about-figure").remove();
  $(".about-body").innerHTML = String(site.about || "")
    .split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p.trim())}</p>`).join("");

  const links = [];
  if (site.email) links.push(`<li><span class="label">Email</span><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>`);
  if (site.instagram) {
    const handle = site.instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
    links.push(`<li><span class="label">Instagram</span><a href="https://instagram.com/${esc(handle)}" target="_blank" rel="noopener">@${esc(handle)}</a></li>`);
  }
  if (site.location) links.push(`<li><span class="label">Based in</span><span>${esc(site.location)}</span></li>`);
  if (links.length) $(".contact-links").innerHTML = links.join("");
  else $("#contact").remove(), document.querySelector('a[href="#contact"]')?.remove();

  // Gallery
  const items = works.filter((w) => w && w.images && w.images.length);
  const grid = $(".grid");
  grid.innerHTML = items.map((w, i) => {
    const alt = `${w.title}. ${w.description || ""}`.trim();
    return `<li class="card" data-firing="${esc(w.firing || "")}">
      <button type="button" data-index="${i}" aria-label="View ${esc(w.title)}${w.year ? ", " + esc(w.year) : ""}">
        <div class="frame"><img src="${esc(w.images[0])}" alt="${esc(alt)}" loading="${i < 6 ? "eager" : "lazy"}" decoding="async"></div>
        <div class="meta"><span class="title">${esc(w.title)}</span><span class="year">${esc(w.year || "")}</span></div>
        <p class="desc">${esc(w.description || "")}</p>
      </button>
    </li>`;
  }).join("");

  // Filters: built from whatever firings appear in the data
  const firings = [...new Set(items.map((w) => w.firing).filter(Boolean))];
  const filters = $(".filters");
  if (firings.length > 1) {
    const btn = (label, value, n, on) => `<button type="button" data-filter="${esc(value)}" aria-pressed="${on}">${esc(label)}<span class="count">${n}</span></button>`;
    filters.innerHTML = btn("All", "", items.length, true) +
      firings.map((f) => btn(f, f, items.filter((w) => w.firing === f).length, false)).join("");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      const f = b.dataset.filter;
      grid.querySelectorAll(".card").forEach((c) => { c.hidden = f && c.dataset.firing !== f; });
    });
  } else filters.remove();

  // Lightbox
  const lb = $(".lightbox"), img = $(".lb-img");
  let order = [], pos = 0, view = 0;

  function visibleIndexes() {
    return [...grid.querySelectorAll(".card:not([hidden]) button")].map((b) => +b.dataset.index);
  }
  function render() {
    const w = items[order[pos]];
    const src = w.images[view];
    if (img.getAttribute("src") !== src) {
      img.classList.add("loading");
      img.onload = () => img.classList.remove("loading");
      img.src = src;
    }
    img.alt = `${w.title}. ${w.description || ""}`;
    $(".lb-title").textContent = w.title;
    $(".lb-count").textContent = `${pos + 1} / ${order.length}`;
    $(".lb-desc").textContent = [w.description, w.year].filter(Boolean).join(", ");
    const views = $(".lb-views");
    views.innerHTML = w.images.length > 1
      ? w.images.map((s, k) => `<button type="button" data-view="${k}" aria-label="View ${k + 1} of ${w.images.length}" aria-current="${k === view}"><img src="${esc(s)}" alt=""></button>`).join("")
      : "";
    // preload neighbours
    [order[pos + 1], order[pos - 1]].forEach((j) => { if (j != null) new Image().src = items[j].images[0]; });
  }
  function open(index) {
    order = visibleIndexes(); pos = Math.max(0, order.indexOf(index)); view = 0;
    render(); lb.showModal();
  }
  function step(d) { pos = (pos + d + order.length) % order.length; view = 0; render(); }

  grid.addEventListener("click", (e) => { const b = e.target.closest("button[data-index]"); if (b) open(+b.dataset.index); });
  $(".lb-prev").addEventListener("click", () => step(-1));
  $(".lb-next").addEventListener("click", () => step(1));
  $(".lb-close").addEventListener("click", () => lb.close());
  $(".lb-views").addEventListener("click", (e) => { const b = e.target.closest("button[data-view]"); if (b) { view = +b.dataset.view; render(); } });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.open) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx == null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
})();
