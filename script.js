const HER_NAME = "Аделя";
const MUSIC_VOLUME = 0.7;
const GIFT_ACCOUNT = "godmodclaude@gmail.com";
const GIFT_NOTE = "!%UtKz2OVJPSvK.O8b";
const GOAL = 10;


const $ = (id) => document.getElementById(id);
const song = new Audio("./music/dan.mp3");
song.loop = true;
song.volume = 0;

$("herName").textContent = HER_NAME


const sky = $("sky");
const rand = (a, b) => a + Math.random() * (b - a);

// на телефонах меньше звёзд и лепестков - плавнее и меньше греется
const SMALL_SCREEN = window.innerWidth < 700;

for (let i = 0; i < (SMALL_SCREEN ? 90 : 200); i++) {
    const s = document.createElement("i");
    s.className = "star";
    s.style.left = rand(0, 100) + 'vw';
    s.style.top = rand(0, 100) + "vh";
    s.style.setProperty("--d", rand(2, 6) + "s");
    s.style.animationDelay = rand(0, 4) + "s";
    sky.appendChild(s);
}

for (let i = 0; i < (SMALL_SCREEN ? 22 : 50); i++) {
  const p = document.createElement("i");
  p.className = "petal";
  p.style.left = rand(0, 100) + "vw";
  p.style.setProperty("--d", rand(9, 18) + "s");
  p.style.setProperty("--drift", rand(-20, 20) + "vw");
  p.style.animationDelay = rand(-18, 0) + "s";   // отрицательная задержка: лепестки сразу «в полёте»
  sky.appendChild(p);
}

function goTo(id) {
  document.querySelectorAll(".scene").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
  if (id == "game") startGame();
}

document.querySelectorAll("[data-next]").forEach((btn) =>
  btn.addEventListener("click", () => goTo(btn.dataset.next))
);

function fadeIn(audio, target, ms) {
    audio.volume = 0;
    const step = target / (ms / 50);
    const timer = setInterval(() => {
        audio.volume = Math.min(target, audio.volume + step);
        if (audio.volume >= target) clearInterval(timer);
    }, 50);
}

async function startMusic() {
    try{
        await song.play();
        fadeIn(song, MUSIC_VOLUME, 3000);
    } catch (e) {
        console.warn("Музыка не запустилась (нет файла music/song.mp3?)", e)
    }
}

$("startBtn").addEventListener("click", (e) => {
  startMusic();                           
  setTimeout(() => {                      
    goTo("page1");
    const mb = document.getElementById("musicBtn");   // кнопки музыки в разметке нет - раньше тут была ошибка
    if (mb) mb.hidden = false;
  }, 1100);
});


let caught = 0, spawnTimer = null;

function startGame() {
    caught = 0;
    updateScore();
    $("field").innerHTML = "";
    spawnTimer = setInterval(spawnHeart, 650);
}

function spawnHeart() {
    const h = document.createElement("button");
    h.className = "heart";
    h.setAttribute("aria-label", "Поймать сердце");
    h.style.left = rand(2, 88) + "%";
    h.style.setProperty("--d", rand(4, 6.5) + "s");
    h.addEventListener("click", () => catchHeart(h));
    h.addEventListener("animationend", () => h.remove());
    $("field").appendChild(h);
}


function catchHeart(h) {
  if (h.classList.contains("caught")) return;
  h.classList.add("caught");
  caught++;
  updateScore();
  if (caught >= GOAL) {
    clearInterval(spawnTimer);
    setTimeout(() => goTo("reveal"), 700);
  }
}

function updateScore() {
  $("score").textContent = `Поймано: ${caught} из ${GOAL}`;
  $("barFill").style.width = (caught / GOAL) * 100 + "%";
}

// ===== 7. ПОДАРОК: аккаунт печатается по буквам =====
function typeText(el, text, speed = 70) {
  el.textContent = "";
  let i = 0;
  const t = setInterval(() => {
    el.textContent += text[i++];
    if (i >= text.length) clearInterval(t);
  }, speed);
}

$("giftBtn").addEventListener("click", (e) => {
  e.currentTarget.style.display = "none";
  $("gift").classList.add("open");
  typeText($("giftAccount"), GIFT_ACCOUNT);
  setTimeout(() => ($("giftNote").textContent = GIFT_NOTE), GIFT_ACCOUNT.length * 70 + 400);
});

