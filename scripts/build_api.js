import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const API_DIR = path.join(DIST_DIR, 'api', 'v1');

const UFS_VALIDAS = new Set([
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO',
  'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI',
  'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
]);

const TIPOS_VALIDOS = new Set([
  'feriado',
  'ponto_facultativo',
  'comemorativa',
  'sazonal'
]);

const ABRANGENCIAS_VALIDAS = new Set([
  'nacional',
  'estadual',
  'municipal'
]);

const RECORRENCIAS_VALIDAS = new Set(['fixa', 'movel']);

const DIAS_SEMANA = {
  domingo: 0,
  segunda: 1,
  terca: 2,
  quarta: 3,
  quinta: 4,
  sexta: 5,
  sabado: 6
};

const MESES = {
  janeiro: 1,
  fevereiro: 2,
  marco: 3,
  abril: 4,
  maio: 5,
  junho: 6,
  julho: 7,
  agosto: 8,
  setembro: 9,
  outubro: 10,
  novembro: 11,
  dezembro: 12
};

function falhar(mensagem) {
  console.error(`[build_api] ERRO: ${mensagem}`);
  process.exit(1);
}

function lerJson(caminhoArquivo) {
  if (!fs.existsSync(caminhoArquivo)) {
    falhar(`Arquivo obrigatório não encontrado: ${caminhoArquivo}`);
  }
  try {
    const conteudo = fs.readFileSync(caminhoArquivo, 'utf8');
    return JSON.parse(conteudo);
  } catch (erro) {
    falhar(`JSON inválido em ${path.relative(ROOT_DIR, caminhoArquivo)}: ${erro.message}`);
  }
}

/**
 * Algoritmo de Meeus/Jones/Butcher para cálculo do Domingo de Páscoa (calendário gregoriano).
 */
export function calcularPascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(ano, mes - 1, dia));
}

function adicionarDiasUTC(dataUTC, dias) {
  const nova = new Date(dataUTC.getTime());
  nova.setUTCDate(nova.getUTCDate() + dias);
  return nova;
}

function formatarDataISO(dataUTC) {
  const ano = dataUTC.getUTCFullYear();
  const mes = String(dataUTC.getUTCMonth() + 1).padStart(2, '0');
  const dia = String(dataUTC.getUTCDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function criarDataFixaISO(ano, mes, dia, contexto) {
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) {
    falhar(`Mês inválido (${mes}) em ${contexto}`);
  }
  if (!Number.isInteger(dia) || dia < 1 || dia > 31) {
    falhar(`Dia inválido (${dia}) em ${contexto}`);
  }
  const dt = new Date(Date.UTC(ano, mes - 1, dia));
  if (dt.getUTCMonth() !== mes - 1 || dt.getUTCDate() !== dia) {
    falhar(`Data inexistente (${ano}-${mes}-${dia}) em ${contexto}`);
  }
  return formatarDataISO(dt);
}

/**
 * Resolve regras posicionais no mês:
 * Ex.: "2_domingo_maio", "2_domingo_agosto", "4_sexta_novembro", "ultimo_domingo_outubro"
 */
export function calcularDataPosicional(ano, regra, contexto) {
  const partes = String(regra || '').toLowerCase().trim().split('_');
  if (partes.length !== 3) {
    falhar(`Regra posicional inválida "${regra}" em ${contexto}. Esperado: <n|ultimo>_<dia_semana>_<mes>`);
  }

  const [ordemStr, diaSemanaStr, mesStr] = partes;
  const diaSemanaAlvo = DIAS_SEMANA[diaSemanaStr];
  const mesAlvo = MESES[mesStr];

  if (diaSemanaAlvo === undefined) {
    falhar(`Dia da semana desconhecido "${diaSemanaStr}" em "${regra}" (${contexto})`);
  }
  if (mesAlvo === undefined) {
    falhar(`Mês desconhecido "${mesStr}" em "${regra}" (${contexto})`);
  }

  if (ordemStr === 'ultimo' || ordemStr === 'ultima') {
    const ultimoDiaMes = new Date(Date.UTC(ano, mesAlvo, 0));
    const diff = (ultimoDiaMes.getUTCDay() - diaSemanaAlvo + 7) % 7;
    ultimoDiaMes.setUTCDate(ultimoDiaMes.getUTCDate() - diff);
    return formatarDataISO(ultimoDiaMes);
  }

  const ordem = Number.parseInt(ordemStr, 10);
  if (!Number.isInteger(ordem) || ordem < 1 || ordem > 5) {
    falhar(`Ordem inválida "${ordemStr}" em "${regra}" (${contexto})`);
  }

  const primeiroDiaMes = new Date(Date.UTC(ano, mesAlvo - 1, 1));
  const diff = (diaSemanaAlvo - primeiroDiaMes.getUTCDay() + 7) % 7;
  const diaCalculado = 1 + diff + (ordem - 1) * 7;
  const resultado = new Date(Date.UTC(ano, mesAlvo - 1, diaCalculado));

  if (resultado.getUTCMonth() !== mesAlvo - 1) {
    falhar(`Regra "${regra}" excedeu os dias do mês em ${ano} (${contexto})`);
  }

  return formatarDataISO(resultado);
}

function resolverDataItem(item, ano, pascoaUTC, contexto) {
  if (item.regra_tipo === 'pascoa_offset') {
    if (!Number.isInteger(item.offset_dias)) {
      falhar(`offset_dias inteiro obrigatório em ${contexto}`);
    }
    return formatarDataISO(adicionarDiasUTC(pascoaUTC, item.offset_dias));
  }
  if (item.regra_tipo === 'posicional') {
    return calcularDataPosicional(ano, item.regra, contexto);
  }
  if (item.dia !== undefined && item.mes !== undefined) {
    return criarDataFixaISO(ano, item.mes, item.dia, contexto);
  }
  falhar(`Item sem regra de data válida (dia/mes ou regra_tipo) em ${contexto}`);
}

function validarContratoSaida(registro, contexto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(registro.data)) {
    falhar(`Campo "data" inválido (${registro.data}) em ${contexto}`);
  }
  if (typeof registro.nome !== 'string' || !registro.nome.trim()) {
    falhar(`Campo "nome" obrigatório em ${contexto}`);
  }
  if (!TIPOS_VALIDOS.has(registro.tipo)) {
    falhar(`Campo "tipo" inválido (${registro.tipo}) em ${contexto}`);
  }
  if (!ABRANGENCIAS_VALIDAS.has(registro.abrangencia)) {
    falhar(`Campo "abrangencia" inválido (${registro.abrangencia}) em ${contexto}`);
  }
  if (registro.abrangencia === 'nacional') {
    if (registro.estado !== null) {
      falhar(`Campo "estado" deve ser null para abrangência nacional em ${contexto}`);
    }
    if (registro.municipio !== null || registro.codigo_ibge !== null) {
      falhar(`Campos "municipio" e "codigo_ibge" devem ser null para abrangência nacional em ${contexto}`);
    }
  } else if (registro.abrangencia === 'estadual') {
    if (!UFS_VALIDAS.has(registro.estado)) {
      falhar(`Campo "estado" inválido (${registro.estado}) em ${contexto}`);
    }
    if (registro.municipio !== null || registro.codigo_ibge !== null) {
      falhar(`Campos "municipio" e "codigo_ibge" devem ser null para abrangência estadual em ${contexto}`);
    }
  } else if (registro.abrangencia === 'municipal') {
    if (!UFS_VALIDAS.has(registro.estado)) {
      falhar(`Campo "estado" inválido (${registro.estado}) em ${contexto}`);
    }
    if (typeof registro.municipio !== 'string' || !registro.municipio.trim()) {
      falhar(`Campo "municipio" obrigatório para abrangência municipal em ${contexto}`);
    }
    if (typeof registro.codigo_ibge !== 'string' || !/^\d{7}$/.test(registro.codigo_ibge)) {
      falhar(`Campo "codigo_ibge" deve ter 7 dígitos (${registro.codigo_ibge}) em ${contexto}`);
    }
  }

  if (!Array.isArray(registro.categorias) || registro.categorias.some((c) => typeof c !== 'string')) {
    falhar(`Campo "categorias" deve ser array de strings em ${contexto}`);
  }
  if (!RECORRENCIAS_VALIDAS.has(registro.recorrencia)) {
    falhar(`Campo "recorrencia" inválido (${registro.recorrencia}) em ${contexto}`);
  }
  if (registro.lei !== null && typeof registro.lei !== 'string') {
    falhar(`Campo "lei" deve ser string ou null em ${contexto}`);
  }
  if (typeof registro.descricao !== 'string' || !registro.descricao.trim()) {
    falhar(`Campo "descricao" obrigatório em ${contexto}`);
  }
}

function construirRegistro(item, dataISO, overrides, contexto) {
  const registro = {
    data: dataISO,
    nome: item.nome,
    tipo: item.tipo,
    abrangencia: overrides.abrangencia ?? item.abrangencia,
    estado: overrides.estado ?? null,
    municipio: overrides.municipio ?? null,
    codigo_ibge: overrides.codigo_ibge ?? null,
    categorias: item.categorias,
    recorrencia: item.recorrencia,
    lei: item.lei ?? null,
    descricao: item.descricao
  };
  validarContratoSaida(registro, contexto);
  return registro;
}

function ordenarPorDataENome(lista) {
  return lista.sort((a, b) => {
    const cmpData = a.data.localeCompare(b.data);
    if (cmpData !== 0) return cmpData;
    return a.nome.localeCompare(b.nome, 'pt-BR');
  });
}

function normalizarNomeComparacao(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function copiarDiretorio(origem, destino) {
  if (!fs.existsSync(origem)) {
    return;
  }
  fs.mkdirSync(destino, { recursive: true });
  for (const entrada of fs.readdirSync(origem, { withFileTypes: true })) {
    const caminhoOrigem = path.join(origem, entrada.name);
    const caminhoDestino = path.join(destino, entrada.name);
    if (entrada.isDirectory()) {
      copiarDiretorio(caminhoOrigem, caminhoDestino);
    } else {
      fs.copyFileSync(caminhoOrigem, caminhoDestino);
    }
  }
}

function main() {
  const anoAtual = new Date().getFullYear();
  const anos = [anoAtual, anoAtual + 1, anoAtual + 2, anoAtual + 3];

  console.log(`[build_api] Validando arquivos em data/ para os anos: ${anos.join(', ')}...`);

  const fixasNacionais = lerJson(path.join(DATA_DIR, 'regras_fixas_nacionais.json'));
  const regrasMoveis = lerJson(path.join(DATA_DIR, 'regras_moveis.json'));
  const estaduaisFonte = lerJson(path.join(DATA_DIR, 'estaduais.json'));

  const comemorativasPath = path.join(DATA_DIR, 'comemorativas_completas.json');
  const comemorativasFonte = fs.existsSync(comemorativasPath)
    ? lerJson(comemorativasPath)
    : { anos: {} };

  if (!Array.isArray(fixasNacionais)) {
    falhar('data/regras_fixas_nacionais.json deve ser um array JSON.');
  }
  if (!Array.isArray(regrasMoveis)) {
    falhar('data/regras_moveis.json deve ser um array JSON.');
  }
  if (typeof estaduaisFonte !== 'object' || estaduaisFonte === null || Array.isArray(estaduaisFonte)) {
    falhar('data/estaduais.json deve ser um objeto indexado por UF.');
  }

  for (const uf of UFS_VALIDAS) {
    if (!Array.isArray(estaduaisFonte[uf])) {
      falhar(`UF "${uf}" ausente ou inválida em data/estaduais.json.`);
    }
  }

  // Ler arquivos municipais por UF
  const municipiosDir = path.join(DATA_DIR, 'municipios');
  const municipaisFontePorUF = {};
  for (const uf of UFS_VALIDAS) {
    const arquivoUF = path.join(municipiosDir, `${uf}.json`);
    if (fs.existsSync(arquivoUF)) {
      const conteudo = lerJson(arquivoUF);
      if (typeof conteudo !== 'object' || conteudo === null || Array.isArray(conteudo)) {
        falhar(`data/municipios/${uf}.json deve ser um objeto indexado por codigo_ibge.`);
      }
      municipaisFontePorUF[uf] = conteudo;
    } else {
      municipaisFontePorUF[uf] = {};
    }
  }

  // Preservar municipios_ibge.json se já existir antes de limpar dist/
  const ibgeExistentePath = path.join(API_DIR, 'municipios_ibge.json');
  const ibgeBackup = fs.existsSync(ibgeExistentePath)
    ? fs.readFileSync(ibgeExistentePath, 'utf8')
    : null;

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(API_DIR, { recursive: true });

  if (ibgeBackup) {
    fs.writeFileSync(ibgeExistentePath, ibgeBackup, 'utf8');
  }

  let totalRegistrosGerados = 0;

  for (const ano of anos) {
    const pascoaUTC = calcularPascoa(ano);
    const anoDir = path.join(API_DIR, String(ano));
    const munAnoDir = path.join(anoDir, 'municipios');
    fs.mkdirSync(munAnoDir, { recursive: true });

    // 1. Nacionais (fixas + móveis)
    const nacionaisAno = [];
    fixasNacionais.forEach((item, idx) => {
      const ctx = `regras_fixas_nacionais.json[${idx}] (${ano})`;
      const dataISO = resolverDataItem(item, ano, pascoaUTC, ctx);
      nacionaisAno.push(
        construirRegistro(item, dataISO, { abrangencia: 'nacional', estado: null, municipio: null, codigo_ibge: null }, ctx)
      );
    });
    regrasMoveis.forEach((item, idx) => {
      const ctx = `regras_moveis.json[${idx}] (${ano})`;
      const dataISO = resolverDataItem(item, ano, pascoaUTC, ctx);
      nacionaisAno.push(
        construirRegistro(item, dataISO, { abrangencia: 'nacional', estado: null, municipio: null, codigo_ibge: null }, ctx)
      );
    });
    ordenarPorDataENome(nacionaisAno);
    fs.writeFileSync(path.join(anoDir, 'nacionais.json'), JSON.stringify(nacionaisAno, null, 2) + '\n', 'utf8');
    totalRegistrosGerados += nacionaisAno.length;

    // 1b. Base completa de datas comemorativas (fonte externa sincronizada)
    const chavesNacionais = new Set(
      nacionaisAno.map((item) => `${item.data}::${normalizarNomeComparacao(item.nome)}`)
    );
    const itensCatalogoBrutos = Array.isArray(comemorativasFonte?.anos?.[String(ano)])
      ? comemorativasFonte.anos[String(ano)]
      : [];
    const comemorativasAno = [];
    const chavesCatalogo = new Set();

    itensCatalogoBrutos.forEach((item, idx) => {
      const ctx = `comemorativas_completas.json.anos.${ano}[${idx}]`;
      const dataISO = String(item?.data || '').trim();
      const nome = String(item?.nome || '').trim();
      if (!dataISO || !nome) {
        falhar(`Item inválido (data ou nome ausente) em ${ctx}`);
      }
      const chave = `${dataISO}::${normalizarNomeComparacao(nome)}`;
      if (chavesNacionais.has(chave) || chavesCatalogo.has(chave)) {
        return;
      }
      chavesCatalogo.add(chave);

      const categorias = ['base_completa'];
      if (item.destaque) categorias.push('destaque');

      const registro = {
        data: dataISO,
        nome,
        tipo: 'comemorativa',
        abrangencia: 'nacional',
        estado: null,
        municipio: null,
        codigo_ibge: null,
        categorias,
        recorrencia: 'fixa',
        lei: null,
        descricao: 'Data comemorativa catalogada na base completa (fonte: datascomemorativas.me).'
      };
      validarContratoSaida(registro, ctx);
      comemorativasAno.push(registro);
    });

    ordenarPorDataENome(comemorativasAno);
    fs.writeFileSync(path.join(anoDir, 'comemorativas.json'), JSON.stringify(comemorativasAno), 'utf8');
    totalRegistrosGerados += comemorativasAno.length;

    // 2. Estaduais (todos os 27 estados)
    const estaduaisAno = [];
    for (const uf of [...UFS_VALIDAS].sort()) {
      estaduaisFonte[uf].forEach((item, idx) => {
        const ctx = `estaduais.json.${uf}[${idx}] (${ano})`;
        const dataISO = resolverDataItem(item, ano, pascoaUTC, ctx);
        estaduaisAno.push(
          construirRegistro(item, dataISO, { abrangencia: 'estadual', estado: uf, municipio: null, codigo_ibge: null }, ctx)
        );
      });
    }
    ordenarPorDataENome(estaduaisAno);
    fs.writeFileSync(path.join(anoDir, 'estaduais.json'), JSON.stringify(estaduaisAno, null, 2) + '\n', 'utf8');
    totalRegistrosGerados += estaduaisAno.length;

    // 3. Municipais por UF (indexados por codigo_ibge)
    for (const uf of [...UFS_VALIDAS].sort()) {
      const mapaUF = municipaisFontePorUF[uf];
      const saidaUF = {};

      for (const [codigoIbge, entradaMun] of Object.entries(mapaUF)) {
        if (!/^\d{7}$/.test(codigoIbge)) {
          falhar(`Código IBGE inválido "${codigoIbge}" em data/municipios/${uf}.json`);
        }
        if (!entradaMun || typeof entradaMun.municipio !== 'string' || !Array.isArray(entradaMun.datas)) {
          falhar(`Estrutura inválida para código ${codigoIbge} em data/municipios/${uf}.json`);
        }

        const registrosMun = entradaMun.datas.map((item, idx) => {
          const ctx = `municipios/${uf}.json[${codigoIbge}].datas[${idx}] (${ano})`;
          const dataISO = resolverDataItem(item, ano, pascoaUTC, ctx);
          return construirRegistro(
            item,
            dataISO,
            {
              abrangencia: 'municipal',
              estado: uf,
              municipio: entradaMun.municipio,
              codigo_ibge: codigoIbge
            },
            ctx
          );
        });

        ordenarPorDataENome(registrosMun);
        saidaUF[codigoIbge] = registrosMun;
        totalRegistrosGerados += registrosMun.length;
      }

      fs.writeFileSync(
        path.join(munAnoDir, `${uf}.json`),
        JSON.stringify(saidaUF, null, 2) + '\n',
        'utf8'
      );
    }
  }

  // Metadados da API
  const meta = {
    versao: '1.0.0',
    anos,
    ufs: [...UFS_VALIDAS].sort(),
    gerado_em: new Date().toISOString()
  };
  fs.writeFileSync(path.join(API_DIR, 'meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');

  // Copiar front-end de src/ para dist/
  if (fs.existsSync(SRC_DIR)) {
    copiarDiretorio(SRC_DIR, DIST_DIR);
    console.log('[build_api] Arquivos de src/ copiados para dist/.');
  }

  // Criar .nojekyll para GitHub Pages
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');

  console.log(
    `[build_api] Build concluído com sucesso! ${totalRegistrosGerados} registros gerados para ${anos.length} anos (${anos[0]}-${anos[anos.length - 1]}).`
  );
}

main();
