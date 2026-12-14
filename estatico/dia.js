// Plano do dia com o que gasta e o que recarrega energia.
import { el, memoria, imprimir, hoje } from './util.js';
const app = document.getElementById('app');
const PERIODOS = [['manha', 'Manhã'], ['tarde', 'Tarde'], ['noite', 'Noite']];
const TIPOS = { gasta: 'Gasta energia', neutra: 'Tanto faz', recarrega: 'Recarrega' };
const PAUSAS = ['Ficar em silêncio', 'Ouvir música com fone', 'Interesse favorito', 'Comer com calma', 'Banho', 'Andar um pouco'];
const { estado, salvar } = memoria('dia', { t: [] });
const form = { texto: '', p: 'manha', e: 'neutra' };
const listas = el('div'); const resumo = el('div', { class: 'cartao-resultado', role: 'status' });
const de = (p) => estado.t.filter((x) => x.p === p);

function frase(g, r) {
  if (!estado.t.length) return 'Adicione a primeira coisa do seu dia.';
  const conta = `Coisas que gastam energia: ${g}. Coisas que recarregam: ${r}.`;
  if (g > r + 2) return `${conta} Pode ficar pesado. O que dá para passar para outro dia? Onde cabe uma pausa?`;
  if (g > r) return `${conta} Talvez caiba mais uma pausa.`;
  return `${conta} O dia parece equilibrado. Se precisar mudar o plano, tudo bem.`;
}
function pintar() {
  salvar();
  listas.replaceChildren(...PERIODOS.map(([p, nome]) => el('section', { class: 'periodo' }, el('h2', {}, nome),
    de(p).length ? el('ul', { class: 'tarefas' }, de(p).map((x) => el('li', {},
      el('label', {}, el('input', { type: 'checkbox', checked: x.ok, onchange: (e) => { x.ok = e.target.checked; salvar(); } }), el('span', {}, x.texto)),
      el('span', { class: 'energia ' + x.e }, TIPOS[x.e]),
      el('button', { type: 'button', class: 'botao-simples', 'aria-label': `Tirar: ${x.texto}`, onclick: () => { estado.t = estado.t.filter((y) => y !== x); pintar(); document.getElementById('d-texto').focus(); } }, 'Tirar'))))
      : el('p', { class: 'nota' }, 'Nada marcado. Descansar também vale.'))));
  const g = estado.t.filter((x) => x.e === 'gasta').length; const r = estado.t.filter((x) => x.e === 'recarrega').length;
  resumo.replaceChildren(el('h2', {}, 'A energia do dia'), el('div', { class: 'medidor', 'aria-hidden': 'true' }, Array.from({ length: g + r }, (_, i) => el('i', { class: i < g ? 'gasta' : '' }))), el('p', {}, frase(g, r)));
}
const por = (texto, e) => { estado.t.push({ texto, p: form.p, e, ok: false }); pintar(); };
function adicionar() {
  const c = document.getElementById('d-texto'); const t = form.texto.trim();
  if (t) { por(t, form.e); form.texto = ''; c.value = ''; }
  c.focus();
}
const radios = (legenda, nome, ops) => el('fieldset', { class: 'campo' }, el('legend', {}, legenda), ops.map(([v, t]) => el('label', {}, el('input', { type: 'radio', name: nome, checked: form[nome] === v, onchange: () => { form[nome] = v; } }), t)));
app.replaceChildren(
  el('div', { class: 'cartao-resultado' }, el('h2', {}, 'Adicionar ao dia'),
    el('div', { class: 'campo' }, el('label', { for: 'd-texto' }, 'O que você vai fazer?'), el('input', { id: 'd-texto', type: 'text', autocomplete: 'off', oninput: (e) => { form.texto = e.target.value; }, onkeydown: (e) => { if (e.key === 'Enter') adicionar(); } })),
    radios('Quando?', 'p', PERIODOS), radios('E a energia?', 'e', Object.entries(TIPOS)),
    el('div', { class: 'acoes' }, el('button', { type: 'button', class: 'botao', onclick: adicionar }, 'Adicionar')),
    el('p', {}, 'Ou toque em uma pausa. Ela entra no período escolhido acima.'),
    el('div', { class: 'escolhas' }, PAUSAS.map((s) => el('button', { type: 'button', class: 'filtro', onclick: () => por(s, 'recarrega') }, s)))),
  resumo, listas,
  el('div', { class: 'acoes' },
    el('button', { type: 'button', class: 'botao-simples', onclick: () => imprimir(el('div', {}, el('h2', {}, `Meu dia, ${hoje()}`), PERIODOS.map(([p, n]) => [el('h3', {}, n), el('ul', {}, de(p).map((x) => el('li', {}, `☐ ${x.texto} (${TIPOS[x.e].toLowerCase()})`)))]))) }, 'Imprimir'),
    el('button', { type: 'button', class: 'botao-simples', onclick: () => { estado.t.forEach((x) => { x.ok = false; }); pintar(); } }, 'Desmarcar tudo para usar amanhã')));
pintar();
