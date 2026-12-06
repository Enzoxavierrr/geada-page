const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- topo e menu ---------- */
const menu = $("#menu"), topo = $(".topo");
menu.addEventListener("click", e => { if (e.target.closest("a")) menu.hidePopover(); });
let antes = scrollY;
addEventListener("scroll", () => {
  const y = Math.max(0, scrollY);
  if (Math.abs(y - antes) < 6) return;
  topo.classList.toggle("some", y > antes && y > 80 && !menu.matches(":popover-open"));
  antes = y;
}, { passive: true });

/* ---------- quartos ---------- */
$$("details[data-quarto]").forEach(d => d.addEventListener("toggle", () => {
  if (d.open) $$("[data-foto]").forEach(f => { f.classList.toggle("ativa", f.dataset.foto === d.dataset.quarto); });
}));
