// "Recebi um não": duas perguntas, explicação, passos e pedido pronto.
import { negativas, leis, contatos, icones } from './dados.js';
import { el, acoes, focar, hoje } from './util.js';
const app = document.getElementById('app');
const svg = (n) => el('span', { html: `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${icones[n]}</svg>` }).firstChild;
const quem = { modo: 'eu', escolheu: false, nome: '', outra: '', contato: '', cidade: '' };
const valores = {};

const opcao = (texto, f, icone) => el('li', {}, el('button', { type: 'button', class: 'opcao', onclick: f }, icone && svg(icone), el('span', {}, texto)));
const ir = (h) => { if (location.hash === h) desenhar(); else location.hash = h; };
const voltar = (h, t) => el('p', {}, el('button', { type: 'button', class: 'botao-simples', onclick: () => ir(h) }, t));

function inicio() {
  const t = el('h2', { class: 'pergunta-titulo' }, 'Quem disse não?');
  return [t, [el('p', { class: 'etapa' }, 'Pergunta 1 de 2'), t, el('ul', { class: 'opcoes' }, negativas.map((n) => opcao(n.nome, () => ir('#' + n.id), n.icone)))]];
}
function situacoes(n) {
  const t = el('h2', { class: 'pergunta-titulo' }, 'O que aconteceu?');
  return [t, [voltar('#', 'Voltar para a pergunta 1'), el('p', { class: 'etapa' }, `Pergunta 2 de 2: ${n.nome}`), t, el('ul', { class: 'opcoes' }, n.itens.map((i) => opcao(i.nome, () => ir(`#${n.id}/${i.id}`)))), el('p', { class: 'depois' }, 'Não achou o seu caso? Veja ', el('a', { href: 'ajuda.html' }, 'onde pedir ajuda'), '.')]];
}
function montar(i) {
  const v = (valores[i.id] ||= {});
  // Campo vazio vira um espaço para preencher à mão.
  const trocar = (s) => s.replace(/\{(\w+)\}/g, (_, k) => (v[k] || '').trim().replace(/[.\s]+$/, (f) => (f.includes('.') && /\.\.\./.test(f) ? '...' : '')) || '____________');
  const nome = quem.nome.trim() || '____________';
  const ap = i.semApresentacao ? '' : quem.modo === 'eu' ? `Meu nome é ${nome}. Sou uma pessoa autista.\n\n` : `Meu nome é ${nome}. Escrevo em nome de ${quem.outra.trim() || '____________'}, pessoa autista.\n\n`;
  return `Para: ${trocar(i.para)}\nAssunto: ${i.assunto}\n\n${ap}${trocar(i.corpo)}\n\n${quem.cidade.trim() || 'Cidade: ____________'}, ${hoje()}\n\n${nome}\n${quem.contato.trim() ? 'Contato: ' + quem.contato.trim() : 'Contato: ____________'}`;
}
function resultado(n, i) {
  // Em casos que costumam ser de criança, já começa em nome de outra pessoa. A escolha feita à mão sempre vale.
  if (!quem.escolheu) quem.modo = i.porOutraPessoa ? 'outra' : 'eu';
  const v = (valores[i.id] ||= {});
  const t = el('h2', { class: 'pergunta-titulo' }, i.nome);
  const carta = el('textarea', { id: 'carta', spellcheck: 'true', 'aria-label': 'Texto do pedido. Você pode mudar.' });
  const aviso = el('p', { class: 'nota' }, 'Você pode mudar o texto antes de enviar. Se voltar a preencher os campos acima, ele é montado de novo.');
  const atualizar = () => { carta.value = montar(i); };
  const campo = (id, rotulo, exemplo, obj, chave, longo) => {
    const e = el(longo ? 'textarea' : 'input', { id, type: longo ? null : 'text', autocomplete: 'off', value: obj[chave] || '', 'aria-describedby': exemplo ? id + '-ex' : null, oninput: (x) => { obj[chave] = x.target.value; atualizar(); } });
    return el('div', { class: 'campo' }, el('label', { for: id }, rotulo), exemplo && el('span', { class: 'nota', id: id + '-ex' }, `Exemplo: ${exemplo}`), e);
  };
  const outra = el('div', { hidden: quem.modo === 'eu' }, campo('q-outra', 'Nome da pessoa autista', '', quem, 'outra'));
  const radio = (valor, texto) => el('label', {}, el('input', { type: 'radio', name: 'quem', checked: quem.modo === valor, onchange: () => { quem.modo = valor; quem.escolheu = true; outra.hidden = valor === 'eu'; atualizar(); } }), texto);
  atualizar();
  const longos = new Set(['fato', 'exemplos', 'dificuldade', 'situacao', 'falta']);
  return [t, [
    voltar('#' + n.id, 'Voltar para a pergunta 2'), el('p', { class: 'etapa' }, n.nome), t,
    el('section', { class: 'cartao-resultado' }, el('h3', {}, 'Entenda'), el('p', {}, i.entenda), el('p', {}, i.leis.map((l) => el('a', { class: 'lei', href: `direitos.html#${l}` }, leis[l].norma.split(';')[0])))),
    el('section', { class: 'cartao-resultado' }, el('h3', {}, 'Faça nesta ordem'), el('ol', {}, i.passos.map((p) => el('li', {}, p))), el('p', {}, el('a', { href: n.guia }, n.guia === 'direitos.html' ? 'Ver a lista de direitos' : 'Ver o passo a passo completo'))),
    el('section', { class: 'cartao-resultado' }, el('h3', {}, 'Monte o seu pedido'), el('p', {}, 'Preencha o que souber. O que ficar vazio vira uma linha para completar à mão. Nada é enviado para nós.'),
      !i.semApresentacao && el('fieldset', { class: 'campo' }, el('legend', {}, 'Quem está pedindo?'), radio('eu', 'Eu, que sou autista'), radio('outra', 'Eu, em nome de outra pessoa')),
      campo('q-nome', 'Seu nome completo', '', quem, 'nome'), !i.semApresentacao && outra,
      i.campos.map(([k, r, ex]) => campo('c-' + k, r, ex, v, k, longos.has(k))),
      campo('q-cidade', 'Sua cidade', '', quem, 'cidade'), campo('q-contato', 'Telefone ou e-mail para resposta', '', quem, 'contato'),
      el('h3', {}, 'O seu pedido'), aviso, carta,
      acoes({ texto: () => carta.value, titulo: () => i.assunto, arquivo: `pedido-${i.id}.txt` }),
      el('p', { class: 'nota' }, 'Entregou em papel? Leve duas cópias e peça para assinarem e datarem a sua. Enviou por e-mail? Guarde a mensagem.')),
    el('section', {}, el('h2', {}, 'Se não resolver'), i.contatos.map((c) => el('div', { html: contatos[c].html }).firstElementChild)),
    el('p', { class: 'depois' }, el('button', { type: 'button', class: 'botao-simples', onclick: () => ir('#') }, 'Começar de novo'))]];
}
let primeira = true;
function desenhar() {
  const [a, b] = location.hash.slice(1).split('/');
  const n = negativas.find((x) => x.id === a); const i = n?.itens.find((x) => x.id === b);
  const [titulo, partes] = i ? resultado(n, i) : n ? situacoes(n) : inicio();
  app.replaceChildren(...partes.filter(Boolean));
  if (!primeira) focar(titulo); primeira = false;
}
window.addEventListener('hashchange', desenhar);
desenhar();
