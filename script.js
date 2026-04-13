const personagens = [
  { nome: "MERVUD", raridade: "comum", chance: 60 },
  { nome: "T.G", raridade: "raro", chance: 30 },
  { nome: "MANGLE", raridade: "lendario", chance: 10 },
  { nome: "BIG", raridade: "lendario", chance: 10 },
  { nome: "LUA", raridade: "lendario", chance: 10 },
  { nome: "GEOSACUDA", raridade: "lendario", chance: 10 },
  { nome: "MOCHII", raridade: "lendario", chance: 10 },
  { nome: "MYT", raridade: "lendario", chance: 10 }
];

// CONFIG
const LIMITE = 3;
const TEMPO_ESPERA = 15 * 60 * 1000;

let intervaloTempo = null;

// 🎲 SORTEIO
function sortear() {
  let dados = JSON.parse(localStorage.getItem("tentativas")) || {
    usos: 0,
    tempo: Date.now()
  };

  // reset se passou 15 min
  if (Date.now() - dados.tempo > TEMPO_ESPERA) {
    dados.usos = 0;
    dados.tempo = Date.now();
  }

  // bloqueio
  if (dados.usos >= LIMITE) {
    atualizarTempo();
    return;
  }

  // registra uso
  dados.usos++;
  localStorage.setItem("tentativas", JSON.stringify(dados));
  atualizarTempo();

  const container = document.getElementById("resultado");
  const botao = document.getElementById("btnPack");

  container.innerHTML = "";
  botao.disabled = true;

  // 🎁 PACK
  const pack = document.createElement("div");
  pack.classList.add("pack");
  pack.innerText = "🎁";
  container.appendChild(pack);

  setTimeout(() => {
    pack.classList.add("abrindo");
  }, 100);

  setTimeout(() => {
    container.innerHTML = "";

    let cartas = [];

    for (let i = 0; i < 3; i++) {
      let rand = Math.random() * 100;
      let acumulado = 0;

      for (let p of personagens) {
        acumulado += p.chance;
        if (rand <= acumulado) {
          cartas.push(p);
          break;
        }
      }
    }

    cartas.forEach((carta, index) => {
      const div = document.createElement("div");
      div.classList.add("carta", "virada");

      div.innerHTML = "???";
      container.appendChild(div);

      setTimeout(() => {
        div.classList.remove("virada");
        div.classList.add(carta.raridade);
        div.innerHTML = carta.nome;

        salvarCarta(carta.nome);
      }, 800 * (index + 1));
    });

    setTimeout(() => {
      botao.disabled = false;
    }, 3500);

  }, 1200);
}

// 💾 SALVAR CARTA
function salvarCarta(nome) {
  let colecao = JSON.parse(localStorage.getItem("colecao")) || [];

  if (!colecao.includes(nome)) {
    colecao.push(nome);
    localStorage.setItem("colecao", JSON.stringify(colecao));
  }

  mostrarColecao();
}

// 📘 MOSTRAR COLEÇÃO
function mostrarColecao() {
  const div = document.getElementById("colecao");
  let colecao = JSON.parse(localStorage.getItem("colecao")) || [];

  div.innerHTML = "";

  personagens.forEach(p => {
    const item = document.createElement("div");
    item.classList.add("carta");

    if (colecao.includes(p.nome)) {
      item.innerHTML = p.nome;
    } else {
      item.innerHTML = "???";
      item.style.opacity = "0.3";
    }

    div.appendChild(item);
  });
}

// ⏳ CRONÔMETRO EM TEMPO REAL
function atualizarTempo() {
  const p = document.getElementById("tempo");

  if (intervaloTempo) clearInterval(intervaloTempo);

  intervaloTempo = setInterval(() => {
    let dados = JSON.parse(localStorage.getItem("tentativas"));

    if (!dados) {
      p.innerText = "";
      return;
    }

    let restante = TEMPO_ESPERA - (Date.now() - dados.tempo);

    if (restante <= 0) {
      p.innerText = "✅ Você já pode abrir outro pack!";
      clearInterval(intervaloTempo);
      return;
    }

    let minutos = Math.floor(restante / 60000);
    let segundos = Math.floor((restante % 60000) / 1000);

    let tentativasRestantes = LIMITE - dados.usos;

    p.innerText = `⏳ ${minutos}m ${segundos}s | Tentativas: ${tentativasRestantes}/3`;
  }, 1000);
}

// carregar ao abrir
mostrarColecao();
atualizarTempo();