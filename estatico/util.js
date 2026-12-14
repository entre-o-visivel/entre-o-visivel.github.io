// Funções usadas por todas as ferramentas.
export function ler(chave, padrao) {
  try { const v = localStorage.getItem('evi:' + chave); return v === null ? padrao : JSON.parse(v); } catch { return padrao; }
}
export function gravar(chave, valor) {
  try { localStorage.setItem('evi:' + chave, JSON.stringify(valor)); return true; } catch { return false; }
}
export function apagar(chave) { try { localStorage.removeItem('evi:' + chave); } catch { /* nada a apagar */ } }
export function apagarTudo() {
  try { Object.keys(localStorage).filter((k) => k.startsWith('evi:')).forEach((k) => localStorage.removeItem(k)); } catch { /* nada a apagar */ }
}

// Cria elementos sem usar HTML escrito pela pessoa (evita problemas de segurança).
export function el(tag, atributos = {}, ...filhos) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'html') n.innerHTML = v; // só para conteúdo do próprio site
    else if (k === 'value') n.value = v;
    else if (k === 'checked') n.checked = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...filhos.flat(Infinity).filter((f) => f !== null && f !== undefined && f !== false));
  return n;
}

export const hoje = () => new Date().toLocaleDateString('pt-BR');

// Memória de uma ferramenta: só vai para o aparelho se a pessoa marcar "Guardar".
export function memoria(nome, inicial) {
  const caixa = document.getElementById('guardar');
  const salvo = ler('f:' + nome, null);
  const estado = { ...structuredClone(inicial), ...(salvo || {}) };
  if (caixa) {
    caixa.checked = salvo !== null;
    caixa.addEventListener('change', () => (caixa.checked ? gravar('f:' + nome, estado) : apagar('f:' + nome)));
  }
  return { estado, salvar: () => { if (caixa?.checked) gravar('f:' + nome, estado); } };
}

export async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {
    const t = el('textarea', { value: texto, class: 'oculto', 'aria-hidden': 'true' });
    document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* sem permissão */ }
    t.remove(); return ok;
  }
}
export function baixar(nome, texto) {
  const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + texto.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' })), download: nome });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Imprime só o resultado, sem menu nem botões.
export function imprimir(conteudo) {
  document.getElementById('impressao')?.remove();
  const n = el('div', { id: 'impressao' }, conteudo);
  document.getElementById('conteudo').append(n);
  document.body.classList.add('so-resultado');
  const fim = () => { document.body.classList.remove('so-resultado'); n.remove(); window.removeEventListener('afterprint', fim); };
  window.addEventListener('afterprint', fim);
  window.print();
}
// Botões comuns: copiar, imprimir, baixar, e-mail e compartilhar.
export function acoes({ texto, titulo, arquivo, paraImprimir, email = true }) {
  const estado = el('p', { class: 'estado', role: 'status' });
  const avisar = (m) => { estado.textContent = ''; setTimeout(() => { estado.textContent = m; }, 30); };
  const b = (rotulo, f, classe = 'botao-simples') => el('button', { type: 'button', class: classe, onclick: f }, rotulo);
  return el('div', {}, el('div', { class: 'acoes' },
    b('Copiar texto', async () => avisar(await copiar(texto()) ? 'Texto copiado.' : 'Não foi possível copiar. Selecione o texto e copie à mão.'), 'botao'),
    b('Imprimir ou salvar em PDF', () => imprimir(paraImprimir ? paraImprimir() : el('div', { class: 'carta' }, texto()))),
    b('Baixar arquivo de texto', () => { baixar(arquivo, texto()); avisar('Arquivo baixado.'); }),
    email && b('Abrir no e-mail', () => { location.href = `mailto:?subject=${encodeURIComponent(titulo())}&body=${encodeURIComponent(texto().replace(/\n/g, '\r\n'))}`; }),
    navigator.share && b('Compartilhar', () => navigator.share({ title: titulo(), text: texto() }).catch(() => {}))), estado);
}
// Leva o foco ao título novo, para quem usa teclado ou leitor de tela.
export function focar(n) { n.setAttribute('tabindex', '-1'); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'start' }); }
