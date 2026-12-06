import { createApiDocsController } from './api-docs.js';
import { loadSharedState, setupLocationControls } from './shared.js';

const state = loadSharedState();

const dom = {
  selectAno: document.getElementById('select-ano'),
  selectUf: document.getElementById('select-uf'),
  inputMunicipio: document.getElementById('input-municipio'),
  btnLimparMunicipio: document.getElementById('btn-limpar-municipio'),
  suggestionsList: document.getElementById('municipio-suggestions'),
  municipioStatus: document.getElementById('municipio-status')
};

const apiDocs = createApiDocsController({
  contextLabelEl: document.getElementById('api-context-label'),
  endpointsListEl: document.getElementById('api-endpoints-list'),
  codeOutputEl: document.getElementById('api-code-output'),
  tabsContainerEl: document.querySelector('.code-tabs'),
  copySnippetBtn: document.getElementById('btn-copy-snippet')
});

function atualizarDocs() {
  apiDocs.update({
    ano: state.ano,
    uf: state.uf,
    municipio: state.municipio
  });
}

async function init() {
  await setupLocationControls({
    selectAno: dom.selectAno,
    selectUf: dom.selectUf,
    inputMunicipio: dom.inputMunicipio,
    btnLimparMunicipio: dom.btnLimparMunicipio,
    suggestionsList: dom.suggestionsList,
    municipioStatus: dom.municipioStatus,
    state,
    onChange: atualizarDocs
  });

  atualizarDocs();
}

init();
