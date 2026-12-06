import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'dist', 'api', 'v1', 'municipios_ibge.json');

const IBGE_URL = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios?orderBy=nome';

async function fetchComRetry(url, tentativas = 3) {
  let ultimoErro = null;
  for (let i = 1; i <= tentativas; i++) {
    try {
      const resposta = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'calendario-brasil-api/1.0'
        }
      });
      if (!resposta.ok) {
        throw new Error(`HTTP ${resposta.status} ${resposta.statusText}`);
      }
      return await resposta.json();
    } catch (erro) {
      ultimoErro = erro;
      console.warn(`[fetch_ibge] Tentativa ${i}/${tentativas} falhou: ${erro.message}`);
      if (i < tentativas) {
        await new Promise((r) => setTimeout(r, 1000 * i));
      }
    }
  }
  throw ultimoErro;
}

function extrairUF(municipio) {
  return (
    municipio?.microrregiao?.mesorregiao?.UF?.sigla ||
    municipio?.['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla ||
    null
  );
}

async function main() {
  console.log('[fetch_ibge] Consultando API oficial de localidades do IBGE...');
  const dadosBrutos = await fetchComRetry(IBGE_URL);

  if (!Array.isArray(dadosBrutos) || dadosBrutos.length === 0) {
    throw new Error('Resposta inesperada da API do IBGE: lista vazia ou inválida.');
  }

  const municipiosCompactos = [];
  for (const item of dadosBrutos) {
    const id = String(item.id || '').trim();
    const nome = String(item.nome || '').trim();
    const uf = extrairUF(item);

    if (!/^\d{7}$/.test(id) || !nome || !uf || !/^[A-Z]{2}$/.test(uf)) {
      continue;
    }

    municipiosCompactos.push({ id, nome, uf });
  }

  municipiosCompactos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(municipiosCompactos), 'utf8');

  console.log(
    `[fetch_ibge] Sucesso! ${municipiosCompactos.length} municípios salvos em ${path.relative(ROOT_DIR, OUTPUT_PATH)}.`
  );
}

main().catch((erro) => {
  console.error(`[fetch_ibge] Erro fatal: ${erro.message}`);
  process.exit(1);
});
