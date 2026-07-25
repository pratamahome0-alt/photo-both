// ===============================
// ELEMENT
// ===============================

const video = document.getElementById("video");
const captureCanvas = document.getElementById("captureCanvas");
const stripCanvas = document.getElementById("stripCanvas");

const startBtn = document.getElementById("startBtn");
const retakeBtn = document.getElementById("retakeBtn");
const downloadBtn = document.getElementById("downloadBtn");
const waBtn = document.getElementById("waBtn");

const countdown = document.getElementById("countdown");
const flash = document.getElementById("flash");
const cameraBox = document.querySelector(".camera-box");
const filterButtons = document.querySelectorAll(".filter-btn");

const ctx = captureCanvas.getContext("2d");
const stripCtx = stripCanvas.getContext("2d");
const previewImages = document.querySelectorAll(".preview-item img");

let photos = [];
let currentPhoto = 0;
const TOTAL_PHOTO = 4;

// ===============================
// CAMERA
// ===============================

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: 720,
        height: 1280,
        facingMode: "user"
      },
      audio: false
    });

    video.srcObject = stream;
    await video.play();
  } catch (error) {
    alert("Camera tidak dapat dibuka. Pastikan izin kamera sudah aktif.");
    console.error(error);
  }
}

startCamera();

// ===============================
// COUNTDOWN
// ===============================

function showCountdown() {
  return new Promise(resolve => {
    let number = 3;

    countdown.style.display = "flex";
    countdown.innerHTML = number;

    const timer = setInterval(() => {
      number--;

      if (number === 0) {
        clearInterval(timer);
        countdown.style.display = "none";
        resolve();
      } else {
        countdown.innerHTML = number;
      }
    }, 1000);
  });
}

// ===============================
// FLASH
// ===============================

function showFlash() {
  playShutter();

  flash.classList.remove("flash");
  void flash.offsetWidth;
  flash.classList.add("flash");

  setTimeout(() => {
    flash.classList.remove("flash");
  }, 250);
}

// ===============================
// CAPTURE PHOTO
// ===============================

function capturePhoto() {
  captureCanvas.width = video.videoWidth;
  captureCanvas.height = video.videoHeight;

  ctx.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);

  const img = new Image();
  img.src = captureCanvas.toDataURL("image/png");
  photos.push(img);

  if (previewImages[currentPhoto]) {
    previewImages[currentPhoto].src = img.src;
  }
}

// ===============================
// UPDATE STEP
// ===============================

function updateStep() {
  const steps = document.querySelectorAll(".step");

  steps.forEach(step => step.classList.remove("active"));

  if (currentPhoto < steps.length) {
    steps[currentPhoto].classList.add("active");
  }
}

// ===============================
// FILTERS
// ===============================

function applyFilter(filterName) {
  cameraBox.classList.remove("filter-cute", "filter-sparkle", "filter-rainbow");

  if (filterName && filterName !== "none") {
    cameraBox.classList.add(`filter-${filterName}`);
  }
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    applyFilter(button.dataset.filter);
  });
});

// ===============================
// CONFETTI
// ===============================

function showConfetti() {
  if (typeof window.confetti === "function") {
    window.confetti({
      particleCount: 140,
      spread: 90,
      origin: { y: 0.6 },
      colors: ["#ff7eb3", "#ffd166", "#7bdff2", "#b388eb"]
    });
  }
}

// ===============================
// AUTO CAPTURE 4 FOTO
// ===============================

async function startPhotoBooth() {
  startBtn.disabled = true;
  retakeBtn.disabled = true;
  downloadBtn.disabled = true;
  waBtn.disabled = true;
  startBtn.textContent = "📸 Memproses...";

  photos = [];
  currentPhoto = 0;
  updateStep();

  for (let i = 0; i < TOTAL_PHOTO; i++) {
    currentPhoto = i;
    updateStep();

    await showCountdown();
    showFlash();

    await new Promise(resolve => setTimeout(resolve, 250));
    capturePhoto();

    await new Promise(resolve => setTimeout(resolve, 800));
  }

  currentPhoto = TOTAL_PHOTO;
  updateStep();

  createStripPhoto();
  showConfetti();

  downloadBtn.disabled = false;
  waBtn.disabled = false;
  retakeBtn.disabled = false;
  startBtn.disabled = false;
  startBtn.textContent = "📸 Mulai Photo Booth";
}

// ===============================
// MEMBUAT STRIP PHOTO
// ===============================

function createStripPhoto() {
  const stripWidth = 340;
  const margin = 18;
  const photoWidth = stripWidth - margin * 2;
  const footerHeight = 100;
  const padding = 18;
  const aspectRatio = captureCanvas.height / captureCanvas.width;
  const photoHeight = Math.round(photoWidth * aspectRatio);

  stripCanvas.width = stripWidth;
  stripCanvas.height = (photoHeight + padding) * TOTAL_PHOTO + footerHeight;

  stripCtx.fillStyle = "#fffdfd";
  stripCtx.fillRect(0, 0, stripCanvas.width, stripCanvas.height);

  let loaded = 0;

  photos.forEach((img, index) => {
    img.onload = () => {
      const x = margin;
      const y = padding + index * (photoHeight + padding);
      const w = photoWidth;
      const h = photoHeight;

      stripCtx.save();
      stripCtx.fillStyle = "#fdf4fb";
      stripCtx.fillRect(x - 8, y - 8, w + 16, h + 16);
      stripCtx.strokeStyle = "#ffd6e8";
      stripCtx.lineWidth = 6;
      stripCtx.strokeRect(x - 8, y - 8, w + 16, h + 16);
      stripCtx.drawImage(img, x, y, w, h);
      stripCtx.restore();

      loaded++;

      if (loaded === photos.length) {
        drawFooter();
      }
    };

    if (img.complete) {
      img.onload();
    }
  });
}

// ===============================
// FOOTER STRIP
// ===============================

function drawFooter() {
  const y = stripCanvas.height - 70;

  stripCtx.fillStyle = "#ff7eb3";
  stripCtx.fillRect(0, y - 10, stripCanvas.width, 80);

  stripCtx.fillStyle = "white";
  stripCtx.font = "bold 24px Fredoka";
  stripCtx.textAlign = "center";
  stripCtx.fillText("📸 Pratama Photo Booth", stripCanvas.width / 2, y + 22);

  const today = new Date();
  stripCtx.font = "18px Fredoka";
  stripCtx.fillText(today.toLocaleDateString("id-ID"), stripCanvas.width / 2, y + 52);
}

// ===============================
// DOWNLOAD
// ===============================

downloadBtn.addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "photo-strip.png";
  link.href = stripCanvas.toDataURL("image/png");
  link.click();
});

// ===============================
// RETAKE
// ===============================

retakeBtn.addEventListener("click", () => {
  photos = [];

  stripCtx.clearRect(0, 0, stripCanvas.width, stripCanvas.height);
  previewImages.forEach(img => img.src = "");

  downloadBtn.disabled = true;
  waBtn.disabled = true;
  currentPhoto = 0;
  updateStep();
});

// ===============================
// WHATSAPP
// ===============================

waBtn.addEventListener("click", () => {
  const text = encodeURIComponent(
    "Halo 👋\nAku baru saja membuat photo booth menggunakan Pratama Photo Booth 📸✨"
  );

  window.open("https://wa.me/?text=" + text, "_blank");
});

// ===============================
// START BUTTON
// ===============================

startBtn.addEventListener("click", () => {
  startPhotoBooth();
});

const shutter = document.getElementById("shutterSound");

function playShutter() {
  if (shutter) {
    shutter.currentTime = 0;
    shutter.play().catch(() => {});
  }
}
