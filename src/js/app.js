import {
  NOMES_MESES,
  LABELS_ABRANGENCIA,
  agruparEventosPorData,
  renderAnnualCalendar,
  renderMonthlyCalendar,
  openDayModal,
  resumirNomeData
} from './calendar.js';
import {
  loadSharedState,
  saveSharedState,
  loadCombinedEvents,
  calcularEstatisticasAno,
  getLocalidadeLabel,
  buildSuggestIssueUrl,
  setupLocationControls
} from './shared.js';
import { configurarExportacaoMensal } from './month-export.js';

const state = loadSharedState();
const exportarMes = configurarExportacaoMensal(document.getElementById('month-export-dialog'));
const CAMADAS = ['nacionais', 'estaduais', 'municipais', 'facultativos', 'comemorativas'];
let anosDisponiveis = [];
let eventosCombinados = [];
let eventosFiltrados = [];
let qtdMunicipaisCidade = 0;
let versaoCarregamento = 0;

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

  nextHolidayCountdown: document.getElementById('next-holiday-countdown'),
  nextHolidayName: document.getElementById('next-holiday-name'),
  nextHolidayMeta: document.getElementById('next-holiday-meta'),
  kpiTotal: document.getElementById('kpi-total'),
  kpiUteis: document.getElementById('kpi-uteis'),
  kpiFeriadoes: document.getElementById('kpi-feriadoes'),

  feriadoesTitle: document.getElementById('feriadoes-title'),
  feriadoesSubtitle: document.getElementById('feriadoes-subtitle'),
  feriadoesGrid: document.getElementById('feriadoes-grid'),

  contextSummary: document.getElementById('context-summary'),
  btnSugerirLei: document.getElementById('btn-sugerir-lei'),

  monthlyToolbar: document.getElementById('monthly-toolbar'),
  monthlyTitle: document.getElementById('monthly-title'),
  btnPrevMonth: document.getElementById('btn-prev-month'),
  btnNextMonth: document.getElementById('btn-next-month'),
  selectMes: document.getElementById('select-mes'),
  btnHoje: document.getElementById('btn-hoje'),
  btnIrHoje: document.getElementById('btn-ir-hoje'),
  btnToggleLayers: document.getElementById('btn-toggle-layers'),
  layerCount: document.getElementById('calendar-layer-count'),

  annualCalendar: document.getElementById('annual-calendar'),
  monthlyCalendar: document.getElementById('monthly-calendar'),

  dayModal: document.getElementById('day-modal'),
  btnCloseModal: document.getElementById('btn-close-modal'),
  btnCloseModalFooter: document.getElementById('btn-close-modal-footer')
};

function sincronizarFiltrosUI() {
  dom.filterNacionais.checked = state.filtros.nacionais;
  dom.filterEstaduais.checked = state.filtros.estaduais;
  dom.filterMunicipais.checked = state.filtros.municipais;
  dom.filterFacultativos.checked = state.filtros.facultativos;
  dom.filterComemorativas.checked = state.filtros.comemorativas;
  atualizarContagemCamadas();
}

function atualizarContagemCamadas() {
  const camadas = CAMADAS.map((chave) => state.filtros[chave]);
  const ativas = camadas.filter(Boolean).length;
  dom.layerCount.textContent = `${ativas} de ${camadas.length} ativas`;
  dom.btnToggleLayers.textContent = ativas === camadas.length ? 'Desmarcar todas' : 'Marcar todas';
}

function formatarDataExtenso(dataISO) {
  const [y, m, d] = dataISO.split('-').map(Number);
  return `${d} de ${NOMES_MESES[m - 1]} de ${y}`;
}

function formatarDataCurta(dataISO) {
  const [, m, d] = dataISO.split('-');
  return `${d}/${m}`;
}

function renderizarHeroEFeriadoes() {
  const localidade = getLocalidadeLabel(state);
  const stats = calcularEstatisticasAno(eventosCombinados, state.ano);

  dom.kpiTotal.textContent = String(stats.totalFeriados);
  dom.kpiUteis.textContent = String(stats.emDiasUteis);
  dom.kpiFeriadoes.textContent = String(stats.feriadoes.length);

  if (stats.proximoFeriado) {
    const p = stats.proximoFeriado;
    dom.nextHolidayName.textContent = p.nome;
    const escopo = LABELS_ABRANGENCIA[p.abrangencia] || p.abrangencia;
    dom.nextHolidayMeta.textContent = `${formatarDataExtenso(p.data)} (${p.diaSemana}) • ${escopo}`;

    if (p.diasRestantes === 0) {
      dom.nextHolidayCountdown.textContent = 'É hoje!';
    } else if (p.diasRestantes === 1) {
      dom.nextHolidayCountdown.textContent = 'Amanhã';
    } else if (p.diasRestantes > 1) {
      dom.nextHolidayCountdown.textContent = `Faltam ${p.diasRestantes} dias`;
    } else {
      dom.nextHolidayCountdown.textContent = `${state.ano}`;
    }
  } else {
    dom.nextHolidayName.textContent = 'Nenhum feriado encontrado';
    dom.nextHolidayMeta.textContent = localidade;
    dom.nextHolidayCountdown.textContent = String(state.ano);
  }

  // Renderizar Feriadões & Pontes
  dom.feriadoesTitle.textContent = `Feriadões & Pontes de ${state.ano}`;
  dom.feriadoesSubtitle.textContent = `${stats.feriadoes.length} oportunidades em ${localidade} (segundas, terças, quintas e sextas-feiras).`;
  dom.feriadoesGrid.innerHTML = '';

  if (stats.feriadoes.length === 0) {
    const vazio = document.createElement('p');
    vazio.className = 'feriadoes-empty';
    vazio.textContent = 'Nenhum feriado prolongado ou ponte identificada para os dados desta localidade.';
    dom.feriadoesGrid.appendChild(vazio);
    return;
  }

  for (const item of stats.feriadoes) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'feriadao-pill';
    card.title = `${item.nome} — clique para ver detalhes`;
    card.innerHTML = `
      <span class="feriadao-date">${formatarDataCurta(item.data)}</span>
      <span class="feriadao-info">
        <strong>${resumirNomeData(item.nome)}</strong>
        <small>${item.tipoPonte} • ${LABELS_ABRANGENCIA[item.abrangencia] || item.abrangencia}</small>
      </span>
    `;
    card.addEventListener('click', () => {
      openDayModal({
        modalEl: dom.dayModal,
        dataISO: item.data,
        eventos: item.eventos,
        suggestUrl: buildSuggestIssueUrl(state, item.data)
      });
    });
    dom.feriadoesGrid.appendChild(card);
  }
}

async function carregarERenderizar() {
  const versao = ++versaoCarregamento;
  try {
    const selecao = { ...state, filtros: { ...state.filtros } };
    const res = await loadCombinedEvents(selecao, { forceSkipBaseCompleta: true });
    if (versao !== versaoCarregamento) return;
    eventosCombinados = res.combinados;
    eventosFiltrados = res.filtrados;
    qtdMunicipaisCidade = res.qtdMunicipaisCidade;
    renderizarHeroEFeriadoes();
    renderizarCalendario();
  } catch (erro) {
    if (versao !== versaoCarregamento) return;
    console.error('[app] Erro ao carregar dados da API:', erro);
    dom.contextSummary.textContent = `Erro ao carregar dados: ${erro.message}`;
  }
}

function renderizarCalendario() {
  const eventosPorData = agruparEventosPorData(eventosFiltrados);
  const localidade = getLocalidadeLabel(state);

  const totalFeriados = eventosFiltrados.filter((e) => e.tipo === 'feriado').length;
  let avisoMunicipio = '';
  if (state.municipio && qtdMunicipaisCidade === 0) {
    avisoMunicipio = ' • Ainda sem feriados municipais cadastrados para esta cidade.';
  }
  dom.contextSummary.innerHTML =
    `<strong>${state.ano}</strong> &bull; ${localidade}: <strong>${eventosFiltrados.length}</strong> datas exibidas (${totalFeriados} feriados)${avisoMunicipio}`;

  dom.btnSugerirLei.href = buildSuggestIssueUrl(state);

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
      suggestUrl: buildSuggestIssueUrl(state, dataISO)
    });
  };

  if (isAnnual) {
    renderAnnualCalendar({
      container: dom.annualCalendar,
      ano: state.ano,
      eventosPorData,
      onSelectDay,
      onExportMonth: (mes) => exportarMes(mes, localidade),
      onSelectMonth: (mesClicado) => {
        state.mes = mesClicado;
        state.viewMode = 'monthly';
        saveSharedState(state);
        renderizarCalendario();
      },
      variant: 'web'
    });
  } else {
    renderMonthlyCalendar({
      container: dom.monthlyCalendar,
      ano: state.ano,
      mes: state.mes,
      eventosPorData,
      onSelectDay,
      variant: 'web'
    });
  }
}

function registrarEventos() {
  NOMES_MESES.forEach((nome, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = nome;
    dom.selectMes.appendChild(opt);
  });
  dom.selectMes.value = String(state.mes);

  dom.btnViewAnnual.addEventListener('click', () => {
    state.viewMode = 'annual';
    saveSharedState(state);
    renderizarCalendario();
  });

  dom.btnViewMonthly.addEventListener('click', () => {
    state.viewMode = 'monthly';
    saveSharedState(state);
    renderizarCalendario();
  });

  dom.btnPrevMonth.addEventListener('click', () => {
    if (state.mes > 0) {
      state.mes -= 1;
      saveSharedState(state);
      renderizarCalendario();
    } else {
      const idxAno = anosDisponiveis.indexOf(state.ano);
      if (idxAno > 0) {
        state.ano = anosDisponiveis[idxAno - 1];
        state.mes = 11;
        dom.selectAno.value = String(state.ano);
        saveSharedState(state);
        carregarERenderizar();
      }
    }
  });

  dom.btnNextMonth.addEventListener('click', () => {
    if (state.mes < 11) {
      state.mes += 1;
      saveSharedState(state);
      renderizarCalendario();
    } else {
      const idxAno = anosDisponiveis.indexOf(state.ano);
      if (idxAno >= 0 && idxAno < anosDisponiveis.length - 1) {
        state.ano = anosDisponiveis[idxAno + 1];
        state.mes = 0;
        dom.selectAno.value = String(state.ano);
        saveSharedState(state);
        carregarERenderizar();
      }
    }
  });

  dom.selectMes.addEventListener('change', () => {
    state.mes = Number(dom.selectMes.value);
    saveSharedState(state);
    renderizarCalendario();
  });

  const irParaHoje = async () => {
    const hoje = new Date();
    const anoHoje = hoje.getFullYear();
    state.mes = hoje.getMonth();
    state.viewMode = 'monthly';
    if (anosDisponiveis.includes(anoHoje) && state.ano !== anoHoje) {
      state.ano = anoHoje;
      dom.selectAno.value = String(anoHoje);
      saveSharedState(state);
      await carregarERenderizar();
    } else {
      saveSharedState(state);
      renderizarCalendario();
    }
    dom.monthlyToolbar.scrollIntoView({ block: 'start' });
  };
  dom.btnHoje.addEventListener('click', irParaHoje);
  dom.btnIrHoje.addEventListener('click', irParaHoje);

  const bindFiltro = (el, key) => {
    el.addEventListener('change', () => {
      state.filtros[key] = el.checked;
      atualizarContagemCamadas();
      saveSharedState(state);
      carregarERenderizar();
    });
  };
  bindFiltro(dom.filterNacionais, 'nacionais');
  bindFiltro(dom.filterEstaduais, 'estaduais');
  bindFiltro(dom.filterMunicipais, 'municipais');
  bindFiltro(dom.filterFacultativos, 'facultativos');
  bindFiltro(dom.filterComemorativas, 'comemorativas');

  dom.btnToggleLayers.addEventListener('click', () => {
    const marcar = !CAMADAS.every((chave) => state.filtros[chave]);
    for (const chave of CAMADAS) state.filtros[chave] = marcar;
    sincronizarFiltrosUI();
    saveSharedState(state);
    carregarERenderizar();
  });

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
  sincronizarFiltrosUI();
  registrarEventos();

  const { anosDisponiveis: anos } = await setupLocationControls({
    selectAno: dom.selectAno,
    selectUf: dom.selectUf,
    inputMunicipio: dom.inputMunicipio,
    btnLimparMunicipio: dom.btnLimparMunicipio,
    suggestionsList: dom.suggestionsList,
    municipioStatus: dom.municipioStatus,
    state,
    onChange: carregarERenderizar
  });
  anosDisponiveis = anos;
  dom.btnIrHoje.disabled = !anos.includes(new Date().getFullYear());

  await carregarERenderizar();
}

init();
