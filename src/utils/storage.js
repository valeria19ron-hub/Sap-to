// Camada de acesso ao localStorage (mesmas chaves do protótipo original).

export const CHAT_PREFIX = 'chat_sapoto_';
const KEY_SESSAO = 'usuarioActivoSapoto';
const KEY_DB = 'usuariosDBSapoto';
const KEY_CONTADOR = 'contadorUsuariosSapoto';
const KEY_TEMA = 'temaSapoto';
const KEY_ULTIMO_DIA = 'fechaUltimoChatSapoto';

export const PONTOS_INICIAIS = 150;

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
const writeJSON = (key, value) => localStorage.setItem(key, JSON.stringify(value));

/* ---------- Tema ---------- */
export const getTemaOscuro = () => localStorage.getItem(KEY_TEMA) === 'oscuro';
export const setTemaOscuro = (oscuro) =>
  localStorage.setItem(KEY_TEMA, oscuro ? 'oscuro' : 'claro');

/* ---------- Usuário / sessão ---------- */
export const getSessao = () => readJSON(KEY_SESSAO, null);
export const limparSessao = () => localStorage.removeItem(KEY_SESSAO);

export function salvarUsuario(user) {
  const db = readJSON(KEY_DB, {});
  db[user.telefone] = user;
  writeJSON(KEY_DB, db);
  writeJSON(KEY_SESSAO, user);
}

const soDigitos = (t) => (t || '').replace(/\D/g, '');

// Procura a conta pelos dígitos do telefone, ignorando máscara: "(51) 9999-9999" == "519999-9999"
export function buscarPorTelefone(telefone) {
  const alvo = soDigitos(telefone);
  if (!alvo) return null;
  const db = readJSON(KEY_DB, {});
  return Object.values(db).find((u) => soDigitos(u.telefone) === alvo) || null;
}

// Login: retorna o usuário ou null se telefone/senha não conferirem
export function autenticar(telefone, senha) {
  const user = buscarPorTelefone(telefone);
  if (!user || user.senha !== senha) return null;
  salvarUsuario(user); // grava a sessão
  return user;
}

// Cadastro: retorna o novo usuário ou null se o telefone já tiver conta
export function cadastrar({ nome, telefone, senha }) {
  if (buscarPorTelefone(telefone)) return null;
  const contador = parseInt(localStorage.getItem(KEY_CONTADOR) || '1000', 10) + 1;
  localStorage.setItem(KEY_CONTADOR, String(contador));
  const user = { nome, telefone, senha, id: '#' + contador, favoritas: [] };
  salvarUsuario(user);
  return user;
}

/* ---------- Pontos ---------- */
export function getPontos(tel) {
  const p = localStorage.getItem('puntos_' + tel);
  return p !== null ? parseInt(p, 10) : PONTOS_INICIAIS;
}
export const salvarPontos = (tel, pontos) => localStorage.setItem('puntos_' + tel, String(pontos));

/* ---------- Foto de perfil ---------- */
export const getFoto = (tel) => localStorage.getItem('foto_perfil_' + tel);
export const salvarFoto = (tel, dataUrl) => localStorage.setItem('foto_perfil_' + tel, dataUrl);

/* ---------- Chat ---------- */
export const getMensagens = (rota) => readJSON(CHAT_PREFIX + rota, []);
export const salvarMensagens = (rota, msgs) => writeJSON(CHAT_PREFIX + rota, msgs);

// Apaga todos os chats quando o dia muda. Retorna true se limpou.
export function limparChatsSeNovoDia() {
  const hoje = new Date().toLocaleDateString();
  if (localStorage.getItem(KEY_ULTIMO_DIA) === hoje) return false;
  Object.keys(localStorage).forEach((k) => {
    if (k.startsWith(CHAT_PREFIX)) localStorage.removeItem(k);
  });
  localStorage.setItem(KEY_ULTIMO_DIA, hoje);
  return true;
}

/* ---------- Ajuste de pontos de qualquer usuário (nunca abaixo de 0) ---------- */
export function ajustarPontos(tel, delta) {
  const novo = Math.max(0, getPontos(tel) + delta);
  salvarPontos(tel, novo);
  return novo;
}

/* ---------- Infrações ---------- */
export const getInfracoes = (tel) => parseInt(localStorage.getItem('infracoes_' + tel) || '0', 10);
export function ajustarInfracoes(tel, delta) {
  const novo = Math.max(0, getInfracoes(tel) + delta);
  localStorage.setItem('infracoes_' + tel, String(novo));
  return novo;
}
export const zerarInfracoes = (tel) => localStorage.setItem('infracoes_' + tel, '0');

/* ---------- Modo demonstração ---------- */
export const getDemo = () => localStorage.getItem('demoSapoto') === '1';
export const setDemo = (ativo) => localStorage.setItem('demoSapoto', ativo ? '1' : '0');
