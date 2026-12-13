const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---------- carregamento ----------
   O nome se escreve sozinho (CSS). A página abre quando ele termina e a letra e a foto já chegaram. */
const raiz = document.documentElement;
if (raiz.classList.contains("carregando")) Promise.all([
  ...$(".escrita").getAnimations({ subtree: true }).map(a => a.finished),
  document.fonts.load("200 1em Montserrat"), $(".vista").decode()
].map(p => p.catch(() => {}))).then(() => setTimeout(() => raiz.classList.remove("carregando"), 160));

/* ---------- topo e menu ---------- */
const menu = $("#menu");
menu.addEventListener("click", e => { if (e.target.closest("a")) menu.hidePopover(); });

/* ---------- quartos ----------
   Cada quarto tem uma galeria que corre de lado: dedo no celular, setinhas ou teclado no computador. */
const quantas = $(".quantas"), setas = $$("[data-passa]"), galeria = () => $(".galeria.ativa");
const pouco = matchMedia("(prefers-reduced-motion: reduce)");
const naFoto = g => Math.round(g.scrollLeft / (g.clientWidth || 1));
function contaFotos() {
  const g = galeria(), n = g.children.length, i = naFoto(g), t = `${i + 1} de ${n}`;
  if (quantas.textContent !== t) quantas.textContent = t;
  setas.forEach(b => b.setAttribute("aria-disabled", b.dataset.passa < 0 ? i === 0 : i === n - 1));
  if (perto) [i - 1, i, i + 1].forEach(k => { if (g.children[k]) g.children[k].loading = "eager"; });   // a vizinha já fica pronta
  if (perto) $$(".galeria > :first-child").forEach(f => { f.loading = "eager"; });                      // e a primeira de cada quarto
}
let perto = false, indo = null;
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { perto = true; o.disconnect(); contaFotos(); } }, { rootMargin: "150% 0px" }).observe($(".fotos"));
$$(".galeria").forEach(g => {
  g.addEventListener("scroll", () => { if (g === galeria()) contaFotos(); }, { passive: true });
  g.addEventListener("scrollend", () => { indo = null; });
});
setas.forEach(b => b.addEventListener("click", () => {
  const g = galeria(), i = Math.min(g.children.length - 1, Math.max(0, (indo ?? naFoto(g)) + +b.dataset.passa));   // cliques seguidos somam
  indo = i; g.scrollTo({ left: i * g.clientWidth, behavior: pouco.matches ? "instant" : "smooth" });
}));
$$("details[data-quarto]").forEach(d => d.addEventListener("toggle", () => {
  if (!d.open) return;
  $$("[data-foto]").forEach(f => { f.classList.toggle("ativa", f.dataset.foto === d.dataset.quarto); }); indo = null; contaFotos();
}));
contaFotos();
// a foto do quarto começa a vir logo depois da abertura, bem antes de a pessoa chegar nela
addEventListener("load", () => setTimeout(() => { galeria().firstElementChild.loading = "eager"; }, 2200));

/* ---------- reserva ----------
   Cada dia é um número inteiro (dias desde 1970), para não depender de fuso nem de horário de verão. */
const agora = new Date(), hoje = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate()) / 864e5;
const data = n => new Date(n * 864e5);
const escreve = (n, o) => data(n).toLocaleDateString("pt-BR", { timeZone: "UTC", ...o }).replace(/\b1 de /, m => data(n).getUTCDate() === 1 ? "1º de " : m);
const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const quarto = $("#quarto"), pessoas = $("#pessoas"), dias = $("#dias"), resumo = $("#resumo"), pedido = $("#pedido"), pronto = $("#pronto");
const MESES = 12;
const primeiro = m => Date.UTC(agora.getFullYear(), agora.getMonth() + m, 1) / 864e5;
// no fim do mês, já abre no seguinte
const abre = primeiro(1) - hoje < 5 ? 1 : 0;
let mes = abre, entrada = null, saida = null, foco = null;

// noites ocupadas de exemplo: blocos de três noites, diferentes em cada quarto
const ocupada = n => (Math.floor(n / 3) * 7 + quarto.selectedIndex * 5) % 9 < 2;
const livreEntre = (a, b) => { for (let n = a; n < b; n++) if (ocupada(n)) return false; return true; };
// a noite da saída não conta: dá para sair no dia em que outra pessoa chega
const podeSair = n => entrada !== null && saida === null && n > entrada && livreEntre(entrada, n);
const podeEntrar = n => n >= hoje && !ocupada(n);

function desenha(focar) {
  const ini = primeiro(mes), fim = primeiro(mes + 1);
  const nome = escreve(ini, { month: "long" });
  $("#mes").textContent = nome[0].toUpperCase() + nome.slice(1) + " " + data(ini).getUTCFullYear();
  $("[data-mes='-1']").disabled = mes === 0;
  $("[data-mes='1']").disabled = mes === MESES;
  if (foco === null || foco < ini || foco >= fim) foco = Math.max(ini, mes === 0 ? hoje : ini);
  dias.replaceChildren(...Array.from({ length: fim - ini }, (_, i) => {
    const n = ini + i, b = document.createElement("button"), ponta = n === entrada || n === saida;
    const pode = podeEntrar(n) || podeSair(n);
    b.type = "button"; b.textContent = i + 1; b.dataset.dia = n; b.tabIndex = n === foco ? 0 : -1;
    if (i === 0) b.style.gridColumnStart = data(n).getUTCDay() + 1;
    b.classList.toggle("passou", n < hoje);
    b.classList.toggle("ocupado", n >= hoje && !pode && !ponta);
    b.classList.toggle("noite", entrada !== null && saida !== null && n > entrada && n < saida);
    b.classList.toggle("ponta", ponta);
    b.setAttribute("aria-disabled", !pode && !ponta);
    b.setAttribute("aria-pressed", ponta);
    b.setAttribute("aria-label", escreve(n, { weekday: "long", day: "numeric", month: "long" }) +
      (n === entrada ? ", entrada" : n === saida ? ", saída" : n >= hoje && !pode ? ", ocupado" : ""));
    return b;
  }));
  if (focar) dias.querySelector(`[data-dia="${foco}"]`).focus();
}

function conta() {
  const noites = saida - entrada, o = quarto.selectedOptions[0];
  return { noites: noites + (noites === 1 ? " noite" : " noites"), total: reais(noites * o.dataset.preco), quarto: o.textContent.split(",")[0] };
}
function resume(aviso) {
  resumo.classList.toggle("erro", !!aviso);
  if (aviso) { resumo.textContent = aviso; return; }
  const d = n => escreve(n, { weekday: "short", day: "numeric", month: "long" }).replace(".", "");
  if (entrada === null) resumo.textContent = "Toque no dia da chegada e depois no dia da saída.";
  else if (saida === null) resumo.textContent = `Chegada: ${d(entrada)}. Agora toque no dia da saída.`;
  else {
    const c = conta(), b = document.createElement("b");
    b.textContent = `${c.noites}, ${c.total}`;
    resumo.replaceChildren(`Chegada: ${d(entrada)}\nSaída: ${d(saida)}`, b);
  }
}
function escolhe(n) {
  foco = n;
  if (podeSair(n)) saida = n;
  else if (n === entrada && saida === null) entrada = null;
  else if (podeEntrar(n)) { entrada = n; saida = null; }
  else return;
  desenha(true); resume();
}
dias.addEventListener("click", e => { const b = e.target.closest("button"); if (b) escolhe(+b.dataset.dia); });
dias.addEventListener("keydown", e => {
  const passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (!passo) return;
  e.preventDefault();
  const n = foco + passo;
  if (n < hoje || n >= primeiro(MESES + 1)) return;
  foco = n;
  while (n < primeiro(mes)) mes--;
  while (n >= primeiro(mes + 1)) mes++;
  desenha(true);
});
$$("[data-mes]").forEach(b => b.addEventListener("click", () => { mes = Math.min(MESES, Math.max(0, mes + +b.dataset.mes)); desenha(); }));

function trocaQuarto() {
  const max = +quarto.selectedOptions[0].dataset.pessoas, tinha = Math.min(+pessoas.value || 2, max);
  pessoas.replaceChildren(...Array.from({ length: max }, (_, i) => new Option(i + 1, i + 1, false, i + 1 === tinha)));
  const conflito = entrada !== null && !livreEntre(entrada, saida ?? entrada + 1);
  if (conflito) entrada = saida = null;
  desenha();
  resume(conflito && `O quarto ${quarto.selectedOptions[0].textContent.split(",")[0]} está ocupado nessas datas. Escolha outras.`);
}
quarto.addEventListener("change", trocaQuarto);
$$("[data-escolher]").forEach(a => a.addEventListener("click", () => {
  if (!pronto.hidden) recomeca();
  quarto.value = a.dataset.escolher; trocaQuarto();
}));

/* ---------- pedido (demonstração, nada sai da página) ---------- */
const confere = {
  nome: v => v.length < 2 && "Escreva seu nome.",
  retorno: v => !/^\S+@\S+\.\S+$/.test(v) && !(/^[\d\s()+.-]+$/.test(v) && v.replace(/\D/g, "").length >= 10) && "Escreva um telefone com DDD ou um e-mail."
};
function valida(id) {
  const c = $("#" + id), erro = confere[id](c.value.trim()) || "";
  $("#erro-" + id).textContent = erro; c.setAttribute("aria-invalid", !!erro);
  return !erro;
}
Object.keys(confere).forEach(id => $("#" + id).addEventListener("input", e => { if (e.target.getAttribute("aria-invalid") === "true") valida(id); }));
pedido.addEventListener("submit", e => {
  e.preventDefault();
  const ruins = Object.keys(confere).filter(id => !valida(id));
  if (saida === null) {
    resume(entrada === null ? "Falta escolher as datas no calendário." : "Falta escolher o dia da saída.");
    dias.querySelector("[tabindex='0']").focus();
    return;
  }
  if (ruins.length) { $("#" + ruins[0]).focus(); return; }
  const c = conta(), d = n => escreve(n, { day: "numeric", month: "long" }), p = +pessoas.value;
  $("#pronto-texto").textContent = `Quarto ${c.quarto}, de ${d(entrada)} a ${d(saida)}, para ${p} ${p === 1 ? "pessoa" : "pessoas"}. ${c.noites}, ${c.total}.`;
  pedido.hidden = true; pronto.hidden = false; $(".calendario").inert = true; pronto.focus();
});
function recomeca() {
  pedido.reset(); entrada = saida = foco = null; mes = abre;
  pessoas.replaceChildren();
  pronto.hidden = true; pedido.hidden = false; $(".calendario").inert = false; trocaQuarto();
}
$("#outro").addEventListener("click", () => { recomeca(); $("#mes").scrollIntoView({ block: "center" }); });

trocaQuarto();
