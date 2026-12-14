// Busca e filtro em "Direitos" e "Onde pedir ajuda".
const area = document.querySelector('[data-lista]');
const tipo = area.dataset.lista; const atributo = area.dataset.atributo;
const itens = [...area.querySelectorAll('.' + tipo)];
const simples = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const textos = itens.map((i) => simples(i.textContent));
const busca = document.getElementById('busca'); const resultado = document.getElementById('resultado');
const filtros = [...area.querySelectorAll('.filtro')]; let filtro = '';
const nome = tipo === 'direito' ? ['direito', 'direitos'] : ['contato', 'contatos'];
function atualizar() {
  const palavras = simples(busca.value).split(/\s+/).filter(Boolean); let n = 0;
  itens.forEach((i, k) => { const ok = (!filtro || i.dataset[atributo].split(' ').includes(filtro)) && palavras.every((p) => textos[k].includes(p)); i.hidden = !ok; if (ok) n++; });
  resultado.textContent = n ? `${n} ${nome[n === 1 ? 0 : 1]}` : 'Nada encontrado. Tente uma palavra mais curta ou toque em “Todos”.';
}
area.querySelector('.busca').hidden = false;
busca.addEventListener('input', atualizar);
filtros.forEach((f) => f.addEventListener('click', () => { filtro = f.dataset.filtro; filtros.forEach((x) => x.setAttribute('aria-pressed', x === f)); atualizar(); }));
atualizar();
