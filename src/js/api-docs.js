/**
 * Módulo de Documentação Interativa da API Estática.
 * Gera dinamicamente URLs, exemplos fetch/curl e preview JSON ao vivo.
 */

function getBaseApiUrl() {
  const { origin, pathname } = window.location;
  const basePath = pathname.endsWith('/')
    ? pathname
    : pathname.replace(/\/[^/]*$/, '/');
  return `${origin}${basePath}api/v1`;
}

async function copiarTexto(texto, botao) {
  try {
    await navigator.clipboard.writeText(texto);
    const original = botao.textContent;
    botao.textContent = 'Copiado!';
    setTimeout(() => {
      botao.textContent = original;
    }, 1600);
  } catch {
    const area = document.createElement('textarea');
    area.value = texto;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    document.body.removeChild(area);
    const original = botao.textContent;
    botao.textContent = 'Copiado!';
    setTimeout(() => {
      botao.textContent = original;
    }, 1600);
  }
}

export function createApiDocsController({
  contextLabelEl,
  endpointsListEl,
  codeOutputEl,
  tabsContainerEl,
  copySnippetBtn
}) {
  let activeTab = 'fetch';
  let currentState = { ano: new Date().getFullYear(), uf: '', municipio: null };
  let lastPreviewJson = '';

  function buildEndpoints(state) {
    const base = getBaseApiUrl();
    const endpoints = [
      {
        label: `Feriados e Datas Nacionais (${state.ano})`,
        url: `${base}/${state.ano}/nacionais.json`
      },
      {
        label: `Feriados Estaduais — todos os 27 estados (${state.ano})`,
        url: `${base}/${state.ano}/estaduais.json`
      }
    ];

    if (state.uf) {
      const munDesc = state.municipio
        ? `Feriados Municipais de ${state.uf} (inclui ${state.municipio.nome} — IBGE ${state.municipio.id})`
        : `Feriados Municipais de ${state.uf} (indexados por código IBGE)`;
      endpoints.push({
        label: munDesc,
        url: `${base}/${state.ano}/municipios/${state.uf}.json`
      });
    } else {
      endpoints.push({
        label: `Feriados Municipais por UF (exemplo: PE)`,
        url: `${base}/${state.ano}/municipios/PE.json`
      });
    }

    endpoints.push({
      label: `Base Completa de Datas Comemorativas (${state.ano})`,
      url: `${base}/${state.ano}/comemorativas.json`
    });

    endpoints.push({
      label: 'Índice oficial de Municípios do Brasil (IBGE)',
      url: `${base}/municipios_ibge.json`
    });

    return endpoints;
  }

  function buildFetchSnippet(state) {
    const base = getBaseApiUrl();
    const ufExemplo = state.uf || 'PE';
    const ibgeExemplo = state.municipio?.id || '2611606';
    const cidadeExemplo = state.municipio?.nome || 'Recife';

    return `// Consulta paralela à API estática (CORS liberado nativamente)
const ano = ${state.ano};
const uf = "${ufExemplo}";
const codigoIbge = "${ibgeExemplo}"; // ${cidadeExemplo}

const [nacionais, estaduais, municipaisUF] = await Promise.all([
  fetch("${base}/" + ano + "/nacionais.json").then((r) => r.json()),
  fetch("${base}/" + ano + "/estaduais.json").then((r) => r.json()),
  fetch("${base}/" + ano + "/municipios/" + uf + ".json").then((r) => r.json())
]);

const datasDaCidade = [
  ...nacionais,
  ...estaduais.filter((item) => item.estado === uf),
  ...(municipaisUF[codigoIbge] || [])
].sort((a, b) => a.data.localeCompare(b.data));

console.log(datasDaCidade);`;
  }

  function buildCurlSnippet(state) {
    const base = getBaseApiUrl();
    const ufExemplo = state.uf || 'PE';
    const ibgeExemplo = state.municipio?.id || '2611606';

    return `# 1. Feriados e datas nacionais de ${state.ano}
curl -s "${base}/${state.ano}/nacionais.json"

# 2. Feriados estaduais de ${state.ano} (filtrando por ${ufExemplo} com jq)
curl -s "${base}/${state.ano}/estaduais.json" | jq '[.[] | select(.estado == "${ufExemplo}")]'

# 3. Feriados municipais de ${ufExemplo} para o código IBGE ${ibgeExemplo}
curl -s "${base}/${state.ano}/municipios/${ufExemplo}.json" | jq '.["${ibgeExemplo}"] // []'`;
  }

  async function renderCodePanel() {
    if (activeTab === 'fetch') {
      codeOutputEl.textContent = buildFetchSnippet(currentState);
      return;
    }
    if (activeTab === 'curl') {
      codeOutputEl.textContent = buildCurlSnippet(currentState);
      return;
    }

    // Aba "preview" (JSON ao vivo)
    codeOutputEl.textContent = '// Carregando resposta JSON ao vivo...';
    const base = getBaseApiUrl();
    try {
      let targetUrl = `${base}/${currentState.ano}/nacionais.json`;
      let transform = (data) => data.slice(0, 5);

      if (currentState.municipio && currentState.uf) {
        targetUrl = `${base}/${currentState.ano}/municipios/${currentState.uf}.json`;
        const id = currentState.municipio.id;
        transform = (data) => ({
          _endpoint: targetUrl,
          codigo_ibge: id,
          registros: data[id] || []
        });
      } else if (currentState.uf) {
        targetUrl = `${base}/${currentState.ano}/estaduais.json`;
        const uf = currentState.uf;
        transform = (data) => data.filter((item) => item.estado === uf);
      }

      const resp = await fetch(targetUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      lastPreviewJson = JSON.stringify(transform(json), null, 2);
      if (activeTab === 'preview') {
        codeOutputEl.textContent = lastPreviewJson;
      }
    } catch (erro) {
      if (activeTab === 'preview') {
        codeOutputEl.textContent = `// Não foi possível carregar o preview: ${erro.message}`;
      }
    }
  }

  function update(state) {
    currentState = { ...state };

    const partes = [String(state.ano)];
    if (state.uf) partes.push(state.uf);
    if (state.municipio) partes.push(`${state.municipio.nome} (${state.municipio.id})`);
    contextLabelEl.textContent = partes.join(' • ');

    const endpoints = buildEndpoints(state);
    endpointsListEl.innerHTML = '';

    for (const ep of endpoints) {
      const row = document.createElement('div');
      row.className = 'endpoint-row';

      const info = document.createElement('div');
      info.className = 'endpoint-info';

      const method = document.createElement('span');
      method.className = 'method-badge';
      method.textContent = 'GET';

      const meta = document.createElement('div');
      meta.className = 'endpoint-meta';

      const label = document.createElement('span');
      label.className = 'endpoint-label';
      label.textContent = ep.label;

      const urlEl = document.createElement('span');
      urlEl.className = 'endpoint-url';
      urlEl.textContent = ep.url;

      meta.append(label, urlEl);
      info.append(method, meta);

      const btnCopy = document.createElement('button');
      btnCopy.type = 'button';
      btnCopy.className = 'btn-copy-url';
      btnCopy.textContent = 'Copiar URL';
      btnCopy.addEventListener('click', () => copiarTexto(ep.url, btnCopy));

      row.append(info, btnCopy);
      endpointsListEl.appendChild(row);
    }

    renderCodePanel();
  }

  tabsContainerEl.querySelectorAll('.code-tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      activeTab = tabBtn.dataset.tab;
      tabsContainerEl.querySelectorAll('.code-tab').forEach((btn) => {
        const isSelected = btn === tabBtn;
        btn.classList.toggle('active', isSelected);
        btn.setAttribute('aria-selected', String(isSelected));
      });
      renderCodePanel();
    });
  });

  copySnippetBtn.addEventListener('click', () => {
    copiarTexto(codeOutputEl.textContent || '', copySnippetBtn);
  });

  return { update };
}
