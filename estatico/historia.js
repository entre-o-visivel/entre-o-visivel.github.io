// Texto pessoal com perguntas. Nada é enviado.
import { el, memoria, acoes } from './util.js';
const P = [['descoberta', 'Como foi descobrir que você é autista?'], ['infancia', 'O que as pessoas não entendiam sobre você quando criança?'], ['bom', 'O que você gosta no seu jeito de ser?'], ['dificil', 'O que é difícil hoje e quase ninguém percebe?'], ['ajudou', 'Quem ou o que já ajudou você?'], ['recado', 'O que você gostaria que todo mundo soubesse?']];
const { estado, salvar } = memoria('historia', { r: {} });
const texto = () => P.filter(([k]) => estado.r[k]?.trim()).map(([k, t]) => `${t}\n${estado.r[k].trim()}`).join('\n\n') || 'Você ainda não escreveu nada.';
document.getElementById('app').replaceChildren(
  ...P.map(([k, t]) => el('div', { class: 'campo' }, el('label', { for: 'h-' + k }, t), el('textarea', { id: 'h-' + k, value: estado.r[k] || '', oninput: (e) => { estado.r[k] = e.target.value; salvar(); } }))),
  acoes({ texto, titulo: () => 'A minha história', arquivo: 'minha-historia.txt' }));
