// --- LOGIN / CADASTRO ---
const abaLogin = document.getElementById("aba-login");
const abaCadastro = document.getElementById("aba-cadastro");
const inputUsuario = document.getElementById("input-usuario");
const inputSenha = document.getElementById("input-senha");
const inputConfirmar = document.getElementById("input-confirmar-senha");
const msgAuth = document.getElementById("msg-auth");
const btnAuth = document.getElementById("btn-auth");

// --- TELAS ---
const telaLobby = document.getElementById("tela-lobby");
const telaMesas = document.getElementById("tela-mesas");
const telaPerfil = document.getElementById("tela-perfil");
const telaJogo = document.getElementById("tela-jogo");

// --- OVERLAY DE GRITOS, PONTOS E EMBARALHAMENTO ---
const overlayGrito = document.getElementById("overlay-grito");
const textoGrito = document.getElementById("texto-grito");
const subtextoGrito = document.getElementById("subtexto-grito");
const animEmbaralharEl = document.getElementById("animacao-embaralhar");

// --- MESAS, RANKING E PERFIL ---
const nomeJogadorTopo = document.getElementById("nome-jogador-topo");
const nomeJogadorJogo = document.getElementById("nome-jogador-jogo");
const nomeAdversarioJogo = document.getElementById("nome-adversario-jogo");
const btnPerfilTopo = document.getElementById("btn-perfil-topo");
const btnAbrirPerfil = document.getElementById("btn-abrir-perfil");
const btnVoltarPerfil = document.getElementById("btn-voltar-perfil");
const btnSalvarPerfil = document.getElementById("btn-salvar-perfil");
const btnSair = document.getElementById("btn-sair");
const btnVoltarMesas = document.getElementById("btn-voltar-mesas");
const cardsMesa = document.querySelectorAll(".card-mesa");
const numeroMesaAtiva = document.getElementById("numero-mesa-ativa");

const listaRankingX1 = document.getElementById("lista-ranking-x1");
const listaRankingDuplas = document.getElementById("lista-ranking-duplas");
const listaRankingEscuro = document.getElementById("lista-ranking-escuro");
const listaVitoriasContra = document.getElementById("lista-vitorias-contra");

const avatarTopoEl = document.getElementById("avatar-topo");
const avatarPreviewEl = document.getElementById("avatar-preview");
const avatarJogadorJogoEl = document.getElementById("avatar-jogador-jogo");
const avatarAdversarioJogoEl = document.getElementById("avatar-adversario-jogo");

// Elementos laterais do 2x2
const areaEsquerdaEl = document.getElementById("area-esquerda");
const areaDireitaEl = document.getElementById("area-direita");
const avatarEsquerdaEl = document.getElementById("avatar-esquerda");
const avatarDireitaEl = document.getElementById("avatar-direita");
const nomeEsquerdaEl = document.getElementById("nome-esquerda");
const nomeDireitaEl = document.getElementById("nome-direita");
const cartasEsquerdaEl = document.getElementById("cartas-esquerda");
const cartasDireitaEl = document.getElementById("cartas-direita");
const cartaMesaEsquerdaSlot = document.getElementById("carta-mesa-esquerda");
const cartaMesaDireitaSlot = document.getElementById("carta-mesa-direita");

let modoAtual = "login";
let usuarioAtual = "";
let mesaAtualId = null;
let modoPartidaAtual = "x1";
let mesaSempreEscuro = false;

// --- HISTÓRICO DE VITÓRIAS CONTRA CADA JOGADOR (FIREBASE) ---
function renderizarVitoriasContra() {
  const contraOnline = (cacheRankingsOnline && cacheRankingsOnline.contra) || {};
  const meuHist = contraOnline[usuarioAtual] || {};
  const entradas = Object.entries(meuHist).sort((a, b) => Number(b[1]) - Number(a[1]));

  listaVitoriasContra.innerHTML = "";
  if (entradas.length === 0) {
    listaVitoriasContra.innerHTML = `<div class="ranking-vazio">Você ainda não venceu nenhum adversário.</div>`;
    return;
  }

  entradas.forEach(([adv, qtd]) => {
    const linha = document.createElement("div");
    linha.className = "linha-ranking";
    linha.innerHTML = `<span>vs <strong>${adv}</strong></span><span class="ranking-vitorias">${qtd} ${Number(qtd) === 1 ? "vitória" : "vitórias"}</span>`;
    listaVitoriasContra.appendChild(linha);
  });
}

// --- AVATARES ---
const TONS_PELE = [
  { id: "muito-clara", hex: "#ffe0bd" },
  { id: "clara", hex: "#f5cba7" },
  { id: "brasileira", hex: "#e0ac69" },
  { id: "morena", hex: "#c68642" },
  { id: "negra", hex: "#8d5524" },
  { id: "retinta", hex: "#5a3215" },
];
const ESTILOS_OLHOS = [
  { id: "padrao", nome: "Padrão" },
  { id: "oriental", nome: "Japonês / Oriental" },
  { id: "marcante", nome: "Marcante" },
];
const ESTILOS_EXPRESSAO = [
  { id: "sorriso", nome: "Sorriso" },
  { id: "serio", nome: "Sério" },
  { id: "pisca", nome: "Pisca-pisca" },
];
const ESTILOS_CABELO = [
  { id: "careca", nome: "Careca" },
  { id: "curto", nome: "Curto" },
  { id: "cacheado", nome: "Cacheado" },
  { id: "moicano", nome: "Moicano" },
  { id: "longo", nome: "Longo" },
  { id: "coque", nome: "Coque" },
];
const CORES_CABELO = ["#1a1a1a", "#4e342e", "#d4a017", "#a8431e", "#cfd8dc", "#1e88e5"];
const ESTILOS_BARBA = [
  { id: "nenhuma", nome: "Nenhuma" },
  { id: "bigode", nome: "Bigode" },
  { id: "cavanhaque", nome: "Cavanhaque" },
  { id: "cheia", nome: "Barba Cheia" },
];
const ESTILOS_ACESSORIO = [
  { id: "nenhum", nome: "Nenhum" },
  { id: "oculos", nome: "Óculos" },
  { id: "escuro", nome: "Óculos Escuros" },
  { id: "bone", nome: "Boné" },
  { id: "bandana", nome: "Bandana" },
];

let avatarPadrao = {
  pele: "#e0ac69",
  olhos: "padrao",
  expressao: "sorriso",
  cabelo: "curto",
  corCabelo: "#1a1a1a",
  barba: "nenhuma",
  acessorio: "nenhum",
};
let avatarJogador = { ...avatarPadrao };

function gerarSvgAvatar(cfg) {
  let olhosSvg = "";
  if (cfg.expressao === "pisca") {
    olhosSvg = `<circle cx="38" cy="50" r="4" fill="#1a1a1a"/><path d="M55 50 Q62 45 69 50" stroke="#1a1a1a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (cfg.olhos === "oriental") {
    olhosSvg = `<path d="M32 50 Q38 46 44 50" stroke="#1a1a1a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M56 50 Q62 46 68 50" stroke="#1a1a1a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (cfg.olhos === "marcante") {
    olhosSvg = `<ellipse cx="38" cy="50" rx="5" ry="3.8" fill="#1a1a1a"/><ellipse cx="62" cy="50" rx="5" ry="3.8" fill="#1a1a1a"/><line x1="31" y1="43" x2="45" y2="41" stroke="#1a1a1a" stroke-width="2.8" stroke-linecap="round"/><line x1="55" y1="41" x2="69" y2="43" stroke="#1a1a1a" stroke-width="2.8" stroke-linecap="round"/>`;
  } else {
    olhosSvg = `<circle cx="38" cy="50" r="4" fill="#1a1a1a"/><circle cx="62" cy="50" r="4" fill="#1a1a1a"/>`;
  }

  let bocaSvg = cfg.expressao === "serio"
    ? `<line x1="41" y1="68" x2="59" y2="68" stroke="#4a2c2a" stroke-width="3" stroke-linecap="round"/>`
    : `<path d="M40 66 Q50 74 60 66" stroke="#4a2c2a" stroke-width="3" fill="none" stroke-linecap="round"/>`;

  let cabeloSvg = "";
  if (cfg.cabelo === "curto") cabeloSvg = `<path d="M22 44 C20 18, 80 18, 78 44 C70 30, 30 30, 22 44 Z" fill="${cfg.corCabelo}"/>`;
  else if (cfg.cabelo === "cacheado") cabeloSvg = `<circle cx="28" cy="30" r="12" fill="${cfg.corCabelo}"/><circle cx="42" cy="22" r="13" fill="${cfg.corCabelo}"/><circle cx="58" cy="22" r="13" fill="${cfg.corCabelo}"/><circle cx="72" cy="30" r="12" fill="${cfg.corCabelo}"/><circle cx="22" cy="42" r="9" fill="${cfg.corCabelo}"/><circle cx="78" cy="42" r="9" fill="${cfg.corCabelo}"/>`;
  else if (cfg.cabelo === "moicano") cabeloSvg = `<path d="M40 28 L46 8 L54 8 L60 28 Z" fill="${cfg.corCabelo}"/>`;
  else if (cfg.cabelo === "longo") cabeloSvg = `<path d="M20 45 C18 16, 82 16, 80 45 L84 82 L72 82 L74 42 C66 30, 34 30, 26 42 L28 82 L16 82 Z" fill="${cfg.corCabelo}"/>`;
  else if (cfg.cabelo === "coque") cabeloSvg = `<circle cx="50" cy="14" r="11" fill="${cfg.corCabelo}"/><path d="M22 44 C22 20, 78 20, 78 44 C68 32, 32 32, 22 44 Z" fill="${cfg.corCabelo}"/>`;

  let barbaSvg = "";
  if (cfg.barba === "bigode") barbaSvg = `<path d="M36 62 Q50 56 64 62 Q50 65 36 62 Z" fill="${cfg.corCabelo}"/>`;
  else if (cfg.barba === "cavanhaque") barbaSvg = `<path d="M36 62 Q50 56 64 62 Q50 65 36 62 Z" fill="${cfg.corCabelo}"/><path d="M42 74 Q50 86 58 74 Z" fill="${cfg.corCabelo}"/>`;
  else if (cfg.barba === "cheia") barbaSvg = `<path d="M24 58 C24 88, 76 88, 76 58 C68 72, 32 72, 24 58 Z" fill="${cfg.corCabelo}" opacity="0.9"/>`;

  let acessorioSvg = "";
  if (cfg.acessorio === "oculos") acessorioSvg = `<circle cx="38" cy="50" r="9" fill="none" stroke="#111" stroke-width="2.5"/><circle cx="62" cy="50" r="9" fill="none" stroke="#111" stroke-width="2.5"/><line x1="47" y1="50" x2="53" y2="50" stroke="#111" stroke-width="2.5"/>`;
  else if (cfg.acessorio === "escuro") acessorioSvg = `<rect x="28" y="43" width="19" height="12" rx="3" fill="#111"/><rect x="53" y="43" width="19" height="12" rx="3" fill="#111"/><line x1="47" y1="48" x2="53" y2="48" stroke="#111" stroke-width="3"/>`;
  else if (cfg.acessorio === "bone") acessorioSvg = `<path d="M20 38 C20 14, 80 14, 80 38 Z" fill="#d32f2f"/><rect x="18" y="34" width="64" height="6" rx="3" fill="#b71c1c"/>`;
  else if (cfg.acessorio === "bandana") acessorioSvg = `<rect x="21" y="30" width="58" height="8" rx="2" fill="#f5c518"/>`;

  return `<svg viewBox="0 0 100 100"><rect x="40" y="72" width="20" height="28" fill="${cfg.pele}"/><path d="M18 100 C20 82, 80 82, 82 100 Z" fill="#2c3e50"/><circle cx="22" cy="54" r="7" fill="${cfg.pele}"/><circle cx="78" cy="54" r="7" fill="${cfg.pele}"/><ellipse cx="50" cy="52" rx="28" ry="30" fill="${cfg.pele}"/>${cabeloSvg}${barbaSvg}${olhosSvg}${bocaSvg}${acessorioSvg}</svg>`;
}

function atualizarAvataresNaTela() {
  const svg = gerarSvgAvatar(avatarJogador);
  avatarTopoEl.innerHTML = svg;
  avatarPreviewEl.innerHTML = svg;
  avatarJogadorJogoEl.innerHTML = svg;
}

function montarControlesPerfil() {
  const renderCores = (id, lista, chave) => {
    const el = document.getElementById(id);
    el.innerHTML = "";
    lista.forEach((item) => {
      const hex = typeof item === "string" ? item : item.hex;
      const b = document.createElement("button");
      b.className = `btn-cor ${avatarJogador[chave] === hex ? "selecionado" : ""}`;
      b.style.background = hex;
      b.addEventListener("click", () => {
        avatarJogador[chave] = hex;
        atualizarAvataresNaTela();
        montarControlesPerfil();
      });
      el.appendChild(b);
    });
  };
  const renderBotoes = (id, lista, chave) => {
    const el = document.getElementById(id);
    el.innerHTML = "";
    lista.forEach((item) => {
      const b = document.createElement("button");
      b.className = `btn-opcao ${avatarJogador[chave] === item.id ? "selecionado" : ""}`;
      b.textContent = item.nome;
      b.addEventListener("click", () => {
        avatarJogador[chave] = item.id;
        atualizarAvataresNaTela();
        montarControlesPerfil();
      });
      el.appendChild(b);
    });
  };
  renderCores("opcoes-pele", TONS_PELE, "pele");
  renderBotoes("opcoes-olhos", ESTILOS_OLHOS, "olhos");
  renderBotoes("opcoes-expressao", ESTILOS_EXPRESSAO, "expressao");
  renderBotoes("opcoes-cabelo", ESTILOS_CABELO, "cabelo");
  renderCores("opcoes-cor-cabelo", CORES_CABELO, "corCabelo");
  renderBotoes("opcoes-barba", ESTILOS_BARBA, "barba");
  renderBotoes("opcoes-acessorio", ESTILOS_ACESSORIO, "acessorio");
}

function mostrarTela(tela) {
  telaLobby.classList.remove("ativa");
  telaMesas.classList.remove("ativa");
  telaPerfil.classList.remove("ativa");
  telaJogo.classList.remove("ativa");
  tela.classList.add("ativa");
  if (tela === telaMesas && typeof renderizarRankingsDoCache === "function") {
    renderizarRankingsDoCache();
  }
}

function abrirPerfil() {
  renderizarVitoriasContra();
  montarControlesPerfil();
  atualizarAvataresNaTela();
  mostrarTela(telaPerfil);
}

// --- ANIMAÇÕES: GRITOS, PONTOS E EMBARALHAMENTO ---
function mostrarAnimacaoEmbaralhar() {
  if (!animEmbaralharEl) return;
  animEmbaralharEl.classList.remove("escondido");
  void animEmbaralharEl.offsetWidth;
  setTimeout(() => {
    animEmbaralharEl.classList.add("escondido");
  }, 1100);
}

function mostrarAnimacaoGrito(tipo, subtexto) {
  const textos = {
    3: "🔥 TRUCO! 🔥",
    6: "⚡ SEEEIS! ⚡",
    9: "💥 NOVEEE! 💥",
    12: "👑 DOOOZEEE! 👑",
    11: "⚠️ MÃO DE 11! ⚠️",
    ferro: "⚔️ MÃO DE FERRO! ⚔️",
  };
  overlayGrito.className = `overlay-grito grito-${tipo}`;
  textoGrito.textContent = textos[tipo] || `${tipo}!`;
  subtextoGrito.textContent = subtexto || "";
  telaJogo.classList.remove("tremer-tela");
  void telaJogo.offsetWidth;
  telaJogo.classList.add("tremer-tela");
  setTimeout(() => overlayGrito.classList.add("escondido"), 1250);
}

function mostrarAnimacaoPonto(ganhamos, valor, motivo = "") {
  overlayGrito.className = `overlay-grito ${ganhamos ? "grito-ponto-nos" : "grito-ponto-eles"}`;
  textoGrito.textContent = ganhamos
    ? `+${valor} PT${valor > 1 ? "S" : ""} NÓS!`
    : `+${valor} PT${valor > 1 ? "S" : ""} ELES!`;
  subtextoGrito.textContent = motivo || (ganhamos ? "Boa! Ponto da sua dupla!" : "Ponto do adversário");
  setTimeout(() => overlayGrito.classList.add("escondido"), 1700);
}

// --- LOGIN / PERFIL / MESAS (INTEGRADO AO FIREBASE) ---
abaLogin.addEventListener("click", () => {
  modoAtual = "login";
  abaLogin.classList.add("ativa");
  abaCadastro.classList.remove("ativa");
  inputConfirmar.classList.add("escondido");
  btnAuth.textContent = "Entrar";
  msgAuth.textContent = "";
});

abaCadastro.addEventListener("click", () => {
  modoAtual = "cadastro";
  abaCadastro.classList.add("ativa");
  abaLogin.classList.remove("ativa");
  inputConfirmar.classList.remove("escondido");
  btnAuth.textContent = "Cadastrar";
  msgAuth.textContent = "";
});

btnAuth.addEventListener("click", () => {
  const usuario = inputUsuario.value.trim().toLowerCase();
  const senha = inputSenha.value.trim();
  const confirmar = inputConfirmar.value.trim();
  msgAuth.style.color = "#ff8a80";

  if (!usuario || !senha) {
    msgAuth.textContent = "Preencha usuário e senha.";
    return;
  }

  // Bloqueia caracteres que o Firebase não aceita em nomes de chave
  if (/[.#$\[\]\/]/.test(usuario)) {
    msgAuth.textContent = "Não use . # $ [ ] ou / no nome de usuário.";
    return;
  }

  const refUsuario = db.ref(`usuarios/${usuario}`);
  btnAuth.disabled = true;
  msgAuth.style.color = "#f5c518";
  msgAuth.textContent = "Conectando...";

  refUsuario.once("value").then((snapshot) => {
    const conta = snapshot.val();
    msgAuth.style.color = "#ff8a80";

    if (modoAtual === "cadastro") {
      if (senha.length < 4) {
        msgAuth.textContent = "A senha precisa ter pelo menos 4 caracteres.";
        return;
      }
      if (senha !== confirmar) {
        msgAuth.textContent = "As senhas não coincidem.";
        return;
      }
      if (conta) {
        msgAuth.textContent = "Esse nome de usuário já existe!";
        return;
      }

      return refUsuario.set({ senha, avatar: { ...avatarPadrao } }).then(() => {
        msgAuth.style.color = "#69f0ae";
        msgAuth.textContent = "Conta criada! Agora faça login.";
        abaLogin.click();
        inputUsuario.value = usuario;
        inputSenha.value = "";
        inputConfirmar.value = "";
      });
    } else {
      if (!conta || conta.senha !== senha) {
        msgAuth.textContent = "Usuário ou senha incorretos.";
        return;
      }

      usuarioAtual = usuario;
      avatarJogador = conta.avatar
        ? { ...avatarPadrao, ...conta.avatar }
        : { ...avatarPadrao };
      localStorage.setItem("truco_usuario_logado", usuario);
      nomeJogadorTopo.textContent = usuario;
      nomeJogadorJogo.textContent = usuario;
      atualizarAvataresNaTela();
      mostrarTela(telaMesas);
    }
  }).catch(() => {
    msgAuth.style.color = "#ff8a80";
    msgAuth.textContent = "Erro ao conectar no servidor. Tente novamente.";
  }).finally(() => {
    btnAuth.disabled = false;
  });
});

btnPerfilTopo.addEventListener("click", abrirPerfil);
btnAbrirPerfil.addEventListener("click", abrirPerfil);
btnVoltarPerfil.addEventListener("click", () => mostrarTela(telaMesas));

btnSalvarPerfil.addEventListener("click", () => {
  if (!usuarioAtual) return;
  db.ref(`usuarios/${usuarioAtual}/avatar`).set({ ...avatarJogador }).then(() => {
    atualizarAvataresNaTela();
    mostrarTela(telaMesas);
  });
});

cardsMesa.forEach((card) => {
  card.addEventListener("click", () => {
    mesaAtualId = card.getAttribute("data-mesa");
    const maxJogadores = Number(card.getAttribute("data-max"));
    mesaSempreEscuro = card.getAttribute("data-escuro") === "true";
    modoPartidaAtual = maxJogadores === 2 ? "x1" : "duplas";

    const labelModo = modoPartidaAtual === "x1" ? "1x1" : "2x2";
    numeroMesaAtiva.textContent = `${mesaAtualId} (${labelModo}${mesaSempreEscuro ? " • ESCURO" : ""})`;
    nomeAdversarioJogo.textContent = "Aguardando...";

    pontosNos = 0;
    pontosEles = 0;
    atualizarPlacar();
    atualizarAvataresNaTela();
    mostrarTela(telaJogo);

    prepararMesaAguardando(maxJogadores);
    entrarNaMesaOnline(mesaAtualId, maxJogadores);
  });
});

btnVoltarMesas.addEventListener("click", () => { sairDaMesaOnline(); mostrarTela(telaMesas); });
btnSair.addEventListener("click", () => {
  sairDaMesaOnline();
  localStorage.removeItem("truco_usuario_logado");
  inputSenha.value = "";
  mostrarTela(telaLobby);
});

// --- ELEMENTOS DO JOGO ---
const viraSlot = document.getElementById("vira");
const badgeManilha = document.getElementById("badge-manilha");
const badgeModoMao = document.getElementById("badge-modo-mao");
const cartaMesaSlot = document.getElementById("carta-mesa");
const cartaMesaAdvSlot = document.getElementById("carta-mesa-adversario");
const minhasCartasEl = document.getElementById("minhas-cartas");
const cartasAdvEl = document.getElementById("cartas-adversario");
const msgRodadaEl = document.getElementById("msg-rodada");
const pontosNosEl = document.getElementById("pontos-nos");
const pontosElesEl = document.getElementById("pontos-eles");
const valorMaoEl = document.getElementById("valor-mao");

const btnTruco = document.getElementById("btn-truco");
const btnTrocarLetras = document.getElementById("btn-trocar-letras");
const btnEsconder = document.getElementById("btn-esconder");
const btnCorrer = document.getElementById("btn-correr");

const painelResposta = document.getElementById("painel-resposta-truco");
const painelMao11El = document.getElementById("painel-mao-11");
if (painelMao11El) {
  const botoesMao11 = painelMao11El.querySelectorAll("button");

  // 1º botão = Aceitar (jogar valendo 3) | 2º botão = Correr (adversário ganha 1)
  const btnAceitar = document.getElementById("btn-aceitar-mao11") || document.getElementById("btn-aceitar-11") || botoesMao11[0];
  const btnCorrer11 = document.getElementById("btn-correr-mao11") || document.getElementById("btn-correr-11") || botoesMao11[1];

  if (btnAceitar) {
    btnAceitar.addEventListener("click", () => {
      if (!estadoOnline || estadoOnline.status !== "mao11" || estadoOnline.timeMao11 !== meuTime()) return;
      const quemComeca = estadoOnline.peInicial || "j1";
      refMesaAtual.child("jogo").update({
        status: "jogando",
        valorMao: 3,
        turno: quemComeca,
        mensagem: `Mão de 11 aceita! Valendo 3 pontos! Vez de ${mesaDadosCache[quemComeca]?.nome || quemComeca}!`,
      });
    });
  }

  if (btnCorrer11) {
    btnCorrer11.addEventListener("click", () => {
      if (!estadoOnline || estadoOnline.status !== "mao11" || estadoOnline.timeMao11 !== meuTime()) return;
      encerrarMaoOnline(timeAdversario(), estadoOnline.idMao, "Correu da Mão de 11!");
    });
  }
}
const painelFimJogo = document.getElementById("painel-fim-jogo");
const btnRevanche = document.getElementById("btn-revanche");
const btnIrMenu = document.getElementById("btn-ir-menu");

const bolinhas = [
  document.getElementById("rodada-1"),
  document.getElementById("rodada-2"),
  document.getElementById("rodada-3"),
];

const VALORES = ["4", "5", "6", "7", "Q", "J", "K", "A", "2", "3"];
const NAIPES = [
  { simbolo: "♦", cor: "vermelha", peso: 1 },
  { simbolo: "♠", cor: "preta", peso: 2 },
  { simbolo: "♥", cor: "vermelha", peso: 3 },
  { simbolo: "♣", cor: "preta", peso: 4 },
];
const ESCALA_TRUCO = [1, 3, 6, 9, 12];
const NOMES_APOSTAS = { 3: "TRUCO!", 6: "SEIS!", 9: "NOVE!", 12: "DOZE!" };

let pontosNos = 0;
let pontosEles = 0;
let valorMao = 1;
let resultadosRodadas = [];

function atualizarPlacar() {
  pontosNosEl.textContent = pontosNos;
  pontosElesEl.textContent = pontosEles;
  valorMaoEl.textContent = valorMao;
}

function atualizarBolinhas() {
  bolinhas.forEach((b, i) => {
    b.className = "bolinha";
    if (resultadosRodadas[i] === "nos") b.classList.add("vitoria-nos");
    if (resultadosRodadas[i] === "eles") b.classList.add("vitoria-eles");
    if (resultadosRodadas[i] === "empate") b.classList.add("empate");
  });
}

function prepararMesaAguardando(maxJogadores) {
  cartaMesaSlot.innerHTML = "";
  cartaMesaAdvSlot.innerHTML = "";
  cartaMesaEsquerdaSlot.innerHTML = "";
  cartaMesaDireitaSlot.innerHTML = "";
  minhasCartasEl.innerHTML = "";
  cartasAdvEl.innerHTML = "";
  cartasEsquerdaEl.innerHTML = "";
  cartasDireitaEl.innerHTML = "";
  viraSlot.innerHTML = "";
  badgeManilha.textContent = "";
  painelResposta.classList.add("escondido");
  painelMao11.classList.add("escondido");
  painelFimJogo.classList.add("escondido");
  btnTrocarLetras.classList.add("escondido");
  btnTruco.disabled = true;
  btnEsconder.disabled = true;
  btnCorrer.disabled = true;

  const eh2x2 = maxJogadores === 4;
  areaEsquerdaEl.classList.toggle("escondido", !eh2x2);
  areaDireitaEl.classList.toggle("escondido", !eh2x2);
  cartaMesaEsquerdaSlot.classList.toggle("escondido", !eh2x2);
  cartaMesaDireitaSlot.classList.toggle("escondido", !eh2x2);

  if (mesaSempreEscuro) {
    badgeModoMao.textContent = "MODO ESCURO";
    badgeModoMao.className = "badge-modo-mao ferro";
  } else {
    badgeModoMao.classList.add("escondido");
  }

  msgRodadaEl.textContent = "Aguardando jogadores...";
}

btnIrMenu.addEventListener("click", () => {
  painelFimJogo.classList.add("escondido");
  sairDaMesaOnline();
  mostrarTela(telaMesas);
});

// =========================================================
// MULTIPLAYER ONLINE COMPLETO (1x1 E 2x2 COM 4 JOGADORES)
// =========================================================
const firebaseConfig = {
  databaseURL: "https://truco-977ae-default-rtdb.firebaseio.com/"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let refMesaAtual = null;
let meuSlot = null; // "j1", "j2", "j3", "j4"
let maxJogadoresMesa = 2;
let mesaDadosCache = {};
let estadoOnline = null;
let ocultarCarta = false;
let enviandoJogada = false;
let ultimoGritoVisto = 0;
let ultimoAvisoPontoVisto = 0;
let ultimaMaoEmbaralhada = 0;
let cacheRankingsOnline = { x1: {}, duplas: {}, escuro: {}, contra: {} };

// Time: j1 e j3 = "nos" | j2 e j4 = "eles"
function timeDoSlot(slot) {
  return slot === "j1" || slot === "j3" ? "nos" : "eles";
}

function meuTime() {
  return timeDoSlot(meuSlot);
}

function timeAdversario() {
  return meuTime() === "nos" ? "eles" : "nos";
}

function ordemSlotsMesa() {
  return maxJogadoresMesa === 4 ? ["j1", "j2", "j3", "j4"] : ["j1", "j2"];
}

function proximoSlot(slotAtual) {
  const ordem = ordemSlotsMesa();
  const idx = ordem.indexOf(slotAtual);
  return ordem[(idx + 1) % ordem.length];
}

function obterMapaPosicoes() {
  if (maxJogadoresMesa === 2) {
    return {
      baixo: meuSlot,
      topo: meuSlot === "j1" ? "j2" : "j1",
      esquerda: null,
      direita: null,
    };
  }
  const ordem = ["j1", "j2", "j3", "j4"];
  const i = ordem.indexOf(meuSlot);
  return {
    baixo: ordem[i],
    esquerda: ordem[(i + 1) % 4],
    topo: ordem[(i + 2) % 4],
    direita: ordem[(i + 3) % 4],
  };
}

// --- RANKING ONLINE E CONFRONTOS (FIREBASE) ---
function registrarVitoriaOnline(nomeVencedor, modo, isEscuro, adversarios = []) {
  if (!nomeVencedor) return;
  db.ref(`stats/${modo}/${nomeVencedor}`).transaction((atual) => (atual || 0) + 1);
  if (isEscuro) {
    db.ref(`stats/escuro/${nomeVencedor}`).transaction((atual) => (atual || 0) + 1);
  }
  adversarios.forEach((adv) => {
    if (adv && adv !== nomeVencedor) {
      db.ref(`stats/contra/${nomeVencedor}/${adv}`).transaction((atual) => (atual || 0) + 1);
    }
  });
}

function renderizarRankingsDoCache() {
  const stats = cacheRankingsOnline || { x1: {}, duplas: {}, escuro: {} };
  const preencher = (el, mapa) => {
    const ordenado = Object.entries(mapa || {}).sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 5);
    el.innerHTML = "";
    if (ordenado.length === 0) {
      el.innerHTML = `<div class="ranking-vazio">Nenhuma vitória registrada ainda.</div>`;
      return;
    }
    ordenado.forEach(([nome, vitorias], idx) => {
      const linha = document.createElement("div");
      linha.className = `linha-ranking ${idx === 0 ? "top1" : ""}`;
      linha.innerHTML = `<span><span class="ranking-pos">${idx + 1}º</span>${nome}</span><span class="ranking-vitorias">${vitorias} ${Number(vitorias) === 1 ? "vitória" : "vitórias"}</span>`;
      el.appendChild(linha);
    });
  };
  preencher(listaRankingX1, stats.x1);
  preencher(listaRankingDuplas, stats.duplas);
  preencher(listaRankingEscuro, stats.escuro);
}

db.ref("stats").on("value", (snapshot) => {
  cacheRankingsOnline = snapshot.val() || { x1: {}, duplas: {}, escuro: {}, contra: {} };
  renderizarRankingsDoCache();
  if (telaPerfil.classList.contains("ativa")) {
    renderizarVitoriasContra();
  }
});

// --- BARALHO E CARTAS ---
function criarBaralho() {
  const baralho = [];
  VALORES.forEach((valor, idx) => {
    NAIPES.forEach((naipe) => {
      baralho.push({ valor, naipe: naipe.simbolo, cor: naipe.cor, pesoNaipe: naipe.peso, idxValor: idx });
    });
  });
  for (let i = baralho.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
  }
  return baralho;
}

function obterIdxManilha(vira) {
  return (vira.idxValor + 1) % VALORES.length;
}

function forcaCarta(carta, idxManilha) {
  if (!carta || carta.oculta) return -1;
  if (carta.idxValor === idxManilha) return 100 + carta.pesoNaipe;
  return carta.idxValor;
}

function criarHtmlCarta(carta, pequena = false, isManilha = false) {
  if (!carta) return "";
  if (carta.oculta) {
    return `<div class="carta-escondida-mesa ${mesaSempreEscuro ? "ferro" : ""}">${mesaSempreEscuro ? "ESCURO" : "VIRADA"}</div>`;
  }
  return `
    <div class="carta ${carta.cor} ${pequena ? "pequena" : ""} ${isManilha ? "manilha" : ""}">
      <div class="carta-canto"><span>${carta.valor}</span><span>${carta.naipe}</span></div>
      <div class="carta-centro">${carta.naipe}</div>
      <div class="carta-canto baixo"><span>${carta.valor}</span><span>${carta.naipe}</span></div>
    </div>
  `;
}

// --- ENTRAR NA MESA ---
function entrarNaMesaOnline(mesaId, maxJogadores) {
  if (refMesaAtual) refMesaAtual.off();
  maxJogadoresMesa = maxJogadores;
  refMesaAtual = db.ref(`mesas/mesa_${mesaId}`);
  const slots = ordemSlotsMesa();

  refMesaAtual.once("value").then((snapshot) => {
    const dados = snapshot.val() || {};
    meuSlot = slots.find((s) => dados[s] && dados[s].nome === usuarioAtual);
    if (!meuSlot) meuSlot = slots.find((s) => !dados[s]);

    if (!meuSlot) {
      msgRodadaEl.textContent = "Esta mesa já está cheia!";
      return;
    }

    refMesaAtual.child(meuSlot).set({ nome: usuarioAtual, avatar: avatarJogador, pronto: true });
    refMesaAtual.child(meuSlot).onDisconnect().remove();
    escutarMesaOnline();
  });
}

function iniciarNovaMaoOnline(placarNos = 0, placarEles = 0, quemComeca = "j1") {
  const baralho = criarBaralho();
  const vira = baralho.pop();
  const maos = {};
  ordemSlotsMesa().forEach((s) => {
    maos[s] = [baralho.pop(), baralho.pop(), baralho.pop()];
  });

  // Detecta Mão de 11 e Mão de Ferro (11x11)
  let modoEspecial = "normal";
  let timeMao11 = null;
  let gritoInicial = null;
  let statusInicial = "jogando";

  if (placarNos === 11 && placarEles === 11) {
    modoEspecial = "ferro";
    gritoInicial = { id: Date.now(), valor: "ferro", texto: "11 x 11! Cartas no escuro!" };
  } else if (placarNos === 11 || placarEles === 11) {
    modoEspecial = "mao11";
    timeMao11 = placarNos === 11 ? "nos" : "eles";
    statusInicial = "mao11";
    gritoInicial = { id: Date.now(), valor: 11, texto: `Mão de 11 para ${timeMao11 === "nos" ? "NÓS" : "ELES"}!` };
  }

  refMesaAtual.child("jogo").set({
    idMao: Date.now(),
    status: statusInicial,
    modoEspecial,
    timeMao11,
    maoEncerrada: false,
    avisoPonto: null,
    vira,
    maos,
    mesa: {},
    turno: statusInicial === "mao11" ? null : quemComeca,
    peInicial: quemComeca,
    primeiroDaRodada: quemComeca,
    valorMao: modoEspecial === "mao11" ? 1 : 1,
    pontos: { nos: placarNos, eles: placarEles },
    resultados: [],
    pedidoTruco: null,
    mensagem:
      modoEspecial === "ferro"
        ? "MÃO DE FERRO! Todas as cartas no escuro!"
        : modoEspecial === "mao11"
        ? `Aguardando decisão da Mão de 11...`
        : `Vez de ${mesaDadosCache[quemComeca]?.nome || quemComeca}!`,
    grito: gritoInicial,
    rankingSalvo: false,
  });
}

function escutarMesaOnline() {
  const listaJogadoresEl = document.getElementById("lista-jogadores-mesa");

  refMesaAtual.on("value", (snapshot) => {
    const mesa = snapshot.val();
    if (!mesa) return;
    mesaDadosCache = mesa;

    const slots = ordemSlotsMesa();
    const presentes = slots.filter((s) => mesa[s] && mesa[s].nome);
    const pos = obterMapaPosicoes();

    if (maxJogadoresMesa === 4 && listaJogadoresEl) {
      listaJogadoresEl.classList.remove("escondido");
      listaJogadoresEl.innerHTML = "";
      slots.forEach((slot) => {
        const j = mesa[slot];
        const ehNos = timeDoSlot(slot) === "nos";
        const chip = document.createElement("div");
        chip.className = `chip-jogador-mesa ${ehNos ? "time-nos" : "time-eles"}`;
        chip.innerHTML = `<div class="avatar-circulo mini">${j?.avatar ? gerarSvgAvatar(j.avatar) : ""}</div><span>${j?.nome || "Vazio"} <small>(${ehNos ? "NÓS" : "ELES"})</small></span>`;
        listaJogadoresEl.appendChild(chip);
      });
    } else if (listaJogadoresEl) {
      listaJogadoresEl.classList.add("escondido");
    }

    const jTopo = mesa[pos.topo];
    nomeAdversarioJogo.textContent = jTopo?.nome || "Aguardando...";
    avatarAdversarioJogoEl.innerHTML = jTopo?.avatar ? gerarSvgAvatar(jTopo.avatar) : "";

    if (maxJogadoresMesa === 4) {
      const jEsq = mesa[pos.esquerda];
      const jDir = mesa[pos.direita];
      nomeEsquerdaEl.textContent = jEsq?.nome || "Vazio";
      avatarEsquerdaEl.innerHTML = jEsq?.avatar ? gerarSvgAvatar(jEsq.avatar) : "";
      nomeDireitaEl.textContent = jDir?.nome || "Vazio";
      avatarDireitaEl.innerHTML = jDir?.avatar ? gerarSvgAvatar(jDir.avatar) : "";
    }

    if (presentes.length < maxJogadoresMesa) {
      msgRodadaEl.textContent = `Aguardando jogadores... (${presentes.length}/${maxJogadoresMesa})`;
      return;
    }

    // Só inicia uma partida do zero (0x0) se ainda não existir jogo ou se estiver "aguardando"
    if (meuSlot === "j1" && (!mesa.jogo || mesa.jogo.status === "aguardando")) {
      iniciarNovaMaoOnline(0, 0, "j1");
    }

    if (mesa.jogo) {
      estadoOnline = mesa.jogo;
      renderizarJogoOnline(mesa.jogo, pos);
    }
  });
}
function renderizarJogoOnline(jogo, pos) {
  if (!jogo || !jogo.vira) return;

  // Dispara embaralhamento no PC e no celular toda vez que uma mão nova começa
  if (jogo.idMao && jogo.idMao !== ultimaMaoEmbaralhada && (jogo.status === "jogando" || jogo.status === "mao11")) {
    ultimaMaoEmbaralhada = jogo.idMao;
    mostrarAnimacaoEmbaralhar();
  }

  const idxManilha = obterIdxManilha(jogo.vira);
  const valorManilha = VALORES[idxManilha];
  const mTime = meuTime();
  const aTime = timeAdversario();

  pontosNos = jogo.pontos ? jogo.pontos[mTime] || 0 : 0;
  pontosEles = jogo.pontos ? jogo.pontos[aTime] || 0 : 0;
  valorMao = jogo.valorMao || 1;
  atualizarPlacar();

  const res = jogo.resultados || [];
  resultadosRodadas = res.map((r) => (r === "empate" ? "empate" : r === mTime ? "nos" : "eles"));
  atualizarBolinhas();

  viraSlot.innerHTML = criarHtmlCarta(jogo.vira, true, false);
  badgeManilha.textContent = `MANILHA: ${valorManilha}`;

  // Badge da Mão de 11 / Mão de Ferro / Modo Escuro
  if (jogo.modoEspecial === "ferro") {
    badgeModoMao.textContent = "MÃO DE FERRO";
    badgeModoMao.className = "badge-modo-mao ferro";
  } else if (jogo.modoEspecial === "mao11") {
    badgeModoMao.textContent = "MÃO DE 11";
    badgeModoMao.className = "badge-modo-mao";
  } else if (mesaSempreEscuro) {
    badgeModoMao.textContent = "MODO ESCURO";
    badgeModoMao.className = "badge-modo-mao ferro";
  } else {
    badgeModoMao.classList.add("escondido");
  }

  document.querySelector(".area-jogador .avatar-tag")?.classList.toggle("vez-ativa", jogo.turno === pos.baixo);
  document.querySelector(".area-topo-mesa .avatar-tag")?.classList.toggle("vez-ativa", jogo.turno === pos.topo);
  areaEsquerdaEl.querySelector(".avatar-tag")?.classList.toggle("vez-ativa", jogo.turno === pos.esquerda);
  areaDireitaEl.querySelector(".avatar-tag")?.classList.toggle("vez-ativa", jogo.turno === pos.direita);

  const cartasMesa = jogo.mesa || {};
  const renderSlotMesa = (el, slot) => {
    const c = slot ? cartasMesa[slot] : null;
    el.innerHTML = c ? criarHtmlCarta(c, false, !c.oculta && c.idxValor === idxManilha) : "";
  };
  renderSlotMesa(cartaMesaSlot, pos.baixo);
  renderSlotMesa(cartaMesaAdvSlot, pos.topo);
  if (maxJogadoresMesa === 4) {
    renderSlotMesa(cartaMesaEsquerdaSlot, pos.esquerda);
    renderSlotMesa(cartaMesaDireitaSlot, pos.direita);
  }

  const maos = jogo.maos || {};
  const minhaMao = maos[meuSlot] || [];
  minhasCartasEl.innerHTML = "";
  const ehMinhaVez = jogo.status === "jogando" && jogo.turno === meuSlot && !jogo.pedidoTruco;
  const cartaNoEscuro = mesaSempreEscuro || jogo.modoEspecial === "ferro";

  minhaMao.forEach((carta, idx) => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = cartaNoEscuro
      ? `<div class="carta-escondida-mesa ferro">ESCURO</div>`
      : criarHtmlCarta(carta, false, carta.idxValor === idxManilha);
    const el = wrapper.firstElementChild;
    if (ehMinhaVez) el.addEventListener("click", () => jogarCartaOnline(idx));
    minhasCartasEl.appendChild(el);
  });

  const maoTopo = maos[pos.topo] || [];
  cartasAdvEl.innerHTML = maoTopo.map(() => `<div class="carta-verso"></div>`).join("");
  if (maxJogadoresMesa === 4) {
    const maoEsq = maos[pos.esquerda] || [];
    const maoDir = maos[pos.direita] || [];
    cartasEsquerdaEl.innerHTML = maoEsq.map(() => `<div class="carta-verso-lateral"></div>`).join("");
    cartasDireitaEl.innerHTML = maoDir.map(() => `<div class="carta-verso-lateral"></div>`).join("");
  }

  // Bloqueia Truco na Mão de 11 e na Mão de Ferro
  const bloqueadoTruco = jogo.modoEspecial === "mao11" || jogo.modoEspecial === "ferro";
  btnTruco.disabled = !ehMinhaVez || valorMao >= 12 || bloqueadoTruco;
  btnEsconder.disabled = !ehMinhaVez || cartaNoEscuro;
  btnCorrer.disabled = !ehMinhaVez || jogo.status === "mao11";
  const proxValor = ESCALA_TRUCO[ESCALA_TRUCO.indexOf(valorMao) + 1];
  btnTruco.textContent = proxValor ? NOMES_APOSTAS[proxValor] : "MÁXIMO";

  // Regra de trocar as letras: mostra o botão se todas as 3 cartas da mão forem letras (Q, J, K, A)
  const temTresLetras =
    minhaMao.length === 3 &&
    !cartaNoEscuro &&
    minhaMao.every((c) => ["Q", "J", "K", "A"].includes(c.valor));

  if (btnTrocarLetras) {
    const podeTrocar = ehMinhaVez && temTresLetras && jogo.status === "jogando" && !(jogo.resultados && jogo.resultados.length > 0);
    btnTrocarLetras.classList.toggle("escondido", !podeTrocar);
    btnTrocarLetras.disabled = !podeTrocar;
  }

  // Painel de pedido de Truco
  if (jogo.pedidoTruco) {
    const p = jogo.pedidoTruco;
    const pediDoMeuTime = timeDoSlot(p.de) === mTime;
    if (pediDoMeuTime) {
      msgRodadaEl.textContent = "Aguardando adversário responder ao pedido...";
      painelResposta.classList.add("escondido");
    } else {
      const nomePediu = mesaDadosCache[p.de]?.nome || "Adversário";
      document.getElementById("texto-pedido-truco").textContent = `${nomePediu} pediu ${NOMES_APOSTAS[p.para]}`;
      const btnAumentar = document.getElementById("btn-aumentar-truco");
      const prox = ESCALA_TRUCO[ESCALA_TRUCO.indexOf(p.para) + 1];
      if (prox) {
        btnAumentar.classList.remove("escondido");
        btnAumentar.textContent = `Pedir ${prox}`;
      } else {
        btnAumentar.classList.add("escondido");
      }
      painelResposta.classList.remove("escondido");
    }
  } else {
    painelResposta.classList.add("escondido");
    const nomeVez = mesaDadosCache[jogo.turno]?.nome || "";
    msgRodadaEl.textContent = ehMinhaVez
      ? "Sua vez de jogar!"
      : nomeVez
      ? `Vez de ${nomeVez}...`
      : (jogo.mensagem || "Aguardando...");
  }

  // Painel de decisão da Mão de 11
  if (jogo.status === "mao11") {
    if (jogo.timeMao11 === mTime) {
      painelMao11.classList.remove("escondido");
      msgRodadaEl.textContent = "MÃO DE 11! Você aceita jogar valendo 3 pontos?";
    } else {
      painelMao11.classList.add("escondido");
      msgRodadaEl.textContent = "Aguardando o adversário decidir a Mão de 11...";
    }
  } else {
    painelMao11.classList.add("escondido");
  }

  if (jogo.grito && jogo.grito.id !== ultimoGritoVisto) {
    ultimoGritoVisto = jogo.grito.id;
    mostrarAnimacaoGrito(jogo.grito.valor, jogo.grito.texto);
  }

  if (jogo.avisoPonto && jogo.avisoPonto.id !== ultimoAvisoPontoVisto) {
    ultimoAvisoPontoVisto = jogo.avisoPonto.id;
    const ganhamos = jogo.avisoPonto.time === mTime;
    mostrarAnimacaoPonto(ganhamos, jogo.avisoPonto.valor, jogo.avisoPonto.motivo);
  }

  if (jogo.status === "fim") {
    const venci = jogo.vencedorTime === mTime;
    document.getElementById("titulo-fim-jogo").textContent = venci ? "🏆 Sua dupla venceu!" : "Vocês perderam!";
    document.getElementById("placar-fim-jogo").textContent = `${pontosNos} x ${pontosEles}`;
    painelFimJogo.classList.remove("escondido");
  } else {
    painelFimJogo.classList.add("escondido");
  }
}

function jogarCartaOnline(idxCarta) {
  if (!estadoOnline || estadoOnline.turno !== meuSlot || estadoOnline.status !== "jogando" || enviandoJogada) return;
  enviandoJogada = true;

  const idMaoAtual = estadoOnline.idMao;
  const mao = [...((estadoOnline.maos && estadoOnline.maos[meuSlot]) || [])];
  if (!mao[idxCarta]) {
    enviandoJogada = false;
    return;
  }

  const carta = mao.splice(idxCarta, 1)[0];
  carta.oculta = mesaSempreEscuro ? false : ocultarCarta;
  ocultarCarta = false;
  btnEsconder.classList.remove("ativo");

  const refJogo = refMesaAtual.child("jogo");

  // Salva a carta primeiro e depois confere direto no Firebase se TODOS jogaram
  const updates = {};
  updates[`maos/${meuSlot}`] = mao;
  updates[`mesa/${meuSlot}`] = carta;

  refJogo.update(updates).then(() => {
    return refJogo.once("value");
  }).then((snapshot) => {
    const jogoAtual = snapshot.val();
    if (!jogoAtual || jogoAtual.idMao !== idMaoAtual || jogoAtual.maoEncerrada) {
      enviandoJogada = false;
      return;
    }

    const slots = ordemSlotsMesa();
    const mesaReal = jogoAtual.mesa || {};
    const todosJogaram = slots.every((s) => !!mesaReal[s]);

    if (!todosJogaram) {
      const prox = proximoSlot(meuSlot);
      return refJogo.update({
        turno: prox,
        mensagem: `Vez de ${mesaDadosCache[prox]?.nome || prox}...`,
      }).finally(() => {
        enviandoJogada = false;
      });
    } else {
      // TODOS jogaram: trava o turno e espera 1.4s para todos verem a última carta na mesa
      return refJogo.update({
        turno: null,
        mensagem: "Resolvendo rodada...",
      }).then(() => {
        setTimeout(() => {
          // Busca a mesa atualizada direto do servidor para garantir que todas as cartas apareceram
          refJogo.once("value").then((snapFinal) => {
            const jFinal = snapFinal.val();
            if (jFinal && jFinal.idMao === idMaoAtual && !jFinal.maoEncerrada) {
              resolverRodadaOnline(jFinal.mesa || {}, idMaoAtual);
            }
          }).finally(() => {
            enviandoJogada = false;
          });
        }, 1400);
      });
    }
  }).catch(() => {
    enviandoJogada = false;
  });
}

function resolverRodadaOnline(mesaCompleta, idMaoAtual) {
  if (!estadoOnline || estadoOnline.idMao !== idMaoAtual || estadoOnline.maoEncerrada) return;

  const slots = ordemSlotsMesa();
  const todosJogaram = slots.every((s) => mesaCompleta && !!mesaCompleta[s]);
  if (!todosJogaram) return;

  const idxManilha = obterIdxManilha(estadoOnline.vira);

  let maiorForca = -2;
  let vencedorSlot = null;
  let empateEntreTimes = false;

  slots.forEach((s) => {
    const f = forcaCarta(mesaCompleta[s], idxManilha);
    if (f > maiorForca) {
      maiorForca = f;
      vencedorSlot = s;
      empateEntreTimes = false;
    } else if (f === maiorForca && timeDoSlot(s) !== timeDoSlot(vencedorSlot)) {
      empateEntreTimes = true;
    }
  });

  const vencedorTime = empateEntreTimes ? "empate" : timeDoSlot(vencedorSlot);
  const resultados = [...(estadoOnline.resultados || []), vencedorTime];

  const vitNos = resultados.filter((r) => r === "nos").length;
  const vitEles = resultados.filter((r) => r === "eles").length;

  let timeVencedorMao = null;
  if (vitNos >= 2) timeVencedorMao = "nos";
  else if (vitEles >= 2) timeVencedorMao = "eles";
  else if (resultados.length === 2 && resultados[0] === "empate" && vencedorTime !== "empate") timeVencedorMao = vencedorTime;
  else if (resultados.length === 2 && vencedorTime === "empate" && resultados[0] !== "empate") timeVencedorMao = resultados[0];
  else if (resultados.length === 3) {
    timeVencedorMao = vencedorTime !== "empate" ? vencedorTime : resultados[0] !== "empate" ? resultados[0] : "nos";
  }

  if (timeVencedorMao) {
    encerrarMaoOnline(timeVencedorMao, idMaoAtual);
  } else {
    const proxTurno = empateEntreTimes ? estadoOnline.primeiroDaRodada : vencedorSlot;
    refMesaAtual.child("jogo").update({
      mesa: {},
      resultados,
      turno: proxTurno,
      primeiroDaRodada: proxTurno,
      mensagem: `Vez de ${mesaDadosCache[proxTurno]?.nome || proxTurno}!`,
    });
  }
}

function encerrarMaoOnline(timeVencedor, idMaoAtual = null, motivo = "") {
  if (!refMesaAtual || !estadoOnline) return;
  const targetIdMao = idMaoAtual || estadoOnline.idMao;
  const refJogo = refMesaAtual.child("jogo");

  // TRANSACTION: garante que APENAS 1 navegador consiga somar o ponto desta mão
  refJogo.transaction((jogo) => {
    if (!jogo) return jogo;
    if (jogo.idMao !== targetIdMao) return;
    if (jogo.maoEncerrada) return;

    const valor = Number(jogo.valorMao) || 1;
    const pts = {
      nos: Number(jogo.pontos?.nos) || 0,
      eles: Number(jogo.pontos?.eles) || 0,
    };
    pts[timeVencedor] = Math.min(12, pts[timeVencedor] + valor);

    jogo.maoEncerrada = true;
    jogo.pontos = pts;
    jogo.turno = null;
    jogo.pedidoTruco = null;
    jogo.avisoPonto = {
      id: Date.now(),
      time: timeVencedor,
      valor,
      motivo,
    };

    if (pts[timeVencedor] >= 12) {
      jogo.status = "fim";
      jogo.vencedorTime = timeVencedor;
      jogo.mensagem = "Fim de Jogo!";
    } else {
      jogo.status = "pausa";
      jogo.mensagem = `+${valor} ponto(s) para ${timeVencedor === "nos" ? "NÓS" : "ELES"}!`;
    }
    return jogo;
  }, (error, committed, snapshot) => {
    if (error || !committed) return;
    const jogoAtualizado = snapshot.val();
    if (!jogoAtualizado) return;

    if (jogoAtualizado.status === "fim") {
      if (!jogoAtualizado.rankingSalvo) {
        const slots = ordemSlotsMesa();
        const adversarios = slots
          .filter((s) => timeDoSlot(s) !== timeVencedor && mesaDadosCache[s]?.nome)
          .map((s) => mesaDadosCache[s].nome);

        slots.forEach((s) => {
          if (timeDoSlot(s) === timeVencedor && mesaDadosCache[s]?.nome) {
            registrarVitoriaOnline(mesaDadosCache[s].nome, modoPartidaAtual, mesaSempreEscuro, adversarios);
          }
        });
        refJogo.update({ rankingSalvo: true });
      }
    } else {
      // Sequência fixa de quem começa a próxima mão (j1 -> j2 -> j3 -> j4)
      const quemComeca = proximoSlot(jogoAtualizado.peInicial || "j1");
      const idMaoEncerrada = jogoAtualizado.idMao;
      setTimeout(() => {
        refJogo.once("value").then((snap) => {
          const j = snap.val();
          if (j && j.idMao === idMaoEncerrada && j.status === "pausa") {
            iniciarNovaMaoOnline(j.pontos.nos, j.pontos.eles, quemComeca);
          }
        });
      }, 2200);
    }
  });
}

// --- BOTÕES DE AÇÃO ---
btnEsconder.addEventListener("click", () => {
  ocultarCarta = !ocultarCarta;
  btnEsconder.classList.toggle("ativo", ocultarCarta);
});

btnTruco.addEventListener("click", () => {
  if (!estadoOnline || estadoOnline.turno !== meuSlot) return;
  const prox = ESCALA_TRUCO[ESCALA_TRUCO.indexOf(estadoOnline.valorMao) + 1];
  if (!prox) return;
  refMesaAtual.child("jogo").update({
    pedidoTruco: { de: meuSlot, para: prox },
    grito: { id: Date.now(), valor: prox, texto: `${usuarioAtual} pediu ${NOMES_APOSTAS[prox]}` },
  });
});

document.getElementById("btn-aceitar-truco").addEventListener("click", () => {
  if (!estadoOnline || !estadoOnline.pedidoTruco) return;
  refMesaAtual.child("jogo").update({ valorMao: estadoOnline.pedidoTruco.para, pedidoTruco: null });
});

document.getElementById("btn-aumentar-truco").addEventListener("click", () => {
  if (!estadoOnline || !estadoOnline.pedidoTruco) return;
  const atual = estadoOnline.pedidoTruco.para;
  const prox = ESCALA_TRUCO[ESCALA_TRUCO.indexOf(atual) + 1];
  if (!prox) return;
  refMesaAtual.child("jogo").update({
    valorMao: atual,
    pedidoTruco: { de: meuSlot, para: prox },
    grito: { id: Date.now(), valor: prox, texto: `${usuarioAtual} aumentou para ${NOMES_APOSTAS[prox]}` },
  });
});

document.getElementById("btn-correr-truco").addEventListener("click", () => {
  encerrarMaoOnline(timeAdversario(), estadoOnline?.idMao, "Adversário correu!");
});

btnCorrer.addEventListener("click", () => {
  encerrarMaoOnline(timeAdversario(), estadoOnline?.idMao, "Correu da mão!");
});

btnRevanche.addEventListener("click", () => {
  iniciarNovaMaoOnline(0, 0, "j1");
});

if (btnTrocarLetras) {
  btnTrocarLetras.addEventListener("click", () => {
    if (!estadoOnline || estadoOnline.turno !== meuSlot || estadoOnline.status !== "jogando") return;
    if (estadoOnline.resultados && estadoOnline.resultados.length > 0) return;

    // Embaralha e distribui uma nova mão mantendo o placar e o mesmo peInicial
    iniciarNovaMaoOnline(
      estadoOnline.pontos?.nos || 0,
      estadoOnline.pontos?.eles || 0,
      estadoOnline.peInicial || "j1"
    );
  });
}

function sairDaMesaOnline() {
  if (refMesaAtual && meuSlot) {
    refMesaAtual.child(meuSlot).remove();
    refMesaAtual.off();
    refMesaAtual = null;
    meuSlot = null;
  }
  estadoOnline = null;
  ultimaMaoEmbaralhada = 0;
  ultimoGritoVisto = 0;
  ultimoAvisoPontoVisto = 0;
  enviandoJogada = false;
  ocultarCarta = false;
}