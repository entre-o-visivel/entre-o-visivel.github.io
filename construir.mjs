// Gera o site pronto na pasta "site/". Uso: node construir.mjs
// Não precisa instalar nada além do Node.js (versão 22 ou mais nova).
// Este programa também confere o conteúdo: ele para com erro se houver link
// interno quebrado, lei ou contato citado que não existe, ou página sem título.
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';

const ler = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const json = (f) => JSON.parse(ler(f));
const SAIDA = new URL('site/', import.meta.url);

const config = json('conteudo/config.json');
const direitos = json('conteudo/direitos.json');
const contatos = json('conteudo/contatos.json');
const negativas = json('conteudo/negativas.json');
const icones = json('conteudo/icones.json');

const erros = [];
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const porId = (lista, id, tipo, onde) => {
  const x = lista.find((i) => i.id === id);
  if (!x) erros.push(`${onde}: ${tipo} "${id}" não existe`);
  return x;
};

const icone = (nome) => {
  if (!icones[nome]) { erros.push(`ícone "${nome}" não existe`); return ''; }
  return `<svg class="icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icones[nome]}</svg>`;
};

// ---------- Contatos ----------
const fone = (n) => {
  if (n.length <= 3) return n;
  if (n.startsWith('0800')) return n.replace(/(\d{4})(\d{3})(\d{4})/, '$1 $2 $3');
  const p = n.slice(2);
  return `(${n.slice(0, 2)}) ${p.slice(0, p.length - 4)}-${p.slice(-4)}`;
};
const linkFone = (n) => `<a href="tel:${n.length <= 3 || n.startsWith('0800') ? n : '+55' + n}">${fone(n)}</a>`;

function contatoHtml(c, h = 'h3') {
  const l = [];
  if (c.telefone) l.push(`<li>${icone('phone')}<span>Telefone: ${linkFone(c.telefone)}${c.ramal ? `, ramal ${c.ramal}` : ''}${c.telefone2 ? ` ou ${linkFone(c.telefone2)}` : ''}</span></li>`);
  if (c.whatsapp) l.push(`<li>${icone('message-circle')}<span>WhatsApp: <a href="https://wa.me/55${c.whatsapp}">${fone(c.whatsapp)}</a></span></li>`);
  if (c.email) l.push(`<li>${icone('mail')}<span>E-mail: <a href="mailto:${c.email}">${c.email}</a></span></li>`);
  if (c.horario) l.push(`<li>${icone('clock')}<span>${esc(c.horario)}</span></li>`);
  if (c.endereco) l.push(`<li>${icone('map-pin')}<span>${esc(c.endereco)}</span></li>`);
  if (c.site) l.push(`<li>${icone('external-link')}<span><a href="${c.site}">Abrir o site<span class="oculto"> de ${esc(c.nome)}</span></a></span></li>`);
  return `<article class="contato" id="contato-${c.id}" data-grupo="${c.grupo}" data-local="${esc(c.local)}">
<${h}>${esc(c.nome)}</${h}>
<p>${esc(c.para)}</p>
<ul class="dados">${l.join('')}</ul>${c.aviso ? `<p class="nota">${esc(c.aviso)}</p>` : ''}
</article>`;
}

// ---------- Direitos ----------
const TEMAS = { identidade: 'Respeito e igualdade', documentos: 'Carteira e laudo', atendimento: 'Lugares e atendimento', educacao: 'Escola e faculdade', trabalho: 'Trabalho', renda: 'BPC e renda', saude: 'Saúde', transporte: 'Transporte', familia: 'Família' };
const GRUPOS = { urgente: 'Urgente', denuncia: 'Denunciar', juridico: 'Advogado gratuito', documentos: 'Carteira', renda: 'BPC e renda', educacao: 'Escola e faculdade', saude: 'Saúde', trabalho: 'Trabalho', consumidor: 'Consumidor', associacoes: 'Associações' };

const direitoHtml = (d) => `<article class="direito" id="${d.id}" data-temas="${d.temas.join(' ')}">
<h3>${esc(d.titulo)}</h3>
<p>${esc(d.resumo)}</p>
<p class="pratica"><strong>Na prática:</strong> ${esc(d.pratica)}</p>
<p class="fonte"><span class="esfera">${esc(d.esfera)}</span> <a href="${d.link}">${esc(d.norma)}</a></p>
${d.guia ? `<p class="mais"><a href="${d.guia}">Ver o passo a passo${icone('arrow-right')}</a></p>` : ''}</article>`;

// ---------- Atalhos usados dentro das páginas ----------
function atalhos(html, onde) {
  let n = 0;
  return html
    .replace(/<passo titulo="([^"]+)">/g, (_, t) => { n++; return `<section class="passo" id="passo-${n}" data-titulo="${t}"><h2><span class="num">${n}</span><span>${t}</span></h2><div class="passo-corpo">`; })
    .replace(/<\/passo>/g, '</div></section>')
    .replace(/<conferir id="([^"]+)">([\s\S]*?)<\/conferir>/g, (_, id, c) => `<ul class="conferir">${c.trim().split('\n').map((t, i) => `<li><label><input type="checkbox" data-guardar="${id}-${i}"><span>${t.trim()}</span></label></li>`).join('')}</ul>`)
    .replace(/\[\[lei:([\w-]+)\]\]/g, (_, id) => { const d = porId(direitos, id, 'direito', onde); return d ? `<a class="lei" href="direitos.html#${id}"><span class="oculto">Base legal: </span>${esc(d.norma.split(';')[0])}</a>` : ''; })
    .replace(/\[\[contato:([\w-]+)\]\]/g, (_, id) => { const c = porId(contatos, id, 'contato', onde); return c ? contatoHtml(c) : ''; })
    .replace(/\[\[icone:([\w-]+)\]\]/g, (_, i) => icone(i))
    .replace(/\[\[direitos\]\]/g, () => direitos.map(direitoHtml).join('\n'))
    .replace(/\[\[contatos\]\]/g, () => contatos.map((c) => contatoHtml(c)).join('\n'))
    .replace(/\[\[filtros-direitos\]\]/g, () => Object.entries(TEMAS).map(([k, v]) => `<button type="button" class="filtro" data-filtro="${k}" aria-pressed="false">${v}</button>`).join(''))
    .replace(/\[\[filtros-contatos\]\]/g, () => Object.entries(GRUPOS).map(([k, v]) => `<button type="button" class="filtro" data-filtro="${k}" aria-pressed="false">${v}</button>`).join(''))
    .replace(/\[\[total-direitos\]\]/g, direitos.length)
    .replace(/\[\[conferido\]\]/g, config.conferidoEm)
    .replace(/\[\[negativas-sem-script\]\]/g, () => negativas.map((t) => `<h2>${esc(t.nome)}</h2>${t.itens.map((i) => `<h3>${esc(i.nome)}</h3><p>${esc(i.entenda)}</p><ol>${i.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>`).join('')}`).join(''))
    .replace(/<!--EMAIL-->([\s\S]*?)<!--\/EMAIL-->/g, (_, c) => (config.emailDoGrupo ? c.replaceAll('[[email]]', config.emailDoGrupo) : ''));
}

// ---------- Moldura das páginas ----------
const MENU = [['guias.html', 'Passo a passo'], ['ferramentas.html', 'Ferramentas'], ['direitos.html', 'Direitos'], ['ajuda.html', 'Onde pedir ajuda'], ['projeto.html', 'O projeto']];
const SECAO = { guias: ['guias.html', 'Passo a passo'], ferramentas: ['ferramentas.html', 'Ferramentas'], projeto: ['projeto.html', 'O projeto'] };
const marca = `<svg class="marca-simbolo" viewBox="0 0 64 32" aria-hidden="true" focusable="false"><path class="visivel" d="M32 16C27 8 22 5 16 5a11 11 0 0 0 0 22c6 0 11-3 16-11"/><path class="invisivel" d="M32 16c5-8 10-11 16-11a11 11 0 0 1 0 22c-6 0-11-3-16-11"/></svg>`;

const ajustes = `<section class="ajustes" id="ajustes" aria-labelledby="ajustes-titulo" hidden>
<div class="largura">
<div class="ajustes-topo"><h2 id="ajustes-titulo">Ajustar a tela</h2><button type="button" class="botao-simples" id="fechar-ajustes">${icone('x')}Fechar</button></div>
<div class="ajustes-grade">
<fieldset><legend>Tamanho do texto</legend>
<label><input type="radio" name="texto" value="1">Normal</label><label><input type="radio" name="texto" value="2">Grande</label><label><input type="radio" name="texto" value="3">Muito grande</label></fieldset>
<fieldset><legend>Cores</legend>
<label><input type="radio" name="cores" value="claro">Claras</label><label><input type="radio" name="cores" value="suave">Suaves</label><label><input type="radio" name="cores" value="escuro">Escuras</label><label><input type="radio" name="cores" value="contraste">Alto contraste</label></fieldset>
<fieldset><legend>Espaço entre as linhas</legend>
<label><input type="radio" name="espaco" value="1">Normal</label><label><input type="radio" name="espaco" value="2">Maior</label></fieldset>
<fieldset><legend>Foco</legend>
<label><input type="checkbox" name="foco" value="1">Esconder ícones e desenhos</label></fieldset>
</div>
<p class="nota">As escolhas ficam guardadas só neste aparelho. <button type="button" class="link" id="limpar-ajustes">Voltar ao normal</button></p>
</div></section>`;

function moldura(p, corpo) {
  const atual = p.arquivo;
  const secao = p.secao && SECAO[p.secao];
  const titulo = atual === 'index.html' ? `${config.nome}: direitos e apoio para pessoas autistas` : `${p.titulo} | ${config.nome}`;
  const menu = MENU.map(([h, t]) => `<li><a href="${h}"${h === atual ? ' aria-current="page"' : secao && secao[0] === h ? ' aria-current="true"' : ''}>${t}</a></li>`).join('');
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
${atual === '404.html' ? `<base href="${config.endereco}">\n` : ''}<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; object-src 'none'; form-action 'none'; base-uri 'self'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(p.descricao || config.descricao)}">
<meta name="theme-color" content="#0F3B7D">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(p.descricao || config.descricao)}"><meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:image" content="${config.endereco}icone-512.png">
<link rel="icon" href="icone.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="icone-192.png"><link rel="manifest" href="manifest.webmanifest">
<script src="preferencias.js"></script>
<link rel="stylesheet" href="estilo.css">
<script type="module" src="site.js"></script>${p.script ? `\n<script type="module" src="${p.script}"></script>` : ''}
</head>
<body class="pg-${p.tipo || 'pagina'}${atual === 'index.html' ? ' pg-inicio' : ''}">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
<div class="largura topo-linha">
<a class="marca" href="index.html"${atual === 'index.html' ? ' aria-current="page"' : ''}>${marca}<span class="marca-nome"><span>Entre o visível</span> <span>e o invisível</span></span></a>
<button type="button" class="botao-menu" id="abrir-menu" aria-expanded="false" aria-controls="menu" hidden>${icone('menu')}Menu</button>
<nav class="menu" id="menu" aria-label="Principal"><ul>${menu}</ul></nav>
<div class="topo-acoes"><button type="button" class="botao-simples" id="abrir-ajustes" aria-expanded="false" aria-controls="ajustes" hidden>${icone('sliders-horizontal')}Ajustar a tela</button>
<a class="botao-agora" href="agora.html"${atual === 'agora.html' ? ' aria-current="page"' : ''}>Ajuda agora</a></div>
</div></header>
${ajustes}
<main id="conteudo" tabindex="-1">
${atual === 'index.html' ? '' : `<div class="largura cabeca">
${secao && secao[0] !== atual ? `<p class="caminho"><a href="${secao[0]}">${icone('arrow-left')}${secao[1]}</a></p>` : ''}
<h1>${esc(p.titulo)}</h1>
${p.resumo ? `<p class="resumo">${p.resumo}</p>` : ''}
${['guia', 'pagina'].includes(p.tipo) ? `<div class="barra-leitura" id="barra-leitura" hidden><button type="button" class="botao-simples" id="ouvir">${icone('volume-2')}<span>Ouvir esta página</span></button><button type="button" class="botao-simples" id="parar" hidden>Parar</button><button type="button" class="botao-simples" id="imprimir">${icone('printer')}Imprimir</button></div>` : ''}
</div>`}
${corpo}
</main>
<footer class="rodape"><div class="largura">
<div class="rodape-grade">
<div><p class="rodape-nome">${config.nome}</p><p>Projeto de estudantes de Direito da Universidade Federal da Paraíba (UFPB), na disciplina Direito dos Grupos Socialmente Vulneráveis.</p></div>
<nav aria-label="Rodapé"><ul><li><a href="familia.html">Para famílias e quem cuida</a></li><li><a href="quem-atende.html">Para quem atende o público</a></li><li><a href="imprimir.html">Folhas para imprimir</a></li><li><a href="ouvimos.html">O que ouvimos</a></li><li><a href="privacidade.html">Privacidade</a></li></ul></nav>
</div>
<p class="rodape-aviso">Este site informa. Ele não substitui advogado, Defensoria Pública nem atendimento de saúde. Leis e contatos conferidos em ${config.conferidoEm}.</p>
</div></footer>
</body></html>`;
}

const folha = (p, corpo) => `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:">
<title>${esc(p.titulo)} | Folha para imprimir</title><meta name="robots" content="noindex"><link rel="icon" href="icone.svg" type="image/svg+xml"><link rel="stylesheet" href="folha.css"><script type="module" src="folha.js"></script></head>
<body><div class="so-tela"><a href="imprimir.html">Voltar para as folhas</a><button type="button" id="imprimir" hidden>Imprimir esta folha</button></div>
<main class="folha">${corpo}<footer>${config.nome} · ${config.endereco.replace(/^https:\/\/|\/$/g, '')} · Conferido em ${config.conferidoEm} · Pode copiar e distribuir de graça.</footer></main></body></html>`;

// ---------- Leitura das páginas ----------
function abrir(pasta, arquivo) {
  const bruto = ler(`conteudo/${pasta}/${arquivo}`).replace(/\r\n/g, '\n');
  const m = bruto.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) { erros.push(`${arquivo}: falta o cabeçalho entre ---`); return null; }
  const p = { arquivo, tipo: 'pagina' };
  for (const l of m[1].split('\n')) { const i = l.indexOf(':'); if (i > 0) p[l.slice(0, i).trim()] = atalhos(l.slice(i + 1).trim(), arquivo); }
  if (!p.titulo) erros.push(`${arquivo}: falta o título`);
  return { p, corpo: atalhos(m[2], arquivo) };
}

mkdirSync(SAIDA, { recursive: true });
for (const f of readdirSync(SAIDA)) rmSync(new URL(encodeURIComponent(f), SAIDA), { recursive: true, force: true });
cpSync(new URL('estatico/', import.meta.url), SAIDA, { recursive: true });

const paginas = {};
for (const f of readdirSync(new URL('conteudo/paginas/', import.meta.url)).filter((f) => f.endsWith('.html'))) {
  const r = abrir('paginas', f);
  if (r) paginas[f] = moldura(r.p, r.p.tipo === 'guia' ? `<div class="largura guia" data-guia>${r.corpo}</div>` : r.corpo);
}
for (const f of readdirSync(new URL('conteudo/folhas/', import.meta.url)).filter((f) => f.endsWith('.html'))) {
  const r = abrir('folhas', f);
  if (r) paginas[f] = folha(r.p, r.corpo);
}

// ---------- Conferência ----------
for (const t of negativas) for (const i of t.itens) {
  i.leis.forEach((l) => porId(direitos, l, 'direito', `negativas/${i.id}`));
  i.contatos.forEach((c) => porId(contatos, c, 'contato', `negativas/${i.id}`));
  const campos = new Set(i.campos.map((c) => c[0]));
  for (const m of (i.para + i.corpo).matchAll(/\{(\w+)\}/g)) if (!campos.has(m[1])) erros.push(`negativas/${i.id}: campo {${m[1]}} não existe`);
}
const rotas = new Set(negativas.flatMap((t) => [t.id, ...t.itens.map((i) => `${t.id}/${i.id}`)]));
const ids = Object.fromEntries(Object.entries(paginas).map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
for (const [f, h] of Object.entries(paginas)) {
  const vistos = new Set();
  for (const m of h.matchAll(/\sid="([^"]+)"/g)) { if (vistos.has(m[1])) erros.push(`${f}: id repetido "${m[1]}"`); vistos.add(m[1]); }
  for (const m of h.matchAll(/href="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:)/.test(u)) continue;
    const [arq, ancora] = u.split('#');
    const alvo = arq || f;
    if (alvo.endsWith('.html')) {
      if (!paginas[alvo]) erros.push(`${f}: link quebrado para ${u}`);
      else if (ancora && !(alvo === 'recebi-um-nao.html' && arq ? rotas : ids[alvo]).has(ancora)) erros.push(`${f}: âncora quebrada ${u}`);
    }
  }
  if (/\[\[/.test(h)) erros.push(`${f}: atalho não reconhecido ${h.match(/\[\[[^\]]*\]\]/)?.[0]}`);
}
if (erros.length) { console.error('O site não foi gerado. Corrija:\n- ' + [...new Set(erros)].join('\n- ')); process.exit(1); }

// ---------- Gravação ----------
const gravar = (f, t) => writeFileSync(new URL(f, SAIDA), t);
for (const [f, h] of Object.entries(paginas)) gravar(f, h);

const ic = {}; for (const t of negativas) ic[t.icone] = icones[t.icone];
gravar('dados.js', `export const negativas=${JSON.stringify(negativas)};\nexport const leis=${JSON.stringify(Object.fromEntries(direitos.map((d) => [d.id, { titulo: d.titulo, norma: d.norma }])))};\nexport const contatos=${JSON.stringify(Object.fromEntries(contatos.map((c) => [c.id, { nome: c.nome, html: contatoHtml(c).replace(/ id="contato-[^"]+"/, '') }])))};\nexport const icones=${JSON.stringify(ic)};\n`);
gravar('manifest.webmanifest', JSON.stringify({ name: config.nome, short_name: 'Entre o visível', description: config.descricao, lang: 'pt-BR', start_url: './index.html', scope: './', display: 'standalone', background_color: '#F2F7FD', theme_color: '#0F3B7D', icons: [{ src: 'icone-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icone-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
gravar('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${config.endereco}sitemap.xml\n`);
gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(paginas).filter((f) => f !== '404.html' && !f.startsWith('folha-')).map((f) => `<url><loc>${config.endereco}${f === 'index.html' ? '' : f}</loc></url>`).join('')}</urlset>\n`);
gravar('.nojekyll', '');

const listar = (d, pre = '') => readdirSync(new URL(d, SAIDA), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listar(`${d}${e.name}/`, `${pre}${e.name}/`) : [pre + e.name]));
const arquivos = listar('./').filter((f) => !/^(sw\.js|\.nojekyll|robots\.txt|sitemap\.xml|404\.html)$|\.txt$/.test(f)).sort();
const versao = createHash('sha256').update(arquivos.map((f) => readFileSync(new URL(f, SAIDA)).toString('base64')).join('')).digest('hex').slice(0, 12);
gravar('sw.js', readFileSync(new URL('sw.js', SAIDA), 'utf8').replace('/*VERSAO*/', versao).replace('/*ARQUIVOS*/[]', JSON.stringify(arquivos)));
console.log(`Pronto: ${Object.keys(paginas).length} páginas, ${direitos.length} direitos, ${contatos.length} contatos. Versão ${versao}.`);
