# MIURA

**Super Dados & IA para contabilistas angolanos.**

O contabilista envia as facturas de compras e vendas já organizadas. O MIURA lê, valida e classifica cada documento e prepara o trabalho contabilístico. O contabilista revê, corrige e aprova. No fim exporta mapas em Excel prontos para lançar no Primavera.

O MIURA não substitui o contabilista: automatiza o trabalho repetitivo que vem depois de os documentos estarem organizados.

> O contexto completo do produto, as regras de negócio e as decisões técnicas estão em [CLAUDE.md](CLAUDE.md). Leia-o antes de qualquer alteração.

## Estado actual

Este repositório tem o **MVP navegável com dados de demonstração**:

- **Site público** em `/`.
- **Aplicação** em `/painel` e nas restantes rotas.

Ainda **não** estão ligados:

- o Supabase (autenticação, Postgres com RLS e Storage);
- a fila de processamento;
- o modelo de IA.

Os dados vivem em memória, em `src/features/dados/`, e voltam ao estado inicial ao recarregar a página. O ecrã de entrada aceita quaisquer credenciais.

As regras determinísticas (validação, IVA, totais e depreciação) já são código real e têm testes.

## Princípios

1. **O contabilista decide.** O MIURA sugere; nada é aprovado sem acção humana.
2. **Nada é inventado.** Um dado que não está no documento fica marcado como `em falta`.
3. **Tudo é rastreável.** Cada valor liga ao documento e à zona de onde veio.
4. **Aritmética em código.** Somas, IVA e verificações são feitos em TypeScript, nunca pela IA.
5. **Só contas que existem.** A classificação só devolve códigos do plano de contas da empresa.
6. **O histórico nunca é apagado.** Cada alteração regista quem, quando, o valor anterior e o novo.
7. **Isolamento por empresa.** Cada contabilista só vê as empresas a que tem acesso.

## Stack

- **Next.js 16** (App Router, `cacheComponents`), **React 19** e **TypeScript** em modo estrito.
  - Esta versão do Next.js tem mudanças face às anteriores. Consulte [AGENTS.md](AGENTS.md) e `node_modules/next/dist/docs/`.
- **Tailwind CSS v4**, configurado com `@theme` em `src/app/globals.css`, sem `tailwind.config`.
- Componentes **shadcn/ui** (Radix), ícones **Hugeicons** e a fonte **Plus Jakarta Sans**.
- **Zod** para validar entradas e **sonner** para as notificações.
- **exceljs** para gerar os `.xlsx` no servidor, através de um route handler.
- **Vitest** para os testes.
- Previsto: Supabase (Auth, Postgres com RLS e Storage), uma fila de processamento e um LLM com visão e saída estruturada validada com Zod.

## Como correr

Requisitos: Node.js 20 ou superior e pnpm.

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

| Comando | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Build de produção |
| `pnpm start` | Serve o build de produção |
| `pnpm lint` | ESLint |
| `pnpm test` | Testes das regras (Vitest) |

As variáveis de ambiente ficam em `.env.local`, que não é versionado. Nunca coloque chaves de API no código do cliente.

## Rotas

| Rota | Conteúdo |
|---|---|
| `/` | Site público: funcionalidades, princípios, preços e perguntas |
| `/entrar` | Entrar |
| `/criar-conta` | Criação de conta em cinco passos: conta, forma de trabalho, empresa, enquadramento fiscal e confirmação |
| `/pagamento` | Escolha do plano (mensal, anual ou personalizado) e pagamento por Multicaixa Express ou por referência (simulado) |
| `/painel` | Painel de trabalho: estado do período, processamento e pendentes |
| `/empresas` | Cadastro e perfil das empresas |
| `/documentos/carregar` | Carregar documentos (um ficheiro, vários ou uma pasta) e progresso de cada envio |
| `/documentos` | Todos os documentos, com filtros |
| `/revisao` | Ecrã de revisão: factura original, campos lidos, classificação, validação e histórico |
| `/contabilidade/plano-contas` | Plano de contas (PGC por defeito, personalizável) |
| `/contabilidade/diarios` | Diários e documentos (estrutura do Primavera) |
| `/contabilidade/enquadramento-fiscal` | Regime do IVA e do Imposto Industrial, com data de efeito e histórico |
| `/balancete` | Balancete de entrada por período e saldos iniciais |
| `/mapas/fornecedores`, `/mapas/clientes` | Valores facturados por fornecedor e por cliente |
| `/mapas/receitas`, `/mapas/despesas` | Mapas de receitas e de despesas |
| `/mapas/imobilizados` | Mapa de imobilizados e depreciação |
| `/demonstracoes/balancete` | Balancete processado (saldos iniciais + documentos aprovados) |
| `/exportacao` | Exportação `.xlsx` |

O mapa de lançamento fica em `/documentos/carregar`, acima da tabela de envios. Os endereços antigos `/mapas/receitas-despesas` e `/mapas/meios-fixos` redireccionam para os novos.
| `/conta/*` e `/ajuda` | Perfil, gabinete, notificações, definições e ajuda |

## Estrutura

```
src/
  app/
    (site)/          site público em "/" (sempre em modo claro)
    (painel)/        aplicação (painel, revisão, mapas, contabilidade, conta)
    entrar/          entrada e criação de conta
    api/exportar/    geração de .xlsx no servidor
  components/        UI reutilizável (kit.tsx, ui/ do shadcn, tema, logótipo)
  features/          um módulo por domínio
    dados/           store em memória, dados de demonstração, plano PGC padrão
    site/            páginas, animações e imagens do site público
    painel/ revisao/ lotes/ empresas/ mapas/ contabilidade/ conta/ auth/
  lib/
    rules/           regras puras e testadas: validação, IVA, lançamentos, balancete, depreciação
    export/          esquema e geração dos .xlsx
```

## Convenções

- **Interface em português de Angola** ("factura", "activo", "actividade"). O código fica em inglês, com termos de domínio em português quando não há tradução clara (`balancete`, `diario`).
- **Formatos:** números como `1 234 567,89 Kz`, datas como `dd/mm/aaaa`.
- **Valores monetários** guardados como inteiros em cêntimos, nunca em `float`.
- **Server Components por defeito.** Use `"use client"` só onde há interactividade.
- **Regras e cálculos** como funções puras em `src/lib/rules/`, sempre com testes.
- **Qualquer escrita** que altere um documento ou lançamento grava uma entrada no histórico.
- **Modo escuro:** use `bg-surface` e os tokens de `globals.css`, nunca `bg-white` na aplicação.
- **Referências legais** (PGC, Decreto n.º 82/01, Código do IVA) têm de ser confirmadas nas fontes oficiais (AGT, Diário da República). O plano de contas de demonstração é um exemplo.

## A confirmar antes de publicar

- **Preços.** Os valores e limites em `PLANS`, em `src/features/pagamento/plans.ts`, são provisórios, tal como os 2 meses grátis do plano anual (`PAID_MONTHS`).
- **Pagamentos.** `src/features/pagamento/provider.ts` é simulado: nada é cobrado a referência vem a zeros e os pedidos do plano personalizado não são enviados. Falta ligar o prestador, confirmar por webhook e bloquear no servidor as contas por pagar.
- **Testemunhos do site.** `TESTIMONIALS`, em `src/features/site/home.tsx`, tem textos por preencher ("Aqui fica a opinião…"). Substituir por testemunhos reais e autorizados antes de publicar.
- **Capturas do site.** As imagens em `src/features/site/images/` foram tiradas da aplicação com dados de demonstração e devem ser actualizadas quando o design mudar.
- **Questões em aberto com contabilistas.** Ver a secção 9 do [CLAUDE.md](CLAUDE.md).

## Próximos passos

Segue a ordem de construção do [CLAUDE.md](CLAUDE.md):

1. Autenticação Supabase, cadastro de empresas, plano PGC e upload para o Storage.
2. Extracção com IA e ligação ao ecrã de revisão.
3. Validação determinística com os três estados.
4. Classificação contabilística com justificação.
5. Mapa de receitas e despesas e exportação, para o piloto com um mês real.
6. Balancete e saldos iniciais.
7. Meios fixos e depreciação.
