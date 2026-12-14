// "Preparar avaliação": uma pergunta por vez, depois a folha pronta.
import { el, memoria, acoes, focar, hoje } from './util.js';
const app = document.getElementById('app');
const AJUDA = ['Faço sem ajuda', 'Faço com lembrete ou ajuda', 'Alguém faz por mim', 'Não consigo fazer'];
const PERGUNTAS = [
  ['rotina', 'Acordar, dormir e seguir a rotina', 'Alguém precisa acordar ou lembrar você? Você dorme bem? O que acontece se a rotina muda?', 'Se ninguém me chama, perco a hora. Quando o horário muda, não consigo começar nada.'],
  ['higiene', 'Banho, roupa, dentes e banheiro', 'Você faz sem ninguém lembrar? Alguma roupa, água ou cheiro incomoda?', 'Nos dias de cansaço esqueço o banho. Só uso roupa sem etiqueta.'],
  ['comer', 'Comer', 'Você come de tudo? Esquece de comer? Quem prepara a comida?', 'Como sempre os mesmos cinco alimentos. Se muda a marca, não como.'],
  ['casa', 'Cuidar da casa e das suas coisas', 'Como você arruma o quarto, de verdade? Quem cozinha, limpa e faz compras?', 'Eu afasto as coisas da cama e deito. Quem arruma é outra pessoa.'],
  ['sair', 'Sair de casa e usar transporte', 'Você sai sem companhia? O que acontece em lugar cheio ou desconhecido?', 'Só vou a lugares que já conheço. No ônibus cheio, desço antes e vou andando.'],
  ['conversar', 'Conversar e ser entendido', 'Você consegue pedir ajuda? Fala com quem não conhece? Usa o telefone?', 'Não atendo telefone. Em consulta, digo que está tudo bem e só depois lembro do que queria falar.'],
  ['sentidos', 'Barulho, luz, cheiro, calor e toque', 'O que incomoda? O que o seu corpo sente? Quanto tempo leva para se recuperar?', 'Com muito barulho sinto enjoo. Depois preciso ficar horas no quarto escuro.'],
  ['mudancas', 'Mudanças e imprevistos', 'O que acontece quando um plano muda de repente?', 'Desmarcaram uma consulta e eu não consegui fazer mais nada naquele dia.'],
  ['dinheiro', 'Dinheiro, documentos e compromissos', 'Você paga contas e cumpre prazos? Alguém cuida disso com você?', 'Outra pessoa paga as contas. Já perdi prazo por não entender a carta.'],
  ['trabalho', 'Estudo ou trabalho', 'O que fica difícil? Já precisou parar ou sair? Que ajuda você tem?', 'Já saí de um emprego por causa do barulho.'],
  ['crises', 'Crises e segurança', 'Com que frequência acontece uma crise? Você já se machucou ou saiu sem rumo? Quem ajuda?', 'Umas duas vezes por semana. Alguém fica comigo até passar.'],
];
const { estado, salvar } = memoria('avaliacao', { i: 0, nome: '', ajudou: '', r: {}, convive: '' });
const FIM = PERGUNTAS.length + 2;
const respondidas = () => PERGUNTAS.map(([id, titulo]) => ({ titulo, ...(estado.r[id] || {}) })).filter((r) => r.ajuda || r.texto?.trim());

function texto() {
  const l = ['COMO É O MEU DIA A DIA', '', `Nome: ${estado.nome.trim() || '____________'}`];
  if (estado.ajudou.trim()) l.push(`Quem ajudou a escrever: ${estado.ajudou.trim()}`);
  l.push(`Data: ${hoje()}`, '');
  for (const r of respondidas()) l.push(r.titulo.toUpperCase(), ...(r.ajuda ? [r.ajuda + '.'] : []), ...(r.texto?.trim() ? [r.texto.trim()] : []), '');
  if (estado.convive.trim()) l.push('RELATO DE QUEM CONVIVE', estado.convive.trim(), '');
  l.push('Peço que este relato seja lido e juntado ao processo ou prontuário.', '', 'Assinatura: ______________________________');
  return l.join('\n');
}
function relatorio() {
  return el('div', { class: 'relatorio' }, el('h2', {}, 'Como é o meu dia a dia'),
    el('p', {}, el('strong', {}, 'Nome: '), estado.nome.trim() || '____________________'),
    estado.ajudou.trim() && el('p', {}, el('strong', {}, 'Quem ajudou a escrever: '), estado.ajudou.trim()),
    el('p', {}, el('strong', {}, 'Data: '), hoje()),
    respondidas().map((r) => [el('h3', {}, r.titulo), r.ajuda && el('p', {}, el('strong', {}, r.ajuda + '.')), r.texto?.trim() && el('p', {}, r.texto.trim())]),
    estado.convive.trim() && [el('h3', {}, 'Relato de quem convive'), el('p', {}, estado.convive.trim())],
    el('p', {}, 'Peço que este relato seja lido e juntado ao processo ou prontuário.'), el('p', {}, 'Assinatura: ______________________________'));
}
const entrada = (id, rotulo, valor, f, { longo, exemplo } = {}) => el('div', { class: 'campo' }, el('label', { for: id }, rotulo), exemplo && el('span', { class: 'nota', id: id + '-ex' }, `Exemplo: ${exemplo}`), el(longo ? 'textarea' : 'input', { id, type: longo ? null : 'text', autocomplete: 'off', value: valor || '', 'aria-describedby': exemplo ? id + '-ex' : null, oninput: (e) => { f(e.target.value); salvar(); } }));
const ir = (i) => { estado.i = i; salvar(); desenhar(true); };
const navega = (rotulo = 'Continuar') => el('div', { class: 'navega' }, estado.i > 0 && el('button', { type: 'button', class: 'botao-contorno', onclick: () => ir(estado.i - 1) }, 'Voltar'), el('button', { type: 'button', class: 'botao', onclick: () => ir(estado.i + 1) }, rotulo));

function desenhar(foco) {
  let t; let p;
  if (estado.i === 0) {
    t = el('h2', {}, 'Antes de começar');
    p = [t, el('p', {}, `São ${PERGUNTAS.length} perguntas curtas. Você pode pular as que não servem para você e parar quando quiser.`),
      entrada('a-nome', 'Nome da pessoa autista', estado.nome, (v) => { estado.nome = v; }),
      entrada('a-ajudou', 'Alguém está ajudando a escrever? Nome e relação', estado.ajudou, (v) => { estado.ajudou = v; }, { exemplo: 'Maria, mãe' }), navega('Começar')];
  } else if (estado.i <= PERGUNTAS.length) {
    const [id, titulo, dica, ex] = PERGUNTAS[estado.i - 1]; const r = (estado.r[id] ||= {});
    t = el('h2', { class: 'pergunta-titulo' }, titulo);
    const botoes = AJUDA.map((a) => el('button', { type: 'button', class: 'opcao', onclick: () => { r.ajuda = r.ajuda === a ? '' : a; salvar(); pintar(); } }, a));
    const pintar = () => botoes.forEach((b, k) => b.setAttribute('aria-pressed', r.ajuda === AJUDA[k]));
    pintar();
    p = [el('p', { class: 'etapa' }, `Pergunta ${estado.i} de ${PERGUNTAS.length}`), t, el('p', {}, dica), el('ul', { class: 'opcoes' }, botoes.map((b) => el('li', {}, b))),
      entrada('a-' + id, 'Conte um exemplo que aconteceu de verdade', r.texto, (v) => { r.texto = v; }, { longo: true, exemplo: ex }), navega()];
  } else if (estado.i < FIM) {
    t = el('h2', { class: 'pergunta-titulo' }, 'Quem convive com você quer contar algo?');
    p = [el('p', { class: 'etapa' }, 'Última parte, opcional'), t, el('p', {}, 'Esta parte é para alguém da família, amigo ou profissional que acompanha. Conte que ajuda você dá, quantas vezes por dia e o que acontece quando não pode ajudar.'),
      entrada('a-convive', 'Relato de quem convive', estado.convive, (v) => { estado.convive = v; }, { longo: true }), navega('Ver a folha pronta')];
  } else {
    t = el('h2', {}, 'A sua folha está pronta');
    p = [t, el('p', {}, 'Leia com calma. Se algo não estiver certo, volte e mude. Imprima duas cópias: uma para entregar e outra para guardar.'), relatorio(),
      acoes({ texto, titulo: () => 'Como é o meu dia a dia', arquivo: 'meu-dia-a-dia.txt', paraImprimir: relatorio }),
      el('div', { class: 'navega' }, el('button', { type: 'button', class: 'botao-contorno', onclick: () => ir(estado.i - 1) }, 'Voltar'), el('button', { type: 'button', class: 'botao-contorno', onclick: () => ir(0) }, 'Ir para o começo'))];
  }
  app.replaceChildren(...p); if (foco) focar(t);
}
desenhar(false);
