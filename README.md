<div align="center">

# 🇧🇷 Calendário Brasil

**O calendário brasileiro, aberto, gratuito e pronto para integrar.**

Feriados nacionais, estaduais e municipais, pontos facultativos e datas sazonais em uma API estática JSON, acompanhada de um portal web interativo.

![Open Source](https://img.shields.io/badge/Open%20Source-15803D?style=flat-square&logo=opensourceinitiative&logoColor=white)
![Licença MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-15803D?style=flat-square)
![API JSON](https://img.shields.io/badge/API-JSON-2563EB?style=flat-square&logo=json&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222222?style=flat-square&logo=github&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)

[![Acessar portal](https://img.shields.io/badge/ACESSAR_PORTAL-15803D?style=for-the-badge&logo=googlechrome&logoColor=white)](https://1tallo.github.io/calendario-brasil/index.html)
[![Explorar API](https://img.shields.io/badge/EXPLORAR_API-2563EB?style=for-the-badge&logo=json&logoColor=white)](https://1tallo.github.io/calendario-brasil/api.html)
[![Sugerir melhoria](https://img.shields.io/badge/CONTRIBUIR-343A40?style=for-the-badge&logo=github&logoColor=white)](https://github.com/1tallo/calendario-brasil/issues/new/choose)

[Visão geral](#visao-geral) · [Portal](#portal) · [Galeria](#galeria) · [API](#api) · [Instalação](#instalacao) · [Contribuir](#contribuir)

</div>

---

<a id="visao-geral"></a>
## 🌎 Visão geral

O **Calendário Brasil** é um projeto open-source criado para centralizar e facilitar o acesso às datas relevantes do país. Ele combina uma API estática com uma interface visual, permitindo que pessoas, empresas e desenvolvedores consultem, integrem, planejem e imprimam calendários brasileiros.

A solução é construída em HTML, CSS, JavaScript e Node.js, sem necessidade de servidor de aplicação, banco de dados, chave de API ou autenticação para consultar os arquivos públicos.

<div align="center">

| 🇧🇷 Abrangência | 📅 Horizonte | 🎉 Datas sazonais | 💚 Acesso |
| :---: | :---: | :---: | :---: |
| **27 UFs** | **4 anos** | **740+** | **Gratuito** |
| Índice oficial de municípios | Ano atual + 3 anos | Base comemorativa | Código aberto |

</div>

> [!IMPORTANT]
> O índice de municípios segue a base oficial do IBGE. A presença de um município no índice não significa que todos os seus feriados locais estejam cadastrados. A cobertura municipal é ampliada por contribuições e referências legais.

### Para quem é este projeto?

| Público | Como pode utilizar |
| --- | --- |
| Desenvolvedores | Integrar feriados e datas sazonais em sites, aplicativos, APIs e sistemas internos. |
| Empresas e comércio | Planejar escalas, campanhas promocionais, ações comerciais e calendários operacionais. |
| Marketing e comunicação | Organizar conteúdos, datas comemorativas e campanhas durante o ano. |
| Usuários em geral | Consultar feriados, identificar feriadões e imprimir calendários personalizados. |

<a id="portal"></a>
## 🖥️ Portal web

Quatro páginas integradas, construídas em JavaScript puro, com recursos para consulta, planejamento, impressão e integração.

| Página | Recursos |
| --- | --- |
| 📅 **[Calendário](https://1tallo.github.io/calendario-brasil/index.html)** | Visualizações anual e mensal, filtros por localidade e detector de feriadões. |
| 🎉 **[Datas sazonais](https://1tallo.github.io/calendario-brasil/sazonais.html)** | Catálogo de mais de 740 datas, filtros por mês e tema, exportação CSV e ICS e guia A4 personalizável. |
| 🖨️ **[Estúdio de impressão](https://1tallo.github.io/calendario-brasil/impressao.html)** | Personalização de imagens, cores, fontes e opções de impressão em retrato, paisagem e preto e branco. |
| ⚡ **[Documentação da API](https://1tallo.github.io/calendario-brasil/api.html)** | Gerador de URLs, exemplos de integração e visualização das respostas JSON. |

Em **Datas sazonais**, use **Personalizar guia** para definir o título, a orientação do papel, uma ou duas colunas, a exibição dos temas e o modo preto e branco. **Imprimir guia A4** usa os filtros ativos e repete o cabeçalho do mês quando a lista continua na página seguinte.

<a id="galeria"></a>
## 📸 Conheça o sistema

Capturas da interface publicada. Clique nas imagens para abrir a página correspondente.

<div align="center">
  <a href="https://1tallo.github.io/calendario-brasil/index.html"><img src="docs/screenshots/calendario.jpg" alt="Tela do calendário brasileiro com filtros e feriados" width="100%"></a>
  <p><strong>Calendário interativo</strong> · Visualização anual e mensal, filtros por localidade e feriadões.</p>
</div>

<table>
  <tr>
    <td align="center" width="50%">
      <a href="https://1tallo.github.io/calendario-brasil/sazonais.html"><img src="docs/screenshots/sazonais.jpg" alt="Catálogo de datas sazonais" width="100%"></a><br>
      <strong>Datas sazonais</strong><br><sub>Filtros, exportações e personalização do guia A4.</sub>
    </td>
    <td align="center" width="50%">
      <a href="https://1tallo.github.io/calendario-brasil/impressao.html"><img src="docs/screenshots/impressao.jpg" alt="Estúdio de impressão de calendários" width="100%"></a><br>
      <strong>Estúdio de impressão</strong><br><sub>Personalização visual e impressão A4.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <a href="https://1tallo.github.io/calendario-brasil/api.html"><img src="docs/screenshots/api.jpg" alt="Documentação interativa da API JSON" width="100%"></a><br>
      <strong>API para desenvolvedores</strong><br><sub>Construtor de endpoints, snippets e visualização JSON.</sub>
    </td>
  </tr>
</table>

<a id="api"></a>
## ⚡ API estática — v1

A API disponibiliza arquivos JSON por HTTP GET, sem backend ou autenticação. A publicação no GitHub Pages permite consumir os dados diretamente em aplicações web, conforme a configuração CORS da hospedagem.

### Endpoints

Todos os caminhos abaixo são relativos à URL base do projeto publicado (ou ao servidor local).

| Método | Endpoint | Retorno |
| :---: | --- | --- |
| `GET` | `/api/v1/meta.json` | Metadados: anos disponíveis, UFs e última geração. |
| `GET` | `/api/v1/municipios_ibge.json` | Índice oficial de municípios: `id`, `nome` e `uf`. |
| `GET` | `/api/v1/{ano}/nacionais.json` | Feriados nacionais, pontos facultativos e datas comemorativas/sazonais. |
| `GET` | `/api/v1/{ano}/comemorativas.json` | Base completa de datas comemorativas e sazonais sincronizada. |
| `GET` | `/api/v1/{ano}/estaduais.json` | Feriados estaduais e datas magnas das 27 UFs. |
| `GET` | `/api/v1/{ano}/municipios/{UF}.json` | Datas municipais cadastradas, agrupadas pelo código IBGE. |

> [!TIP]
> Consulte `meta.json` antes de solicitar um ano para descobrir quais períodos estão disponíveis. O build gera o ano atual e os três seguintes.

### Primeira requisição

Consulte a API publicada diretamente:

```bash
curl https://1tallo.github.io/calendario-brasil/api/v1/meta.json
```

URL base: `https://1tallo.github.io/calendario-brasil/api/v1`. Para desenvolvimento local, substitua `https://1tallo.github.io/calendario-brasil` por `http://localhost:4173`.

### Exemplos de integração

<details open>
<summary><strong>🟨 JavaScript — consultar feriados nacionais</strong></summary>

<br>

```javascript
const BASE_URL = 'https://1tallo.github.io/calendario-brasil/api/v1';
const ano = new Date().getFullYear();

async function consultarFeriados() {
  const resposta = await fetch(`${BASE_URL}/${ano}/nacionais.json`);

  if (!resposta.ok) {
    throw new Error(`Erro HTTP ${resposta.status}`);
  }

  const datas = await resposta.json();
  const feriados = datas.filter(item => item.tipo === 'feriado');

  console.table(feriados);
  return feriados;
}

consultarFeriados().catch(console.error);
```

</details>

<details>
<summary><strong>🐍 Python — consumir a API sem dependências externas</strong></summary>

<br>

```python
import json
from datetime import date
from urllib.request import urlopen

base_url = 'https://1tallo.github.io/calendario-brasil/api/v1'
ano = date.today().year

with urlopen(f'{base_url}/{ano}/nacionais.json', timeout=10) as resposta:
    datas = json.load(resposta)

for item in datas:
    if item['tipo'] == 'feriado':
        print(f"{item['data']} - {item['nome']}")
```

</details>

<details>
<summary><strong>📍 JavaScript — consultar os feriados municipais de Recife/PE</strong></summary>

<br>

```javascript
const BASE_URL = 'https://1tallo.github.io/calendario-brasil/api/v1';
const ano = new Date().getFullYear();
const uf = 'PE';
const codigoIBGE = '2611606';

async function consultarMunicipio() {
  const resposta = await fetch(`${BASE_URL}/${ano}/municipios/${uf}.json`);

  if (!resposta.ok) {
    throw new Error(`Erro HTTP ${resposta.status}`);
  }

  const municipios = await resposta.json();

  if (!Object.prototype.hasOwnProperty.call(municipios, codigoIBGE)) {
    console.warn('Município ainda não cadastrado nesta base.');
    return [];
  }

  const feriados = municipios[codigoIBGE].filter(
    item => item.tipo === 'feriado'
  );

  console.table(feriados);
  return feriados;
}

consultarMunicipio().catch(console.error);
```

Para obter todos os feriados aplicáveis à cidade, considere também as datas nacionais e estaduais, conforme a abrangência e a legislação de cada uma.

</details>

### 📦 Contrato de dados

Cada registro de data utiliza a estrutura JSON abaixo. O exemplo é ilustrativo; confira a referência legal na fonte oficial antes de utilizá-la para decisões jurídicas ou trabalhistas.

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

<details>
<summary><strong>📖 Ver dicionário de campos</strong></summary>

<br>

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `data` | `string` | Data ISO no formato `YYYY-MM-DD`. |
| `nome` | `string` | Nome do evento ou feriado. |
| `tipo` | `string` | `feriado`, `ponto_facultativo`, `comemorativa` ou `sazonal`. |
| `abrangencia` | `string` | `nacional`, `estadual` ou `municipal`. |
| `estado` | `string / null` | Sigla de duas letras da UF, ou `null` quando nacional. |
| `municipio` | `string / null` | Nome do município, quando aplicável. |
| `codigo_ibge` | `string / null` | Código IBGE de sete dígitos, ou `null` quando não municipal. |
| `categorias` | `array` | Classificações associadas à data. |
| `recorrencia` | `string` | Natureza da recorrência da data. |
| `lei` | `string` | Referência legal, quando aplicável. |
| `descricao` | `string` | Informações complementares sobre a data. |

Os campos, valores e regras de validação efetivos são definidos pelos arquivos de dados e pelo script de build. Os formatos dos endpoints de metadados e índice IBGE são distintos dos registros de datas.

</details>

### Tipos de datas

| Classificação | Significado |
| --- | --- |
| 🔴 `feriado` | Data classificada como feriado na legislação aplicável. |
| 🟡 `ponto_facultativo` | Data com expediente facultativo conforme o ato ou órgão competente. |
| 🔵 `comemorativa` | Data de caráter cultural, histórico, social ou comemorativo. |
| 🟢 `sazonal` | Data relevante para planejamento, campanhas ou períodos específicos. |

<a id="instalacao"></a>
## 🚀 Executar localmente

**Pré-requisito:** Node.js 18+ (preferencialmente uma versão LTS ainda suportada).

A partir da raiz do repositório, execute:

```bash
# 1. Instalar dependências
npm install

# 2. Validar os dados e gerar a API e o portal na pasta dist/
npm run build

# 3. Iniciar o servidor estático
npx serve dist -l 4173
```

Acesse **[http://localhost:4173](http://localhost:4173)** no navegador.

<details>
<summary><strong>Alternativa: servidor HTTP com Python</strong></summary>

<br>

Após executar o build:

```bash
python -m http.server 4173 --directory dist
```

O servidor disponibilizará o portal e os arquivos JSON na mesma porta.

</details>

## 🏗️ Arquitetura e automação

A geração dos arquivos é separada da consulta pública. O Node.js executa o build, enquanto o GitHub Pages hospeda somente os arquivos estáticos resultantes.

```mermaid
flowchart TD
    A[Dados e regras em JSON] --> D[Build e validação]
    B[Índice oficial IBGE] --> D
    C[Base de datas comemorativas] --> D
    D --> E[Arquivos estáticos em dist]
    E --> F[GitHub Actions e GitHub Pages]
    F --> G[Portal web interativo]
    F --> H[API pública JSON v1]
    G --> I[Usuários e empresas]
    H --> J[Aplicativos e integrações]
```

O processo calcula datas móveis, organiza os registros por ano e abrangência, gera o índice de municípios e prepara a API e o portal para publicação.

### Estrutura do repositório

<details>
<summary><strong>📁 Expandir a árvore completa de arquivos</strong></summary>

<br>

```text
/
├── .github/
│   ├── workflows/
│   │   └── build-and-deploy.yml
│   └── ISSUE_TEMPLATE/
│       └── nova-data-ou-lei.yml
├── data/
│   ├── regras_fixas_nacionais.json
│   ├── regras_moveis.json
│   ├── comemorativas_completas.json
│   ├── estaduais.json
│   └── municipios/
│       └── PE.json
├── scripts/
│   ├── sync_datas_comemorativas.js
│   ├── fetch_ibge.js
│   └── build_api.js
├── src/
│   ├── index.html
│   ├── sazonais.html
│   ├── impressao.html
│   ├── api.html
│   ├── css/
│   │   ├── style.css
│   │   └── print.css
│   └── js/
│       ├── shared.js
│       ├── calendar.js
│       ├── app.js
│       ├── sazonais-page.js
│       ├── print-page.js
│       ├── api-docs.js
│       └── api-page.js
├── package.json
└── README.md
```

| Diretório | Responsabilidade |
| --- | --- |
| [`.github/`](.github/) | Workflow de build e publicação e formulário de contribuições. |
| [`data/`](data/) | Fonte de dados e regras editáveis por contribuições. |
| [`scripts/`](scripts/) | Sincronização, consulta ao IBGE, validação e geração dos JSONs. |
| [`src/`](src/) | Interface web, estilos, calendário, impressão e documentação. |
| `dist/` | Resultado gerado pelo build, pronto para hospedagem estática. |

</details>

### Publicação no GitHub Pages

O projeto possui um [workflow de build e deploy](.github/workflows/build-and-deploy.yml). Para configurar a hospedagem em seu próprio repositório:

1. Abra **Settings → Pages** no GitHub.
2. Em **Build and deployment**, selecione **GitHub Actions** como fonte.
3. Confira os gatilhos e permissões do workflow e execute-o conforme sua configuração.
4. Após uma publicação bem-sucedida, use a URL apresentada na página de configurações do GitHub Pages.

Não é necessário contratar um servidor de aplicação para consumir os arquivos estáticos publicados.

## 🛠️ Tecnologias

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JSON](https://img.shields.io/badge/JSON-333333?style=for-the-badge&logo=json&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)

</div>

<a id="contribuir"></a>
## 🤝 Contribua com o Calendário Brasil

Cada contribuição ajuda a ampliar a cobertura de feriados e datas do país. Você não precisa saber programar para participar.

### Sugerir uma data ou lei

Abra **[Issues → New Issue](https://github.com/1tallo/calendario-brasil/issues/new/choose) → Sugerir nova data, feriado ou lei** no repositório, ou utilize a opção de sugestão disponível no portal.

Informe sempre que possível:

- Nome e data do evento;
- Tipo e abrangência da data;
- Município, UF e código IBGE, quando aplicável;
- Número da lei ou ato oficial e link para a fonte;
- Informações adicionais relevantes.

[Consultar o formulário de contribuição](.github/ISSUE_TEMPLATE/nova-data-ou-lei.yml)

### Contribuir com código ou dados

<details>
<summary><strong>🧑‍💻 Ver instruções para enviar um Pull Request</strong></summary>

<br>

1. Faça um fork do repositório e crie uma branch para sua alteração.
2. Escolha o arquivo correto em `data/`:

   | Tipo de alteração | Arquivo |
   | --- | --- |
   | Feriado municipal | `data/municipios/{UF}.json` (agrupado pelo código IBGE). |
   | Feriado estadual | [`data/estaduais.json`](data/estaduais.json). |
   | Data nacional fixa | [`data/regras_fixas_nacionais.json`](data/regras_fixas_nacionais.json). |
   | Data móvel | [`data/regras_moveis.json`](data/regras_moveis.json). |

3. Inclua ou corrija a data e sua fonte legal quando aplicável.
4. Execute `npm run build` e corrija eventuais falhas de validação.
5. Abra um Pull Request descrevendo a alteração e sua fonte.

#### Exemplos de regras móveis

**Data baseada na Páscoa:**

```json
{
  "regra_tipo": "pascoa_offset",
  "offset_dias": 60
}
```

O exemplo representa uma data 60 dias após o domingo de Páscoa, como Corpus Christi.

**Data posicional no mês:**

```json
{
  "regra_tipo": "posicional",
  "regra": "2_domingo_maio"
}
```

O exemplo representa o segundo domingo de maio. Para regras posicionais, use o formato `<n|ultimo>_<dia_semana>_<mes>` conforme as regras do projeto.

Os exemplos acima são fragmentos de configuração. Inclua os demais campos exigidos pelo arquivo correspondente.

</details>

## 📚 Fontes e confiabilidade

| Fonte | Finalidade |
| --- | --- |
| [IBGE — API de Localidades](https://servicodados.ibge.gov.br/api/docs/localidades) | Identificação e códigos oficiais dos municípios e UFs. |
| [Datas Comemorativas](https://datascomemorativas.me/) | Base de referência para eventos comemorativos e sazonais. |
| Legislação e atos oficiais | Fundamentação de feriados e pontos facultativos, quando aplicável. |

> [!NOTE]
> O Calendário Brasil é uma iniciativa independente, sem vínculo oficial com órgãos públicos. Datas podem sofrer alterações legais ou administrativas. Confirme a legislação vigente e as normas locais antes de utilizar os dados para folha de pagamento, escalas de trabalho, prazos legais ou outras decisões oficiais.

## ❓ Perguntas frequentes

<details>
<summary><strong>A API é gratuita?</strong></summary>

Sim. Os arquivos públicos podem ser consultados gratuitamente e não exigem chave de API. A disponibilidade depende da hospedagem utilizada e de seus limites de uso.

</details>

<details>
<summary><strong>Preciso instalar um banco de dados?</strong></summary>

Não. Os dados são gerados em arquivos JSON estáticos. O Node.js é utilizado para preparar os arquivos durante o build.

</details>

<details>
<summary><strong>Todos os municípios já possuem feriados cadastrados?</strong></summary>

Não necessariamente. O índice contém os municípios da base oficial do IBGE, mas a cobertura de feriados municipais cresce à medida que novas datas e leis são incluídas.

</details>

<details>
<summary><strong>Posso importar as datas para meu calendário digital?</strong></summary>

Sim. O catálogo sazonal oferece exportação ICS para calendários compatíveis, além de CSV para planilhas e outras ferramentas.

</details>

<details>
<summary><strong>Posso usar a API em um projeto comercial?</strong></summary>

A licença MIT permite uso comercial do código licenciado, desde que suas condições sejam respeitadas. Verifique também as condições de uso das bases de dados de terceiros.

</details>

## 📄 Licença

O projeto é disponibilizado sob a **licença MIT**, que permite utilizar, modificar e distribuir o código, inclusive comercialmente, observadas as condições da licença.

As fontes externas de dados podem ter condições próprias de utilização.

---

<div align="center">

**Calendário Brasil**

*Informação aberta. Planejamento inteligente. Um calendário para todo o Brasil.*

🇧🇷 Feito para a comunidade, construído de forma colaborativa.

Se este projeto foi útil para você, considere deixar uma ⭐ no repositório e contribuir com novas datas.

[↑ Voltar ao início](#-calendário-brasil)

</div>
