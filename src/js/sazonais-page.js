import { NOMES_MESES, DIAS_SEMANA_CURTOS, formatISO } from './calendar.js';
import {
  TEMAS_SAZONAIS,
  classificarTemaSazonal,
  getComemorativasCompletas,
  getNacionais,
  loadMeta,
  loadSharedState,
  normalizarTexto,
  saveSharedState
} from './shared.js';

const MESES_CURTOS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

const TEMA_LABEL_MAP = Object.fromEntries(TEMAS_SAZONAIS.map((t) => [t.id, t.label]));

const state = loadSharedState();
let mesSelecionado = 'todos'; // 'todos' | 0..11
let temaSelecionado = 'todos';
let termoBusca = '';
let layoutMode = 'cards'; // 'cards' | 'compact'
let todasSazonaisAno = [];
let filtradasAtuais = [];
let carregando = true;

const dom = {
  selectAno: document.getElementById('select-ano'),
  searchInput: document.getElementById('sazonal-search'),
  btnClearSearch: document.getElementById('btn-clear-search'),
  btnLayoutCards: document.getElementById('btn-layout-cards'),
  btnLayoutCompact: document.getElementById('btn-layout-compact'),
  mesesPills: document.getElementById('meses-pills'),
  temasPills: document.getElementById('temas-pills'),
  summary: document.getElementById('sazonais-summary'),
  btnReset: document.getElementById('btn-reset-sazonais'),
  content: document.getElementById('sazonais-content'),
  btnExportCsv: document.getElementById('btn-export-csv'),
  btnExportIcs: document.getElementById('btn-export-ics'),
  btnPrint: document.getElementById('btn-print-sazonais'),
  btnCustomize: document.getElementById('btn-customize-sazonais'),
  printOptions: document.getElementById('sazonais-print-options'),
  printGuide: document.getElementById('sazonais-print-guide'),
  printContent: document.getElementById('sazonais-print-content'),
  printTitle: document.getElementById('sazonais-print-title'),
  printSubtitle: document.getElementById('sazonais-print-subtitle'),
  dynamicPrintPage: document.getElementById('dynamic-print-page')
};

async function mostrarDatasDeHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const data = formatISO(ano, hoje.getMonth(), hoje.getDate());
  const dataExtenso = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(hoje);
  const status = document.getElementById('hoje-status');
  const lista = document.getElementById('hoje-datas');
  const compartilhar = document.getElementById('compartilhar-hoje');

  try {
    const [nacionais, sazonais] = await Promise.all([
      getNacionais(ano),
      getComemorativasCompletas(ano)
    ]);
    const nomes = new Map();
    for (const item of [...nacionais, ...sazonais]) {
      if (item.data === data) nomes.set(normalizarTexto(item.nome), item.nome);
    }
    const datas = [...nomes.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    status.textContent = datas.length ? dataExtenso : `${dataExtenso} · Sem datas cadastradas para hoje.`;
    if (!datas.length) return;

    for (const nome of datas) {
      const item = document.createElement('li');
      item.textContent = nome;
      lista.appendChild(item);
    }
    lista.hidden = false;

    const origem = new URL('sazonais.html#datas-de-hoje', window.location.href);
    const mensagem = [`Datas de ${dataExtenso}`, '', ...datas.map((nome) => `• ${nome}`), '', origem.href].join('\n');
    compartilhar.href = `https://wa.me/?text=${encodeURIComponent(mensagem)}`;
    compartilhar.hidden = false;
  } catch {
    status.textContent = `${dataExtenso} · Não foi possível carregar as datas de hoje.`;
  }
}

function renderMesesPills() {
  dom.mesesPills.innerHTML = '';

  const criarPilula = (valor, label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn';
    if (mesSelecionado === valor) btn.classList.add('active');
    btn.setAttribute('aria-pressed', String(mesSelecionado === valor));
    btn.textContent = label;
    btn.addEventListener('click', () => {
      mesSelecionado = valor;
      renderMesesPills();
      aplicarFiltrosERenderizar();
    });
    return btn;
  };

  dom.mesesPills.appendChild(criarPilula('todos', 'Todos'));
  MESES_CURTOS.forEach((nomeCurto, idx) => {
    dom.mesesPills.appendChild(criarPilula(idx, nomeCurto));
  });
}

function renderTemasPills(basePorMesEBusca) {
  dom.temasPills.innerHTML = '';

  const contagens = new Map();
  for (const t of TEMAS_SAZONAIS) contagens.set(t.id, 0);
  contagens.set('todos', basePorMesEBusca.length);

  for (const item of basePorMesEBusca) {
    contagens.set(item._tema, (contagens.get(item._tema) || 0) + 1);
  }

  for (const tema of TEMAS_SAZONAIS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pill-btn';
    if (temaSelecionado === tema.id) btn.classList.add('active');
    btn.setAttribute('aria-pressed', String(temaSelecionado === tema.id));
    const qtd = contagens.get(tema.id) || 0;
    btn.innerHTML = `${tema.label} <span class="pill-count">${qtd}</span>`;
    btn.addEventListener('click', () => {
      temaSelecionado = tema.id;
      aplicarFiltrosERenderizar();
    });
    dom.temasPills.appendChild(btn);
  }
}

async function carregarDadosAno() {
  const ano = state.ano;
  carregando = true;
  todasSazonaisAno = [];
  filtradasAtuais = [];
  dom.content.replaceChildren();
  atualizarAcoes();
  dom.summary.textContent = `Carregando datas sazonais de ${ano}...`;
  try {
    const [nacionais, completas] = await Promise.all([
      getNacionais(ano),
      getComemorativasCompletas(ano)
    ]);
    if (ano !== state.ano) return;

    const mapa = new Map();

    // 1. Nacionais sazonais/comemorativas primeiro (têm descrições e leis mais ricas)
    for (const ev of nacionais) {
      if (ev.tipo !== 'comemorativa' && ev.tipo !== 'sazonal') continue;
      const chave = `${ev.data}::${normalizarTexto(ev.nome)}`;
      if (!mapa.has(chave)) {
        mapa.set(chave, {
          ...ev,
          _norm: normalizarTexto(ev.nome),
          _mes: Number(ev.data.slice(5, 7)) - 1,
          _destaque: true,
          _tema: classificarTemaSazonal(ev.nome, [...(ev.categorias || []), 'destaque'])
        });
      }
    }

    // 2. Base completa sincronizada
    for (const ev of completas) {
      const chave = `${ev.data}::${normalizarTexto(ev.nome)}`;
      if (mapa.has(chave)) continue;
      const destaque = Array.isArray(ev.categorias) && ev.categorias.includes('destaque');
      mapa.set(chave, {
        ...ev,
        _norm: normalizarTexto(ev.nome),
        _mes: Number(ev.data.slice(5, 7)) - 1,
        _destaque: destaque,
        _tema: classificarTemaSazonal(ev.nome, ev.categorias)
      });
    }

    todasSazonaisAno = [...mapa.values()].sort((a, b) => {
      const cmp = a.data.localeCompare(b.data);
      return cmp !== 0 ? cmp : a.nome.localeCompare(b.nome, 'pt-BR');
    });

    carregando = false;
    aplicarFiltrosERenderizar();
  } catch (erro) {
    if (ano !== state.ano) return;
    console.error('[sazonais-page] Erro ao carregar datas:', erro);
    dom.summary.textContent = `Erro ao carregar catálogo: ${erro.message}`;
  }
}

function aplicarFiltrosERenderizar() {
  if (carregando) return;
  const queryNorm = normalizarTexto(termoBusca);

  const baseMesBusca = todasSazonaisAno.filter((item) => {
    if (mesSelecionado !== 'todos' && item._mes !== mesSelecionado) return false;
    if (queryNorm && !item._norm.includes(queryNorm)) return false;
    return true;
  });

  renderTemasPills(baseMesBusca);

  filtradasAtuais = temaSelecionado === 'todos'
    ? baseMesBusca
    : baseMesBusca.filter((item) => item._tema === temaSelecionado);

  const temFiltroAtivo = mesSelecionado !== 'todos' || temaSelecionado !== 'todos' || Boolean(queryNorm);
  dom.btnReset.hidden = !temFiltroAtivo;

  const mesTxt = mesSelecionado === 'todos' ? 'Todos os meses' : NOMES_MESES[mesSelecionado];
  const temaTxt = TEMA_LABEL_MAP[temaSelecionado] || 'Todas';
  dom.summary.innerHTML =
    `<strong>${state.ano}</strong> &bull; Exibindo <strong>${filtradasAtuais.length}</strong> de ${todasSazonaisAno.length} datas (${mesTxt} &bull; ${temaTxt})`;

  atualizarAcoes();
  renderConteudo();
}

function atualizarAcoes() {
  const semResultados = filtradasAtuais.length === 0;
  for (const botao of [dom.btnPrint, dom.btnExportCsv, dom.btnExportIcs]) {
    botao.disabled = semResultados;
  }
}

function agruparPorMes() {
  const porMes = new Map();
  for (const item of filtradasAtuais) {
    if (!porMes.has(item._mes)) porMes.set(item._mes, []);
    porMes.get(item._mes).push(item);
  }
  return porMes;
}

function prepararImpressao() {
  clearTimeout(searchTimer);
  if (termoBusca !== dom.searchInput.value) {
    termoBusca = dom.searchInput.value;
    aplicarFiltrosERenderizar();
  }

  const opcoes = new FormData(dom.printOptions);
  const orientacao = opcoes.get('orientacao') === 'landscape' ? 'landscape' : 'portrait';
  const estilo = opcoes.get('estilo');
  const imprimirCartoes = estilo === 'cards' || (estilo === 'exibicao' && layoutMode === 'cards');
  const colunas = Number(opcoes.get('colunas')) || (imprimirCartoes ? 3 : 2);
  const mostrarTemas = opcoes.has('temas');
  dom.dynamicPrintPage.textContent = `@page { size: A4 ${orientacao}; margin: 12mm; }`;
  dom.printGuide.classList.toggle('is-economico', opcoes.has('economico'));
  dom.printGuide.classList.toggle('is-cartoes', imprimirCartoes);
  dom.printTitle.textContent = opcoes.get('titulo').trim() || 'Guia de datas sazonais e comemorativas';
  const detalhes = [state.ano, mesSelecionado === 'todos' ? 'Todos os meses' : NOMES_MESES[mesSelecionado]];
  if (temaSelecionado !== 'todos') detalhes.push(TEMA_LABEL_MAP[temaSelecionado]);
  if (termoBusca.trim()) detalhes.push(`Busca: "${termoBusca.trim()}"`);
  detalhes.push(`${filtradasAtuais.length} ${filtradasAtuais.length === 1 ? 'data' : 'datas'}`);
  dom.printSubtitle.textContent = detalhes.join(' • ');
  dom.printContent.replaceChildren();

  if (!filtradasAtuais.length) {
    dom.printContent.textContent = carregando ? dom.summary.textContent : 'Nenhuma data encontrada.';
    return;
  }

  for (const [mes, itens] of agruparPorMes()) {
    const tabela = document.createElement('table');
    const cabecalho = tabela.createTHead().insertRow();
    const titulo = document.createElement('th');
    titulo.colSpan = colunas;
    titulo.textContent = NOMES_MESES[mes];
    if (imprimirCartoes) {
      const total = document.createElement('span');
      total.className = 'sazonais-print-month-count';
      total.textContent = `${itens.length} ${itens.length === 1 ? 'data' : 'datas'}`;
      titulo.appendChild(total);
    }
    cabecalho.appendChild(titulo);
    const corpo = tabela.createTBody();

    for (let i = 0; i < itens.length; i += colunas) {
      const linha = corpo.insertRow();
      for (let coluna = 0; coluna < colunas; coluna++) {
        const celula = linha.insertCell();
        const item = itens[i + coluna];
        if (!item) continue;

        if (imprimirCartoes) {
          celula.classList.toggle('is-destaque', item._destaque);
          celula.appendChild(criarCartaoSazonal(item, { mostrarTemas, imprimir: true }));
          continue;
        }

        const dia = criarDataSazonal(item.data, true);
        dia.className = 'sazonais-print-day';
        celula.append(dia, ' ', item.nome);
        celula.classList.toggle('is-destaque', item._destaque);
        if (mostrarTemas) {
          const tema = document.createElement('small');
          tema.textContent = TEMA_LABEL_MAP[item._tema] || item._tema;
          celula.appendChild(tema);
        }
      }
    }
    dom.printContent.appendChild(tabela);
  }
}

function renderConteudo() {
  const isCompact = layoutMode === 'compact';
  dom.btnLayoutCards.classList.toggle('active', !isCompact);
  dom.btnLayoutCards.setAttribute('aria-pressed', String(!isCompact));
  dom.btnLayoutCompact.classList.toggle('active', isCompact);
  dom.btnLayoutCompact.setAttribute('aria-pressed', String(isCompact));

  dom.content.classList.toggle('sazonais-compact', isCompact);
  dom.content.innerHTML = '';

  if (filtradasAtuais.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'controls-card sazonais-empty';
    empty.innerHTML = '<p>Nenhuma data sazonal encontrada para os filtros selecionados.</p>';
    dom.content.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const [mesIdx, itens] of agruparPorMes()) {
    const section = document.createElement('section');
    section.className = 'sazonais-month-section';

    const header = document.createElement('div');
    header.className = 'sazonais-month-header';
    header.innerHTML = `
      <h3>${NOMES_MESES[mesIdx]}</h3>
      <span class="month-count-badge">${itens.length} ${itens.length === 1 ? 'data' : 'datas'}</span>
    `;
    section.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'sazonais-grid';

    for (const item of itens) grid.appendChild(criarCartaoSazonal(item));

    section.appendChild(grid);
    fragment.appendChild(section);
  }

  dom.content.appendChild(fragment);
}

function criarDataSazonal(data, mostrarMes) {
  const [ano, mes, dia] = data.split('-');
  const dataCompleta = new Date(Number(ano), Number(mes) - 1, Number(dia));
  const selo = document.createElement('time');
  selo.className = 'sazonal-date-badge';
  selo.dateTime = data;

  const numero = document.createElement('strong');
  numero.className = 'sazonal-day';
  numero.textContent = mostrarMes ? `${dia}/${mes}` : dia;

  const semana = document.createElement('span');
  semana.className = 'sazonal-dow';
  semana.textContent = DIAS_SEMANA_CURTOS[dataCompleta.getDay()];

  selo.append(numero, ' ', semana);
  return selo;
}

function criarCartaoSazonal(item, { mostrarTemas = true, imprimir = false } = {}) {
  const card = document.createElement('article');
  card.className = item._destaque ? 'sazonal-card is-destaque' : 'sazonal-card';
  const dateBox = criarDataSazonal(item.data, imprimir);

  const body = document.createElement('div');
  body.className = 'sazonal-card-body';

  const title = document.createElement('h4');
  title.className = 'sazonal-card-title';
  title.textContent = item.nome;

  const meta = document.createElement('div');
  meta.className = 'sazonal-card-meta';
  const temaTag = document.createElement('span');
  temaTag.className = 'tag';
  temaTag.textContent = TEMA_LABEL_MAP[item._tema] || item._tema;
  meta.appendChild(temaTag);

  if (item._destaque) {
    const starTag = document.createElement('span');
    starTag.className = 'tag tag-destaque';
    starTag.textContent = 'Destaque';
    meta.appendChild(starTag);
  }

  body.appendChild(title);
  if (mostrarTemas) body.appendChild(meta);
  card.append(dateBox, body);
  return card;
}

function baixarArquivo(conteudo, nomeArquivo, mimeType) {
  const blob = new Blob([conteudo], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nomeArquivo;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeCSV(valor) {
  const str = String(valor ?? '');
  return `"${str.replaceAll('"', '""')}"`;
}

function exportarCSV() {
  const linhas = [['Data', 'Dia da Semana', 'Nome', 'Tema', 'Destaque'].map(escapeCSV).join(',')];
  for (const item of filtradasAtuais) {
    const [y, m, d] = item.data.split('-').map(Number);
    const dow = DIAS_SEMANA_CURTOS[new Date(y, m - 1, d).getDay()];
    linhas.push(
      [
        item.data,
        dow,
        item.nome,
        TEMA_LABEL_MAP[item._tema] || item._tema,
        item._destaque ? 'Sim' : 'Não'
      ]
        .map(escapeCSV)
        .join(',')
    );
  }
  const bom = '\uFEFF';
  baixarArquivo(
    bom + linhas.join('\r\n'),
    `datas-sazonais-${state.ano}.csv`,
    'text/csv;charset=utf-8;'
  );
}

function formatDateICS(iso) {
  return iso.replaceAll('-', '');
}

function nextDayICS(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, '0')}${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function escapeICS(str) {
  return String(str || '')
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n');
}

function exportarICS() {
  const agoraStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Calendario Brasil//Datas Sazonais//PT-BR',
    'CALSCALE:GREGORIAN',
    'X-WR-CALNAME:Datas Sazonais Brasil ' + state.ano
  ];

  filtradasAtuais.forEach((item, idx) => {
    linhas.push('BEGIN:VEVENT');
    linhas.push(`UID:sazonal-${item.data}-${idx}@calendario-brasil`);
    linhas.push(`DTSTAMP:${agoraStamp}`);
    linhas.push(`DTSTART;VALUE=DATE:${formatDateICS(item.data)}`);
    linhas.push(`DTEND;VALUE=DATE:${nextDayICS(item.data)}`);
    linhas.push(`SUMMARY:${escapeICS(item.nome)}`);
    linhas.push(`CATEGORIES:${escapeICS(TEMA_LABEL_MAP[item._tema] || 'Sazonal')}`);
    linhas.push(`DESCRIPTION:${escapeICS(item.descricao || '')}`);
    linhas.push('END:VEVENT');
  });

  linhas.push('END:VCALENDAR');
  baixarArquivo(
    linhas.join('\r\n'),
    `datas-sazonais-${state.ano}.ics`,
    'text/calendar;charset=utf-8;'
  );
}

let searchTimer = null;

function registrarEventos() {
  dom.selectAno.addEventListener('change', () => {
    state.ano = Number(dom.selectAno.value);
    saveSharedState(state);
    carregarDadosAno();
  });

  dom.searchInput.addEventListener('input', (e) => {
    const val = e.target.value;
    dom.btnClearSearch.hidden = !val;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      termoBusca = val;
      aplicarFiltrosERenderizar();
    }, 120);
  });

  dom.btnClearSearch.addEventListener('click', () => {
    clearTimeout(searchTimer);
    dom.searchInput.value = '';
    dom.btnClearSearch.hidden = true;
    termoBusca = '';
    aplicarFiltrosERenderizar();
    dom.searchInput.focus();
  });

  dom.btnLayoutCards.addEventListener('click', () => {
    layoutMode = 'cards';
    renderConteudo();
  });

  dom.btnLayoutCompact.addEventListener('click', () => {
    layoutMode = 'compact';
    renderConteudo();
  });

  dom.btnReset.addEventListener('click', () => {
    clearTimeout(searchTimer);
    mesSelecionado = 'todos';
    temaSelecionado = 'todos';
    termoBusca = '';
    dom.searchInput.value = '';
    dom.btnClearSearch.hidden = true;
    renderMesesPills();
    aplicarFiltrosERenderizar();
  });

  dom.btnExportCsv.addEventListener('click', exportarCSV);
  dom.btnExportIcs.addEventListener('click', exportarICS);
  dom.btnCustomize.addEventListener('click', () => {
    dom.printOptions.hidden = !dom.printOptions.hidden;
    dom.btnCustomize.setAttribute('aria-expanded', String(!dom.printOptions.hidden));
    if (!dom.printOptions.hidden) dom.printOptions.elements.titulo.focus();
  });
  dom.printOptions.addEventListener('submit', (event) => event.preventDefault());
  dom.btnPrint.addEventListener('click', () => {
    prepararImpressao();
    window.print();
  });
  window.addEventListener('beforeprint', prepararImpressao);
}

async function init() {
  const meta = await loadMeta();
  const anos = meta.anos || [new Date().getFullYear()];
  dom.selectAno.innerHTML = '';
  for (const ano of anos) {
    const opt = document.createElement('option');
    opt.value = String(ano);
    opt.textContent = String(ano);
    dom.selectAno.appendChild(opt);
  }
  if (!anos.includes(state.ano)) state.ano = anos[0];
  dom.selectAno.value = String(state.ano);

  renderMesesPills();
  registrarEventos();
  await carregarDadosAno();
  await mostrarDatasDeHoje();
}

init();
