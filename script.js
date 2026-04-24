const CHAVE = 'bloco-de-notas-v2';

// ── Estado ──────────────────────────────────────────────────────────────────

let notas = [];
let idAtual = null;

// ── Persistência ─────────────────────────────────────────────────────────────

function carregarDoStorage() {
  const raw = localStorage.getItem(CHAVE);
  notas = raw ? JSON.parse(raw) : [];
}

function salvarNoStorage() {
  localStorage.setItem(CHAVE, JSON.stringify(notas));
}

// ── CRUD ─────────────────────────────────────────────────────────────────────

function novaNota() {
  const nota = {
    id: Date.now().toString(),
    titulo: '',
    conteudo: '',
    criadaEm: new Date().toISOString(),
  };
  notas.unshift(nota);
  salvarNoStorage();
  renderizarLista();
  abrirNota(nota.id);
  setTimeout(() => elTitulo.focus(), 50);
}

function salvarNota() {
  if (!idAtual) return;
  const nota = notas.find(n => n.id === idAtual);
  if (!nota) return;

  nota.titulo   = elTitulo.value.trim() || 'Sem título';
  nota.conteudo = elNota.value;

  salvarNoStorage();
  renderizarLista();
  destacarAtiva();
  mostrarStatus('Salvo com sucesso!');
}

function excluirNota() {
  if (!idAtual) return;
  const ok = confirm('Excluir esta nota permanentemente?');
  if (!ok) return;

  notas = notas.filter(n => n.id !== idAtual);
  salvarNoStorage();
  idAtual = null;

  elEditorConteudo.classList.add('oculto');
  elEditorVazio.style.display = '';

  renderizarLista();

  if (notas.length > 0) abrirNota(notas[0].id);
}

// ── UI ────────────────────────────────────────────────────────────────────────

function abrirNota(id) {
  idAtual = id;
  const nota = notas.find(n => n.id === id);
  if (!nota) return;

  elEditorVazio.style.display = 'none';
  elEditorConteudo.classList.remove('oculto');

  elTitulo.value  = nota.titulo;
  elNota.value    = nota.conteudo;
  elData.textContent = 'Criada em ' + formatarData(nota.criadaEm);

  destacarAtiva();
}

function destacarAtiva() {
  document.querySelectorAll('.item-nota').forEach(el => {
    el.classList.toggle('ativa', el.dataset.id === idAtual);
  });
}

function renderizarLista() {
  elLista.innerHTML = '';

  if (notas.length === 0) {
    elLista.innerHTML = '<li class="lista-vazia">Nenhuma nota ainda.<br>Clique em "+ Nova" para começar.</li>';
    return;
  }

  notas.forEach(nota => {
    const li = document.createElement('li');
    li.className = 'item-nota';
    li.dataset.id = nota.id;
    if (nota.id === idAtual) li.classList.add('ativa');

    const titulo  = nota.titulo  || 'Sem título';
    const preview = nota.conteudo
      ? nota.conteudo.replace(/\n/g, ' ').slice(0, 65) + (nota.conteudo.length > 65 ? '…' : '')
      : 'Nenhum conteúdo ainda';

    li.innerHTML = `
      <span class="item-titulo">${escapar(titulo)}</span>
      <span class="item-preview">${escapar(preview)}</span>
      <span class="item-data">${formatarData(nota.criadaEm)}</span>
    `;

    li.addEventListener('click', () => abrirNota(nota.id));
    elLista.appendChild(li);
  });
}

// ── Utilitários ───────────────────────────────────────────────────────────────

function formatarData(iso) {
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function escapar(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function mostrarStatus(msg) {
  elStatus.textContent = msg;
  elStatus.classList.add('visivel');
  clearTimeout(elStatus._timer);
  elStatus._timer = setTimeout(() => elStatus.classList.remove('visivel'), 2200);
}

// ── Referências DOM ───────────────────────────────────────────────────────────

const elLista          = document.getElementById('lista-notas');
const elEditorVazio    = document.getElementById('editor-vazio');
const elEditorConteudo = document.getElementById('editor-conteudo');
const elTitulo         = document.getElementById('titulo');
const elNota           = document.getElementById('nota');
const elData           = document.getElementById('data-criacao');
const elStatus         = document.getElementById('status');

// ── Eventos ───────────────────────────────────────────────────────────────────

document.getElementById('btn-nova').addEventListener('click', novaNota);
document.getElementById('btn-salvar').addEventListener('click', salvarNota);
document.getElementById('btn-excluir').addEventListener('click', excluirNota);

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 's') {
    e.preventDefault();
    salvarNota();
  }
});

// ── Inicialização ─────────────────────────────────────────────────────────────

carregarDoStorage();
renderizarLista();
if (notas.length > 0) abrirNota(notas[0].id);
