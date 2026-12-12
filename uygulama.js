import { FilesetResolver, ObjectDetector, HandLandmarker }
  from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/vision_bundle.mjs";
import { elKutusu, yakalandi, bekciOlustur } from "./mantik.js";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm";
const MODELLER = "https://storage.googleapis.com/mediapipe-models";
const $ = (id) => document.getElementById(id);
const video = $("video"), tuval = $("tuval"), ctx = tuval.getContext("2d");

let algilayici, elBulucu, akis, zamanlayici, ses, bekci;

async function modelleriYukle() {
  if (algilayici && elBulucu) return;
  const dosyalar = await FilesetResolver.forVisionTasks(WASM);
  algilayici = await ObjectDetector.createFromOptions(dosyalar, {
    baseOptions: { modelAssetPath: `${MODELLER}/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite` },
    runningMode: "VIDEO", categoryAllowlist: ["cell phone"], scoreThreshold: 0.25,
  });
  elBulucu = await HandLandmarker.createFromOptions(dosyalar, {
    baseOptions: { modelAssetPath: `${MODELLER}/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task` },
    runningMode: "VIDEO", numHands: 2,
  });
}

function bip() {
  const osc = ses.createOscillator(), kazanc = ses.createGain();
  osc.frequency.value = 880;
  kazanc.gain.value = 0.25;
  osc.connect(kazanc).connect(ses.destination);
  osc.start();
  osc.stop(ses.currentTime + 0.5);
}

function ciz(k, renk) {
  ctx.strokeStyle = renk;
  ctx.lineWidth = 4;
  ctx.strokeRect(k.x1 * tuval.width, k.y1 * tuval.height,
    (k.x2 - k.x1) * tuval.width, (k.y2 - k.y1) * tuval.height);
}

function kare() {
  if (!video.videoWidth) return;
  const simdi = performance.now();
  const telefonlar = algilayici.detectForVideo(video, simdi).detections.map(({ boundingBox: b }) => ({
    x1: b.originX / video.videoWidth, y1: b.originY / video.videoHeight,
    x2: (b.originX + b.width) / video.videoWidth, y2: (b.originY + b.height) / video.videoHeight,
  }));
  const eller = elBulucu.detectForVideo(video, simdi).landmarks.map((n) => elKutusu(n));

  tuval.width = video.videoWidth;
  tuval.height = video.videoHeight;
  eller.forEach((e) => ciz(e, "#4ade80"));
  telefonlar.forEach((t) => ciz(t, "#f87171"));

  const d = bekci(yakalandi(telefonlar, eller, $("elSarti").checked), simdi);
  document.body.classList.toggle("uyari", d.aktif);
  $("durum").textContent = d.aktif ? "📵 Telefonu bırak, derse dön!" : "📚 Aferin, çalışmaya devam";
  $("sayi").textContent = d.sayi;
  $("sure").textContent = Math.round(d.toplamMs / 1000);
  if (d.uyar) {
    bip();
    if (document.hidden && Notification.permission === "granted") {
      new Notification("Ders Bekçisi", { body: "Telefonu bırak, derse dön!" });
    }
  }
}

function durdur(mesaj = "Durduruldu") {
  clearInterval(zamanlayici);
  akis?.getTracks().forEach((t) => t.stop());
  akis = null;
  ctx.clearRect(0, 0, tuval.width, tuval.height);
  document.body.classList.remove("uyari");
  $("durum").textContent = mesaj;
  $("dugme").textContent = "Başlat";
}

$("dugme").addEventListener("click", async () => {
  if (akis) return durdur();
  $("dugme").disabled = true;
  $("durum").textContent = "Modeller yükleniyor...";
  try {
    ses ??= new AudioContext();
    if ("Notification" in window) Notification.requestPermission();
    await modelleriYukle();
    akis = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
    video.srcObject = akis;
    await video.play();
    bekci = bekciOlustur();
    // setInterval: sekme arka plandayken de (daha seyrek) çalışmayı sürdürür.
    zamanlayici = setInterval(() => {
      try { kare(); } catch (h) { console.error(h); durdur(`Hata: ${h.message}`); }
    }, 200);
    $("dugme").textContent = "Durdur";
  } catch (h) {
    console.error(h);
    durdur(`Başlatılamadı: ${h.message}`);
  } finally {
    $("dugme").disabled = false;
  }
});
