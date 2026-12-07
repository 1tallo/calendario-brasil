export const ESTADOS_BR = [
  ['AC', 'Acre'],
  ['AL', 'Alagoas'],
  ['AP', 'Amapá'],
  ['AM', 'Amazonas'],
  ['BA', 'Bahia'],
  ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'],
  ['MA', 'Maranhão'],
  ['MT', 'Mato Grosso'],
  ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'],
  ['PA', 'Pará'],
  ['PB', 'Paraíba'],
  ['PR', 'Paraná'],
  ['PE', 'Pernambuco'],
  ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'],
  ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'],
  ['RR', 'Roraima'],
  ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'],
  ['SE', 'Sergipe'],
  ['TO', 'Tocantins']
];

export const FALLBACK_GITHUB_REPO = 'https://github.com/1tallo/calendario-brasil';
const STORAGE_KEY = 'calendario_brasil_state_v1';
const IBGE_SESSION_KEY = 'calendario_brasil_ibge_v1';

const cache = {
  meta: null,
  nacionais: new Map(),
  estaduais: new Map(),
  municipais: new Map(),
  comemorativas: new Map(),
  ibge: null
};

export function getGithubRepoUrl() {
  const { hostname, pathname } = window.location;
  if (hostname.endsWith('.github.io')) {
    const owner = hostname.replace('.github.io', '');
    const repo = pathname.split('/').filter(Boolean)[0];
    if (owner && repo) {
      return `https://github.com/${owner}/${repo}`;
    }
  }
  return FALLBACK_GITHUB_REPO;
}

export function normalizarTexto(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const DEFAULT_CUSTOM_PRINT = {
  theme: 'classic',
  primaryColor: '#0f172a',
  holidayColor: '#b91c1c',
  monthBgColor: '#ffffff',
  borderColor: '#cbd5e1',
  fontFamily: 'sans',
  cardStyle: 'classic',
  weekStartsOn: 0,
  showMonthFooter: true,
  highlightSundays: true,
  showNotesBlock: false,
  notesTitle: '',
  notesLines: 4,
  customTitle: '',
  customSubtitle: '',
  customFooter: '',
  imageMode: 'logo',
  logoPosition: 'left',
  logoHeight: 46,
  bannerHeight: 42,
  bannerFit: 'cover',
  watermarkOpacity: 12,
  watermarkSize: 55
};

export function getDefaultState() {
  const agora = new Date();
  return {
    ano: agora.getFullYear(),
    mes: agora.getMonth(),
    uf: 'PE',
    municipio: { id: '2611606', nome: 'Recife', uf: 'PE' },
    viewMode: 'annual',
    filtros: {
      nacionais: true,
      estaduais: true,
      municipais: true,
      facultativos: true,
      comemorativas: true,
      comemorativasCompletas: false
    },
    printMode: 'annual',
    includeList: true,
    ecoBW: false,
    customPrint: { ...DEFAULT_CUSTOM_PRINT }
  };
}

export function loadSharedState() {
  const def = getDefaultState();
  let stored = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {
    stored = {};
  }

  const state = {
    ...def,
    ...stored,
    filtros: {
      ...def.filtros,
      ...(stored.filtros || {})
    },
    customPrint: {
      ...DEFAULT_CUSTOM_PRINT,
      ...(stored.customPrint || {})
    }
  };

  // Query params têm precedência se presentes (?ano=2026&uf=PE&ibge=2611606)
  const params = new URLSearchParams(window.location.search);
  const qAno = Number.parseInt(params.get('ano') || '', 10);
  if (Number.isInteger(qAno) && qAno >= 2000 && qAno <= 2100) {
    state.ano = qAno;
  }
  const qUf = (params.get('uf') || '').toUpperCase().trim();
  if (qUf && ESTADOS_BR.some(([s]) => s === qUf)) {
    state.uf = qUf;
    if (state.municipio && state.municipio.uf !== qUf) {
      state.municipio = null;
    }
  }
  const qIbge = (params.get('ibge') || '').trim();
  if (/^\d{7}$/.test(qIbge)) {
    state._pendingIbgeId = qIbge;
  }

  return state;
}

export function saveSharedState(state) {
  try {
    const customPrintSemImagem = state.customPrint
      ? { ...DEFAULT_CUSTOM_PRINT, ...state.customPrint }
      : { ...DEFAULT_CUSTOM_PRINT };
    delete customPrintSemImagem.imageDataUrl;

    const payload = {
      ano: state.ano,
      mes: state.mes,
      uf: state.uf,
      municipio: state.municipio,
      viewMode: state.viewMode,
      filtros: state.filtros,
      printMode: state.printMode,
      includeList: state.includeList,
      ecoBW: state.ecoBW,
      customPrint: customPrintSemImagem
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignora erro de quota/privacidade do navegador
  }
}

export async function fetchJson(url) {
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Falha ao carregar ${url} (HTTP ${resp.status})`);
  }
  return resp.json();
}

export async function loadMeta() {
  if (!cache.meta) {
    try {
      cache.meta = await fetchJson('api/v1/meta.json');
    } catch {
      const atual = new Date().getFullYear();
      cache.meta = {
        versao: '1.0.0',
        anos: [atual, atual + 1, atual + 2, atual + 3],
        ufs: ESTADOS_BR.map(([s]) => s)
      };
    }
  }
  return cache.meta;
}

export async function getNacionais(ano) {
  if (!cache.nacionais.has(ano)) {
    const data = await fetchJson(`api/v1/${ano}/nacionais.json`);
    cache.nacionais.set(ano, data);
  }
  return cache.nacionais.get(ano);
}

export async function getEstaduais(ano) {
  if (!cache.estaduais.has(ano)) {
    const data = await fetchJson(`api/v1/${ano}/estaduais.json`);
    cache.estaduais.set(ano, data);
  }
  return cache.estaduais.get(ano);
}

export async function getMunicipaisUF(ano, uf) {
  if (!uf) return {};
  const chave = `${ano}-${uf}`;
  if (!cache.municipais.has(chave)) {
    try {
      const data = await fetchJson(`api/v1/${ano}/municipios/${uf}.json`);
      cache.municipais.set(chave, data);
    } catch {
      cache.municipais.set(chave, {});
    }
  }
  return cache.municipais.get(chave);
}

export async function getComemorativasCompletas(ano) {
  if (!cache.comemorativas.has(ano)) {
    try {
      const data = await fetchJson(`api/v1/${ano}/comemorativas.json`);
      cache.comemorativas.set(ano, Array.isArray(data) ? data : []);
    } catch {
      cache.comemorativas.set(ano, []);
    }
  }
  return cache.comemorativas.get(ano);
}

export async function loadMunicipiosIBGE() {
  if (cache.ibge) return cache.ibge;

  try {
    const raw = sessionStorage.getItem(IBGE_SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cache.ibge = parsed.map((m) => ({ ...m, _norm: normalizarTexto(m.nome) }));
        return cache.ibge;
      }
    }
  } catch {
    // Continua para fetch normal
  }

  const lista = await fetchJson('api/v1/municipios_ibge.json');
  try {
    sessionStorage.setItem(IBGE_SESSION_KEY, JSON.stringify(lista));
  } catch {
    // sessionStorage cheio ou desabilitado
  }
  cache.ibge = lista.map((m) => ({ ...m, _norm: normalizarTexto(m.nome) }));
  return cache.ibge;
}

export function filtrarEventos(brutos, filtros) {
  return brutos.filter((ev) => {
    if (Array.isArray(ev.categorias) && ev.categorias.includes('base_completa')) {
      return Boolean(filtros.comemorativasCompletas);
    }
    if (ev.tipo === 'ponto_facultativo') {
      return filtros.facultativos;
    }
    if (ev.tipo === 'comemorativa' || ev.tipo === 'sazonal') {
      return filtros.comemorativas;
    }
    if (ev.tipo === 'feriado') {
      if (ev.abrangencia === 'nacional') return filtros.nacionais;
      if (ev.abrangencia === 'estadual') return filtros.estaduais;
      if (ev.abrangencia === 'municipal') return filtros.municipais;
    }
    return true;
  });
}

export async function loadCombinedEvents(state, options = {}) {
  const carregarBaseCompleta =
    !options.forceSkipBaseCompleta && Boolean(state.filtros.comemorativasCompletas);

  const [nacionais, estaduais, municipaisUF, comemorativasExt] = await Promise.all([
    getNacionais(state.ano),
    state.uf ? getEstaduais(state.ano) : Promise.resolve([]),
    state.uf && state.municipio ? getMunicipaisUF(state.ano, state.uf) : Promise.resolve({}),
    carregarBaseCompleta ? getComemorativasCompletas(state.ano) : Promise.resolve([])
  ]);

  const estaduaisUF = state.uf
    ? estaduais.filter((item) => item.estado === state.uf)
    : [];

  const municipaisCidade =
    state.municipio && municipaisUF[state.municipio.id]
      ? municipaisUF[state.municipio.id]
      : [];

  const combinados = [...nacionais, ...estaduaisUF, ...municipaisCidade, ...comemorativasExt].sort((a, b) => {
    const cmp = a.data.localeCompare(b.data);
    return cmp !== 0 ? cmp : a.nome.localeCompare(b.nome, 'pt-BR');
  });

  const filtrosEfetivos = options.forceSkipBaseCompleta
    ? { ...state.filtros, comemorativasCompletas: false }
    : state.filtros;

  return {
    combinados,
    filtrados: filtrarEventos(combinados, filtrosEfetivos),
    qtdMunicipaisCidade: municipaisCidade.length
  };
}

const DIAS_SEMANA_PT = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
  'Quinta-feira', 'Sexta-feira', 'Sábado'
];

export function calcularEstatisticasAno(eventos, ano) {
  const feriadosPorDia = new Map();
  for (const ev of eventos) {
    if (ev.tipo !== 'feriado') continue;
    if (!feriadosPorDia.has(ev.data)) {
      feriadosPorDia.set(ev.data, []);
    }
    feriadosPorDia.get(ev.data).push(ev);
  }

  const diasOrdenados = [...feriadosPorDia.keys()].sort();
  let emDiasUteis = 0;
  let emFinsDeSemana = 0;
  const feriadoes = [];

  for (const dataISO of diasOrdenados) {
    const [y, m, d] = dataISO.split('-').map(Number);
    const dtUTC = new Date(Date.UTC(y, m - 1, d));
    const dow = dtUTC.getUTCDay();
    const listaDia = feriadosPorDia.get(dataISO);
    const principal = listaDia[0];

    if (dow === 0 || dow === 6) {
      emFinsDeSemana += 1;
    } else {
      emDiasUteis += 1;
    }

    let tipoPonte = null;
    if (dow === 1) tipoPonte = 'Feriadão (Segunda)';
    else if (dow === 2) tipoPonte = 'Possível Ponte (Terça)';
    else if (dow === 4) tipoPonte = 'Possível Ponte (Quinta)';
    else if (dow === 5) tipoPonte = 'Feriadão (Sexta)';

    if (tipoPonte) {
      feriadoes.push({
        data: dataISO,
        diaSemana: DIAS_SEMANA_PT[dow],
        tipoPonte,
        nome: principal.nome,
        abrangencia: principal.abrangencia,
        eventos: listaDia
      });
    }
  }

  const agora = new Date();
  const hojeUTC = Date.UTC(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const hojeISO = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;

  let proximoFeriado = null;
  const candidatoISO =
    ano === agora.getFullYear()
      ? diasOrdenados.find((d) => d >= hojeISO) || diasOrdenados[0]
      : diasOrdenados[0];

  if (candidatoISO) {
    const [y, m, d] = candidatoISO.split('-').map(Number);
    const alvoUTC = Date.UTC(y, m - 1, d);
    const diasRestantes = Math.round((alvoUTC - hojeUTC) / 86400000);
    const lista = feriadosPorDia.get(candidatoISO);
    const dow = new Date(alvoUTC).getUTCDay();
    proximoFeriado = {
      data: candidatoISO,
      diaSemana: DIAS_SEMANA_PT[dow],
      diasRestantes,
      nome: lista[0].nome,
      abrangencia: lista[0].abrangencia,
      eventos: lista
    };
  }

  return {
    totalFeriados: diasOrdenados.length,
    emDiasUteis,
    emFinsDeSemana,
    feriadoes,
    proximoFeriado
  };
}

export const TEMAS_SAZONAIS = [
  { id: 'todos', label: 'Todas' },
  { id: 'destaques', label: 'Destaques & Varejo' },
  { id: 'profissoes', label: 'Profissões' },
  { id: 'saude_meio_ambiente', label: 'Saúde & Meio Ambiente' },
  { id: 'cultura_arte', label: 'Cultura & Arte' },
  { id: 'historia_cidadania', label: 'História & Sociedade' },
  { id: 'curiosidades', label: 'Curiosidades & Outras' }
];

const REGEX_PROFISSOES = /\b(profissional|professor|medico|enfermeiro|advogado|engenheiro|arquiteto|contador|contabilista|jornalista|radialista|bombeiro|policial|carteiro|agricultor|trabalhador|comerciario|bancario|motorista|taxista|caminhoneiro|dentista|farmaceutico|psicologo|nutricionista|veterinario|bibliotecario|musico|artista|vendedor|secretaria|pedagogo|servidor|programador|desenvolvedor|fotografo|esteticista|corretor|economista|administrador|geografo|historiador|sociologo|quimico|fisico|biologo|atuario|orientador|propagandista|garcom|cozinheiro|padeiro|alfaiate|barbeiro|carpinteiro|eletricista|mecanico|pedreiro|pescador|operario|feirante|sindico|porteiro|zelador|juiz|promotor|defensor|diplomata|prefeito|vereador|senador|deputado)\b/;
const REGEX_SAUDE_MEIO = /\b(saude|conscientizacao|combate|luta contra|prevencao|doenca|cancer|aids|diabetes|hipertensao|autismo|alzheimer|doador|sangue|orgaos|vacinacao|hospital|medicina|enfermagem|meio ambiente|ambiental|arvore|agua|floresta|amazonia|terra|oceano|reciclagem|ecologia|fauna|flora|animais|animal|natureza|clima|solo|biodiversidade|energia|solar|limpeza|higiene|alimentacao|nutricao|obesidade|tabaco|drogas|alcool|suicidio|mental|sono|visao|audicao|coracao|rim|figado|pulmao|osteoporose|tuberculose|hanseniase|malaria|dengue|parkinson|lupus|hepatite|asma|epilepsia|surdo|cego|deficiencia|deficiente|portador)\b/;
const REGEX_CULTURA_ARTE = /\b(cultura|cultural|arte|artes|musica|musical|samba|rock|jazz|tango|forro|choro|livro|leitura|literatura|poesia|poeta|teatro|cinema|circo|danca|folclore|saci|halloween|patrimonio|museu|fotografia|lingua|idioma|religiao|santo|santa|nossa senhora|sao |padroeiro|natal|pascoa|reis|junino|carnaval|esporte|futebol|atletismo|natacao|xadrez|gastronomia|culinaria|cafe|chocolate|cerveja|vinho|pizza|pao|queijo|turismo|artesanato)\b/;
const REGEX_HISTORIA_CIDADANIA = /\b(independencia|republica|abolicao|escravatura|escravidao|bandeira|constituicao|democracia|direitos|humanos|cidadania|paz|liberdade|justica|igualdade|consciencia negra|mulher|crianca|idoso|juventude|estudante|indigenas|imigrante|migrante|refugiado|trabalho|trabalhista|onu|mundial|internacional|nacional|brasil|brasileiro|pan-americano|latino|africa|europa|memoria|heroi|martir|revolucao|descobrimento|proclamacao|votacao|voto|imprensa|correio|radio|televisao|internet|ciencia|astronomia|espaco|matematica|fisica)\b/;

export function classificarTemaSazonal(nome, categorias = []) {
  const cats = Array.isArray(categorias) ? categorias : [];
  if (cats.includes('destaque') || cats.includes('comercial') || cats.includes('varejo') || cats.includes('estacao')) {
    return 'destaques';
  }
  const n = normalizarTexto(nome);
  if (/\b(dia das maes|dia dos pais|dia dos namorados|dia das criancas|black friday|consumidor|cliente|comerciante|varejo|pascoa|natal|sao joao|outono|inverno|primavera|verao)\b/.test(n)) {
    return 'destaques';
  }
  if (REGEX_PROFISSOES.test(n)) return 'profissoes';
  if (REGEX_SAUDE_MEIO.test(n)) return 'saude_meio_ambiente';
  if (REGEX_CULTURA_ARTE.test(n)) return 'cultura_arte';
  if (REGEX_HISTORIA_CIDADANIA.test(n)) return 'historia_cidadania';
  return 'curiosidades';
}

export function getLocalidadeLabel(state) {
  if (state.municipio) {
    return `${state.municipio.nome} - ${state.municipio.uf}`;
  }
  if (state.uf) {
    const encontrada = ESTADOS_BR.find(([sigla]) => sigla === state.uf);
    return encontrada ? `${encontrada[1]} (${state.uf})` : state.uf;
  }
  return 'Brasil (Nacional)';
}

export function getPrintLocationLabel(state) {
  if (state.municipio) {
    return `${state.municipio.nome}, ${state.municipio.uf}`;
  }
  if (state.uf) {
    const encontrada = ESTADOS_BR.find(([sigla]) => sigla === state.uf);
    return encontrada ? `${encontrada[1]} (${state.uf})` : state.uf;
  }
  return 'Brasil';
}

export function buildSuggestIssueUrl(state, dataISO = null) {
  const repo = getGithubRepoUrl();
  const params = new URLSearchParams();
  params.set('template', 'nova-data-ou-lei.yml');

  const localDesc = state.municipio
    ? `${state.municipio.nome}/${state.municipio.uf}`
    : state.uf
      ? `Estado ${state.uf}`
      : 'Brasil';

  const titulo = dataISO
    ? `[Nova Data] ${localDesc} — ${dataISO}`
    : `[Nova Data] Sugestão de feriado para ${localDesc}`;

  params.set('title', titulo);
  if (state.uf) params.set('estado', state.uf);
  if (state.municipio) {
    params.set('municipio', `${state.municipio.nome} (${state.municipio.id})`);
  }
  if (dataISO) {
    const [, m, d] = dataISO.split('-');
    params.set('data_regra', `${d}/${m}`);
  }

  return `${repo}/issues/new?${params.toString()}`;
}

/**
 * Conecta seletores de Ano, UF e autocomplete IBGE em qualquer página.
 */
export async function setupLocationControls({
  selectAno,
  selectUf,
  inputMunicipio,
  btnLimparMunicipio,
  suggestionsList,
  municipioStatus,
  state,
  onChange
}) {
  // Popular UFs
  if (selectUf) {
    for (const [sigla, nome] of ESTADOS_BR) {
      const opt = document.createElement('option');
      opt.value = sigla;
      opt.textContent = `${sigla} — ${nome}`;
      selectUf.appendChild(opt);
    }
    selectUf.value = state.uf || '';
  }

  // Popular Anos via meta.json
  const meta = await loadMeta();
  const anosDisponiveis = meta.anos || [new Date().getFullYear()];
  if (selectAno) {
    selectAno.innerHTML = '';
    for (const ano of anosDisponiveis) {
      const opt = document.createElement('option');
      opt.value = String(ano);
      opt.textContent = String(ano);
      selectAno.appendChild(opt);
    }
    if (!anosDisponiveis.includes(state.ano)) {
      state.ano = anosDisponiveis[0];
    }
    selectAno.value = String(state.ano);
  }

  // Município inicial
  if (inputMunicipio && state.municipio) {
    inputMunicipio.value = `${state.municipio.nome} (${state.municipio.uf})`;
    if (btnLimparMunicipio) btnLimparMunicipio.hidden = false;
  }

  let municipiosIBGE = [];
  let activeSuggestionIndex = -1;
  let currentMatches = [];

  function fecharSugestoes() {
    if (!suggestionsList) return;
    suggestionsList.hidden = true;
    inputMunicipio?.setAttribute('aria-expanded', 'false');
    activeSuggestionIndex = -1;
  }

  function selecionarMunicipio(mun, dispararCallback = true) {
    state.municipio = mun;
    if (mun) {
      state.uf = mun.uf;
      if (selectUf) selectUf.value = mun.uf;
      if (inputMunicipio) inputMunicipio.value = `${mun.nome} (${mun.uf})`;
      if (btnLimparMunicipio) btnLimparMunicipio.hidden = false;
    } else {
      if (inputMunicipio) inputMunicipio.value = '';
      if (btnLimparMunicipio) btnLimparMunicipio.hidden = true;
    }
    fecharSugestoes();
    saveSharedState(state);
    if (dispararCallback) onChange();
  }

  function atualizarSugestoes(termo) {
    if (!suggestionsList) return;
    const query = normalizarTexto(termo);
    if (!query || municipiosIBGE.length === 0) {
      fecharSugestoes();
      return;
    }

    const baseLista = state.uf
      ? municipiosIBGE.filter((m) => m.uf === state.uf)
      : municipiosIBGE;

    let filtrados = baseLista.filter((m) => m._norm.includes(query));
    if (filtrados.length === 0 && state.uf) {
      filtrados = municipiosIBGE.filter((m) => m._norm.includes(query));
    }

    filtrados.sort((a, b) => {
      const aStarts = a._norm.startsWith(query) ? 0 : 1;
      const bStarts = b._norm.startsWith(query) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });

    currentMatches = filtrados.slice(0, 12);
    suggestionsList.innerHTML = '';

    if (currentMatches.length === 0) {
      const li = document.createElement('li');
      li.className = 'autocomplete-item';
      li.textContent = 'Nenhum município encontrado.';
      suggestionsList.appendChild(li);
    } else {
      currentMatches.forEach((mun, idx) => {
        const li = document.createElement('li');
        li.className = 'autocomplete-item';
        li.role = 'option';
        li.innerHTML = `<span>${mun.nome}</span><span class="autocomplete-uf">${mun.uf} • ${mun.id}</span>`;
        li.addEventListener('mousedown', (e) => {
          e.preventDefault();
          selecionarMunicipio(mun);
        });
        if (idx === activeSuggestionIndex) li.classList.add('active');
        suggestionsList.appendChild(li);
      });
    }

    suggestionsList.hidden = false;
    inputMunicipio?.setAttribute('aria-expanded', 'true');
  }

  selectAno?.addEventListener('change', () => {
    state.ano = Number(selectAno.value);
    saveSharedState(state);
    onChange();
  });

  selectUf?.addEventListener('change', () => {
    state.uf = selectUf.value;
    if (state.municipio && state.municipio.uf !== state.uf) {
      state.municipio = null;
      if (inputMunicipio) inputMunicipio.value = '';
      if (btnLimparMunicipio) btnLimparMunicipio.hidden = true;
    }
    saveSharedState(state);
    onChange();
  });

  inputMunicipio?.addEventListener('input', (e) => {
    const val = e.target.value;
    if (btnLimparMunicipio) btnLimparMunicipio.hidden = !val;
    activeSuggestionIndex = -1;
    atualizarSugestoes(val);
  });

  inputMunicipio?.addEventListener('keydown', (e) => {
    if (!suggestionsList || suggestionsList.hidden || currentMatches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex + 1) % currentMatches.length;
      atualizarSugestoes(inputMunicipio.value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex - 1 + currentMatches.length) % currentMatches.length;
      atualizarSugestoes(inputMunicipio.value);
    } else if (e.key === 'Enter' && activeSuggestionIndex >= 0) {
      e.preventDefault();
      selecionarMunicipio(currentMatches[activeSuggestionIndex]);
    } else if (e.key === 'Escape') {
      fecharSugestoes();
    }
  });

  inputMunicipio?.addEventListener('blur', () => {
    setTimeout(fecharSugestoes, 150);
  });

  btnLimparMunicipio?.addEventListener('click', () => {
    selecionarMunicipio(null);
    inputMunicipio?.focus();
  });

  // Carrega IBGE em segundo plano
  loadMunicipiosIBGE()
    .then((lista) => {
      municipiosIBGE = lista;
      if (municipioStatus) {
        municipioStatus.textContent = `${lista.length.toLocaleString('pt-BR')} municípios do IBGE disponíveis para busca.`;
      }
      if (state._pendingIbgeId) {
        const encontrado = lista.find((m) => m.id === state._pendingIbgeId);
        delete state._pendingIbgeId;
        if (encontrado) {
          selecionarMunicipio(encontrado, true);
        }
      }
    })
    .catch((erro) => {
      console.warn('[shared] Falha ao carregar municipios_ibge.json:', erro);
      if (municipioStatus) {
        municipioStatus.textContent = 'Base IBGE indisponível offline.';
      }
    });

  return { anosDisponiveis };
}
