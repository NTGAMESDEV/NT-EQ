const $ = id => document.getElementById(id);
const STORAGE_KEY = "audio_eq_studio_pro_settings_v1";
const frequencies = [60, 170, 310, 600, 1000, 3000, 6000, 10000, 14000, 16000];
const labels = ["60","170","310","600","1k","3k","6k","10k","14k","16k"];
const presets = {
  flat:  [0,0,0,0,0,0,0,0,0,0],
  bass:  [6,5,4,2,0,-1,0,1,1,1],
  vocal: [-2,-1,0,3,5,4,2,1,0,-1],
  pop:   [2,3,1,0,-1,1,2,3,2,2],
  rock:  [4,3,2,1,-1,1,3,4,3,3],
  jazz:  [3,2,1,2,-1,-1,1,2,3,3]
};

let localContext = null;
let localNodes = null;
let localUrl = null;
let values = [...presets.flat];
let master = 1;
let clarityOn = true;

const bands = $("bands");
frequencies.forEach((freq, i) => {
  const wrap = document.createElement("label");
  wrap.className = "band";
  wrap.innerHTML = `<output id="v${i}">0</output><input id="b${i}" type="range" min="-12" max="12" step="0.5" value="0"><small>${labels[i]}</small>`;
  bands.appendChild(wrap);
  wrap.querySelector("input").addEventListener("input", e => {
    values[i] = Number(e.target.value);
    $(`v${i}`).textContent = `${values[i] > 0 ? "+" : ""}${values[i]}`;
    applyAll();
  });
});

function currentSettings() {
  return { bands: values, volume: master, clarity: clarityOn };
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings()));
  } catch (e) {}
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    if (Array.isArray(s.bands) && s.bands.length === 10) {
      values = s.bands.map(Number);
    }
    if (Number.isFinite(Number(s.volume))) {
      master = Number(s.volume);
    }
    clarityOn = s.clarity !== false;
    $("clarity").checked = clarityOn;
  } catch (e) {}
}

function setStatus(ok, title, desc) {
  $("dot").style.background = ok ? "#22c55e" : "#f59e0b";
  $("dot").style.boxShadow = ok ? "0 0 10px #22c55e" : "0 0 10px #f59e0b";
  $("statusTitle").textContent = title;
  $("statusText").textContent = desc;
}

function applyAll() {
  values.forEach((v, i) => {
    $(`b${i}`).value = v;
    $(`v${i}`).textContent = `${v > 0 ? "+" : ""}${v}`;
  });
  $("volume").value = Math.round(master * 100);
  $("volumeOut").textContent = `${Math.round(master * 100)}%`;

  if (localNodes && localContext) {
    const now = localContext.currentTime;
    localNodes.filters.forEach((f, i) => f.gain.setTargetAtTime(values[i], now, 0.015));
    localNodes.gain.gain.setTargetAtTime(master, now, 0.015);
    localNodes.comp.threshold.setTargetAtTime(clarityOn ? -5 : 0, now, 0.015);
    localNodes.comp.ratio.setTargetAtTime(clarityOn ? 8 : 1, now, 0.015);
  }
  saveSettings();
}

function initLocal() {
  if (localContext) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    setStatus(false, "ไม่รองรับ Web Audio API", "เบราว์เซอร์หรือ WebView นี้ไม่รองรับการประมวลผลเสียง");
    return;
  }
  localContext = new AudioCtx();
  const source = localContext.createMediaElementSource($("player"));
  const filters = frequencies.map(freq => {
    const f = localContext.createBiquadFilter();
    f.type = "peaking";
    f.frequency.value = freq;
    f.Q.value = 1.05;
    return f;
  });
  const comp = localContext.createDynamicsCompressor();
  comp.knee.value = 10;
  comp.attack.value = 0.004;
  comp.release.value = 0.16;

  const gain = localContext.createGain();
  let node = source;
  filters.forEach(f => {
    node.connect(f);
    node = f;
  });
  node.connect(comp).connect(gain).connect(localContext.destination);

  localNodes = { filters, comp, gain };
  applyAll();
}

$("audioFile").addEventListener("change", () => {
  const file = $("audioFile").files[0];
  if (!file) return;
  if (localUrl) URL.revokeObjectURL(localUrl);
  localUrl = URL.createObjectURL(file);
  const player = $("player");
  player.src = localUrl;
  $("fileName").textContent = file.name;
  initLocal();
  if (localContext) localContext.resume();
  setStatus(true, "โหลดไฟล์เสียงแล้ว", "กดเล่นเพลงด้านล่างเพื่อใช้งาน 10-Band EQ");
});

$("player").addEventListener("play", () => {
  initLocal();
  if (localContext) localContext.resume();
  setStatus(true, "กำลังประมวลผลเสียง", "ปรับ EQ / Preset / Master Volume ได้ทันที");
});

$("volume").addEventListener("input", e => {
  master = Number(e.target.value) / 100;
  applyAll();
});

$("clarity").addEventListener("change", e => {
  clarityOn = e.target.checked;
  applyAll();
});

document.querySelectorAll("[data-preset]").forEach(btn => {
  btn.addEventListener("click", () => {
    values = [...presets[btn.dataset.preset]];
    master = 1;
    applyAll();
  });
});

$("reset").addEventListener("click", () => {
  values = [...presets.flat];
  master = 1;
  clarityOn = true;
  $("clarity").checked = true;
  applyAll();
});

loadSettings();
applyAll();
