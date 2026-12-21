(function () {
  "use strict";

  const $ = (s, all = false) => all ? [...document.querySelectorAll(s)] : document.querySelector(s);

  /* Año del pie */
  $("#year").textContent = new Date().getFullYear();

  /* Menú móvil */
  const btn = $("#menuBtn");
  const sidebar = $("#sidebar");
  const setMenu = (open) => {
    sidebar.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };
  btn.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
  $(".menu", false).addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* Sección activa en el menú */
  const links = $(".menu a", true);
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => spy.observe(s));

  /* Botón volver arriba */
  const toTop = $("#toTop");
  const onScroll = () => toTop.classList.toggle("show", window.scrollY > 400);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Texto rotativo de la portada */
  const typed = $("#typed");
  const items = typed.dataset.items.split(",").map((s) => s.trim());
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    typed.textContent = items[0];
  } else {
    let i = 0, n = 0, deleting = false;
    const tick = () => {
      const word = items[i];
      n += deleting ? -1 : 1;
      typed.textContent = word.slice(0, n);
      let delay = deleting ? 40 : 90;
      if (!deleting && n === word.length) { deleting = true; delay = 1800; }
      else if (deleting && n === 0) { deleting = false; i = (i + 1) % items.length; delay = 400; }
      setTimeout(tick, delay);
    };
    tick();
  }

  /* Barras de habilidades y contadores: se animan al entrar en pantalla */
  const reveal = new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      if (el.matches(".skills")) {
        $(".bar i", true).forEach((b) => { b.style.width = b.dataset.level + "%"; });
      }
      if (el.matches(".stats")) {
        $(".num", true).forEach((c) => {
          const target = Number(c.dataset.count);
          if (reduce) { c.textContent = target; return; }
          const start = performance.now(), dur = 1200;
          const step = (t) => {
            const p = Math.min((t - start) / dur, 1);
            c.textContent = Math.round(target * p);
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      }
      obs.unobserve(el);
    });
  }, { threshold: 0.3 });
  [$(".skills"), $(".stats")].forEach((el) => el && reveal.observe(el));

  /* Filtro de proyectos */
  const filters = $(".filters button", true);
  const cards = $(".card", true);
  filters.forEach((b) => b.addEventListener("click", () => {
    filters.forEach((x) => x.classList.toggle("active", x === b));
    const f = b.dataset.filter;
    cards.forEach((c) => { c.hidden = f !== "todos" && !c.dataset.cat.split(" ").includes(f); });
  }));
})();
