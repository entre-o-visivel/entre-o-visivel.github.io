// "Contar ou não contar": mostra os dois lados. Nunca dá a resposta.
import { el, memoria, acoes, focar } from './util.js';
const app = document.getElementById('app');
const LUGARES = {
  trabalho: { nome: 'No trabalho onde já estou',
    a: ['Posso pedir adaptações com base na lei.', 'Posso explicar por que evito festas e barulho.', 'Vou gastar menos energia fingindo.', 'Há alguém lá que já mostrou respeito.', 'Preciso de horário diferente para terapias.'],
    c: ['Tenho medo de perder a vaga ou a promoção.', 'Já ouvi piadas ou comentários ruins ali.', 'Não quero que todos saibam.', 'Acho que vão duvidar de mim.', 'Estou bem do jeito que está.'],
    saber: ['Não encontramos lei que obrigue alguém a contar o diagnóstico ao chefe ou a colegas.', 'Para exigir adaptação ou usar cota, a empresa pode pedir comprovação.', 'O RH deve proteger essa informação. Ela é dado sensível (LGPD).'],
    frase: ['Trabalho melhor com as tarefas por escrito. Podemos combinar assim?', 'Sou uma pessoa autista. Estou contando para pedir um ajuste. Peço que isso fique só entre nós.'] },
  vaga: { nome: 'Em uma seleção de emprego',
    a: ['Quero usar a vaga reservada.', 'Preciso de adaptação na entrevista ou na prova.', 'Quero saber logo se a empresa respeita.'],
    c: ['Tenho medo de não passar por causa disso.', 'Não preciso de adaptação na seleção.', 'Prefiro que me conheçam primeiro.'],
    saber: ['Usar a vaga reservada é escolha sua. Se usar, você terá que comprovar.', 'Discriminar na seleção é proibido por lei.', 'Você pode contar depois de receber a proposta.'],
    frase: ['Preciso de uma adaptação na entrevista: receber as perguntas por escrito. É possível?'] },
  estudo: { nome: 'Na faculdade ou no curso',
    a: ['Preciso de prova em outro formato ou de mais tempo.', 'Quero apoio do setor de inclusão.', 'Professores vão entender faltas e pausas.', 'Posso conhecer outras pessoas autistas.'],
    c: ['Tenho medo de acharem que quero vantagem.', 'Não quero que os colegas saibam.', 'Ainda não me sinto à vontade com o diagnóstico.', 'Hoje consigo estudar sem adaptação.'],
    saber: ['Dá para contar só ao setor de inclusão e pedir sigilo.', 'Pergunte antes qual documento o setor pede.', 'Peça no começo do período. É mais fácil de organizar.'],
    frase: ['Preciso de prova escrita e de mais tempo. Com quem posso falar sobre adaptação?'] },
  pessoas: { nome: 'Para amigos, família ou namoro',
    a: ['Quero que entendam o meu jeito.', 'Quero parar de inventar desculpas.', 'Esta pessoa já me apoiou antes.', 'Preciso de ajuda em dias difíceis.'],
    c: ['Esta pessoa costuma espalhar o que ouve.', 'Acho que vai dizer que é frescura.', 'Não estou com energia para explicar agora.', 'Tenho medo de mudar a relação.'],
    saber: ['Você pode contar para uma pessoa só.', 'Não precisa provar nada nem mostrar laudo.', 'Se a reação for ruim, você pode encerrar a conversa.'],
    frase: ['Quero contar uma coisa importante. Só preciso que você escute: sou autista.', 'Não é falta de vontade. Lugar cheio me deixa mal por dias.'] },
  servico: { nome: 'Em serviço, loja ou consulta',
    a: ['Preciso da prioridade.', 'Preciso de um lugar mais calmo para esperar.', 'Quero que falem comigo de um jeito mais claro.'],
    c: ['Não preciso de nada diferente hoje.', 'Há muita gente ouvindo.', 'Não quero responder perguntas.'],
    saber: ['Para usar a prioridade, mostre a carteira ou o laudo. Não precisa contar a sua história.', 'O cordão de girassol é opcional.', 'Em exame de saúde oficial, como o da CNH, responda com a verdade. Informação falsa pode trazer problema depois. Em dúvida, fale antes com a Defensoria.'],
    frase: ['Tenho direito a atendimento prioritário. Este é o meu documento.', 'Preciso esperar em um lugar mais calmo. Pode me avisar quando for a minha vez?'] },
};
const PESOS = [['2', 'Pesa muito'], ['1', 'Pesa um pouco'], ['0', 'Não pesa']];
const MEIO = ['Falar só da necessidade, sem dizer o diagnóstico.', 'Contar para uma única pessoa e pedir sigilo.', 'Esperar um mês e olhar esta lista de novo.', 'Conversar antes com alguém de confiança, terapeuta ou associação.'];
const { estado, salvar } = memoria('contar', { etapa: 0, lugar: '', pesos: {}, extraA: '', extraC: '', quero: '' });
const ir = (n) => { estado.etapa = n; salvar(); desenhar(true); };
const navega = (texto = 'Continuar') => el('div', { class: 'navega' }, el('button', { type: 'button', class: 'botao-contorno', onclick: () => ir(estado.etapa - 1) }, 'Voltar'), el('button', { type: 'button', class: 'botao', onclick: () => ir(estado.etapa + 1) }, texto));
const campo = (id, rotulo, chave, ex) => el('div', { class: 'campo' }, el('label', { for: id }, rotulo), ex && el('span', { class: 'nota', id: id + '-ex' }, `Exemplo: ${ex}`), el('textarea', { id, 'aria-describedby': ex ? id + '-ex' : null, value: estado[chave], oninput: (e) => { estado[chave] = e.target.value; salvar(); } }));
const chaveDe = (lado, i) => `${estado.lugar}-${lado}-${i}`;

const motivos = (lado) => LUGARES[estado.lugar][lado].map((m, i) => {
  const k = chaveDe(lado, i);
  const botoes = PESOS.map(([v, t]) => el('button', { type: 'button', class: 'filtro', onclick: () => { estado.pesos[k] = estado.pesos[k] === v ? '' : v; salvar(); pintar(); } }, t));
  const pintar = () => botoes.forEach((b, j) => b.setAttribute('aria-pressed', estado.pesos[k] === PESOS[j][0]));
  pintar();
  return el('div', { class: 'motivo' }, el('p', {}, m), el('div', { class: 'escolhas', role: 'group', 'aria-label': m }, botoes));
});
const escolhidos = (lado) => [
  ...LUGARES[estado.lugar][lado].map((m, i) => [m, Number(estado.pesos[chaveDe(lado, i)] || 0)]).filter(([, p]) => p > 0).sort((x, y) => y[1] - x[1]).map(([m, p]) => `${m}${p === 2 ? ' (pesa muito)' : ''}`),
  ...(lado === 'a' ? estado.extraA : estado.extraC).split('\n').map((s) => s.trim()).filter(Boolean)];
function texto() {
  const L = LUGARES[estado.lugar]; const li = (a) => (a.length ? a.map((x) => '- ' + x).join('\n') : '- (nada marcado)');
  return `CONTAR OU NÃO CONTAR QUE SOU AUTISTA\n${L.nome}\n\nO que eu quero que mude:\n${estado.quero.trim() || '(não escrevi)'}\n\nO que pesa para contar:\n${li(escolhidos('a'))}\n\nO que pesa para não contar:\n${li(escolhidos('c'))}\n\nCaminhos do meio:\n${li(MEIO)}\n\nFrases que posso usar:\n${li(L.frase)}`;
}
function resumo() {
  const L = LUGARES[estado.lugar]; const ul = (a) => (a.length ? el('ul', {}, a.map((x) => el('li', {}, x))) : el('p', { class: 'nota' }, 'Nada marcado.'));
  return el('div', {}, estado.quero.trim() && el('p', {}, el('strong', {}, 'O que você quer que mude: '), estado.quero.trim()),
    el('div', { class: 'balanca' }, el('div', {}, el('h3', {}, 'Pesa para contar'), ul(escolhidos('a'))), el('div', {}, el('h3', {}, 'Pesa para não contar'), ul(escolhidos('c')))),
    el('h3', {}, 'Existem caminhos do meio'), ul(MEIO), el('h3', {}, 'Bom saber'), ul(L.saber), el('h3', {}, 'Frases que você pode usar'), ul(L.frase));
}
function desenhar(foco) {
  let t; let p; const L = LUGARES[estado.lugar];
  if (estado.etapa <= 0 || !L) {
    t = el('h2', {}, 'Onde ou para quem você pensa em contar?');
    p = [t, el('ul', { class: 'opcoes' }, Object.entries(LUGARES).map(([k, v]) => el('li', {}, el('button', { type: 'button', class: 'opcao', onclick: () => { estado.lugar = k; ir(1); } }, v.nome))))];
  } else if (estado.etapa === 1) {
    t = el('h2', {}, 'O que você quer que mude?');
    p = [el('p', { class: 'etapa' }, 'Parte 1 de 3'), t, el('p', {}, 'Às vezes a resposta já mostra o caminho. Se for um ajuste simples, talvez baste pedir o ajuste.'), campo('quero', 'Escreva com as suas palavras. Pode deixar vazio.', 'quero', 'quero poder usar abafador sem comentários'), navega()];
  } else if (estado.etapa === 2) {
    t = el('h2', {}, 'O que pesa para contar?');
    p = [el('p', { class: 'etapa' }, 'Parte 2 de 3'), t, ...motivos('a'), campo('xa', 'Outro motivo? Escreva um por linha.', 'extraA'), navega()];
  } else if (estado.etapa === 3) {
    t = el('h2', {}, 'O que pesa para não contar?');
    p = [el('p', { class: 'etapa' }, 'Parte 3 de 3'), t, ...motivos('c'), campo('xc', 'Outro motivo? Escreva um por linha.', 'extraC'), navega('Ver os dois lados')];
  } else {
    t = el('h2', {}, 'Os dois lados, juntos');
    p = [t, el('p', {}, 'Isto não é uma nota nem um conselho. A decisão é sua e não precisa ser hoje. Depois de contar, não dá para voltar atrás. Se não contar agora, você ainda pode contar depois.'), resumo(),
      acoes({ texto, titulo: () => 'Contar ou não contar', arquivo: 'contar-ou-nao.txt', email: false, paraImprimir: () => el('div', {}, el('h2', {}, `Contar ou não contar: ${L.nome}`), resumo()) }),
      el('div', { class: 'navega' }, el('button', { type: 'button', class: 'botao-contorno', onclick: () => ir(3) }, 'Voltar'), el('button', { type: 'button', class: 'botao-contorno', onclick: () => ir(0) }, 'Pensar em outro lugar'))];
  }
  app.replaceChildren(...p); if (foco) focar(t);
}
desenhar(false);
