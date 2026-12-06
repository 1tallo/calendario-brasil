# Calendário Brasil — API Estática JSON + Portal Interativo

Repositório open-source, **100% gratuito** e pronto para hospedagem no **GitHub Pages**, sem necessidade de backend ou banco de dados. Entrega duas soluções integradas:

1. **API Estática em JSON (CORS liberado nativamente)**: Feriados nacionais, estaduais (27 UFs), municipais (estrutura escalável para os 5.570 municípios indexados pelo código oficial do IBGE), pontos facultativos e datas comemorativas/sazonais, gerados automaticamente para o ano atual e os próximos 3 anos.
2. **Portal Web Interativo**: 4 páginas integradas — Calendário visual com capa executiva e detector de feriadões (`index.html`), Catálogo dedicado de Datas Sazonais com exportação CSV/ICS e guia A4 (`sazonais.html`), Estúdio de Impressão Personalizada com upload de imagem, cores e fontes (`impressao.html`), e Documentação interativa da API (`api.html`).

---

## Estrutura do Projeto

```text
/
├── .github/
│   ├── workflows/
│   │   └── build-and-deploy.yml      # Valida JSONs, executa build e publica no GitHub Pages
│   └── ISSUE_TEMPLATE/
│       └── nova-data-ou-lei.yml      # Formulário estruturado para sugerir novas leis/datas
├── data/                             # Fonte de verdade (editável por humanos/PRs)
│   ├── regras_fixas_nacionais.json   # Feriados nacionais + datas comemorativas/sazonais fixas
│   ├── regras_moveis.json            # Regras móveis (Páscoa, Carnaval, Dia das Mães, Black Friday)
│   ├── comemorativas_completas.json  # Cache sincronizado da base completa (datascomemorativas.me)
│   ├── estaduais.json                # Feriados e datas magnas dos 27 estados (UF)
│   └── municipios/                   # 1 arquivo por UF indexado por codigo_ibge
│       └── PE.json                   # Exemplo com Recife, Jaboatão dos Guararapes, Olinda e Caruaru
├── scripts/
│   ├── sync_datas_comemorativas.js   # Sincroniza base completa sazonal de datascomemorativas.me
│   ├── fetch_ibge.js                 # Baixa lista oficial de municípios da API do IBGE
│   └── build_api.js                  # Valida dados, calcula datas móveis e gera /dist
├── src/                              # Front-end em HTML, CSS e JavaScript puro
│   ├── index.html                    # Página 1: Capa Executiva, Feriadões e Calendário
│   ├── sazonais.html                 # Página 2: Catálogo de Datas Sazonais (+740) + CSV/ICS
│   ├── impressao.html                # Página 3: Estúdio de Impressão A4 Personalizada
│   ├── api.html                      # Página 4: Documentação Interativa da API
│   ├── css/
│   │   ├── style.css
│   │   └── print.css                 # Regras dedicadas de @media print (A4 Retrato/Paisagem/P&B/Guia)
│   └── js/
│       ├── shared.js                 # Estado compartilhado, estatísticas, temas e busca IBGE
│       ├── calendar.js               # Renderização anual/mensal, resumos curtos e modal
│       ├── app.js                    # Controller da página de Calendário e Hero
│       ├── sazonais-page.js          # Controller do Catálogo Sazonal e exportações
│       ├── print-page.js             # Controller do Estúdio de Impressão Personalizada
│       ├── api-docs.js               # Gerador dinâmico de URLs, snippets e preview JSON
│       └── api-page.js               # Controller da página de Documentação da API
├── package.json
└── README.md
```

---

## Endpoints da API Estática

Após o build (`dist/api/v1/`), os arquivos ficam disponíveis via HTTP GET com CORS liberado pelo GitHub Pages:

| Endpoint | Descrição |
| --- | --- |
| `/api/v1/meta.json` | Anos disponíveis, lista de UFs e timestamp da última geração. |
| `/api/v1/municipios_ibge.json` | Índice compacto `{ id, nome, uf }` com todos os municípios oficiais do IBGE. |
| `/api/v1/{ano}/nacionais.json` | Lista de feriados nacionais, pontos facultativos e datas comemorativas/sazonais do ano. |
| `/api/v1/{ano}/comemorativas.json` | Base completa de datas comemorativas/sazonais sincronizada de `datascomemorativas.me`. |
| `/api/v1/{ano}/estaduais.json` | Lista de feriados e datas magnas dos 27 estados no ano. |
| `/api/v1/{ano}/municipios/{UF}.json` | Objeto indexado por `codigo_ibge` (7 dígitos) contendo o array de datas de cada município cadastrado naquela UF. |

### Contrato de Dados (JSON Schema)

Todos os itens retornados pela API seguem estritamente este formato:

```json
{
  "data": "2026-07-16",
  "nome": "Dia de Nossa Senhora do Carmo",
  "tipo": "feriado",
  "abrangencia": "municipal",
  "estado": "PE",
  "municipio": "Recife",
  "codigo_ibge": "2611606",
  "categorias": ["religioso", "padroeiro"],
  "recorrencia": "fixa",
  "lei": "Lei Municipal nº 9.777/1967",
  "descricao": "Padroeira da cidade do Recife."
}
```

- `data`: ISO `YYYY-MM-DD`
- `tipo`: `"feriado" | "ponto_facultativo" | "comemorativa" | "sazonal"`
- `abrangencia`: `"nacional" | "estadual" | "municipal"`
- `estado`: Sigla UF com 2 letras maiúsculas (ou `null` quando nacional)
- `codigo_ibge`: String com 7 dígitos (ou `null` quando não municipal)

---

## Como Executar Localmente

Pré-requisito: **Node.js 18+**.

```bash
# 1. Instalar dependências (sem pacotes externos pesados)
npm install

# 2. Validar dados, gerar a API (4 anos) + índice IBGE e montar dist/
npm run build

# 3. Servir a pasta dist/ localmente (escolha qualquer servidor estático)
npx serve dist -l 4173
# ou com Python:
# python -m http.server 4173 --directory dist
```

Acesse `http://localhost:4173` no navegador.

---

## Como Contribuir com Novas Leis e Feriados

Existem duas formas simples de ajudar a expandir a cobertura dos 5.570 municípios brasileiros:

### 1. Abrindo uma Issue (sem precisar programar)
Clique em **Issues → New Issue → "Sugerir nova data, feriado ou lei"** (ou use o botão *"Faltou um feriado nesta cidade? Sugerir lei"* direto no portal) e informe o nome da data, município/UF, código IBGE e a lei correspondente.

### 2. Enviando um Pull Request
1. Localize o arquivo correspondente em `data/`:
   - Feriado municipal: `data/municipios/{UF}.json` (agrupado pelo código IBGE de 7 dígitos).
   - Feriado estadual: `data/estaduais.json`.
   - Data nacional fixa ou móvel: `data/regras_fixas_nacionais.json` ou `data/regras_moveis.json`.
2. Para datas móveis baseadas na Páscoa, use `"regra_tipo": "pascoa_offset"` e `"offset_dias"` (ex.: `8` para a segunda-feira após a Oitava de Páscoa, `60` para Corpus Christi).
3. Para datas posicionais no mês, use `"regra_tipo": "posicional"` e `"regra"` no formato `<n|ultimo>_<dia_semana>_<mes>` (ex.: `"2_domingo_maio"`).
4. Execute `npm run build` para validar o esquema JSON antes de abrir o PR.

---

## Licença

MIT
