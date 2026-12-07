import {
  NOMES_MESES,
  agruparEventosPorData,
  renderAnnualCalendar,
  renderMonthlyCalendar,
  renderMonthlyPrintFooter,
  renderPrintSummary
} from './calendar.js';
import {
  DEFAULT_CUSTOM_PRINT,
  loadSharedState,
  saveSharedState,
  loadCombinedEvents,
  getPrintLocationLabel,
  setupLocationControls
} from './shared.js';

const PRESET_THEMES = {
  classic: {
    primaryColor: '#0f172a',
    holidayColor: '#b91c1c',
    monthBgColor: '#ffffff',
    borderColor: '#cbd5e1'
  },
  ocean: {
    primaryColor: '#1e3a8a',
    holidayColor: '#0284c7',
    monthBgColor: '#eff6ff',
    borderColor: '#bfdbfe'
  },
  brazil: {
    primaryColor: '#166534',
    holidayColor: '#ca8a04',
    monthBgColor: '#f0fdf4',
    borderColor: '#bbf7d0'
  },
  terracotta: {
    primaryColor: '#9a3412',
    holidayColor: '#dc2626',
    monthBgColor: '#fff7ed',
    borderColor: '#fed7aa'
  },
  lavender: {
    primaryColor: '#5b21b6',
    holidayColor: '#be185d',
    monthBgColor: '#f5f3ff',
    borderColor: '#ddd6fe'
  },
  graphite: {
    primaryColor: '#334155',
    holidayColor: '#0f172a',
    monthBgColor: '#f1f5f9',
    borderColor: '#94a3b8'
  }
};

const FONT_STACKS = {
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif',
  serif: 'Georgia, "Times New Roman", Times, serif',
  rounded: '"Trebuchet MS", "Segoe UI", ui-rounded, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
};

const state = loadSharedState();
let eventosFiltrados = [];
let customImageDataUrl = '';
let versaoCarregamento = 0;

const dom = {
  selectAno: document.getElementById('select-ano'),
  selectUf: document.getElementById('select-uf'),
  inputMunicipio: document.getElementById('input-municipio'),
  btnLimparMunicipio: document.getElementById('btn-limpar-municipio'),
  suggestionsList: document.getElementById('municipio-suggestions'),
  municipioStatus: document.getElementById('municipio-status'),
  selectWeekStart: document.getElementById('select-week-start'),

  btnModeAnnual: document.getElementById('btn-mode-annual'),
  btnModeMonthly: document.getElementById('btn-mode-monthly'),
  printMonthBar: document.getElementById('print-month-bar'),
  selectMes: document.getElementById('select-mes'),

  inputCustomTitle: document.getElementById('input-custom-title'),
  inputCustomSubtitle: document.getElementById('input-custom-subtitle'),
  inputCustomFooter: document.getElementById('input-custom-footer'),

  inputCustomImage: document.getElementById('input-custom-image'),
  imageFileStatus: document.getElementById('image-file-status'),
  btnRemoveImage: document.getElementById('btn-remove-image'),
  imageOptionsBox: document.getElementById('image-options-box'),
  selectImageMode: document.getElementById('select-image-mode'),
  controlsLogo: document.getElementById('controls-logo'),
  controlsBanner: document.getElementById('controls-banner'),
  controlsWatermark: document.getElementById('controls-watermark'),

  selectLogoPosition: document.getElementById('select-logo-position'),
  rangeLogoHeight: document.getElementById('range-logo-height'),
  valLogoHeight: document.getElementById('val-logo-height'),

  rangeBannerHeight: document.getElementById('range-banner-height'),
  valBannerHeight: document.getElementById('val-banner-height'),
  selectBannerFit: document.getElementById('select-banner-fit'),

  rangeWatermarkOpacity: document.getElementById('range-watermark-opacity'),
  valWatermarkOpacity: document.getElementById('val-watermark-opacity'),
  rangeWatermarkSize: document.getElementById('range-watermark-size'),
  valWatermarkSize: document.getElementById('val-watermark-size'),

  themeSwatches: document.getElementById('theme-swatches'),
  colorPrimary: document.getElementById('color-primary'),
  colorHoliday: document.getElementById('color-holiday'),
  colorMonthBg: document.getElementById('color-month-bg'),
  colorBorder: document.getElementById('color-border'),
  selectFontFamily: document.getElementById('select-font-family'),
  selectCardStyle: document.getElementById('select-card-style'),
  optPrintBw: document.getElementById('opt-print-bw'),

  filterNacionais: document.getElementById('filter-nacionais'),
  filterEstaduais: document.getElementById('filter-estaduais'),
  filterMunicipais: document.getElementById('filter-municipais'),
  filterFacultativos: document.getElementById('filter-facultativos'),
  filterComemorativas: document.getElementById('filter-comemorativas'),

  optShowMonthFooter: document.getElementById('opt-show-month-footer'),
  optHighlightSundays: document.getElementById('opt-highlight-sundays'),
  wrapOptNotes: document.getElementById('wrap-opt-notes'),
  optShowNotesBlock: document.getElementById('opt-show-notes-block'),
  notesOptions: document.getElementById('studio-notes-options'),
  notesTitle: document.getElementById('input-notes-title'),
  notesLines: document.getElementById('select-notes-lines'),
  wrapOptList: document.getElementById('wrap-opt-list'),
  optPrintList: document.getElementById('opt-print-list'),

  btnPrintNow: document.getElementById('btn-print-now'),
  btnResetCustom: document.getElementById('btn-reset-custom'),
  dynamicPrintPage: document.getElementById('dynamic-print-page'),
  stage: document.getElementById('studio-stage'),
  previewFormat: document.getElementById('studio-preview-format'),
  previewZoom: document.getElementById('select-preview-zoom'),
  summaryLink: document.getElementById('studio-summary-link'),

  sheetMain: document.getElementById('a4-sheet-main'),
  sheetPage2: document.getElementById('a4-sheet-page2'),
  sheetHeader: document.getElementById('sheet-header'),
  sheetTitle: document.getElementById('sheet-title'),
  sheetSubtitle: document.getElementById('sheet-subtitle'),
  sheetCustomFooter: document.getElementById('sheet-custom-footer'),

  sheetWatermark: document.getElementById('sheet-watermark'),
  sheetWatermarkImg: document.getElementById('sheet-watermark-img'),
  sheetBanner: document.getElementById('sheet-banner'),
  sheetBannerImg: document.getElementById('sheet-banner-img'),
  sheetLogoImg: document.getElementById('sheet-logo-img'),

  printAnnualGrid: document.getElementById('print-annual-grid'),
  printMonthlyWrap: document.getElementById('print-monthly-wrap'),
  printMonthlyGrid: document.getElementById('print-monthly-grid'),
  printMonthlyFooter: document.getElementById('print-monthly-footer'),
  sheetNotesBlock: document.getElementById('sheet-notes-block'),
  sheetNotesTitle: document.getElementById('sheet-notes-title'),
  sheetNotesLines: document.getElementById('sheet-notes-lines'),
  printSummaryPage: document.getElementById('print-summary-page')
};

function getCustom() {
  if (!state.customPrint) state.customPrint = { ...DEFAULT_CUSTOM_PRINT };
  return state.customPrint;
}

function popularMeses() {
  dom.selectMes.innerHTML = '';
  NOMES_MESES.forEach((nome, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = nome;
    dom.selectMes.appendChild(opt);
  });
  dom.selectMes.value = String(state.mes);
}

function sincronizarControles() {
  const c = getCustom();

  dom.filterNacionais.checked = state.filtros.nacionais;
  dom.filterEstaduais.checked = state.filtros.estaduais;
  dom.filterMunicipais.checked = state.filtros.municipais;
  dom.filterFacultativos.checked = state.filtros.facultativos;
  dom.filterComemorativas.checked = state.filtros.comemorativas;

  dom.optPrintList.checked = state.includeList !== false;
  dom.optPrintBw.checked = Boolean(state.ecoBW);

  dom.selectWeekStart.value = String(c.weekStartsOn ?? 0);
  dom.inputCustomTitle.value = c.customTitle || '';
  dom.inputCustomSubtitle.value = c.customSubtitle || '';
  dom.inputCustomFooter.value = c.customFooter || '';

  dom.selectImageMode.value = c.imageMode || 'logo';
  dom.selectLogoPosition.value = c.logoPosition || 'left';
  dom.rangeLogoHeight.value = String(c.logoHeight ?? 46);
  dom.valLogoHeight.textContent = String(c.logoHeight ?? 46);

  dom.rangeBannerHeight.value = String(c.bannerHeight ?? 42);
  dom.valBannerHeight.textContent = String(c.bannerHeight ?? 42);
  dom.selectBannerFit.value = c.bannerFit || 'cover';

  dom.rangeWatermarkOpacity.value = String(c.watermarkOpacity ?? 12);
  dom.valWatermarkOpacity.textContent = String(c.watermarkOpacity ?? 12);
  dom.rangeWatermarkSize.value = String(c.watermarkSize ?? 55);
  dom.valWatermarkSize.textContent = String(c.watermarkSize ?? 55);

  dom.colorPrimary.value = c.primaryColor || '#0f172a';
  dom.colorHoliday.value = c.holidayColor || '#b91c1c';
  dom.colorMonthBg.value = c.monthBgColor || '#ffffff';
  dom.colorBorder.value = c.borderColor || '#cbd5e1';
  dom.selectFontFamily.value = c.fontFamily || 'sans';
  dom.selectCardStyle.value = c.cardStyle || 'classic';

  dom.optShowMonthFooter.checked = c.showMonthFooter !== false;
  dom.optHighlightSundays.checked = c.highlightSundays !== false;
  dom.optShowNotesBlock.checked = Boolean(c.showNotesBlock);
  dom.notesTitle.value = c.notesTitle;
  dom.notesLines.value = String([2, 4, 6].includes(c.notesLines) ? c.notesLines : 4);

  atualizarSwatchesUI();
  atualizarControlesImagemUI();
}

function atualizarSwatchesUI() {
  const c = getCustom();
  dom.themeSwatches.querySelectorAll('.theme-swatch').forEach((btn) => {
    const ativo = btn.dataset.theme === c.theme;
    btn.classList.toggle('active', ativo);
    btn.setAttribute('aria-pressed', String(ativo));
  });
}

function atualizarControlesImagemUI() {
  const c = getCustom();
  const temImg = Boolean(customImageDataUrl);
  dom.btnRemoveImage.hidden = !temImg;
  dom.imageOptionsBox.hidden = !temImg;

  const mode = c.imageMode || 'logo';
  dom.controlsLogo.hidden = mode !== 'logo';
  dom.controlsBanner.hidden = mode !== 'banner';
  dom.controlsWatermark.hidden = mode !== 'watermark';
}

async function carregarERenderizar() {
  const versao = ++versaoCarregamento;
  dom.btnPrintNow.disabled = true;
  try {
    const selecao = { ...state, filtros: { ...state.filtros } };
    const res = await loadCombinedEvents(selecao, { forceSkipBaseCompleta: true });
    if (versao !== versaoCarregamento) return;
    eventosFiltrados = res.filtrados;
    renderizarFolhaA4();
    dom.btnPrintNow.disabled = false;
  } catch (erro) {
    if (versao !== versaoCarregamento) return;
    console.error('[print-page] Erro ao carregar dados:', erro);
    dom.sheetSubtitle.textContent = `Erro ao carregar dados: ${erro.message}`;
  }
}

function atualizarZoom() {
  const estilo = getComputedStyle(dom.stage);
  const largura = dom.stage.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
  if (largura <= 0) return;

  const zoom = Number(dom.previewZoom.value);
  dom.stage.style.setProperty('--studio-portrait-zoom', zoom || Math.min(1, largura / 794));
  dom.stage.style.setProperty('--studio-landscape-zoom', zoom || Math.min(1, largura / 1122));
}

function atualizarPageRule() {
  const isMonthly = state.printMode === 'monthly';
  dom.dynamicPrintPage.textContent = isMonthly
    ? '@page { size: A4 landscape; margin: 8mm; }'
    : '@page { size: A4 portrait; margin: 8mm; }';
}

function aplicarEstilosPersonalizados(sheetEl) {
  const c = getCustom();
  const fontCss = FONT_STACKS[c.fontFamily] || FONT_STACKS.sans;

  sheetEl.style.setProperty('--custom-primary', c.primaryColor || '#0f172a');
  sheetEl.style.setProperty('--custom-holiday', c.holidayColor || '#b91c1c');
  sheetEl.style.setProperty('--custom-month-bg', c.monthBgColor || '#ffffff');
  sheetEl.style.setProperty('--custom-border', c.borderColor || '#cbd5e1');
  sheetEl.style.setProperty('--custom-font', fontCss);
  sheetEl.style.setProperty('--logo-height', `${c.logoHeight ?? 46}px`);
  sheetEl.style.setProperty('--banner-height', `${c.bannerHeight ?? 42}mm`);
  sheetEl.style.setProperty('--banner-fit', c.bannerFit || 'cover');
  sheetEl.style.setProperty('--watermark-opacity', String((c.watermarkOpacity ?? 12) / 100));
  sheetEl.style.setProperty('--watermark-size', `${c.watermarkSize ?? 55}%`);

  sheetEl.classList.remove(
    'card-style-classic',
    'card-style-rounded',
    'card-style-filled-header',
    'card-style-minimal',
    'font-sans',
    'font-serif',
    'font-rounded',
    'font-mono'
  );
  sheetEl.classList.add(`card-style-${c.cardStyle || 'classic'}`);
  sheetEl.classList.add(`font-${c.fontFamily || 'sans'}`);
}

function aplicarImagemNaFolha(isMonthly) {
  const c = getCustom();
  const temImg = Boolean(customImageDataUrl);
  const mode = c.imageMode || 'logo';

  dom.sheetLogoImg.hidden = !(temImg && mode === 'logo');
  dom.sheetBanner.hidden = !(temImg && mode === 'banner');
  dom.sheetWatermark.hidden = !(temImg && mode === 'watermark');

  if (temImg) {
    if (mode === 'logo') dom.sheetLogoImg.src = customImageDataUrl;
    if (mode === 'banner') dom.sheetBannerImg.src = customImageDataUrl;
    if (mode === 'watermark') dom.sheetWatermarkImg.src = customImageDataUrl;
  } else {
    dom.sheetLogoImg.removeAttribute('src');
    dom.sheetBannerImg.removeAttribute('src');
    dom.sheetWatermarkImg.removeAttribute('src');
  }

  dom.sheetHeader.classList.remove('logo-pos-left', 'logo-pos-center', 'logo-pos-right', 'has-logo');
  if (temImg && mode === 'logo') {
    dom.sheetHeader.classList.add('has-logo', `logo-pos-${c.logoPosition || 'left'}`);
  }

  const hasBanner = temImg && mode === 'banner' && !isMonthly;
  dom.sheetMain.classList.toggle('has-banner', hasBanner);
  return hasBanner;
}

function renderizarFolhaA4() {
  const c = getCustom();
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
  dom.wrapOptNotes.hidden = !isMonthly;
  dom.notesOptions.hidden = !c.showNotesBlock;
  dom.summaryLink.hidden = !includeList;

  // Orientação e P&B da folha
  dom.sheetMain.classList.toggle('is-portrait', !isMonthly);
  dom.sheetMain.classList.toggle('is-landscape', isMonthly);
  dom.sheetMain.classList.toggle('eco-bw', ecoBW);
  dom.sheetPage2.classList.toggle('eco-bw', ecoBW);

  aplicarEstilosPersonalizados(dom.sheetMain);
  aplicarEstilosPersonalizados(dom.sheetPage2);
  const hasBannerAnnual = aplicarImagemNaFolha(isMonthly);

  document.body.classList.toggle('print-mode-monthly', isMonthly);
  document.body.classList.toggle('print-mode-annual', !isMonthly);
  document.body.classList.toggle('print-eco-bw', ecoBW);
  document.body.classList.toggle('print-include-list', includeList);

  atualizarPageRule();

  // Cabeçalho e rodapé personalizados
  const tituloPadrao = isMonthly
    ? `${NOMES_MESES[state.mes]} de ${state.ano}`
    : `Calendário Brasil ${state.ano}`;
  dom.previewFormat.textContent = `A4 ${isMonthly ? 'paisagem' : 'retrato'} · ${tituloPadrao}`;
  dom.sheetTitle.textContent = c.customTitle?.trim() || tituloPadrao;
  dom.sheetSubtitle.textContent = c.customSubtitle?.trim() || localidade;

  const rodapeTexto = c.customFooter?.trim() || '';
  dom.sheetCustomFooter.hidden = !rodapeTexto;
  dom.sheetCustomFooter.textContent = rodapeTexto;

  // Alterna conteúdo anual vs mensal
  dom.printAnnualGrid.hidden = isMonthly;
  dom.printMonthlyWrap.hidden = !isMonthly;
  dom.sheetPage2.hidden = !includeList;
  dom.sheetNotesBlock.hidden = !(isMonthly && c.showNotesBlock);
  if (!dom.sheetNotesBlock.hidden) {
    dom.sheetNotesTitle.textContent = c.notesTitle?.trim() || 'Notas e metas do mês';
    const quantidade = [2, 4, 6].includes(c.notesLines) ? c.notesLines : 4;
    const linhas = Array.from({ length: quantidade }, () => {
      const linha = document.createElement('div');
      linha.className = 'notes-line';
      return linha;
    });
    dom.sheetNotesLines.replaceChildren(...linhas);
  }

  const weekStartsOn = Number(c.weekStartsOn) === 1 ? 1 : 0;
  const highlightSundays = c.highlightSundays !== false;
  const showMonthFooter = c.showMonthFooter !== false;

  if (isMonthly) {
    renderMonthlyCalendar({
      container: dom.printMonthlyGrid,
      ano: state.ano,
      mes: state.mes,
      eventosPorData,
      variant: 'print',
      weekStartsOn,
      highlightSundays
    });
    if (showMonthFooter) {
      renderMonthlyPrintFooter({
        container: dom.printMonthlyFooter,
        ano: state.ano,
        mes: state.mes,
        eventosPorData
      });
    } else {
      dom.printMonthlyFooter.hidden = true;
    }
  } else {
    renderAnnualCalendar({
      container: dom.printAnnualGrid,
      ano: state.ano,
      eventosPorData,
      variant: 'print',
      weekStartsOn,
      showMonthFooter,
      highlightSundays,
      maxPrintFooterItems: hasBannerAnnual ? 5 : 8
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
  dom.previewZoom.addEventListener('change', atualizarZoom);
  new ResizeObserver(atualizarZoom).observe(dom.stage);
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

  dom.selectWeekStart.addEventListener('change', () => {
    getCustom().weekStartsOn = Number(dom.selectWeekStart.value);
    saveSharedState(state);
    renderizarFolhaA4();
  });

  // Textos livres
  const bindText = (el, key) => {
    el.addEventListener('input', () => {
      getCustom()[key] = el.value;
      saveSharedState(state);
      renderizarFolhaA4();
    });
  };
  bindText(dom.inputCustomTitle, 'customTitle');
  bindText(dom.inputCustomSubtitle, 'customSubtitle');
  bindText(dom.inputCustomFooter, 'customFooter');
  bindText(dom.notesTitle, 'notesTitle');
  dom.notesLines.addEventListener('change', () => {
    getCustom().notesLines = Number(dom.notesLines.value);
    saveSharedState(state);
    renderizarFolhaA4();
  });

  // Upload de imagem 100% local
  dom.inputCustomImage.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      dom.imageFileStatus.textContent = 'Selecione um arquivo de imagem válido (.png, .jpg, .svg, .webp).';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      customImageDataUrl = String(reader.result || '');
      dom.imageFileStatus.textContent = `Imagem ativa: ${file.name}`;
      atualizarControlesImagemUI();
      renderizarFolhaA4();
    };
    reader.readAsDataURL(file);
  });

  dom.btnRemoveImage.addEventListener('click', () => {
    customImageDataUrl = '';
    dom.inputCustomImage.value = '';
    dom.imageFileStatus.textContent = 'Nenhuma imagem carregada (processamento 100% local).';
    atualizarControlesImagemUI();
    renderizarFolhaA4();
  });

  dom.selectImageMode.addEventListener('change', () => {
    getCustom().imageMode = dom.selectImageMode.value;
    saveSharedState(state);
    atualizarControlesImagemUI();
    renderizarFolhaA4();
  });

  dom.selectLogoPosition.addEventListener('change', () => {
    getCustom().logoPosition = dom.selectLogoPosition.value;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.rangeLogoHeight.addEventListener('input', () => {
    const v = Number(dom.rangeLogoHeight.value);
    getCustom().logoHeight = v;
    dom.valLogoHeight.textContent = String(v);
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.rangeBannerHeight.addEventListener('input', () => {
    const v = Number(dom.rangeBannerHeight.value);
    getCustom().bannerHeight = v;
    dom.valBannerHeight.textContent = String(v);
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.selectBannerFit.addEventListener('change', () => {
    getCustom().bannerFit = dom.selectBannerFit.value;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.rangeWatermarkOpacity.addEventListener('input', () => {
    const v = Number(dom.rangeWatermarkOpacity.value);
    getCustom().watermarkOpacity = v;
    dom.valWatermarkOpacity.textContent = String(v);
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.rangeWatermarkSize.addEventListener('input', () => {
    const v = Number(dom.rangeWatermarkSize.value);
    getCustom().watermarkSize = v;
    dom.valWatermarkSize.textContent = String(v);
    saveSharedState(state);
    renderizarFolhaA4();
  });

  // Paletas prontas
  dom.themeSwatches.querySelectorAll('.theme-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      const themeKey = btn.dataset.theme;
      const preset = PRESET_THEMES[themeKey];
      if (!preset) return;
      const custom = getCustom();
      custom.theme = themeKey;
      custom.primaryColor = preset.primaryColor;
      custom.holidayColor = preset.holidayColor;
      custom.monthBgColor = preset.monthBgColor;
      custom.borderColor = preset.borderColor;
      dom.colorPrimary.value = preset.primaryColor;
      dom.colorHoliday.value = preset.holidayColor;
      dom.colorMonthBg.value = preset.monthBgColor;
      dom.colorBorder.value = preset.borderColor;
      if (state.ecoBW) {
        state.ecoBW = false;
        dom.optPrintBw.checked = false;
      }
      atualizarSwatchesUI();
      saveSharedState(state);
      renderizarFolhaA4();
    });
  });

  // Color pickers livres
  const bindColor = (el, key) => {
    el.addEventListener('input', () => {
      const custom = getCustom();
      custom[key] = el.value;
      custom.theme = 'custom';
      if (state.ecoBW) {
        state.ecoBW = false;
        dom.optPrintBw.checked = false;
      }
      atualizarSwatchesUI();
      saveSharedState(state);
      renderizarFolhaA4();
    });
  };
  bindColor(dom.colorPrimary, 'primaryColor');
  bindColor(dom.colorHoliday, 'holidayColor');
  bindColor(dom.colorMonthBg, 'monthBgColor');
  bindColor(dom.colorBorder, 'borderColor');

  dom.selectFontFamily.addEventListener('change', () => {
    getCustom().fontFamily = dom.selectFontFamily.value;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.selectCardStyle.addEventListener('change', () => {
    getCustom().cardStyle = dom.selectCardStyle.value;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  // Filtros de camadas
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

  dom.optShowMonthFooter.addEventListener('change', () => {
    getCustom().showMonthFooter = dom.optShowMonthFooter.checked;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.optHighlightSundays.addEventListener('change', () => {
    getCustom().highlightSundays = dom.optHighlightSundays.checked;
    saveSharedState(state);
    renderizarFolhaA4();
  });

  dom.optShowNotesBlock.addEventListener('change', () => {
    getCustom().showNotesBlock = dom.optShowNotesBlock.checked;
    saveSharedState(state);
    renderizarFolhaA4();
  });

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

  dom.btnResetCustom.addEventListener('click', () => {
    state.customPrint = { ...DEFAULT_CUSTOM_PRINT };
    state.ecoBW = false;
    state.includeList = true;
    customImageDataUrl = '';
    dom.inputCustomImage.value = '';
    dom.imageFileStatus.textContent = 'Nenhuma imagem carregada (processamento 100% local).';
    saveSharedState(state);
    sincronizarControles();
    renderizarFolhaA4();
  });

  dom.btnPrintNow.addEventListener('click', () => {
    atualizarPageRule();
    window.print();
  });
}

async function init() {
  if (!state.printMode) state.printMode = 'annual';
  popularMeses();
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
