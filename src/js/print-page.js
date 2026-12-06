import {
  NOMES_MESES,
  agruparEventosPorData,
  renderAnnualCalendar,
  renderMonthlyCalendar,
  renderMonthlyPrintFooter,
  renderPrintSummary
} from './calendar.js';
import {
  loadSharedState,
  saveSharedState,
  loadCombinedEvents,
  getPrintLocationLabel,
  setupLocationControls
} from './shared.js';

const state = loadSharedState();
let eventosFiltrados = [];

const dom = {
  selectAno: document.getElementById('select-ano'),
  selectUf: document.getElementById('select-uf'),
  inputMunicipio: document.getElementById('input-municipio'),
  btnLimparMunicipio: document.getElementById('btn-limpar-municipio'),
  suggestionsList: document.getElementById('municipio-suggestions'),
  municipioStatus: document.getElementById('municipio-status'),

  btnModeAnnual: document.getElementById('btn-mode-annual'),
  btnModeMonthly: document.getElementById('btn-mode-monthly'),
  printMonthBar: document.getElementById('print-month-bar'),
  selectMes: document.getElementById('select-mes'),

  filterNacionais: document.getElementById('filter-nacionais'),
  filterEstaduais: document.getElementById('filter-estaduais'),
  filterMunicipais: document.getElementById('filter-municipais'),
  filterFacultativos: document.getElementById('filter-facultativos'),
  filterComemorativas: document.getElementById('filter-comemorativas'),
  filterComemorativasCompletas: document.getElementById('filter-comemorativas-completas'),

  wrapOptList: document.getElementById('wrap-opt-list'),
  printCatalogoHint: document.getElementById('print-catalogo-hint'),
  optPrintList: document.getElementById('opt-print-list'),
  optPrintBw: document.getElementById('opt-print-bw'),
  btnPrintNow: document.getElementById('btn-print-now'),
  dynamicPrintPage: document.getElementById('dynamic-print-page'),

  sheetMain: document.getElementById('a4-sheet-main'),
  sheetPage2: document.getElementById('a4-sheet-page2'),
  sheetTitle: document.getElementById('sheet-title'),
  sheetSubtitle: document.getElementById('sheet-subtitle'),

  printAnnualGrid: document.getElementById('print-annual-grid'),
  printMonthlyWrap: document.getElementById('print-monthly-wrap'),
  printMonthlyGrid: document.getElementById('print-monthly-grid'),
  printMonthlyFooter: document.getElementById('print-monthly-footer'),
  printSummaryPage: document.getElementById('print-summary-page')
};

function sincronizarControles() {
  dom.filterNacionais.checked = state.filtros.nacionais;
  dom.filterEstaduais.checked = state.filtros.estaduais;
  dom.filterMunicipais.checked = state.filtros.municipais;
  dom.filterFacultativos.checked = state.filtros.facultativos;
  dom.filterComemorativas.checked = state.filtros.comemorativas;
  dom.filterComemorativasCompletas.checked = Boolean(state.filtros.comemorativasCompletas);

  dom.optPrintList.checked = state.includeList !== false;
  dom.optPrintBw.checked = Boolean(state.ecoBW);

  NOMES_MESES.forEach((nome, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = nome;
    dom.selectMes.appendChild(opt);
  });
  dom.selectMes.value = String(state.mes);
}

async function carregarERenderizar() {
  try {
    const res = await loadCombinedEvents(state);
    eventosFiltrados = res.filtrados;
    renderizarFolhaA4();
  } catch (erro) {
    console.error('[print-page] Erro ao carregar dados:', erro);
    dom.sheetSubtitle.textContent = `Erro ao carregar dados: ${erro.message}`;
  }
}

function atualizarPageRule() {
  const isMonthly = state.printMode === 'monthly';
  dom.dynamicPrintPage.textContent = isMonthly
    ? '@page { size: A4 landscape; margin: 8mm; }'
    : '@page { size: A4 portrait; margin: 8mm; }';
}

function renderizarFolhaA4() {
  const isMonthly = state.printMode === 'monthly';
  const ecoBW = Boolean(state.ecoBW);
  const includeList = !isMonthly && Boolean(state.includeList);
  const localidade = getPrintLocationLabel(state);
  const eventosPorData = agruparEventosPorData(eventosFiltrados);

  // Botões de modo
  dom.btnModeAnnual.classList.toggle('active', !isMonthly);
  dom.btnModeAnnual.setAttribute('aria-pressed', String(!isMonthly));
  dom.btnModeMonthly.classList.toggle('active', isMonthly);
  dom.btnModeMonthly.setAttribute('aria-pressed', String(isMonthly));

  dom.printMonthBar.hidden = !isMonthly;
  dom.wrapOptList.hidden = isMonthly;
  dom.printCatalogoHint.hidden = isMonthly || !state.filtros.comemorativasCompletas;

  // Orientação e P&B da folha
  dom.sheetMain.classList.toggle('is-portrait', !isMonthly);
  dom.sheetMain.classList.toggle('is-landscape', isMonthly);
  dom.sheetMain.classList.toggle('eco-bw', ecoBW);
  dom.sheetPage2.classList.toggle('eco-bw', ecoBW);

  document.body.classList.toggle('print-mode-monthly', isMonthly);
  document.body.classList.toggle('print-mode-annual', !isMonthly);
  document.body.classList.toggle('print-eco-bw', ecoBW);
  document.body.classList.toggle('print-include-list', includeList);

  atualizarPageRule();

  // Cabeçalho da folha
  dom.sheetTitle.textContent = isMonthly
    ? `${NOMES_MESES[state.mes]} de ${state.ano}`
    : `Calendário Brasil ${state.ano}`;
  dom.sheetSubtitle.textContent = localidade;

  // Alterna conteúdo anual vs mensal
  dom.printAnnualGrid.hidden = isMonthly;
  dom.printMonthlyWrap.hidden = !isMonthly;
  dom.sheetPage2.hidden = !includeList;

  if (isMonthly) {
    renderMonthlyCalendar({
      container: dom.printMonthlyGrid,
      ano: state.ano,
      mes: state.mes,
      eventosPorData,
      variant: 'print'
    });
    renderMonthlyPrintFooter({
      container: dom.printMonthlyFooter,
      ano: state.ano,
      mes: state.mes,
      eventosPorData
    });
  } else {
    renderAnnualCalendar({
      container: dom.printAnnualGrid,
      ano: state.ano,
      eventosPorData,
      variant: 'print'
    });
    if (includeList) {
      renderPrintSummary({
        container: dom.printSummaryPage,
        ano: state.ano,
        localidadeLabel: localidade,
        eventos: eventosFiltrados
      });
    }
  }
}

function registrarEventos() {
  dom.btnModeAnnual.addEventListener('click', () => {
    state.printMode = 'annual';
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.btnModeMonthly.addEventListener('click', () => {
    state.printMode = 'monthly';
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.selectMes.addEventListener('change', () => {
    state.mes = Number(dom.selectMes.value);
    saveSharedState(state);
    renderizarFolhaA4();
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

  dom.optPrintList.addEventListener('change', () => {
    state.includeList = dom.optPrintList.checked;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.optPrintBw.addEventListener('change', () => {
    state.ecoBW = dom.optPrintBw.checked;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.btnPrintNow.addEventListener('click', () => {
    atualizarPageRule();
    window.print();
  });
}

async function init() {
  // Na página de impressão, preserva a escolha do usuário ou inicia com ano anual se não definido
  if (!state.printMode) state.printMode = 'annual';
  sincronizarControles();
  registrarEventos();

  await setupLocationControls({
    selectAno: dom.selectAno,
    selectUf: dom.selectUf,
    inputMunicipio: dom.inputMunicipio,
    btnLimparMunicipio: dom.btnLimparMunicipio,
    suggestionsList: dom.suggestionsList,
    municipioStatus: dom.municipioStatus,
    state,
    onChange: carregarERenderizar
  });

  await carregarERenderizar();
}

init();
