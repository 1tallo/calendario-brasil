import {
  NOMES_MESES,
  agruparEventosPorData,
  renderAnnualCalendar,
  renderMonthlyCalendar,
  openDayModal
} from './calendar.js';
import {
  loadSharedState,
  saveSharedState,
  loadCombinedEvents,
  getLocalidadeLabel,
  buildSuggestIssueUrl,
  setupLocationControls
} from './shared.js';

const state = loadSharedState();
let anosDisponiveis = [];
let eventosFiltrados = [];
let qtdMunicipaisCidade = 0;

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
  filterComemorativasCompletas: document.getElementById('filter-comemorativas-completas'),

  contextSummary: document.getElementById('context-summary'),
  btnSugerirLei: document.getElementById('btn-sugerir-lei'),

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

function sincronizarFiltrosUI() {
  dom.filterNacionais.checked = state.filtros.nacionais;
  dom.filterEstaduais.checked = state.filtros.estaduais;
  dom.filterMunicipais.checked = state.filtros.municipais;
  dom.filterFacultativos.checked = state.filtros.facultativos;
  dom.filterComemorativas.checked = state.filtros.comemorativas;
  dom.filterComemorativasCompletas.checked = Boolean(state.filtros.comemorativasCompletas);
}

async function carregarERenderizar() {
  try {
    const res = await loadCombinedEvents(state);
    eventosFiltrados = res.filtrados;
    qtdMunicipaisCidade = res.qtdMunicipaisCidade;
    renderizarCalendario();
  } catch (erro) {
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

  dom.btnHoje.addEventListener('click', () => {
    const hoje = new Date();
    const anoHoje = hoje.getFullYear();
    state.mes = hoje.getMonth();
    if (anosDisponiveis.includes(anoHoje) && state.ano !== anoHoje) {
      state.ano = anoHoje;
      dom.selectAno.value = String(anoHoje);
      saveSharedState(state);
      carregarERenderizar();
    } else {
      saveSharedState(state);
      renderizarCalendario();
    }
  });

  const bindFiltro = (el, key) => {
    el.addEventListener('change', () => {
      state.filtros[key] = el.checked;
      saveSharedState(state);
      carregarERenderizar();
    });
  };
  bindFiltro(dom.filterNacionais, 'nacionais');
  bindFiltro(dom.filterEstaduais, 'estaduais');
  bindFiltro(dom.filterMunicipais, 'municipais');
  bindFiltro(dom.filterFacultativos, 'facultativos');
  bindFiltro(dom.filterComemorativas, 'comemorativas');
  bindFiltro(dom.filterComemorativasCompletas, 'comemorativasCompletas');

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

  await carregarERenderizar();
}

init();
