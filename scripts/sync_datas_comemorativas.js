import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'data', 'comemorativas_completas.json');

const BASE_URL = 'https://www.datascomemorativas.me';
const MESES_SLUGS = [
  'janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
];

const ENTIDADES_COMUNS = {
  amp: '&',
  quot: '"',
  apos: "'",
  lt: '<',
  gt: '>',
  nbsp: ' ',
  aacute: 'á', Aacute: 'Á',
  agrave: 'à', Agrave: 'À',
  acirc: 'â', Acirc: 'Â',
  atilde: 'ã', Atilde: 'Ã',
  eacute: 'é', Eacute: 'É',
  ecirc: 'ê', Ecirc: 'Ê',
  iacute: 'í', Iacute: 'Í',
  oacute: 'ó', Oacute: 'Ó',
  ocirc: 'ô', Ocirc: 'Ô',
  otilde: 'õ', Otilde: 'Õ',
  uacute: 'ú', Uacute: 'Ú',
  uuml: 'ü', Uuml: 'Ü',
  ccedil: 'ç', Ccedil: 'Ç',
  ordm: 'º', ordf: 'ª',
  ndash: '–', mdash: '—'
};

function decodificarHtml(str) {
  return String(str || '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&([a-zA-Z]+);/g, (full, nome) => ENTIDADES_COMUNS[nome] ?? full)
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarChave(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchHtmlComRetry(url, tentativas = 2) {
  let ultimoErro = null;
  for (let i = 1; i <= tentativas; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const resposta = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'text/html,application/xhtml+xml',
          'User-Agent': 'calendario-brasil-sync/1.0 (+https://github.com/1tallo/calendario-brasil)'
        }
      });
      clearTimeout(timer);

      if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status} ${resposta.statusText}`);
      }
      return await resposta.text();
    } catch (erro) {
      ultimoErro = erro;
      if (i < tentativas) {
        await esperar(400 * i);
      }
    }
  }
  throw ultimoErro;
}

function extrairDatasDoMes(html, ano, mesIndex) {
  const itens = [];
  const mesStr = String(mesIndex + 1).padStart(2, '0');

  const tdRegex = /<td\s+class="calendar-day([^"]*)">([\s\S]*?)<\/td>/g;
  let tdMatch;
  while ((tdMatch = tdRegex.exec(html)) !== null) {
    const tdClasses = tdMatch[1] || '';
    if (tdClasses.includes('is-empty')) continue;

    const tdBody = tdMatch[2] || '';
    const numMatch = tdBody.match(/<span\s+class="day-number">(\d{1,2})<\/span>/);
    if (!numMatch) continue;

    const diaNum = Number.parseInt(numMatch[1], 10);
    if (!Number.isInteger(diaNum) || diaNum < 1 || diaNum > 31) continue;
    const diaStr = String(diaNum).padStart(2, '0');
    const dataISO = `${ano}-${mesStr}-${diaStr}`;

    const liRegex = /<li\s+class="day-date([^"]*)">\s*<span>([\s\S]*?)<\/span>\s*<\/li>/g;
    let liMatch;
    while ((liMatch = liRegex.exec(tdBody)) !== null) {
      const liClasses = liMatch[1] || '';
      const nome = decodificarHtml(liMatch[2]);
      if (!nome) continue;

      itens.push({
        data: dataISO,
        nome,
        destaque: liClasses.includes('is-important')
      });
    }
  }

  return itens;
}

function deduplicarItensAno(itens) {
  const vistos = new Map();
  for (const item of itens) {
    const chave = `${item.data}::${normalizarChave(item.nome)}`;
    const existente = vistos.get(chave);
    if (!existente) {
      vistos.set(chave, item);
    } else if (item.destaque && !existente.destaque) {
      existente.destaque = true;
    }
  }
  return [...vistos.values()].sort((a, b) => {
    const cmp = a.data.localeCompare(b.data);
    return cmp !== 0 ? cmp : a.nome.localeCompare(b.nome, 'pt-BR');
  });
}

function aplicarFallback(motivo) {
  console.warn(`[sync_comemorativas] AVISO: ${motivo}`);
  if (fs.existsSync(OUTPUT_PATH)) {
    console.warn('[sync_comemorativas] Mantendo cache existente em data/comemorativas_completas.json.');
  } else {
    fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
    fs.writeFileSync(
      OUTPUT_PATH,
      JSON.stringify({ fonte: BASE_URL, atualizado_em: null, anos: {} }, null, 2) + '\n',
      'utf8'
    );
    console.warn('[sync_comemorativas] Criado arquivo stub vazio em data/comemorativas_completas.json.');
  }
}

async function main() {
  const anoAtual = new Date().getFullYear();
  const anos = [anoAtual, anoAtual + 1, anoAtual + 2, anoAtual + 3];

  console.log(`[sync_comemorativas] Sincronizando base completa de ${BASE_URL} para ${anos.join(', ')}...`);

  const resultadoAnos = {};
  let totalGeral = 0;
  let falhasRequisicao = 0;

  for (const ano of anos) {
    const listaAno = [];
    for (let mesIdx = 0; mesIdx < MESES_SLUGS.length; mesIdx++) {
      const slug = MESES_SLUGS[mesIdx];
      const url = `${BASE_URL}/${ano}/${slug}`;
      try {
        const html = await fetchHtmlComRetry(url);
        const extraidos = extrairDatasDoMes(html, ano, mesIdx);
        listaAno.push(...extraidos);
      } catch (erro) {
        falhasRequisicao += 1;
        console.warn(`[sync_comemorativas] Falha em ${url}: ${erro.message}`);
      }
      await esperar(120);
    }

    const deduplicados = deduplicarItensAno(listaAno);
    resultadoAnos[String(ano)] = deduplicados;
    totalGeral += deduplicados.length;
    console.log(`[sync_comemorativas] ${ano}: ${deduplicados.length} datas extraídas.`);
  }

  if (totalGeral === 0) {
    aplicarFallback(`Nenhuma data foi extraída (${falhasRequisicao} falhas de requisição).`);
    process.exit(0);
  }

  // Preservar anos com dados válidos caso um ano específico tenha falhado totalmente
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      const anterior = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
      for (const ano of anos) {
        const key = String(ano);
        if (resultadoAnos[key].length === 0 && Array.isArray(anterior?.anos?.[key]) && anterior.anos[key].length > 0) {
          console.warn(`[sync_comemorativas] Mantendo cache anterior para ${key} (${anterior.anos[key].length} datas).`);
          resultadoAnos[key] = anterior.anos[key];
        }
      }
    } catch {
      // Ignora erro ao ler cache antigo
    }
  }

  const saida = {
    fonte: BASE_URL,
    atualizado_em: new Date().toISOString(),
    anos: resultadoAnos
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(saida, null, 2) + '\n', 'utf8');
  console.log(`[sync_comemorativas] Sucesso! Total de ${totalGeral} datas salvas em ${path.relative(ROOT_DIR, OUTPUT_PATH)}.`);
}

main().catch((erro) => {
  aplicarFallback(`Erro inesperado: ${erro.message}`);
  process.exit(0);
});
