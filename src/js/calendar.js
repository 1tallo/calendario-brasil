export const NOMES_MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const DIAS_SEMANA_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const DIAS_SEMANA_COMPLETOS = [
  'Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira',
  'Quinta-feira', 'Sexta-feira', 'Sábado'
];

export const LABELS_TIPO = {
  feriado: 'Feriado',
  ponto_facultativo: 'Ponto Facultativo',
  comemorativa: 'Data Comemorativa',
  sazonal: 'Data Sazonal'
};

export const LABELS_ABRANGENCIA = {
  nacional: 'Nacional',
  estadual: 'Estadual',
  municipal: 'Municipal'
};

/**
 * Retorna a chave de estilo visual predominante para um evento.
 */
export function getEventStyleKey(evento) {
  if (evento.tipo === 'feriado') {
    if (evento.abrangencia === 'municipal') return 'municipal';
    if (evento.abrangencia === 'estadual') return 'estadual';
    return 'feriado';
  }
  return evento.tipo;
}

const PRIORIDADE_ESTILO = {
  feriado: 1,
  estadual: 2,
  municipal: 3,
  ponto_facultativo: 4,
  sazonal: 5,
  comemorativa: 6
};

function getPrimaryStyleKey(eventos) {
  if (!eventos || eventos.length === 0) return null;
  let melhor = getEventStyleKey(eventos[0]);
  for (let i = 1; i < eventos.length; i++) {
    const atual = getEventStyleKey(eventos[i]);
    if ((PRIORIDADE_ESTILO[atual] ?? 99) < (PRIORIDADE_ESTILO[melhor] ?? 99)) {
      melhor = atual;
    }
  }
  return melhor;
}

export function formatISO(ano, mesIndex, dia) {
  const m = String(mesIndex + 1).padStart(2, '0');
  const d = String(dia).padStart(2, '0');
  return `${ano}-${m}-${d}`;
}

export function agruparEventosPorData(eventos) {
  const mapa = new Map();
  for (const ev of eventos) {
    if (!mapa.has(ev.data)) {
      mapa.set(ev.data, []);
    }
    mapa.get(ev.data).push(ev);
  }
  return mapa;
}

function getHojeISO() {
  const agora = new Date();
  return formatISO(agora.getFullYear(), agora.getMonth(), agora.getDate());
}

/**
 * Renderiza a Visão Anual (grade 3x4 com os 12 meses).
 */
export function renderAnnualCalendar({ container, ano, eventosPorData, onSelectDay, onSelectMonth }) {
  const hojeISO = getHojeISO();
  container.innerHTML = '';

  const fragment = document.createDocumentFragment();

  for (let mes = 0; mes < 12; mes++) {
    const card = document.createElement('article');
    card.className = 'month-card';

    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const totalDias = new Date(ano, mes + 1, 0).getDate();

    let qtdEventosMes = 0;
    for (let d = 1; d <= totalDias; d++) {
      const lista = eventosPorData.get(formatISO(ano, mes, d));
      if (lista) qtdEventosMes += lista.length;
    }

    const header = document.createElement('div');
    header.className = 'month-card-header';

    const btnTitulo = document.createElement('button');
    btnTitulo.type = 'button';
    btnTitulo.className = 'month-card-title';
    btnTitulo.textContent = NOMES_MESES[mes];
    btnTitulo.title = `Abrir visão mensal de ${NOMES_MESES[mes]} de ${ano}`;
    btnTitulo.addEventListener('click', () => onSelectMonth(mes));

    const badge = document.createElement('span');
    badge.className = 'month-count-badge';
    badge.textContent = qtdEventosMes === 1 ? '1 data' : `${qtdEventosMes} datas`;

    header.append(btnTitulo, badge);
    card.appendChild(header);

    const weekdaysRow = document.createElement('div');
    weekdaysRow.className = 'mini-weekdays';
    for (const wd of DIAS_SEMANA_CURTOS) {
      const span = document.createElement('span');
      span.textContent = wd[0];
      span.title = wd;
      weekdaysRow.appendChild(span);
    }
    card.appendChild(weekdaysRow);

    const daysGrid = document.createElement('div');
    daysGrid.className = 'mini-days';

    for (let i = 0; i < primeiroDiaSemana; i++) {
      const empty = document.createElement('div');
      empty.className = 'mini-empty';
      daysGrid.appendChild(empty);
    }

    for (let dia = 1; dia <= totalDias; dia++) {
      const dataISO = formatISO(ano, mes, dia);
      const eventos = eventosPorData.get(dataISO) || [];
      const diaSemana = (primeiroDiaSemana + dia - 1) % 7;

      const btnDia = document.createElement('button');
      btnDia.type = 'button';
      btnDia.className = 'mini-day';
      if (diaSemana === 0 || diaSemana === 6) btnDia.classList.add('is-weekend');
      if (dataISO === hojeISO) btnDia.classList.add('is-today');

      const primaryKey = getPrimaryStyleKey(eventos);
      if (primaryKey) {
        btnDia.classList.add(`has-${primaryKey}`);
        btnDia.title = eventos.map((e) => e.nome).join(' • ');
      }

      const numSpan = document.createElement('span');
      numSpan.textContent = String(dia);
      btnDia.appendChild(numSpan);

      if (eventos.length > 0) {
        const dotsWrap = document.createElement('span');
        dotsWrap.className = 'mini-dots';
        const estilosUnicos = [...new Set(eventos.map(getEventStyleKey))].slice(0, 3);
        for (const key of estilosUnicos) {
          const dot = document.createElement('span');
          dot.className = `dot dot-${key}`;
          dotsWrap.appendChild(dot);
        }
        btnDia.appendChild(dotsWrap);
      }

      btnDia.addEventListener('click', () => onSelectDay(dataISO, eventos));
      daysGrid.appendChild(btnDia);
    }

    card.appendChild(daysGrid);
    fragment.appendChild(card);
  }

  container.appendChild(fragment);
}

/**
 * Renderiza a Visão Mensal (grade expandida estilo planner).
 */
export function renderMonthlyCalendar({ container, ano, mes, eventosPorData, onSelectDay }) {
  const hojeISO = getHojeISO();
  container.innerHTML = '';

  const weekdaysRow = document.createElement('div');
  weekdaysRow.className = 'planner-weekdays';
  for (const wd of DIAS_SEMANA_CURTOS) {
    const div = document.createElement('div');
    div.textContent = wd;
    weekdaysRow.appendChild(div);
  }

  const daysGrid = document.createElement('div');
  daysGrid.className = 'planner-days';

  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const totalCelulas = Math.ceil((primeiroDiaSemana + totalDias) / 7) * 7;

  for (let i = 0; i < totalCelulas; i++) {
    const dia = i - primeiroDiaSemana + 1;
    if (dia < 1 || dia > totalDias) {
      const empty = document.createElement('div');
      empty.className = 'planner-cell is-empty';
      daysGrid.appendChild(empty);
      continue;
    }

    const dataISO = formatISO(ano, mes, dia);
    const eventos = eventosPorData.get(dataISO) || [];
    const diaSemana = i % 7;

    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'planner-cell';
    if (diaSemana === 0 || diaSemana === 6) cell.classList.add('is-weekend');
    if (dataISO === hojeISO) cell.classList.add('is-today');

    const num = document.createElement('span');
    num.className = 'planner-day-num';
    num.textContent = String(dia);
    cell.appendChild(num);

    if (eventos.length > 0) {
      const list = document.createElement('div');
      list.className = 'planner-events';
      for (const ev of eventos) {
        const pill = document.createElement('span');
        pill.className = `event-pill pill-${getEventStyleKey(ev)}`;
        pill.textContent = ev.nome;
        pill.title = `${ev.nome} (${LABELS_ABRANGENCIA[ev.abrangencia] || ev.abrangencia})`;
        list.appendChild(pill);
      }
      cell.appendChild(list);
    }

    cell.addEventListener('click', () => onSelectDay(dataISO, eventos));
    daysGrid.appendChild(cell);
  }

  container.append(weekdaysRow, daysGrid);
}

/**
 * Renderiza a página 2 opcional de impressão (lista detalhada do ano).
 */
export function renderPrintSummary({ container, ano, localidadeLabel, eventos }) {
  container.innerHTML = '';

  const titulo = document.createElement('h3');
  titulo.textContent = `Lista Detalhada de Datas e Feriados — ${ano} (${localidadeLabel})`;
  container.appendChild(titulo);

  if (!eventos || eventos.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'Nenhuma data selecionada para os filtros atuais.';
    container.appendChild(p);
    return;
  }

  const table = document.createElement('table');
  table.className = 'print-summary-table';

  const thead = document.createElement('thead');
  thead.innerHTML = `
    <tr>
      <th style="width: 12%">Data</th>
      <th style="width: 14%">Dia</th>
      <th style="width: 28%">Nome</th>
      <th style="width: 16%">Tipo / Abrangência</th>
      <th style="width: 30%">Base Legal / Descrição</th>
    </tr>
  `;
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  for (const ev of eventos) {
    const [y, m, d] = ev.data.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dataBR = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
    const diaSemana = DIAS_SEMANA_CURTOS[dt.getDay()];

    let escopo = LABELS_ABRANGENCIA[ev.abrangencia] || ev.abrangencia;
    if (ev.abrangencia === 'estadual' && ev.estado) escopo += ` (${ev.estado})`;
    if (ev.abrangencia === 'municipal' && ev.municipio) escopo += ` (${ev.municipio}/${ev.estado})`;

    const tr = document.createElement('tr');
    const tdData = document.createElement('td');
    tdData.textContent = dataBR;

    const tdDia = document.createElement('td');
    tdDia.textContent = diaSemana;

    const tdNome = document.createElement('td');
    tdNome.innerHTML = `<strong>${escapeHTML(ev.nome)}</strong>`;

    const tdTipo = document.createElement('td');
    tdTipo.textContent = `${LABELS_TIPO[ev.tipo] || ev.tipo} • ${escopo}`;

    const tdLei = document.createElement('td');
    tdLei.textContent = ev.lei ? `${ev.lei} — ${ev.descricao}` : ev.descricao;

    tr.append(tdData, tdDia, tdNome, tdTipo, tdLei);
    tbody.appendChild(tr);
  }

  table.appendChild(tbody);
  container.appendChild(table);
}

/**
 * Preenche e abre o modal de detalhes de um dia.
 */
export function openDayModal({ modalEl, dataISO, eventos, suggestUrl }) {
  const [y, m, d] = dataISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);

  const weekdayEl = modalEl.querySelector('#modal-weekday');
  const titleEl = modalEl.querySelector('#modal-date-title');
  const bodyEl = modalEl.querySelector('#modal-body');
  const suggestLink = modalEl.querySelector('#modal-suggest-link');

  weekdayEl.textContent = DIAS_SEMANA_COMPLETOS[dt.getDay()];
  titleEl.textContent = `${d} de ${NOMES_MESES[m - 1]} de ${y}`;
  suggestLink.href = suggestUrl;

  bodyEl.innerHTML = '';

  if (!eventos || eventos.length === 0) {
    const p = document.createElement('p');
    p.className = 'empty-day-msg';
    p.textContent = 'Não há feriados ou datas comemorativas registradas para este dia nos filtros atuais.';
    bodyEl.appendChild(p);
  } else {
    for (const ev of eventos) {
      const card = document.createElement('article');
      card.className = `event-detail-card border-${getEventStyleKey(ev)}`;

      const h4 = document.createElement('h4');
      h4.className = 'event-detail-title';
      h4.textContent = ev.nome;

      const badges = document.createElement('div');
      badges.className = 'event-badges';

      const tipoTag = criarTag(LABELS_TIPO[ev.tipo] || ev.tipo);
      let abrangenciaTexto = LABELS_ABRANGENCIA[ev.abrangencia] || ev.abrangencia;
      if (ev.abrangencia === 'estadual' && ev.estado) abrangenciaTexto += ` • ${ev.estado}`;
      if (ev.abrangencia === 'municipal' && ev.municipio) {
        abrangenciaTexto += ` • ${ev.municipio}/${ev.estado} (IBGE ${ev.codigo_ibge})`;
      }
      const abrTag = criarTag(abrangenciaTexto);
      const recTag = criarTag(ev.recorrencia === 'movel' ? 'Data móvel' : 'Data fixa');

      badges.append(tipoTag, abrTag, recTag);
      for (const cat of ev.categorias || []) {
        badges.appendChild(criarTag(`#${cat}`));
      }

      const desc = document.createElement('p');
      desc.className = 'event-desc';
      desc.textContent = ev.descricao;

      const law = document.createElement('p');
      law.className = 'event-law';
      law.innerHTML = `<strong>Base legal:</strong> ${escapeHTML(ev.lei || 'Não aplicável / Tradição cultural')}`;

      card.append(h4, badges, desc, law);
      bodyEl.appendChild(card);
    }
  }

  modalEl.hidden = false;
  modalEl.querySelector('#btn-close-modal')?.focus();
}

function criarTag(texto) {
  const span = document.createElement('span');
  span.className = 'tag';
  span.textContent = texto;
  return span;
}

function escapeHTML(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
