// Teste visual automático. Com o site aberto em http://localhost:4173, cole no console do navegador.
// Confere em todas as páginas: rolagem lateral, contraste, tamanho dos botões, nomes dos campos e títulos.
async function conferirSite({ larguras = [320, 375, 768, 1280], cores = ['claro', 'suave', 'escuro', 'contraste'], textos = ['1', '3'] } = {}) {
  const mapa = await (await fetch('sitemap.xml')).text();
  const paginas = [...mapa.matchAll(/<loc>[^<]*\/([^/<]*)<\/loc>/g)].map((m) => m[1] || 'index.html');
  for (const extra of ['404.html', 'folha-carteira.html', 'folha-avaliacao.html', 'folha-atender.html', 'folha-contatos.html']) if (!paginas.includes(extra)) paginas.push(extra);
  const problemas = new Set();
  const quadro = document.createElement('iframe');
  quadro.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms');
  document.body.append(quadro);
  const abrir = (u) => new Promise((ok) => { quadro.onload = () => setTimeout(ok, 120); quadro.src = u; });
  const cor = (t) => { const m = t.match(/[\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m; };
  const luz = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const razao = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const p of paginas) {
    await abrir(p);
    const d = quadro.contentDocument; const w = quadro.contentWindow;
    if (d.querySelectorAll('h1').length !== 1) problemas.add(`${p}: precisa de um único h1`);
    let antes = 0;
    d.querySelectorAll('h1,h2,h3,h4').forEach((h) => { if (!h.offsetParent) return; const n = Number(h.tagName[1]); if (n > antes + 1) problemas.add(`${p}: título pula nível em "${h.textContent.trim().slice(0, 40)}"`); antes = n; });
    d.querySelectorAll('input,textarea,select').forEach((c) => { if (!c.labels?.length && !c.getAttribute('aria-label')) problemas.add(`${p}: campo sem nome (${c.id || c.name})`); });
    d.querySelectorAll('a,button').forEach((b) => { if (!(b.textContent.trim() || b.getAttribute('aria-label'))) problemas.add(`${p}: botão ou link sem nome`); });
    for (const t of textos) for (const l of larguras) {
      quadro.style.cssText = `position:fixed;left:0;top:0;width:${l}px;height:800px;border:0;z-index:-1`;
      d.documentElement.dataset.texto = t; await new Promise((r) => setTimeout(r, 20));
      if (d.documentElement.scrollWidth > l + 1) {
        const fora = [...d.body.querySelectorAll('*')].find((n) => n.getBoundingClientRect().right > l + 1 && n.offsetParent);
        problemas.add(`${p}: rolagem lateral em ${l}px, letra ${t} (${fora?.tagName}.${fora?.className})`);
      }
      if (t === '1' && l === 375) d.querySelectorAll('button,input:not([type=radio]):not([type=checkbox]),textarea').forEach((b) => { const r = b.getBoundingClientRect(); if (r.width && (r.height < 40 || r.width < 40)) problemas.add(`${p}: alvo pequeno "${(b.textContent || b.id).trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`); });
    }
    d.documentElement.dataset.texto = '1';
    for (const c of cores) {
      d.documentElement.dataset.cores = c; await new Promise((r) => setTimeout(r, 20));
      const andar = d.createTreeWalker(d.body, 4);
      while (andar.nextNode()) {
        const e = andar.currentNode.parentElement;
        if (!andar.currentNode.textContent.trim() || !e.offsetParent || ['SCRIPT', 'STYLE', 'OPTION'].includes(e.tagName)) continue;
        const s = w.getComputedStyle(e); let f = e; let fundo = [255, 255, 255, 1];
        while (f) { const k = cor(w.getComputedStyle(f).backgroundColor); if (k[3] > 0.99) { fundo = k; break; } f = f.parentElement; }
        const r = razao(cor(s.color), fundo); const grande = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && s.fontWeight >= 700);
        if (r < (grande ? 3 : 4.5)) problemas.add(`${p}: contraste ${r.toFixed(1)} na paleta ${c}: "${andar.currentNode.textContent.trim().slice(0, 30)}"`);
      }
    }
  }
  quadro.remove();
  return { paginas: paginas.length, problemas: [...problemas] };
}
