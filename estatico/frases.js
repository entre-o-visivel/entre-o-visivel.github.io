import { el, copiar } from './util.js';
const estado = el('p', { class: 'oculto', role: 'status' }); document.querySelector('.frases').append(estado);
document.querySelectorAll('.frases li').forEach((li) => {
  const texto = li.textContent; const b = el('button', { type: 'button', class: 'botao-simples', 'aria-label': `Copiar: ${texto}` }, 'Copiar');
  b.addEventListener('click', async () => { const ok = await copiar(texto); b.textContent = ok ? 'Copiado' : 'Não deu'; estado.textContent = ok ? 'Frase copiada.' : 'Não foi possível copiar.'; setTimeout(() => { b.textContent = 'Copiar'; }, 2500); });
  li.replaceChildren(el('span', {}, texto), b);
});
