# Portal Dom Bosco | Aluno e Família (prévia)

Prévia navegável do Portal do Aluno e da Família do Colégio Dom Bosco Vila Matilde, feita pela Sentiero AI. Tudo o que aparece é **fictício**: nomes, notas, faltas, ocorrências e pedidos são gerados por computador. Da escola, só o nome e a marca (a mesma da landing e do Portal da Equipe, sem rebrand).

- No ar: https://alunodombosco.vercel.app
- Portal da Equipe (ligado a este): https://portaldombosco.vercel.app
- Landing de matrículas: https://dombosco-eta.vercel.app

## Como gerar

```
cd sistema/portal-familia/site
python3 assets-src/build.py     # gera index.html, favicon.svg, robots.txt e sitemap.xml
python3 assets-src/make_og.py   # gera og-image.jpg (imagem do link no WhatsApp); aumente OG_VER no build.py ao mudar
```

Teste local: `python3 -m http.server 8834 --bind 127.0.0.1` dentro desta pasta e abra http://127.0.0.1:8834/ (confira o `<title>`: outra porta pode estar com outro site). `?t=09:10` no endereço simula outro horário (próxima aula do aluno).
Push na `main` publica sozinho na Vercel.

## Onde fica cada coisa

| Arquivo | O que é |
|---|---|
| `assets-src/index.src.html` | Esqueleto: abertura com a marca (mochila na barra), topo com troca de filho, menu, barra de abas do celular, tela de entrada e rodapé |
| `assets-src/portal.css` | Estilo, só com variáveis de cor (tokens de `sistema/cores-claro-escuro.md`) |
| `assets-src/tema-escuro.css` | Tokens do modo escuro; o build coloca no `@media (prefers-color-scheme: dark)` e no `[data-tema="escuro"]` |
| `assets-src/marca.js` | Cópia do `marca.js` da landing (monograma DB) |
| `assets-src/icones.js` | Ícones de linha (`currentColor`), usados no HTML fixo e nas telas |
| `assets-src/dados-escola.js` | **Cópia sem mudança** do `sistema/site/assets-src/dados-escola.js` (semente 2027): mesmos alunos, turmas, responsáveis, autorizados, avisos e eventos do Portal da Equipe |
| `assets-src/dados-familia.js` | Camada própria: contas da demonstração, vida escolar de cada aluno (horário, provas, notas, frequência, por semente do id) e o estado inicial coerente com o Portal da Equipe (OC-0341, atraso do Pedro às 07:15, pedidos P-4202, P-4204, P-4205) |
| `assets-src/app1.js` | Núcleo: estado, contas e vínculo, tema Claro/Escuro/Sistema, rotas, menu, abas, abertura, ponte (codificação) |
| `assets-src/app2.js` | Regras (o que precisa de você, frequência, notas) e telas comuns: agenda, avisos, frequência, notas, horário, ocorrências |
| `assets-src/app3.js` | Telas do responsável: Hoje, registros do dia, autorizados, pedidos, rematrícula, saúde, financeiro, carteirinha, conta |
| `assets-src/app5.js` | Login simulado (`#/entrar/<conta>`), aparelhos conectados, "O que você precisa?" (`#/preciso`, com busca e Ctrl+K) e o ex-aluno (`#/documentos`) |
| `assets-src/app4.js` | Hoje do aluno, AVA, entrada, telas de bloqueio e o receptor da ponte (`#/chegou?d=`); por último, inicia o portal |

## Contas da demonstração

| Conta | Quem | O que mostra |
|---|---|---|
| Camila (mãe) | Laura (3º ano, a173) e Pedro (7º ano, a306) | Dois filhos em segmentos diferentes, responsável financeira |
| Luciana (mãe) | Mariana (1ª série, a430) | Pais separados, guarda compartilhada, assina o contrato; avô autorizado vence em 31/12 |
| André (pai) | Mariana | Pais separados, login próprio: vê tudo o que é escolar, sem financeiro e sem fazer rematrícula |
| Pedro (aluno) | 7º ano | Login de aluno do Fundamental II |
| Mariana (aluna) | 1ª série | Login de aluno do Ensino Médio |
| Lucas (aluno) | Pré-vestibular, 18 anos (a474) | Aviso de titularidade dos dados |
| Renata (mãe) | Davi (6º ano, a264) | Vínculo com o Benjamin (a361) encerrado pela secretaria em 18/11: some da troca de filho, a conta continua |
| Rafael (ex-aluno) | Concluiu em 2025 (fora da base comum) | "Somente documentos" até 31/01/2027: declaração de conclusão e histórico |

Educação Infantil e Fundamental I não têm login de aluno (explicado na entrada). Quando a equipe manda algo de outro aluno pela ponte, o portal monta a conta do responsável pedagógico desse aluno na hora.

## O que é prévia

- A entrada é a tela de login: um campo "CPF do responsável ou RA do aluno" (11 números é CPF), "Continuar", "Primeiro acesso" e "Preciso de ajuda". CPF leva ao código no WhatsApp (já preenchido; qualquer código de 6 números entra); RA leva à senha (já preenchida). Qualquer aluno do 6º ano em diante da base entra pelo RA; RA do infantil ou do fundamental I recebe o aviso de que não há login de aluno.
- As contas de exemplo ficam escondidas no botão "Contas de demonstração" da faixa do topo (um `<dialog>`): "Usar esta conta" preenche o campo da entrada. CPFs e RAs no `sistema/proposta-sistema/roteiro-portal-familia.md`.
- Em Minha conta, "Sair deste aparelho" e "Sair de todos" funcionam na prévia.
- Hoje sempre começa por "Precisa de você". Formulários que avisam alguém mostram o resumo "Ao enviar" antes do botão.
- O que a pessoa faz (ciente, Vou, Li, propor autorizado, pedidos, rematrícula, saída antecipada) fica no `localStorage` do aparelho, chave `pfa-estado`; a conta em `pfa-conta`, o filho escolhido em `pfa-filho` e a aparência em `pfa-tema`. Num dia novo, os dados voltam ao começo. "Restaurar a prévia" (menu e entrada) apaga as ações.
- Botões de fora (Minhas Faturas da educbank, AVA do SAE, baixar PDF, trocar senha) mostram um aviso de prévia.
- Carteirinha com QR ilustrativo e iniciais no lugar da foto. Nenhuma foto de criança.
- Notas e frequência fictícias; na versão real, vêm do diário oficial da escola. Média de 6,0 só na prévia.
- `noindex` enquanto for prévia (`PREVIEW = True` no `build.py`).

## Ponte com o Portal da Equipe (`sistema/PONTE.md`)

- **Recebe** em `#/chegou?d=<base64url(JSON)>`: `ocorrencia` (vai para Hoje, "Precisa de você", com "Estou ciente"), `evento` (Agenda, com Vou / Não vou), `comunicado` (Avisos, com Li) e `atraso` (Registros do dia). Mostra "Chegou agora do Portal da Equipe" e destaca o item; o mesmo link aberto de novo não duplica (pelo `id`). Campos: os de "Campos exatos usados pelo Portal da Equipe" no PONTE.md (`categoria`, `publico: {tipo, valor}` etc.).
- **Envia** para `https://portaldombosco.vercel.app/#/chegou?d=`: `autorizado` (depois de propor um autorizado) e `pedido` (depois de abrir um protocolo com prazo), pelo link discreto "Prévia: ver como isso chega no Portal da Equipe".

## Opções de login (página interna, só para escolher)

`opcoes-login/index.html`, gerada por `python3 assets-src/build_opcoes.py` (fonte: `assets-src/opcoes-login.src.html` e `assets-src/opcoes.js`). Endereço: https://alunodombosco.vercel.app/opcoes-login/ (noindex, sem link a partir do portal). Mostra 4 conceitos de tela de login (Dividida com a marca, Fachada da escola, Cartão central com o monograma, Útil antes de entrar) nos dois portais, no computador e no celular, com seletor de claro e escuro. Cada maquete é a mesma página em `?tela=1&c=1..4&p=equipe|familia&m=claro|escuro&h=manha|tarde|noite`. Nenhum conceito foi aplicado nos portais.

## Tela de login (estilo trocável)

O login fica isolado em `assets-src/login/`: `login-base.css` (formulário, igual em todos os estilos), `login-1.css` + `login-1.html` ("Dividida com a marca", escolhida pelo Wendel) e `login-3.css` + `login-3.html` ("Cartão central com o monograma", pronta). Para trocar, mude `LOGIN_ESTILO = 1` para `3` no `assets-src/build.py` e rode o build. O passo 1 está em `login-passo1.html`; o passo 2 e o "Primeiro acesso" são montados pelo JS (`app5.js`, `F.telaLogin`) dentro do mesmo molde (`var LOGIN_MOLDE`). Quem abre uma página sem login vê "Falta entrar" e volta para ela depois do login. Documentação para o Portal da Equipe: `sistema/login-opcoes/LOGIN-OPCAO-1.md`.

## App instalável (PWA)

`manifest.webmanifest`, `sw.js` e `offline.html` são gerados pelo `build.py`; os ícones, pelo `assets-src/make_icons.py`. O aviso "Instalar" (uma vez, depois do primeiro login) e o bloco de Minha conta ficam em `assets-src/app6.js`. Detalhes e estratégia de cache: `sistema/login-opcoes/PWA.md`.

## Sem rodapé de página

Pedido do Wendel (01/12/2026): sem o rodapé de página, nem no login nem dentro do portal. O crédito "Website by Sentiero AI" (instagram.com/wxrtiz) fica no fim do menu e no fim de Minha conta, e "Prévia com dados fictícios" fica na faixa do topo. O `dispositivos.py` acusa "credito" e "rodapeCoberto" por isso: é esperado neste portal. A tela de login ocupa a altura exata da tela (`100dvh`, com `100vh` de reserva) e não rola no computador.

## Rodada de UX (01/12/2026)

- **Design system comum:** `assets-src/ds/ds.js` e `ds.css` são cópias sem mudança de `sistema/ux/ds/` (fonte única, com demo e teste). O `build.py` junta o `ds.css` antes do `portal.css` e o `ds.js` depois do `marca.js`. Antes de cada commit: `cmp sistema/ux/ds/ds.js assets-src/ds/ds.js` e o mesmo para o `ds.css`.
- **Login (FA1):** máscara de CPF ou RA, CPFs de demonstração com dígitos válidos (Camila 206.534.505-59, Luciana 601.746.007-20, André 137.825.838-09, Renata 131.326.847-08; os antigos terminados em "-00" ainda entram), erro abaixo do campo, "Reenviar código" com 30 s, "Não tenho mais acesso a este número" e "Site da escola" (no login e no menu).
- **Bloqueios (FA2):** um motivo por caso (só dos responsáveis, só do login do aluno, só de quem assina o contrato, só do ex-aluno, página não encontrada) e uma saída, "Ir para o início". O ex-aluno abre Minha conta.
- **Hoje (FA3):** uma contagem só para o título, o menu e a barra de abas; "Vou" tocado duas vezes não desfaz; uma ação laranja por tela.
- **Autorizados e Pedidos (FA4, FA5):** a ação principal ("Propor um autorizado", "Pedir com prazo") fica no cabeçalho e leva ao formulário; erros ao lado de cada campo.
- **Ponte (FA6):** o realce do item que chega aparece no claro e no escuro.
- **Decisões do Wendel (`assets-src/decisoes.js`):** `alunoSoDele` (o "Precisa de você" do aluno só com o que é dele) e `familiaSair` ("Trocar de perfil" virou "Sair"). Para voltar atrás, troque para `false` e gere de novo.
- **Restaurar a prévia:** volta exatamente ao estado inicial (sem conta, filho padrão, aviso Instalar de novo, tela de entrada). A aparência escolhida fica.

## Rodada "Sair em vermelho, nada colado, pouca rolagem" (01/12/2026)

- **Sair em vermelho:** o "Sair" do menu, "Sair deste aparelho" e "Sair de todos" usam `DS.botao({ tipo: "sair" })` (classe `ds-bt-sair` do DS: texto, contorno e ícone vermelhos, fundo transparente, tokens `--sair-t` e `--sair-f` no claro e no escuro). O vermelho vem só do DS, igual ao da Equipe. "Restaurar a prévia" e as outras ações não mudaram.
- **Nada colado:** todo grupo de botões e etiquetas tem a classe `ds-grupo` (8 px entre eles, na linha e na coluna). No máximo 2 etiquetas por linha.
- **Listas longas (`R2.lista`, `R2.abas`, `R2.aba`, `R2.passados` em `app2.js`):** abrem no que importa agora, com abas de contagem; "Mostrar mais" depois de 20 itens, com o foco no primeiro novo.
  - Agenda: o que vem pela frente; o que passou em "Ver os que já aconteceram" (provas: "Ver as que já foram feitas").
  - Avisos: "Não lidos" quando há algum; o que foi lido agora fica na lista até sair da tela.
  - Ocorrências (responsável): "Aguardando ciência" quando há alguma.
  - Pedidos: "Meus pedidos" antes do formulário, abrindo em "Em aberto".
  - Notas: filtros "Todas as matérias", "Com nota abaixo da média" e "Sem a nota do 4º"; no celular, cada matéria em duas linhas.
  - Frequência: da matéria com mais faltas para a com menos.
- **Telas com muitas opções:** "O que você precisa?" agrupado por assunto, em duas colunas no celular; o menu do celular em duas colunas por grupo; em Minha conta, vínculo e login dos filhos numa seção só e "Neste aparelho" (instalar e aparência) juntos.
- **Texto com dado vazio:** o teste varre todas as telas de todos os perfis atrás de `undefined`, `NaN`, `null`, "às" ou "em" soltos e "·" sobrando (nada encontrado).
- **Linha destacada (ponte, `?ir=`):** respiro igual dos dois lados (`padding-inline:14px` nas linhas de lista).
- **Login no computador:** o texto do painel azul fica na coluna do logo (o `.hero` não centraliza mais), como na Equipe.
- **Menu aberto:** o cabeçalho de cada tela (`.ph`, que também é um `<header>`) cobria o menu e o botão de fechar; a regra do menu aberto agora vale só para o topo do site (`#hd`); e a troca de filho some enquanto o menu está aberto (cobria o começo do menu).
