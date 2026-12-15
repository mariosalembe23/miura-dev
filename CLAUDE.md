# MIURA — Contexto do projecto

> Lê este ficheiro antes de qualquer tarefa. Ele descreve o produto, as regras de negócio e as decisões técnicas.
> Lê também o `AGENTS.md`: a versão do Next.js deste projecto (16.x) tem mudanças face ao que conheces; consulta `node_modules/next/dist/docs/` antes de usar APIs do Next.

## 1. O que é

O **MIURA** (Super Dados & IA) é uma plataforma SaaS de inteligência artificial para **contabilistas angolanos**.

O contabilista organiza os documentos (facturas de compras e vendas) e envia-os. O MIURA **lê, interpreta, valida e classifica** cada documento e prepara o trabalho contabilístico. O contabilista **revê, corrige e aprova**. O resultado final são mapas em Excel prontos para lançar no **Primavera** (o software de contabilidade que os contabilistas já usam).

O objectivo **não é substituir o contabilista**, mas automatizar o trabalho repetitivo que vem depois de os documentos estarem organizados.

## 2. Princípios do produto (regras invioláveis)

1. **O contabilista decide.** O MIURA sugere; nada é aprovado sem acção humana.
2. **Nada é inventado.** Se um dado não existe no documento, fica marcado como `em falta`. A IA nunca preenche valores por suposição.
3. **Tudo é rastreável.** Cada valor está ligado ao documento (e à zona do documento) de onde veio.
4. **Aritmética e regras em código.** Somas, IVA, totais e verificações objectivas são feitos com **código determinístico (TypeScript)**, nunca pela IA. A IA só interpreta (extrai texto) e classifica.
5. **A IA só escolhe contas que existem.** A classificação recebe o plano de contas da empresa e só pode devolver códigos dessa lista. Código inexistente → linha fica `requer_revisao`.
6. **O histórico nunca é apagado.** Todas as alterações ficam registadas (quem, quando, campo, valor anterior, valor novo). Tabela de histórico é só de inserção.
7. **Conhecimento angolano.** Regras baseadas no PGC angolano (Decreto n.º 82/01), Código do IVA e Imposto Industrial, sempre com fonte, data e versão.
8. **Isolamento por empresa.** Um contabilista só vê as empresas a que tem acesso (RLS no Postgres).

## 3. Âmbito do MVP

### 3.1 Conta de contabilista e cadastro de empresas
O contabilista cria conta e regista uma ou várias empresas. Perfil de cada empresa:

| Campo | Fonte |
|---|---|
| Firma / denominação social | Certidão do Registo Comercial |
| NIF | Comprovativo de NIF |
| Ramo de actividade e objecto social | Certidão do Registo Comercial / licenciamento |
| Regime do IVA (geral, transitório, não sujeição) | Enquadramento fiscal |
| Regime do Imposto Industrial | Enquadramento fiscal |
| Endereço | Documentação da empresa |
| Data de início de actividade | Declaração de início de actividade |

Plano de contas e diários partem de uma **configuração padrão (PGC)** e podem ser personalizados para corresponder à configuração da empresa no Primavera.

### 3.2 Upload de documentos
- O contabilista selecciona a pasta organizada por **empresa / ano / tipo (compras, vendas)**.
- Formatos: JPG, JPEG, PNG, PDF, PDF com várias facturas, documentos digitalizados.
- Indica o **período** a processar.
- Envia junto o **balancete mais recente** (ver 3.3).
- Detectar duplicados: hash do ficheiro + combinação `NIF emitente + número + data`.

### 3.3 Balancete e saldos iniciais
- O balancete deve corresponder à data imediatamente anterior ao início do período.
- Ler: contas (código e designação), saldos devedores e credores, saldos de abertura quando existirem.
- Validar antes de aceitar: **total devedor = total credor**; contas existem no plano da empresa; natureza do saldo coerente.
- Anomalias → revisão. Após confirmação, saldos finais do balancete = saldos iniciais do período.
- Saldos de imobilizado e depreciações acumuladas servem de referência ao mapa de meios fixos.

### 3.4 Leitura inteligente (extracção)
Extrair de cada documento:
- Nome do fornecedor/cliente e NIF
- Tipo de documento (FT, FR, NC, ND, recibo…) e número
- Data de emissão e, quando identificável, data da operação
- Descrição dos bens/serviços
- Valor sem IVA, taxa de IVA, valor do IVA, total
- Moeda e natureza da operação

Cada campo tem **nível de confiança** (0–1) e, quando possível, **coordenadas/zona** no documento para destacar no ecrã de revisão. Campos incertos ou em falta ficam destacados.

### 3.5 Validação
Verifica: identificação do emitente, numeração, data, descrição, coerência de valores, cálculo do IVA, formalidades aplicáveis.

Estados:
- `conforme` — cumpre os requisitos verificados
- `requer_revisao` — problemas que exigem correcção ou análise
- `nao_conforme` — motivos que impedem o reconhecimento

Cada resultado guarda **a regra aplicada e o motivo**. Distinguir sempre três questões independentes:
1. Validade formal da factura
2. Dedutibilidade do IVA
3. Aceitação do custo para efeitos do Imposto Industrial

### 3.6 Classificação contabilística
Com base no ramo de actividade, objecto social, natureza do bem/serviço e finalidade, sugerir:
- Diário
- Conta a débito e conta a crédito (**código + designação completa**)
- Necessidade de criar subconta
- Justificação da classificação
- Possível activo fixo → encaminhar para o mapa de meios fixos

Exemplo (compra de material de escritório, PGC angolano):

| | Conta | Valor (Kz) |
|---|---|---|
| Débito | 75.2.17 Material de escritório | 85 000,00 |
| Débito | 34.5.1.3 IVA suportado — outros bens e serviços | 11 900,00 |
| Crédito | 32.1.2.1 Fornecedores correntes — não grupo — nacionais | 96 900,00 |

Contas PGC de referência: `32` Fornecedores, `31` Clientes, `34.5` IVA (`34.5.1` suportado, `34.5.2` dedutível, `34.5.3` liquidado), `75.2` Fornecimentos e serviços de terceiros. **Confirmar sempre contra o plano de contas da empresa.** Taxa geral do IVA: 14%.

### 3.7 Mapa de receitas e despesas
Uma linha por documento, para apoio ao lançamento no Primavera:
`data | documento (tipo) | número | fornecedor/cliente | descrição | valor | IVA | total | diário | conta débito (n.º + designação) | conta crédito (n.º + designação) | situação fiscal | estado de revisão | marca de possível activo fixo | referência ao documento original`

### 3.8 Mapa de meios fixos
- Durante a classificação, avaliar se a aquisição é **activo ou gasto** (natureza, finalidade, vida útil, critérios de reconhecimento).
- Só entra no mapa depois de o contabilista aprovar.
- Campos: código, designação, data de aquisição, fornecedor e n.º factura, valor de aquisição, conta contabilística, vida útil e método de depreciação (sugeridos, editáveis), depreciação acumulada e valor contabilístico (calculados por período), localização e estado (`em_utilizacao`, `abatido`, `vendido`, preenchidos pelo contabilista).
- Gera mapa de depreciação por período. Cada activo abre a factura de origem.

### 3.9 Ecrã de revisão (o ecrã central do produto)
Ao clicar numa linha do mapa abre um painel com:
1. Factura original com os campos extraídos destacados
2. O que a IA leu, campo a campo, com indicação dos incertos
3. Conta sugerida e fundamento da classificação
4. Resultado da validação com as regras aplicadas
5. Histórico: alterações manuais (quem, quando, valor anterior e novo) e quem aprovou

Tudo é editável no próprio painel. Estados da linha: `pendente` → `revisto` → `aprovado`.

### 3.10 Exportação Excel (.xlsx)
Mapas de receitas e despesas e de meios fixos, com filtros por data, fornecedor, cliente, n.º factura, tipo de operação, conta, diário e situação fiscal.

### Fluxo principal
1. Contabilista cria conta e regista a empresa
2. Escolhe/personaliza plano de contas e diários
3. Carrega pasta de documentos + balancete e indica o período
4. MIURA determina saldos iniciais, lê, valida, classifica e identifica meios fixos (com progresso visível)
5. Contabilista revê, corrige e aprova
6. Exporta os mapas e lança no Primavera

## 4. Fora do âmbito do MVP (não implementar agora)
- Demonstrações financeiras (Balanço, DR, DFC, notas) — fase 2
- Exportação em PDF — fase 2
- Importação directa no Primavera — fase 3
- Gestão de investimentos — fase 3
- MIURA Academy (estudantes) — fase 4
- RAG / base de conhecimento consultável — usar regras em código no MVP
- Permissões finas multi-utilizador por gabinete

## 5. Stack técnica

- **Next.js 16 (App Router)** + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** (configuração via `@theme` em `globals.css`, sem `tailwind.config`)
- **Supabase**: Auth, Postgres (com RLS), Storage (documentos)
- **Fila de processamento assíncrono** para os documentos (a decidir: Supabase Queues / pg-boss / Inngest / Trigger.dev). Uma pasta com centenas de facturas **nunca** se processa num request.
- **LLM com visão e saída estruturada (JSON schema)** para extracção e classificação (fornecedor a decidir). Validar sempre a saída com **Zod**.
- **Exportação Excel**: biblioteca `.xlsx` no servidor (ex.: exceljs).

## 6. Arquitectura do pipeline

```
Upload (Storage) → cria `lote` + `documentos`
  → fila → worker:
     1. Separar PDFs com várias facturas (1 documento lógico por factura)
     2. Extracção (LLM visão → JSON validado com Zod)
     3. Normalização (datas, NIF, moeda, números em formato angolano 1 234,56)
     4. Validação (regras TypeScript puras, testáveis)
     5. Classificação (LLM restringido ao plano de contas da empresa)
     6. Detecção de activo fixo (sugestão)
  → estado do lote actualizado (progresso na UI)
→ Ecrã de revisão → aprovação → exportação
```

Regras de implementação:
- Regras de validação e cálculos em `src/lib/rules/` como **funções puras** com testes unitários.
- Valores monetários guardados como **inteiros em cêntimos** (ou `numeric` no Postgres), nunca `float`.
- Toda a escrita que altera dados de um documento/lançamento grava uma linha em `historico`.

## 7. Modelo de dados (rascunho)

| Tabela | Propósito |
|---|---|
| `contabilistas` | Perfil do utilizador (ligado a `auth.users`) |
| `empresas` | Perfil contabilístico e fiscal (secção 3.1) |
| `membros_empresa` | Ligação contabilista ↔ empresa (base do RLS) |
| `planos_contas`, `contas` | Plano de contas por empresa (código, designação, natureza, conta-mãe) |
| `diarios` | Diários por empresa |
| `lotes` | Cada upload: empresa, período, estado, progresso |
| `documentos` | Ficheiro, página(s), hash, tipo, lote |
| `campos_extraidos` | Campo, valor, confiança, coordenadas, origem (ia/manual) |
| `validacoes` | Regra, resultado, motivo, tipo (formal / iva / imposto_industrial) |
| `lancamentos` | Diário, linhas débito/crédito, justificação, estado (pendente/revisto/aprovado) |
| `historico` | **Append-only**: entidade, campo, valor anterior, valor novo, utilizador, data |
| `saldos_iniciais` | Saldos vindos do balancete confirmado |
| `activos`, `depreciacoes` | Mapa de meios fixos |

Todas as tabelas de dados de empresa têm `empresa_id` e políticas RLS.

## 8. Ordem de construção

| Sprint | Entrega | Critério de pronto |
|---|---|---|
| 1 | Auth, cadastro de empresa, plano de contas padrão PGC, upload para Storage | Envio uma pasta e vejo os ficheiros listados |
| 2 | Extracção com IA + ecrã de revisão | Corrigir um campo fica no histórico |
| 3 | Validação determinística + 3 estados | Cada factura mostra estado e motivo |
| 4 | Classificação contabilística com justificação | Conta sugerida certa em X% do conjunto de referência |
| 5 | Mapa de receitas e despesas + export .xlsx | **Piloto**: contabilista processa um mês real |
| 6 | Balancete → saldos iniciais | Saldos confirmados guardados |
| 7 | Meios fixos + depreciação | Activo aprovado aparece no mapa e abre a factura |

Métricas: precisão por campo (NIF, total, IVA) num **conjunto de referência** de facturas reais anotadas; % de facturas sem correcção; tempo por factura; custo de IA por documento.

## 9. Questões em aberto (confirmar com contabilista antes de implementar)
- Notas de crédito/débito, recibos, facturas-recibo: como tratar?
- Moeda estrangeira: que câmbio usar (data da factura? BNA?)
- Retenções na fonte
- Facturas fora do período ou sem NIF
- Impacto do regime de IVA na classificação (ex.: empresa sem direito a dedução lança IVA como custo)
- IVA no momento da compra: 34.5.1 (suportado) ou directamente 34.5.2 (dedutível)?
- Formato do plano de contas exportado do Primavera e layout exacto do Excel a exportar
- Taxas/vidas úteis de depreciação por defeito (tabelas legais)
- Lógica específica para facturas de vendas

## 9.1 Decisões do documento de alterações v1.4 (Dezembro 2026)
- O envio não pede tipo, período nem observações. O tipo sai das subpastas (ou do NIF, no worker: `detectKind`). O período é sugerido pelas datas lidas (`suggestPeriod`) e o contabilista confirma-o na lista de envios.
- O estado do envio "Em revisão" passa a "Revisão necessária": quem revê é o contabilista.
- Diários seguem o Primavera: diário (2 dígitos) → tipos de documento (3 dígitos). Os documentos dos diários 41 em diante ainda não são conhecidos: ficam vazios (nada é inventado) até o contabilista os registar.
- Resultados: Mapas (fornecedores, clientes, receitas, despesas, imobilizados), Demonstrações financeiras (só o balancete processado no MVP) e Exportação.
- O balancete de entrada **continua** em Configuração (decisão do utilizador). O "Balancete processado" em Resultados soma os saldos iniciais confirmados aos documentos aprovados.
- Enquadramento fiscal com data de efeito e histórico só de inserção. A validação usa o regime em vigor na data do documento (`regimeAt`).

## 10. Convenções de código
- Idioma da UI: **português de Angola** (ex.: "factura", "activo", "actividade"). Código (nomes de variáveis/funções) em inglês; termos de domínio podem ficar em português quando não houver tradução clara (ex.: `balancete`, `diario`).
- Formato de números: `1 234 567,89 Kz`; datas: `dd/mm/aaaa`.
- Server Components por defeito; `"use client"` só onde há interactividade.
- Mutações via Server Actions; validação de input com Zod.
- Estrutura sugerida:
  ```
  src/
    app/            rotas (App Router)
    components/     UI reutilizável
    features/       por domínio: empresas, documentos, revisao, mapas, activos
    lib/
      rules/        validações e cálculos determinísticos (puros, testados)
      ai/           prompts, schemas Zod e chamadas ao LLM
      supabase/     clientes server/browser
      export/       geração de .xlsx
  ```
- Nunca colocar chaves de API no cliente. Variáveis em `.env.local` (não versionado).
- Referências legais devem ser confirmadas nas fontes oficiais (AGT, Diário da República).
