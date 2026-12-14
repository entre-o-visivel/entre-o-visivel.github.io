# Entre o visível e o invisível

Site gratuito com direitos, passo a passo e ferramentas para pessoas autistas da Paraíba, de qualquer nível de suporte, e para quem convive com elas.

**Endereço:** https://kevin-rayan3.github.io/entre-o-visivel/

Projeto de estudantes de Direito da UFPB, na disciplina Direito dos Grupos Socialmente Vulneráveis. Nasceu de cinco entrevistas feitas em dezembro de 2026.

## O que o site faz

| Parte | Para que serve |
| --- | --- |
| Passo a passo | Guias de CIPTEA, BPC, escola, trabalho, saúde e atendimento em lugares |
| Recebi um não | 24 situações de negativa, com explicação, lei, três passos, pedido pronto e contatos |
| Preparar avaliação | 11 perguntas curtas que viram um relato impresso para perícia ou consulta |
| Contar ou não contar | Ajuda a pensar se conta o diagnóstico, sem decidir pela pessoa |
| Cartão de apoio | Cartão em tela cheia para quando falar fica difícil |
| Meu dia | Planejamento com o que gasta e o que recarrega energia |
| Frases prontas | Textos curtos para dizer não, pedir pausa ou pedir ajuste |
| Direitos | 46 direitos, com artigo e link da fonte oficial, busca e filtros |
| Onde pedir ajuda | 28 contatos da Paraíba e nacionais |
| Folhas para imprimir | 4 folhas para quem não tem internet |

Em todas as páginas: tamanho do texto, cores, espaçamento, leitura em voz alta e impressão. O site abre sem internet depois da primeira visita.

## Privacidade

Não há cadastro, cookie, estatística de acesso nem servidor próprio. O que a pessoa escreve fica no navegador dela. Só é guardado se ela marcar "Guardar neste aparelho".

**Nunca coloque neste repositório** gravações, transcrições, nomes ou termos de consentimento das entrevistas. Ele é público.

## Como mudar o conteúdo

Veja [documentacao/manutencao.md](documentacao/manutencao.md). Dá para fazer tudo pelo site do GitHub, sem instalar nada.

## Como rodar no computador

Só precisa do [Node.js](https://nodejs.org) 22 ou mais novo. Não há pacotes para instalar.

```
node construir.mjs
```

O comando confere os links internos, as leis e os contatos e cria a pasta `site/`. Para ver o resultado, abra um servidor local:

```
python -m http.server 4173 --directory site
```

Depois acesse http://localhost:4173.

## Documentação

- [Manutenção e atualização](documentacao/manutencao.md)
- [Estrutura e tecnologias](documentacao/estrutura.md)
- [Necessidades e soluções](documentacao/necessidades-e-solucoes.md)
- [Proposta de intervenção (PDF)](documentacao/proposta-de-intervencao.pdf)

## Uso do material

O conteúdo e o código podem ser copiados, adaptados e distribuídos de graça, com menção ao projeto. Fontes Poppins e Atkinson Hyperlegible e ícones Lucide seguem as licenças que acompanham os arquivos.

Este site informa. Ele não substitui advogado, Defensoria Pública nem atendimento de saúde.
