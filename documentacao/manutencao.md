# Manutenção e atualização

## Mudar um texto, um telefone ou uma lei pelo GitHub

1. Abra o repositório e entre no arquivo que quer mudar.
2. Clique no lápis ("Edit this file").
3. Mude o texto e clique em "Commit changes".
4. Em um ou dois minutos o site está atualizado.

Se algo estiver errado, por exemplo um link para uma página que não existe, o site **não** é atualizado e a versão antiga continua no ar. O motivo aparece em português na aba "Actions", no passo "Gerar e conferir o site".

## Onde está cada coisa

| Quero mudar | Arquivo |
| --- | --- |
| Telefone, e-mail, horário ou endereço de um órgão | `conteudo/contatos.json` |
| Uma lei ou um direito | `conteudo/direitos.json` |
| Um modelo de pedido ou uma situação de "Recebi um não" | `conteudo/negativas.json` |
| O texto de uma página | `conteudo/paginas/` |
| Uma folha para imprimir | `conteudo/folhas/` |
| A data da última conferência e o e-mail do grupo | `conteudo/config.json` |
| As cores e os tamanhos | `estatico/estilo.css` |
| As perguntas de "Preparar avaliação" | `estatico/avaliacao.js` e `conteudo/folhas/folha-avaliacao.html` |
| Os motivos de "Contar ou não contar" | `estatico/contar.js` |

Os telefones das folhas impressas ficam nas próprias folhas. Se mudar um contato, procure o número antigo também em `conteudo/folhas/`.

## Atalhos dentro das páginas

| Atalho | Resultado |
| --- | --- |
| `[[lei:ciptea]]` | Etiqueta com a norma e link para o direito |
| `[[contato:funad]]` | Ficha completa do contato |
| `[[icone:phone]]` | Ícone |
| `<passo titulo="Separe os documentos">` | Um passo do guia |
| `<conferir id="documentos">` | Lista para marcar, com um item por linha |

## Revisão a cada seis meses

- [ ] Abrir os links de `direitos.json` e ver se a lei mudou. No Planalto, o texto revogado aparece riscado.
- [ ] Ligar ou escrever para os contatos da Paraíba. Horários mudam muito.
- [ ] Entrar no sistema da FUNAD e conferir documentos, prazo e se a CIPTEA ainda aceita laudo particular.
- [ ] Conferir as regras do BPC no site do INSS e do MDS.
- [ ] Mudar a data `conferidoEm` em `conteudo/config.json`.
- [ ] Pedir que uma pessoa autista faça uma tarefa no site e diga onde travou.

Regras que mudam rápido: BPC, decreto da educação especial (12.686/2025), resoluções da ANS e sistema da FUNAD.

## O que depende de configuração

| Função | Situação |
| --- | --- |
| Receber relatos por e-mail | Desligada. Crie um e-mail do grupo e coloque em `emailDoGrupo`, no `config.json`. O botão aparece em "A minha história". Decidam antes quem lê, por quanto tempo guardam e como apagam, porque relatos são dados de saúde |
| Endereço próprio (por exemplo `.org.br`) | Opcional e pago. Configure em Settings > Pages > Custom domain e mude `endereco` no `config.json` |
| Leitura em voz alta | Usa a voz do aparelho da pessoa. Se não houver, o botão não aparece |
| Sistemas da FUNAD, INSS, ANS e outros | São externos. O site só leva até eles |

## Passar o projeto para outra turma

1. Em Settings > Collaborators, convide quem vai cuidar do site.
2. Para trocar de dono, use Settings > General > Transfer ownership. O endereço muda: atualize `endereco` no `config.json` e reimprima as folhas, que trazem o endereço no rodapé.

## Testar

`node construir.mjs` confere a estrutura. Para conferir a tela, rode o site no computador, abra o console do navegador, cole o conteúdo de `testes/conferir-no-navegador.js` e execute:

```
conferirSite().then(console.log)
```

Ele verifica todas as páginas em quatro larguras, com dois tamanhos de texto e nas quatro paletas: rolagem lateral, contraste, tamanho dos botões, nome dos campos e ordem dos títulos. O teste automático não substitui o teste com pessoas.
