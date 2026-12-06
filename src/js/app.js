import {
  NOMES_MESES,
  agruparEventosPorData,
  renderAnnualCalendar,
  renderMonthlyCalendar,
  renderPrintSummary,
  openDayModal
} from './calendar.js';
import { createApiDocsController } from './api-docs.js';

const ESTADOS_BR = [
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

// URL padrão do repositório GitHub (detectada automaticamente no GitHub Pages)
const FALLBACK_GITHUB_REPO = 'https://github.com/1tallo/calendario-brasil';

function getGithubRepoUrl() {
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

function normalizarTexto(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

// Estado global da aplicação
const state = {
  anosDisponiveis: [],
  ano: new Date().getFullYear(),
  mes: new Date().getMonth(),
  uf: 'PE',
  municipio: { id: '2611606', nome: 'Recife', uf: 'PE' },
  viewMode: 'annual', // 'annual' | 'monthly'
  filtros: {
    nacionais: true,
    estaduais: true,
    municipais: true,
    facultativos: true,
    comemorativas: true
  },
  municipiosIBGE: [],
  cache: {
    nacionais: new Map(),
    estaduais: new Map(),
    municipais: new Map()
  },
  eventosFiltrados: [],
  qtdMunicipaisCidade: 0
};

// Elementos DOM
const dom = {
  selectAno: document.getElementById('select-ano'),
  selectUf: document.getElementById('select-uf'),
  inputMunicipio: document.getElementById('input-municipio'),
  btnLimparMunicipio: document.getElementById('btn-limpar-municipio'),
  suggestionsList: document.getElementById('municipio-suggestions'),
  municipioStatus: document.getElementById('municipio-status'),

  btnViewAnnual: document.getElementById('btn-view-annual'),
  btnViewMonthly: document.getElementById('btn-view-monthly'),

  filterNacionais: document.getElementById('filter-nacionais'),
  filterEstaduais: document.getElementById('filter-estaduais'),
  filterMunicipais: document.getElementById('filter-municipais'),
  filterFacultativos: document.getElementById('filter-facultativos'),
  filterComemorativas: document.getElementById('filter-comemorativas'),

  contextSummary: document.getElementById('context-summary'),
  btnSugerirLei: document.getElementById('btn-sugerir-lei'),

  btnPrintMonth: document.getElementById('btn-print-month'),
  btnPrintYear: document.getElementById('btn-print-year'),
  optPrintList: document.getElementById('opt-print-list'),
  optPrintBw: document.getElementById('opt-print-bw'),
  dynamicPrintPage: document.getElementById('dynamic-print-page'),
  printTitle: document.getElementById('print-title'),
  printSubtitle: document.getElementById('print-subtitle'),
  printSummaryPage: document.getElementById('print-summary-page'),

  monthlyToolbar: document.getElementById('monthly-toolbar'),
  monthlyTitle: document.getElementById('monthly-title'),
  btnPrevMonth: document.getElementById('btn-prev-month'),
  btnNextMonth: document.getElementById('btn-next-month'),
  selectMes: document.getElementById('select-mes'),
  btnHoje: document.getElementById('btn-hoje'),

  annualCalendar: document.getElementById('annual-calendar'),
  monthlyCalendar: document.getElementById('monthly-calendar'),

  dayModal: document.getElementById('day-modal'),
  btnCloseModal: document.getElementById('btn-close-modal'),
  btnCloseModalFooter: document.getElementById('btn-close-modal-footer')
};

const apiDocs = createApiDocsController({
  contextLabelEl: document.getElementById('api-context-label'),
  endpointsListEl: document.getElementById('api-endpoints-list'),
  codeOutputEl: document.getElementById('api-code-output'),
  tabsContainerEl: document.querySelector('.code-tabs'),
  copySnippetBtn: document.getElementById('btn-copy-snippet')
});

async function fetchJson(url) {
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`Falha ao carregar ${url} (HTTP ${resp.status})`);
  }
  return resp.json();
}

async function getNacionais(ano) {
  if (!state.cache.nacionais.has(ano)) {
    const data = await fetchJson(`api/v1/${ano}/nacionais.json`);
    state.cache.nacionais.set(ano, data);
  }
  return state.cache.nacionais.get(ano);
}

async function getEstaduais(ano) {
  if (!state.cache.estaduais.has(ano)) {
    const data = await fetchJson(`api/v1/${ano}/estaduais.json`);
    state.cache.estaduais.set(ano, data);
  }
  return state.cache.estaduais.get(ano);
}

async function getMunicipaisUF(ano, uf) {
  if (!uf) return {};
  const chave = `${ano}-${uf}`;
  if (!state.cache.municipais.has(chave)) {
    try {
      const data = await fetchJson(`api/v1/${ano}/municipios/${uf}.json`);
      state.cache.municipais.set(chave, data);
    } catch {
      state.cache.municipais.set(chave, {});
    }
  }
  return state.cache.municipais.get(chave);
}

function buildSuggestIssueUrl(dataISO = null) {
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

function getLocalidadeLabel() {
  if (state.municipio) {
    return `${state.municipio.nome} - ${state.municipio.uf}`;
  }
  if (state.uf) {
    const encontrada = ESTADOS_BR.find(([sigla]) => sigla === state.uf);
    return encontrada ? `${encontrada[1]} (${state.uf})` : state.uf;
  }
  return 'Brasil (Nacional)';
}

function filtrarEventos(brutos) {
  return brutos.filter((ev) => {
    if (ev.tipo === 'ponto_facultativo') {
      return state.filtros.facultativos;
    }
    if (ev.tipo === 'comemorativa' || ev.tipo === 'sazonal') {
      return state.filtros.comemorativas;
    }
    if (ev.tipo === 'feriado') {
      if (ev.abrangencia === 'nacional') return state.filtros.nacionais;
      if (ev.abrangencia === 'estadual') return state.filtros.estaduais;
      if (ev.abrangencia === 'municipal') return state.filtros.municipais;
    }
    return true;
  });
}

async function carregarERenderizar() {
  try {
    const [nacionais, estaduais, municipaisUF] = await Promise.all([
      getNacionais(state.ano),
      state.uf ? getEstaduais(state.ano) : Promise.resolve([]),
      state.uf && state.municipio ? getMunicipaisUF(state.ano, state.uf) : Promise.resolve({})
    ]);

    const estaduaisUF = state.uf
      ? estaduais.filter((item) => item.estado === state.uf)
      : [];

    const municipaisCidade =
      state.municipio && municipaisUF[state.municipio.id]
        ? municipaisUF[state.municipio.id]
        : [];

    const combinados = [...nacionais, ...estaduaisUF, ...municipaisCidade].sort((a, b) => {
      const cmp = a.data.localeCompare(b.data);
      return cmp !== 0 ? cmp : a.nome.localeCompare(b.nome, 'pt-BR');
    });

    state.eventosFiltrados = filtrarEventos(combinados);
    state.qtdMunicipaisCidade = municipaisCidade.length;
    renderizarTudo();
  } catch (erro) {
    console.error('[app] Erro ao carregar dados da API:', erro);
    dom.contextSummary.textContent = `Erro ao carregar dados: ${erro.message}`;
  }
}

function renderizarTudo() {
  const eventosPorData = agruparEventosPorData(state.eventosFiltrados);
  const localidade = getLocalidadeLabel();

  // Resumo contextual
  const totalFeriados = state.eventosFiltrados.filter((e) => e.tipo === 'feriado').length;
  let avisoMunicipio = '';
  if (state.municipio && state.qtdMunicipaisCidade === 0) {
    avisoMunicipio = ' • Ainda sem feriados municipais cadastrados para esta cidade.';
  }
  dom.contextSummary.innerHTML =
    `<strong>${state.ano}</strong> &bull; ${localidade}: <strong>${state.eventosFiltrados.length}</strong> datas exibidas (${totalFeriados} feriados)${avisoMunicipio}`;

  // Link de sugestão de lei no GitHub
  dom.btnSugerirLei.href = buildSuggestIssueUrl();

  // Alternar visibilidade Anual vs Mensal
  const isAnnual = state.viewMode === 'annual';
  dom.btnViewAnnual.classList.toggle('active', isAnnual);
  dom.btnViewAnnual.setAttribute('aria-pressed', String(isAnnual));
  dom.btnViewMonthly.classList.toggle('active', !isAnnual);
  dom.btnViewMonthly.setAttribute('aria-pressed', String(!isAnnual));

  dom.annualCalendar.hidden = !isAnnual;
  dom.monthlyToolbar.hidden = isAnnual;
  dom.monthlyCalendar.hidden = isAnnual;

  dom.monthlyTitle.textContent = `${NOMES_MESES[state.mes]} ${state.ano}`;
  dom.selectMes.value = String(state.mes);

  const onSelectDay = (dataISO, eventos) => {
    openDayModal({
      modalEl: dom.dayModal,
      dataISO,
      eventos,
      suggestUrl: buildSuggestIssueUrl(dataISO)
    });
  };

  // Renderizar calendário anual e mensal (mantém ambos sincronizados para impressão)
  renderAnnualCalendar({
    container: dom.annualCalendar,
    ano: state.ano,
    eventosPorData,
    onSelectDay,
    onSelectMonth: (mesClicado) => {
      state.mes = mesClicado;
      state.viewMode = 'monthly';
      renderizarTudo();
    }
  });

  renderMonthlyCalendar({
    container: dom.monthlyCalendar,
    ano: state.ano,
    mes: state.mes,
    eventosPorData,
    onSelectDay
  });

  renderPrintSummary({
    container: dom.printSummaryPage,
    ano: state.ano,
    localidadeLabel: localidade,
    eventos: state.eventosFiltrados
  });

  // Atualizar documentação interativa da API
  apiDocs.update({
    ano: state.ano,
    uf: state.uf,
    municipio: state.municipio
  });
}

// =========================================================
// Autocomplete de Municípios (IBGE)
// =========================================================
let activeSuggestionIndex = -1;
let currentMatches = [];

function fecharSugestoes() {
  dom.suggestionsList.hidden = true;
  dom.inputMunicipio.setAttribute('aria-expanded', 'false');
  activeSuggestionIndex = -1;
}

function selecionarMunicipio(mun) {
  state.municipio = mun;
  if (mun) {
    state.uf = mun.uf;
    dom.selectUf.value = mun.uf;
    dom.inputMunicipio.value = `${mun.nome} (${mun.uf})`;
    dom.btnLimparMunicipio.hidden = false;
  } else {
    dom.inputMunicipio.value = '';
    dom.btnLimparMunicipio.hidden = true;
  }
  fecharSugestoes();
  carregarERenderizar();
}

function atualizarSugestoes(termo) {
  const query = normalizarTexto(termo);
  if (!query || state.municipiosIBGE.length === 0) {
    fecharSugestoes();
    return;
  }

  const baseLista = state.uf
    ? state.municipiosIBGE.filter((m) => m.uf === state.uf)
    : state.municipiosIBGE;

  // Prioriza municípios que começam com o termo; se a UF filtrada não tiver resultados, busca no Brasil todo
  let filtrados = baseLista.filter((m) => m._norm.includes(query));
  if (filtrados.length === 0 && state.uf) {
    filtrados = state.municipiosIBGE.filter((m) => m._norm.includes(query));
  }

  filtrados.sort((a, b) => {
    const aStarts = a._norm.startsWith(query) ? 0 : 1;
    const bStarts = b._norm.startsWith(query) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    return a.nome.localeCompare(b.nome, 'pt-BR');
  });

  currentMatches = filtrados.slice(0, 12);
  dom.suggestionsList.innerHTML = '';

  if (currentMatches.length === 0) {
    const li = document.createElement('li');
    li.className = 'autocomplete-item';
    li.textContent = 'Nenhum município encontrado.';
    dom.suggestionsList.appendChild(li);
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
      dom.suggestionsList.appendChild(li);
    });
  }

  dom.suggestionsList.hidden = false;
  dom.inputMunicipio.setAttribute('aria-expanded', 'true');
}

// =========================================================
// Sistema de Impressão A4 (Retrato / Paisagem / P&B)
// =========================================================
function imprimirCalendario(modo) {
  const isMonthly = modo === 'monthly';
  const ecoBW = dom.optPrintBw.checked;
  const includeList = dom.optPrintList.checked;

  // Configura orientação da folha @page dinamicamente
  dom.dynamicPrintPage.textContent = isMonthly
    ? '@page { size: A4 landscape; margin: 10mm; }'
    : '@page { size: A4 portrait; margin: 8mm; }';

  // Atualiza cabeçalho de impressão
  const localidade = getLocalidadeLabel();
  dom.printTitle.textContent = isMonthly
    ? `${NOMES_MESES[state.mes]} de ${state.ano} — ${localidade}`
    : `Calendário ${state.ano} — ${localidade}`;
  dom.printSubtitle.textContent = isMonthly
    ? 'Planner Mensal • Calendário Brasil (API Estática)'
    : 'Visão Anual Completa • Calendário Brasil (API Estática)';

  document.body.classList.remove('print-mode-annual', 'print-mode-monthly', 'print-eco-bw', 'print-include-list');
  document.body.classList.add(isMonthly ? 'print-mode-monthly' : 'print-mode-annual');
  if (ecoBW) document.body.classList.add('print-eco-bw');
  if (!isMonthly && includeList) document.body.classList.add('print-include-list');

  // Garante que o container certo não esteja hidden durante o print
  const prevAnnualHidden = dom.annualCalendar.hidden;
  const prevMonthlyHidden = dom.monthlyCalendar.hidden;
  dom.annualCalendar.hidden = isMonthly;
  dom.monthlyCalendar.hidden = !isMonthly;

  const restaurar = () => {
    dom.annualCalendar.hidden = prevAnnualHidden;
    dom.monthlyCalendar.hidden = prevMonthlyHidden;
    document.body.classList.remove('print-mode-annual', 'print-mode-monthly', 'print-eco-bw', 'print-include-list');
    window.removeEventListener('afterprint', restaurar);
  };
  window.addEventListener('afterprint', restaurar);

  window.print();
}

// =========================================================
// Inicialização e Eventos
// =========================================================
function popularSelectsIniciais() {
  // Estados
  for (const [sigla, nome] of ESTADOS_BR) {
    const opt = document.createElement('option');
    opt.value = sigla;
    opt.textContent = `${sigla} — ${nome}`;
    dom.selectUf.appendChild(opt);
  }
  dom.selectUf.value = state.uf;

  // Meses (visão mensal)
  NOMES_MESES.forEach((nome, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = nome;
    dom.selectMes.appendChild(opt);
  });
  dom.selectMes.value = String(state.mes);

  // Município inicial
  if (state.municipio) {
    dom.inputMunicipio.value = `${state.municipio.nome} (${state.municipio.uf})`;
    dom.btnLimparMunicipio.hidden = false;
  }
}

function registrarEventos() {
  dom.selectAno.addEventListener('change', () => {
    state.ano = Number(dom.selectAno.value);
    carregarERenderizar();
  });

  dom.selectUf.addEventListener('change', () => {
    state.uf = dom.selectUf.value;
    if (state.municipio && state.municipio.uf !== state.uf) {
      state.municipio = null;
      dom.inputMunicipio.value = '';
      dom.btnLimparMunicipio.hidden = true;
    }
    carregarERenderizar();
  });

  // Autocomplete
  dom.inputMunicipio.addEventListener('input', (e) => {
    const val = e.target.value;
    dom.btnLimparMunicipio.hidden = !val;
    activeSuggestionIndex = -1;
    atualizarSugestoes(val);
  });

  dom.inputMunicipio.addEventListener('keydown', (e) => {
    if (dom.suggestionsList.hidden || currentMatches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex + 1) % currentMatches.length;
      atualizarSugestoes(dom.inputMunicipio.value);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeSuggestionIndex = (activeSuggestionIndex - 1 + currentMatches.length) % currentMatches.length;
      atualizarSugestoes(dom.inputMunicipio.value);
    } else if (e.key === 'Enter' && activeSuggestionIndex >= 0) {
      e.preventDefault();
      selecionarMunicipio(currentMatches[activeSuggestionIndex]);
    } else if (e.key === 'Escape') {
      fecharSugestoes();
    }
  });

  dom.inputMunicipio.addEventListener('blur', () => {
    setTimeout(fecharSugestoes, 150);
  });

  dom.btnLimparMunicipio.addEventListener('click', () => {
    selecionarMunicipio(null);
    dom.inputMunicipio.focus();
  });

  // Alternância Anual / Mensal
  dom.btnViewAnnual.addEventListener('click', () => {
    state.viewMode = 'annual';
    renderizarTudo();
  });

  dom.btnViewMonthly.addEventListener('click', () => {
    state.viewMode = 'monthly';
    renderizarTudo();
  });

  // Navegação mensal
  dom.btnPrevMonth.addEventListener('click', () => {
    if (state.mes > 0) {
      state.mes -= 1;
      renderizarTudo();
    } else {
      const idxAno = state.anosDisponiveis.indexOf(state.ano);
      if (idxAno > 0) {
        state.ano = state.anosDisponiveis[idxAno - 1];
        state.mes = 11;
        dom.selectAno.value = String(state.ano);
        carregarERenderizar();
      }
    }
  });

  dom.btnNextMonth.addEventListener('click', () => {
    if (state.mes < 11) {
      state.mes += 1;
      renderizarTudo();
    } else {
      const idxAno = state.anosDisponiveis.indexOf(state.ano);
      if (idxAno >= 0 && idxAno < state.anosDisponiveis.length - 1) {
        state.ano = state.anosDisponiveis[idxAno + 1];
        state.mes = 0;
        dom.selectAno.value = String(state.ano);
        carregarERenderizar();
      }
    }
  });

  dom.selectMes.addEventListener('change', () => {
    state.mes = Number(dom.selectMes.value);
    renderizarTudo();
  });

  dom.btnHoje.addEventListener('click', () => {
    const hoje = new Date();
    const anoHoje = hoje.getFullYear();
    state.mes = hoje.getMonth();
    if (state.anosDisponiveis.includes(anoHoje) && state.ano !== anoHoje) {
      state.ano = anoHoje;
      dom.selectAno.value = String(anoHoje);
      carregarERenderizar();
    } else {
      renderizarTudo();
    }
  });

  // Filtros de camadas
  const bindFiltro = (el, key) => {
    el.addEventListener('change', () => {
      state.filtros[key] = el.checked;
      carregarERenderizar();
    });
  };
  bindFiltro(dom.filterNacionais, 'nacionais');
  bindFiltro(dom.filterEstaduais, 'estaduais');
  bindFiltro(dom.filterMunicipais, 'municipais');
  bindFiltro(dom.filterFacultativos, 'facultativos');
  bindFiltro(dom.filterComemorativas, 'comemorativas');

  // Impressão
  dom.btnPrintMonth.addEventListener('click', () => imprimirCalendario('monthly'));
  dom.btnPrintYear.addEventListener('click', () => imprimirCalendario('annual'));

  // Modal
  const fecharModal = () => {
    dom.dayModal.hidden = true;
  };
  dom.btnCloseModal.addEventListener('click', fecharModal);
  dom.btnCloseModalFooter.addEventListener('click', fecharModal);
  dom.dayModal.addEventListener('click', (e) => {
    if (e.target === dom.dayModal) fecharModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dom.dayModal.hidden) fecharModal();
  });
}

async function init() {
  popularSelectsIniciais();
  registrarEventos();

  // 1. Carrega metadados da API para popular anos disponíveis
  try {
    const meta = await fetchJson('api/v1/meta.json');
    state.anosDisponiveis = meta.anos;
  } catch {
    const atual = new Date().getFullYear();
    state.anosDisponiveis = [atual, atual + 1, atual + 2, atual + 3];
  }

  dom.selectAno.innerHTML = '';
  for (const ano of state.anosDisponiveis) {
    const opt = document.createElement('option');
    opt.value = String(ano);
    opt.textContent = String(ano);
    dom.selectAno.appendChild(opt);
  }
  state.ano = state.anosDisponiveis[0];
  dom.selectAno.value = String(state.ano);

  // 2. Carrega calendário imediatamente
  await carregarERenderizar();

  // 3. Carrega base completa do IBGE em segundo plano para o autocomplete
  try {
    const listaIbge = await fetchJson('api/v1/municipios_ibge.json');
    state.municipiosIBGE = listaIbge.map((m) => ({
      ...m,
      _norm: normalizarTexto(m.nome)
    }));
    dom.municipioStatus.textContent = `${state.municipiosIBGE.length.toLocaleString('pt-BR')} municípios do IBGE disponíveis para busca.`;
  } catch (erro) {
    console.warn('[app] Falha ao carregar municipios_ibge.json:', erro);
    dom.municipioStatus.textContent = 'Base IBGE indisponível offline.';
  }
}

init();
