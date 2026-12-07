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

const NOMES_RESUMIDOS = {
  'Confraternização Universal': 'Ano Novo',
  'Dia Internacional da Mulher': 'Dia da Mulher',
  'Alusivo ao Dia Internacional da Mulher': 'Dia da Mulher',
  'Dia Mundial do Trabalho': 'Dia do Trabalho',
  'Dia Mundial do Meio Ambiente': 'Dia do Meio Ambiente',
  'Dia Nacional de Zumbi e da Consciência Negra': 'Consciência Negra',
  'Dia da Consciência Negra (Feriado Estadual de MT)': 'Consciência Negra',
  'Sexta-feira Santa (Paixão de Cristo)': 'Sexta-feira Santa',
  'Domingo de Páscoa': 'Páscoa',
  'Segunda-feira de Carnaval': 'Carnaval (Seg.)',
  'Quarta-feira de Cinzas': 'Quarta de Cinzas',
  'Carnaval (Feriado Estadual do RJ)': 'Carnaval',
  'Data Magna de Pernambuco (Revolução Pernambucana de 1817)': 'Revolução Pernambucana',
  'Data Magna do Ceará (Abolição da Escravidão no Ceará)': 'Abolição no Ceará',
  'Data Magna de Minas Gerais': 'Data Magna de MG',
  'Data Magna de Santa Catarina (Criação da Capitania)': 'Data Magna de SC',
  'Revolução Constitucionalista de 1932': 'Rev. Constitucionalista',
  'Dia do Gaúcho (Revolução Farroupilha)': 'Revolução Farroupilha',
  'Adesão do Maranhão à Independência do Brasil': 'Adesão do MA',
  'Adesão do Grão-Pará à Independência do Brasil': 'Adesão do Grão-Pará',
  'Elevação do Amazonas à Categoria de Província': 'Elevação do Amazonas',
  'Emancipação Política de Alagoas': 'Emancipação de AL',
  'Emancipação Política do Paraná': 'Emancipação do PR',
  'Emancipação Política de Sergipe': 'Emancipação de SE',
  'Criação do Território Federal do Amapá': 'Criação do Amapá',
  'Criação do Estado de Mato Grosso do Sul': 'Criação de MS',
  'Criação do Estado de Rondônia': 'Criação de RO',
  'Criação do Estado de Roraima': 'Criação de RR',
  'Criação do Estado do Tocantins': 'Criação de TO',
  'Assinatura do Tratado de Petrópolis': 'Tratado de Petrópolis',
  'Fundação do Estado da Paraíba e Dia de Nossa Senhora das Neves': 'Fundação da PB',
  'Mártires de Cunhaú e Uruaçu': 'Mártires de Cunhaú',
  'Aniversário de Jaboatão dos Guararapes': 'Aniv. de Jaboatão',
  'Festa da Pitomba (Nossa Senhora dos Prazeres)': 'Festa da Pitomba',
  'Aniversário de Vitória e Nossa Senhora da Vitória': 'Aniv. de Vitória',
  'Aniversário de São Luís (Natividade de Nossa Senhora)': 'Aniv. de São Luís',
  'Corpus Christi (Feriado Municipal de BH)': 'Corpus Christi',
  'Dia do Servidor Público': 'Dia do Servidor Público',
  'Dia de Nossa Senhora Aparecida': 'N. Sra. Aparecida',
  'Nossa Senhora Aparecida': 'N. Sra. Aparecida',
  'Dia de Nossa Senhora do Carmo': 'N. Sra. do Carmo',
  'Dia de Nossa Senhora da Conceição': 'N. Sra. da Conceição',
  'Nossa Senhora da Conceição da Praia': 'N. Sra. da Conceição',
  'Dia de Nossa Senhora dos Prazeres': 'N. Sra. dos Prazeres',
  'Dia de Nossa Senhora da Assunção': 'N. Sra. da Assunção',
  'Assunção de Nossa Senhora': 'Assunção de N. Sra.',
  'Dia de Nossa Senhora Auxiliadora': 'N. Sra. Auxiliadora',
  'Dia de Nossa Senhora da Luz dos Pinhais': 'N. Sra. da Luz',
  'Dia de Nossa Senhora da Apresentação': 'N. Sra. Apresentação',
  'Dia de Nossa Senhora dos Navegantes': 'N. Sra. Navegantes',
  'Dia de Nossa Senhora das Dores': 'N. Sra. das Dores',
  'Dia de Nossa Senhora da Penha': 'N. Sra. da Penha',
  'Nossa Senhora da Natividade': 'N. Sra. da Natividade',
  'Dia de Santa Catarina de Alexandria': 'Sta. Catarina de Alex.',
  'Dia de São Salvador do Mundo': 'São Salvador do Mundo',
  'Dia de São Sebastião': 'São Sebastião',
  'Dia de São José': 'São José',
  'Dia de São Jorge': 'São Jorge',
  'Dia de Santo Amaro': 'Santo Amaro',
  'Dia de Santo Antônio': 'Santo Antônio',
  'Dia de São João': 'São João',
  'Dia de São Pedro': 'São Pedro',
  'Dia de Santos Reis': 'Santos Reis',
  'Dia do Saci e Halloween': 'Dia do Saci / Halloween',
  'Dia do Folclore Brasileiro': 'Dia do Folclore',
  'Dia dos Povos Indígenas': 'Povos Indígenas',
  'Véspera de Ano Novo': 'Véspera de Ano Novo'
};

/**
 * Resume nomes extensos de feriados/datas para exibição limpa nos rodapés mensais e impressão A4.
 */
export function resumirNomeData(nome) {
  const original = String(nome || '').trim();
  if (!original) return '';
  if (NOMES_RESUMIDOS[original]) return NOMES_RESUMIDOS[original];

  let curto = original
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/^Dia de Nossa Senhora\s+/i, 'N. Sra. ')
    .replace(/^Nossa Senhora\s+/i, 'N. Sra. ')
    .replace(/^Aniversário de\s+/i, 'Aniv. de ')
    .replace(/\s+/g, ' ')
    .trim();

  if (curto.length > 28) {
    curto = `${curto.slice(0, 27).trim()}…`;
  }
  return curto;
}

/**
 * Rótulo curto exibido entre parênteses nos resumos mensais e impressão.
 */
export function getShortScopeLabel(ev) {
  if (ev.tipo === 'feriado') {
    return LABELS_ABRANGENCIA[ev.abrangencia] || 'Feriado';
  }
  if (ev.tipo === 'ponto_facultativo') return 'Ponto Facultativo';
  if (ev.tipo === 'comemorativa') return 'Comemorativo';
  if (ev.tipo === 'sazonal') return 'Sazonal';
  return ev.tipo;
}

/**
 * Retorna a chave de estilo visual predominante para um evento.
 */
export function getEventStyleKey(evento) {
  if (Array.isArray(evento.categorias) && evento.categorias.includes('base_completa')) {
    return 'catalogo';
  }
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
  comemorativa: 6,
  catalogo: 7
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

function coletarEventosDoMes(ano, mes, totalDias, eventosPorData) {
  const listaMes = [];
  for (let dia = 1; dia <= totalDias; dia++) {
    const dataISO = formatISO(ano, mes, dia);
    const listaDia = eventosPorData.get(dataISO);
    if (listaDia && listaDia.length > 0) {
      for (const ev of listaDia) {
        listaMes.push({ dia, dataISO, ev, listaDia });
      }
    }
  }
  return listaMes;
}

/**
 * Renderiza a Visão Anual (grade 3x4 com os 12 meses + resumo de datas embaixo de cada mês).
 * variant: 'web' (interativo) | 'print' (folha A4 limpa inspirada no layout clássico)
 */
export function renderAnnualCalendar({
  container,
  ano,
  eventosPorData,
  onSelectDay,
  onSelectMonth,
  onExportMonth,
  variant = 'web',
  weekStartsOn = 0,
  showMonthFooter = true,
  highlightSundays = true,
  maxPrintFooterItems = 8
}) {
  const hojeISO = getHojeISO();
  const isPrint = variant === 'print';
  const startDay = weekStartsOn === 1 ? 1 : 0;
  const diasSemanaCabecalho = Array.from(
    { length: 7 },
    (_, idx) => DIAS_SEMANA_CURTOS[(idx + startDay) % 7]
  );
  container.innerHTML = '';

  const fragment = document.createDocumentFragment();

  for (let mes = 0; mes < 12; mes++) {
    const card = document.createElement('article');
    card.className = isPrint ? 'month-card month-card-print' : 'month-card stagger-in';
    if (!isPrint) {
      card.style.setProperty('--i', String(mes));
    }

    const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
    const offsetInicio = (primeiroDiaSemana - startDay + 7) % 7;
    const totalDias = new Date(ano, mes + 1, 0).getDate();
    const eventosMes = coletarEventosDoMes(ano, mes, totalDias, eventosPorData);

    const header = document.createElement('div');
    header.className = 'month-card-header';

    if (isPrint) {
      const titulo = document.createElement('h3');
      titulo.className = 'month-card-title-print';
      titulo.textContent = NOMES_MESES[mes];
      header.appendChild(titulo);
    } else {
      const btnTitulo = document.createElement('button');
      btnTitulo.type = 'button';
      btnTitulo.className = 'month-card-title';
      btnTitulo.textContent = NOMES_MESES[mes];
      btnTitulo.title = `Abrir visão mensal de ${NOMES_MESES[mes]} de ${ano}`;
      btnTitulo.addEventListener('click', () => onSelectMonth?.(mes));

      const badge = document.createElement('span');
      badge.className = 'month-count-badge';
      badge.textContent = eventosMes.length === 1 ? '1 data' : `${eventosMes.length} datas`;

      header.append(btnTitulo, badge);
    }
    card.appendChild(header);

    const weekdaysRow = document.createElement('div');
    weekdaysRow.className = 'mini-weekdays';
    for (const wd of diasSemanaCabecalho) {
      const span = document.createElement('span');
      span.textContent = wd;
      weekdaysRow.appendChild(span);
    }
    card.appendChild(weekdaysRow);

    const daysGrid = document.createElement('div');
    daysGrid.className = 'mini-days';

    for (let i = 0; i < offsetInicio; i++) {
      const empty = document.createElement('div');
      empty.className = 'mini-empty';
      daysGrid.appendChild(empty);
    }

    for (let dia = 1; dia <= totalDias; dia++) {
      const dataISO = formatISO(ano, mes, dia);
      const eventos = eventosPorData.get(dataISO) || [];
      const diaSemana = (primeiroDiaSemana + dia - 1) % 7;
      const primaryKey = getPrimaryStyleKey(eventos);

      if (isPrint) {
        const cell = document.createElement('div');
        cell.className = 'mini-day mini-day-print';
        if (highlightSundays && diaSemana === 0) cell.classList.add('is-sunday');
        if (primaryKey) cell.classList.add(`has-${primaryKey}`);
        cell.textContent = String(dia);
        daysGrid.appendChild(cell);
      } else {
        const btnDia = document.createElement('button');
        btnDia.type = 'button';
        btnDia.className = 'mini-day';
        if (diaSemana === 0 || diaSemana === 6) btnDia.classList.add('is-weekend');
        if (dataISO === hojeISO) btnDia.classList.add('is-today');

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

        btnDia.addEventListener('click', () => onSelectDay?.(dataISO, eventos));
        daysGrid.appendChild(btnDia);
      }
    }

    card.appendChild(daysGrid);

    if (showMonthFooter) {
      // Rodapé compacto com os nomes resumidos dos feriados/datas do mês
      const footer = document.createElement('div');
      footer.className = 'month-events-footer';

      if (eventosMes.length > 0) {
        const temFeriadoOuFacultativo = eventosMes.some(
          ({ ev }) => ev.tipo === 'feriado' || ev.tipo === 'ponto_facultativo'
        );
        const heading = document.createElement('div');
        heading.className = 'month-events-heading';
        heading.textContent = temFeriadoOuFacultativo ? 'Feriados:' : 'Datas:';
        footer.appendChild(heading);

        const ul = document.createElement('ul');
        ul.className = 'month-events-list';

        let itensParaExibir = eventosMes;
        let excedentesPrint = 0;
        if (isPrint && eventosMes.length > maxPrintFooterItems) {
          const priorizados = [...eventosMes]
            .sort((a, b) => {
              const pa = PRIORIDADE_ESTILO[getEventStyleKey(a.ev)] ?? 99;
              const pb = PRIORIDADE_ESTILO[getEventStyleKey(b.ev)] ?? 99;
              if (pa !== pb) return pa - pb;
              const da = a.ev.categorias?.includes('destaque') ? 0 : 1;
              const db = b.ev.categorias?.includes('destaque') ? 0 : 1;
              if (da !== db) return da - db;
              return a.dia - b.dia;
            })
            .slice(0, maxPrintFooterItems)
            .sort((a, b) => a.dia - b.dia);
          excedentesPrint = eventosMes.length - priorizados.length;
          itensParaExibir = priorizados;
        }

        for (const { dia, dataISO, ev, listaDia } of itensParaExibir) {
          const li = document.createElement('li');
          li.className = `month-event-line event-type-${getEventStyleKey(ev)}`;
          const nomeCurto = resumirNomeData(ev.nome);
          const escopoCurto = getShortScopeLabel(ev);

          if (isPrint) {
            li.innerHTML = `<strong>${dia}</strong> - ${escapeHTML(nomeCurto)} <span class="event-scope-muted">(${escapeHTML(escopoCurto)})</span>`;
          } else {
            const btnLinha = document.createElement('button');
            btnLinha.type = 'button';
            btnLinha.className = 'month-event-btn';
            btnLinha.title = `${ev.nome}${ev.lei ? ' — ' + ev.lei : ''}`;
            btnLinha.innerHTML = `<span class="dot dot-${getEventStyleKey(ev)}"></span><span><strong>${dia}</strong> - ${escapeHTML(nomeCurto)} <span class="event-scope-muted">(${escapeHTML(escopoCurto)})</span></span>`;
            btnLinha.addEventListener('click', () => onSelectDay?.(dataISO, listaDia));
            li.appendChild(btnLinha);
          }
          ul.appendChild(li);
        }

        if (excedentesPrint > 0) {
          const liExtra = document.createElement('li');
          liExtra.className = 'month-event-line event-scope-muted';
          liExtra.textContent = `+${excedentesPrint} datas (ver pág. 2)`;
          ul.appendChild(liExtra);
        }

        footer.appendChild(ul);
      } else if (!isPrint) {
        const vazio = document.createElement('div');
        vazio.className = 'month-events-empty';
        vazio.textContent = 'Sem datas nos filtros';
        footer.appendChild(vazio);
      }

      card.appendChild(footer);
    }

    if (!isPrint && onExportMonth) {
      const exportar = document.createElement('button');
      exportar.type = 'button';
      exportar.className = 'btn btn-ghost btn-sm month-export-trigger';
      exportar.textContent = 'Baixar ou compartilhar';
      exportar.setAttribute('aria-label', `Baixar ou compartilhar ${NOMES_MESES[mes]} de ${ano}`);
      exportar.setAttribute('aria-haspopup', 'dialog');
      exportar.addEventListener('click', () => onExportMonth({
        card, ano, mes, offsetInicio, diasSemanaCabecalho, eventosMes
      }));
      card.appendChild(exportar);
    }

    fragment.appendChild(card);
  }

  container.appendChild(fragment);
}

/**
 * Renderiza a Visão Mensal (grade expandida estilo planner).
 */
export function renderMonthlyCalendar({
  container,
  ano,
  mes,
  eventosPorData,
  onSelectDay,
  variant = 'web',
  weekStartsOn = 0,
  highlightSundays = true
}) {
  const hojeISO = getHojeISO();
  const isPrint = variant === 'print';
  const startDay = weekStartsOn === 1 ? 1 : 0;
  const diasSemanaCabecalho = Array.from(
    { length: 7 },
    (_, idx) => DIAS_SEMANA_CURTOS[(idx + startDay) % 7]
  );
  container.innerHTML = '';

  const weekdaysRow = document.createElement('div');
  weekdaysRow.className = 'planner-weekdays';
  for (const wd of diasSemanaCabecalho) {
    const div = document.createElement('div');
    div.textContent = wd;
    weekdaysRow.appendChild(div);
  }

  const daysGrid = document.createElement('div');
  daysGrid.className = 'planner-days';

  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const offsetInicio = (primeiroDiaSemana - startDay + 7) % 7;
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const totalCelulas = Math.ceil((offsetInicio + totalDias) / 7) * 7;

  for (let i = 0; i < totalCelulas; i++) {
    const dia = i - offsetInicio + 1;
    if (dia < 1 || dia > totalDias) {
      const empty = document.createElement('div');
      empty.className = 'planner-cell is-empty';
      daysGrid.appendChild(empty);
      continue;
    }

    const dataISO = formatISO(ano, mes, dia);
    const eventos = eventosPorData.get(dataISO) || [];
    const diaSemanaReal = (primeiroDiaSemana + dia - 1) % 7;

    const cell = document.createElement(isPrint ? 'div' : 'button');
    if (!isPrint) cell.type = 'button';
    cell.className = 'planner-cell';
    if (diaSemanaReal === 0 || diaSemanaReal === 6) cell.classList.add('is-weekend');
    if (isPrint && highlightSundays && diaSemanaReal === 0) cell.classList.add('is-sunday');
    if (!isPrint && dataISO === hojeISO) cell.classList.add('is-today');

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
        pill.textContent = isPrint ? resumirNomeData(ev.nome) : ev.nome;
        pill.title = `${ev.nome} (${LABELS_ABRANGENCIA[ev.abrangencia] || ev.abrangencia})`;
        list.appendChild(pill);
      }
      cell.appendChild(list);
    }

    if (!isPrint && onSelectDay) {
      cell.addEventListener('click', () => onSelectDay(dataISO, eventos));
    }
    daysGrid.appendChild(cell);
  }

  container.append(weekdaysRow, daysGrid);
}

/**
 * Renderiza rodapé resumo abaixo do planner mensal na impressão A4 Paisagem.
 */
export function renderMonthlyPrintFooter({ container, ano, mes, eventosPorData }) {
  container.innerHTML = '';
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const eventosMes = coletarEventosDoMes(ano, mes, totalDias, eventosPorData);

  if (eventosMes.length === 0) {
    container.hidden = true;
    return;
  }

  container.hidden = false;
  const title = document.createElement('span');
  title.className = 'monthly-print-footer-title';
  title.textContent = `Datas de ${NOMES_MESES[mes]}:`;

  const list = document.createElement('div');
  list.className = 'monthly-print-footer-items';
  for (const { dia, ev } of eventosMes) {
    const item = document.createElement('span');
    item.className = 'monthly-print-footer-item';
    item.innerHTML = `<strong>${dia}</strong> - ${escapeHTML(resumirNomeData(ev.nome))} <span class="event-scope-muted">(${escapeHTML(getShortScopeLabel(ev))})</span>`;
    list.appendChild(item);
  }

  container.append(title, list);
}

/**
 * Renderiza a página 2 opcional de impressão (lista detalhada do ano com base legal).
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
      <th style="width: 10%">Dia</th>
      <th style="width: 29%">Nome Completo</th>
      <th style="width: 19%">Tipo / Abrangência</th>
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
