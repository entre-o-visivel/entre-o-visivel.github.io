// Menu, ajustes de tela, guias passo a passo, listas, leitura em voz alta e uso sem internet.
import { ler, gravar, apagar, el, focar } from './util.js';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const raiz = document.documentElement;

// ----- Menu no celular -----
const botaoMenu = $('#abrir-menu'); const menu = $('#menu');
botaoMenu.hidden = false;
const abrirMenu = (a) => { menu.classList.toggle('aberto', a); botaoMenu.setAttribute('aria-expanded', a); };
botaoMenu.addEventListener('click', () => abrirMenu(!menu.classList.contains('aberto')));

// ----- Ajustes de tela -----
const painel = $('#ajustes'); const botaoAjustes = $('#abrir-ajustes');
const padrao = { texto: '1', cores: 'claro', espaco: '1', foco: '' };
let ajustes = { ...padrao, ...ler('ajustes', {}) };
const aplicar = () => {
  for (const k of Object.keys(padrao)) { if (ajustes[k]) raiz.setAttribute('data-' + k, ajustes[k]); else raiz.removeAttribute('data-' + k); }
  $$('input', painel).forEach((i) => { i.checked = i.type === 'checkbox' ? ajustes[i.name] === i.value : ajustes[i.name] === i.value; });
};
aplicar();
botaoAjustes.hidden = false;
const abrirAjustes = (a) => { painel.hidden = !a; botaoAjustes.setAttribute('aria-expanded', a); if (a) focar($('#ajustes-titulo')); else botaoAjustes.focus(); };
botaoAjustes.addEventListener('click', () => abrirAjustes(painel.hidden));
$('#fechar-ajustes').addEventListener('click', () => abrirAjustes(false));
painel.addEventListener('change', (e) => { const i = e.target; ajustes[i.name] = i.type === 'checkbox' ? (i.checked ? i.value : '') : i.value; gravar('ajustes', ajustes); aplicar(); });
$('#limpar-ajustes').addEventListener('click', () => { ajustes = { ...padrao }; apagar('ajustes'); aplicar(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!painel.hidden) abrirAjustes(false);
  else if (menu.classList.contains('aberto')) { abrirMenu(false); botaoMenu.focus(); }
});

// ----- Guias: um passo de cada vez -----
const guia = $('[data-guia]');
if (guia) {
  const passos = $$('.passo', guia);
  const area = el('div', { class: 'passos-area' });
  passos[0].before(area); area.append(...passos);
  const um = el('button', { type: 'button', class: 'filtro' }, 'Um passo por vez');
  const tudo = el('button', { type: 'button', class: 'filtro' }, 'Ver tudo junto');
  const modo = el('div', { class: 'modo', role: 'group', 'aria-label': 'Como mostrar os passos' }, um, tudo);
  const trilha = el('nav', { class: 'trilha', 'aria-label': 'Passos' }, el('ol', {}, passos.map((p, i) => el('li', {}, el('button', { type: 'button', onclick: () => ir(i) }, el('b', { 'aria-hidden': 'true' }, String(i + 1)), el('span', {}, p.dataset.titulo))))));
  const volta = el('button', { type: 'button', class: 'botao-contorno', onclick: () => ir(atual - 1) }, 'Passo anterior');
  const segue = el('button', { type: 'button', class: 'botao', onclick: () => ir(atual + 1) }, 'Próximo passo');
  area.before(modo, trilha); area.append(el('div', { class: 'navega' }, volta, segue));
  let atual = 0;
  const mostrar = () => {
    passos.forEach((p, i) => p.classList.toggle('atual', i === atual));
    $$('button', trilha).forEach((b, i) => (i === atual ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    volta.hidden = atual === 0; segue.hidden = atual === passos.length - 1;
  };
  const ir = (i) => { atual = i; mostrar(); history.replaceState(null, '', `#passo-${i + 1}`); focar($('h2', passos[i])); };
  const trocar = (porVez) => { guia.classList.toggle('um-por-vez', porVez); um.setAttribute('aria-pressed', porVez); tudo.setAttribute('aria-pressed', !porVez); };
  um.addEventListener('click', () => { trocar(true); gravar('um-por-vez', true); });
  tudo.addEventListener('click', () => { trocar(false); gravar('um-por-vez', false); });
  const doEndereco = () => { const m = location.hash.match(/^#passo-(\d+)$/); if (m && passos[m[1] - 1]) { atual = m[1] - 1; mostrar(); return true; } return false; };
  doEndereco(); mostrar(); trocar(ler('um-por-vez', true));
  window.addEventListener('hashchange', doEndereco);
}

// ----- Listas para marcar -----
const marcas = ler('marcas', {});
$$('[data-guardar]').forEach((c) => {
  c.checked = !!marcas[c.dataset.guardar];
  c.addEventListener('change', () => { if (c.checked) marcas[c.dataset.guardar] = 1; else delete marcas[c.dataset.guardar]; gravar('marcas', marcas); });
});

// ----- Ouvir e imprimir -----
const barra = $('#barra-leitura');
if (barra) {
  barra.hidden = false;
  $('#imprimir').addEventListener('click', () => window.print());
  const ouvir = $('#ouvir'); const parar = $('#parar'); const voz = window.speechSynthesis;
  if (!voz || !window.SpeechSynthesisUtterance) ouvir.hidden = true;
  else {
    const rotulo = $('span', ouvir); let fila = []; let estado = 'parado';
    const terminar = () => { estado = 'parado'; fila = []; voz.cancel(); rotulo.textContent = 'Ouvir esta página'; parar.hidden = true; };
    const falar = () => {
      if (estado !== 'lendo') return;
      const t = fila[0]; if (!t) return terminar();
      const f = new SpeechSynthesisUtterance(t); f.lang = 'pt-BR'; f.rate = 0.95;
      const v = voz.getVoices().find((x) => /^pt[-_]BR/i.test(x.lang)); if (v) f.voice = v;
      f.onend = () => { if (estado === 'lendo') { fila.shift(); falar(); } };
      f.onerror = (e) => { if (!['interrupted', 'canceled'].includes(e.error)) terminar(); };
      voz.speak(f);
    };
    const juntar = () => {
      const alvo = guia?.classList.contains('um-por-vez') ? $('.passo.atual') : $('#conteudo');
      return $$('h1,h2,h3,p,li,th,td,blockquote', alvo).filter((n) => !n.closest('[hidden],.barra-leitura,.modo,.trilha,.navega,.acoes,.caminho,#app') && !$('p,li', n) && n.offsetParent)
        .flatMap((n) => { const c = n.cloneNode(true); $$('.lei,.num', c).forEach((x) => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[\p{Lu}“])/u); }).map((t) => t.trim()).filter((t) => /\p{L}|\d/u.test(t));
    };
    ouvir.addEventListener('click', () => {
      if (estado === 'lendo') { estado = 'pausa'; voz.cancel(); rotulo.textContent = 'Continuar'; return; }
      if (estado === 'parado') fila = juntar();
      voz.cancel(); estado = 'lendo'; rotulo.textContent = 'Pausar'; parar.hidden = false; falar();
    });
    parar.addEventListener('click', () => { terminar(); ouvir.focus(); });
    window.addEventListener('pagehide', terminar);
  }
}

// ----- Uso sem internet -----
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
