// Cartão de apoio para mostrar na tela ou imprimir.
import { el, memoria, imprimir } from './util.js';
const app = document.getElementById('app');
const FALAS = ['Estou com dificuldade de falar agora.', 'Sou uma pessoa autista.', 'Preciso de um lugar calmo.', 'Preciso de mais tempo para responder.', 'Tenho direito a atendimento prioritário.'];
const AJUDA = ['Falar baixo e devagar', 'Frases curtas', 'Uma pergunta por vez', 'Escrever em vez de falar', 'Diminuir som e luz', 'Esperar sem falar', 'Me deixar sair', 'Chamar a minha pessoa de confiança'];
const PIORA = ['Tocar em mim', 'Muita gente em volta', 'Fazer muitas perguntas', 'Gritar', 'Filmar', 'Mandar eu me acalmar'];
const { estado, salvar } = memoria('cartao', { falas: [FALAS[0]], ajuda: [], piora: [], nome: '', outro: '', pessoa: '', fone: '', saude: '' });

function cartao(comLink) {
  const lista = (t, a) => a.length > 0 && [el('h3', {}, t), el('ul', {}, a.map((x) => el('li', {}, x)))];
  const ajuda = [...estado.ajuda, ...estado.outro.split('\n').map((s) => s.trim()).filter(Boolean)];
  let numero = estado.fone.replace(/[^\d+]/g, '').replace(/^0+/, '');
  if (/^\d{10,11}$/.test(numero)) numero = '+55' + numero; // com DDD, funciona de qualquer aparelho
  return el('div', { class: 'cartao-apoio' }, estado.falas.map((f) => el('p', { class: 'fala' }, f)),
    estado.nome.trim() && el('p', {}, `Meu nome é ${estado.nome.trim()}.`), lista('O que ajuda', ajuda), lista('Por favor, evite', estado.piora),
    estado.saude.trim() && [el('h3', {}, 'Importante para a saúde'), el('p', {}, estado.saude.trim())],
    (estado.pessoa.trim() || numero) && [el('h3', {}, 'Ligue para'), el('p', {}, estado.pessoa.trim(), ' ', numero && (comLink ? el('a', { href: 'tel:' + numero }, estado.fone.trim()) : estado.fone.trim()))]);
}
const ver = el('div');
const atualizar = () => { salvar(); ver.replaceChildren(cartao(true)); };
const marcar = (legenda, opcoes, chave) => el('fieldset', { class: 'campo' }, el('legend', {}, legenda), opcoes.map((o) => el('label', {}, el('input', { type: 'checkbox', checked: estado[chave].includes(o), onchange: (e) => { estado[chave] = opcoes.filter((x) => (x === o ? e.target.checked : estado[chave].includes(x))); atualizar(); } }), o)));
const campo = (id, rotulo, chave, { dica, longo, tipo = 'text' } = {}) => el('div', { class: 'campo' }, el('label', { for: id }, rotulo), dica && el('span', { class: 'nota', id: id + '-ex' }, dica), el(longo ? 'textarea' : 'input', { id, type: longo ? null : tipo, autocomplete: 'off', 'aria-describedby': dica ? id + '-ex' : null, value: estado[chave], oninput: (e) => { estado[chave] = e.target.value; atualizar(); } }));

function telaCheia(origem) {
  const resto = [...document.body.children];
  const tecla = (e) => { if (e.key === 'Escape') fechar(); };
  const fechar = () => { f.remove(); resto.forEach((n) => { n.inert = false; }); document.removeEventListener('keydown', tecla); origem.focus(); };
  const f = el('div', { class: 'cartao-cheio', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Cartão de apoio', tabindex: '-1' }, cartao(true), el('div', { class: 'acoes' }, el('button', { type: 'button', class: 'botao', onclick: fechar }, 'Fechar o cartão')));
  resto.forEach((n) => { n.inert = true; });
  document.addEventListener('keydown', tecla); document.body.append(f); f.focus();
}
app.replaceChildren(
  el('h2', {}, 'Monte o seu cartão'),
  marcar('O que o cartão diz primeiro', FALAS, 'falas'),
  campo('k-nome', 'Nome que você gosta de usar', 'nome', { dica: 'Pode deixar vazio.' }),
  marcar('O que ajuda', AJUDA, 'ajuda'),
  campo('k-outro', 'Outra coisa que ajuda', 'outro', { dica: 'Escreva uma por linha.', longo: true }),
  marcar('O que evitar', PIORA, 'piora'),
  campo('k-saude', 'Informação de saúde importante', 'saude', { dica: 'Exemplo: alergia a um remédio. Só escreva se quiser mostrar.' }),
  campo('k-pessoa', 'Pessoa de confiança', 'pessoa'),
  campo('k-fone', 'Telefone dessa pessoa', 'fone', { dica: 'Com DDD.', tipo: 'tel' }),
  el('h2', {}, 'Como vai ficar'), ver,
  el('div', { class: 'acoes' }, el('button', { type: 'button', class: 'botao', onclick: (e) => telaCheia(e.currentTarget) }, 'Mostrar em tela cheia'), el('button', { type: 'button', class: 'botao-simples', onclick: () => imprimir(cartao(false)) }, 'Imprimir')),
  el('p', { class: 'nota' }, 'Dica: tire uma foto da tela cheia. Assim o cartão fica na sua galeria, mesmo sem internet.'));
atualizar();
