# Estrutura e tecnologias

## Escolhas

- **Site estático**, em HTML, CSS e JavaScript puros. Não usa framework nem pacote externo, então nada fica velho ou deixa de funcionar com o tempo.
- **Gerador próprio** (`construir.mjs`, Node.js, um arquivo). Junta o conteúdo com o modelo de página e confere erros.
- **GitHub Pages** para hospedar e **GitHub Actions** para publicar. Gratuito para repositório público.
- **Sem banco de dados**. Dados de saúde são sensíveis (Lei 13.709/2018, arts. 5º, II, e 11). A forma mais segura de proteger é não receber.
- **Fontes guardadas no próprio site**: Atkinson Hyperlegible no texto, feita para facilitar a leitura, e Poppins nos títulos.
- **Cores** da paleta do grupo: `#0F3B7D`, `#1769C9`, `#A8C7EB`, `#F2F7FD` e branco.

## Pastas

```
conteudo/
  config.json        nome, endereço, data da conferência, e-mail do grupo
  direitos.json      46 direitos
  contatos.json      28 contatos
  negativas.json     24 situações com modelo de pedido
  icones.json        desenhos dos ícones (Lucide)
  paginas/           uma página por arquivo
  folhas/            folhas A4 para imprimir
estatico/
  estilo.css         aparência do site
  folha.css          aparência das folhas impressas
  preferencias.js    aplica os ajustes antes de a página aparecer
  site.js            menu, ajustes, guias, listas e leitura em voz alta
  util.js            funções comuns: guardar, copiar, imprimir, baixar
  nao.js             Recebi um não
  avaliacao.js       Preparar avaliação
  contar.js          Contar ou não contar
  cartao.js, dia.js, frases.js, historia.js, filtro.js, privacidade.js
  sw.js              uso sem internet
documentacao/        estes textos
testes/              conferência automática de tela
.github/workflows/   publicação
construir.mjs        gera a pasta site/
site/                resultado (não vai para o repositório)
```

## Segurança

Uma política de conteúdo (CSP) em cada página só deixa carregar arquivos do próprio site. O texto escrito pela pessoa nunca é tratado como código.

## Acessibilidade

Meta de referência: WCAG 2.2, nível AA. O que foi feito:

- uma tarefa por tela e navegação sempre no mesmo lugar;
- nada se mexe, pisca ou toca sozinho;
- contraste mínimo de 4,5:1 conferido nas quatro paletas;
- uso completo por teclado, foco visível e link para pular ao conteúdo;
- sem rolagem lateral em telas de 320 pixels, mesmo com texto muito grande;
- guias, direitos, contatos e a lista de situações funcionam sem JavaScript.

Falta o teste com leitor de tela e com pessoas autistas de diferentes níveis de suporte.
