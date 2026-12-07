import { NOMES_MESES, getEventStyleKey, getShortScopeLabel } from './calendar.js';

const LARGURA = 480;
const MARGEM = 24;
const FONTE = '"Segoe UI", Arial, sans-serif';

function quebrarLinhas(ctx, texto, largura) {
  const linhas = [];
  let linha = '';

  for (const palavra of texto.split(/\s+/)) {
    const tentativa = linha ? `${linha} ${palavra}` : palavra;
    if (ctx.measureText(tentativa).width <= largura) {
      linha = tentativa;
      continue;
    }
    if (linha) linhas.push(linha);
    linha = '';
    for (const caractere of palavra) {
      if (ctx.measureText(linha + caractere).width > largura) {
        linhas.push(linha);
        linha = '';
      }
      linha += caractere;
    }
  }
  if (linha) linhas.push(linha);
  return linhas;
}

function gerarImagemMes({ card, offsetInicio, diasSemanaCabecalho, eventosMes }, titulo, localidade) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const tema = getComputedStyle(card);
  const cor = (nome) => tema.getPropertyValue(nome).trim();
  const larguraUtil = LARGURA - 2 * MARGEM;
  const coluna = larguraUtil / 7;
  const alturaDia = 38;
  const dias = [...card.querySelectorAll('.mini-day')];

  ctx.font = `15px ${FONTE}`;
  const linhasLocalidade = quebrarLinhas(ctx, localidade, larguraUtil);
  const eventos = eventosMes.map(({ dia, ev }) => {
    const chave = getEventStyleKey(ev);
    const corEvento = cor(`--cor-${chave === 'ponto_facultativo' ? 'facultativo' : chave}`);
    const rotulo = `${String(dia).padStart(2, '0')} · ${ev.nome} (${getShortScopeLabel(ev)})`;
    return { linhas: quebrarLinhas(ctx, rotulo, larguraUtil - 20), cor: corEvento || cor('--primary') };
  });

  const topoDias = 112 + linhasLocalidade.length * 20;
  const fimDias = topoDias + Math.ceil((offsetInicio + dias.length) / 7) * alturaDia;
  const alturaEventos = eventos.reduce((soma, { linhas }) => soma + linhas.length * 20 + 6, 0);
  const altura = fimDias + 105 + (alturaEventos || 22);
  const escala = 2;
  canvas.width = LARGURA * escala;
  canvas.height = altura * escala;
  ctx.scale(escala, escala);

  const texto = cor('--text');
  const suave = cor('--text-muted');
  const primario = cor('--primary');
  const linha = cor('--border');
  const escrever = (conteudo, x, y, fonte, preenchimento = texto) => {
    ctx.font = `${fonte} ${FONTE}`;
    ctx.fillStyle = preenchimento;
    ctx.fillText(conteudo, x, y);
  };

  ctx.fillStyle = cor('--surface');
  ctx.fillRect(0, 0, LARGURA, altura);
  ctx.strokeStyle = linha;
  ctx.strokeRect(0.5, 0.5, LARGURA - 1, altura - 1);
  ctx.fillStyle = primario;
  ctx.fillRect(0, 0, LARGURA, 5);

  escrever('Calendário Brasil', MARGEM, 35, '600 14px', primario);
  escrever(titulo, MARGEM, 73, '700 30px');
  linhasLocalidade.forEach((parte, i) => escrever(parte, MARGEM, 98 + i * 20, '15px', suave));

  ctx.textAlign = 'center';
  diasSemanaCabecalho.forEach((dia, i) => {
    escrever(dia, MARGEM + (i + 0.5) * coluna, topoDias - 12, '600 13px', suave);
  });

  dias.forEach((celula, i) => {
    const indice = offsetInicio + i;
    const x = MARGEM + (indice % 7) * coluna;
    const y = topoDias + Math.floor(indice / 7) * alturaDia;
    const estilo = getComputedStyle(celula);
    const pontos = [...celula.querySelectorAll('.dot')];
    const centro = x + coluna / 2;

    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, coluna - 4, alturaDia - 4, 7);
    ctx.fillStyle = estilo.backgroundColor;
    ctx.fill();
    if (celula.classList.contains('is-today')) {
      ctx.strokeStyle = primario;
      ctx.stroke();
    }

    escrever(String(i + 1), centro, y + (pontos.length ? 20 : 24), `${estilo.fontWeight} 16px`, estilo.color);
    pontos.forEach((ponto, j) => {
      ctx.beginPath();
      ctx.arc(centro + (j - (pontos.length - 1) / 2) * 8, y + 27, 2.4, 0, Math.PI * 2);
      ctx.fillStyle = getComputedStyle(ponto).backgroundColor;
      ctx.fill();
    });
  });
  ctx.textAlign = 'left';

  ctx.fillStyle = linha;
  ctx.fillRect(MARGEM, fimDias + 11, larguraUtil, 1);
  escrever('Datas do mês', MARGEM, fimDias + 35, '700 15px');
  let y = fimDias + 60;
  if (!eventos.length) escrever('Sem datas nos filtros selecionados.', MARGEM, y, '15px', suave);
  for (const { linhas, cor: corEvento } of eventos) {
    ctx.beginPath();
    ctx.arc(MARGEM + 4, y - 5, 3, 0, Math.PI * 2);
    ctx.fillStyle = corEvento;
    ctx.fill();
    for (const parte of linhas) {
      escrever(parte, MARGEM + 17, y, '15px');
      y += 20;
    }
    y += 6;
  }
  escrever('Calendário Brasil · Datas conforme os filtros selecionados', MARGEM, altura - 21, '12px', suave);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function configurarExportacaoMensal(dialogo) {
  const tituloDialogo = dialogo.querySelector('#month-export-title');
  const status = dialogo.querySelector('#month-export-status');
  const imagem = dialogo.querySelector('#month-export-image');
  const download = dialogo.querySelector('#month-export-download');
  const compartilhar = dialogo.querySelector('#month-export-share');
  const whatsapp = dialogo.querySelector('#month-export-whatsapp');
  let arquivo;
  let urlImagem;
  let geracao = 0;

  dialogo.addEventListener('close', () => {
    geracao++;
    if (urlImagem) URL.revokeObjectURL(urlImagem);
    urlImagem = undefined;
    arquivo = undefined;
    imagem.removeAttribute('src');
    download.removeAttribute('href');
  });

  compartilhar.addEventListener('click', async () => {
    if (!arquivo) return;
    try {
      await navigator.share({ title: tituloDialogo.textContent, files: [arquivo] });
    } catch (erro) {
      if (erro.name !== 'AbortError' && dialogo.open) {
        status.textContent = 'O compartilhamento da imagem falhou. Você pode baixar o PNG para anexá-lo.';
      }
    }
  });

  return async (dados, localidade) => {
    const atual = ++geracao;
    const { ano, mes, eventosMes } = dados;
    const titulo = `${NOMES_MESES[mes]} de ${ano}`;
    const origem = new URL('index.html#calendario-section', location.href);
    const linhas = eventosMes.map(({ dia, ev }) => `• ${dia}/${mes + 1} — ${ev.nome}`);
    if (!linhas.length) linhas.push('Sem datas nos filtros selecionados.');

    tituloDialogo.textContent = titulo;
    imagem.alt = `Cartão do calendário de ${titulo} · ${localidade}`;
    imagem.parentElement.hidden = true;
    download.hidden = compartilhar.hidden = true;
    whatsapp.href = `https://wa.me/?text=${encodeURIComponent([titulo, localidade, '', ...linhas, '', origem.href].join('\n'))}`;
    status.textContent = 'Preparando a imagem…';
    dialogo.showModal();

    try {
      const png = await gerarImagemMes(dados, titulo, localidade);
      if (!dialogo.open || geracao !== atual) return;
      if (!png) throw new Error('PNG indisponível');

      arquivo = new File([png], `calendario-${ano}-${String(mes + 1).padStart(2, '0')}.png`, { type: png.type });
      urlImagem = URL.createObjectURL(arquivo);
      imagem.src = urlImagem;
      imagem.parentElement.hidden = false;
      download.href = urlImagem;
      download.download = arquivo.name;
      download.hidden = false;
      compartilhar.hidden = !navigator.share || !navigator.canShare?.({ files: [arquivo] });
      status.textContent = compartilhar.hidden
        ? 'Para enviar a imagem, baixe o PNG e anexe no WhatsApp.'
        : '';
    } catch {
      if (dialogo.open && geracao === atual) status.textContent = 'Não foi possível gerar a imagem. O envio das datas por texto ainda está disponível.';
    }
  };
}
