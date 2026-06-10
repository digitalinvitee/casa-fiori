/* ─── PREMIUM INIT ─── */
const body = document.body;
const isTouch = window.matchMedia("(pointer: coarse)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ─── CURSOR ─── */
const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");

let mouseX = 0;
let mouseY = 0;
let ringX = 0;
let ringY = 0;

if (!isTouch && cursorDot && cursorRing && !reduceMotion) {
  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;

    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateRing);
  }

  animateRing();

  document.querySelectorAll("a, button, input, textarea, select, .dish-lines span, .details-grid div")
    .forEach((el) => {
      el.addEventListener("mouseenter", () => body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => body.classList.remove("cursor-hover"));
    });
} else {
  body.style.cursor = "auto";
}

/* ─── SCROLL PROGRESS ─── */
const progressBar = document.getElementById("progress-bar");

function updateProgress() {
  if (!progressBar) return;

  const scrollTop = window.scrollY;
  const height = document.documentElement.scrollHeight - window.innerHeight;
  const progress = height > 0 ? (scrollTop / height) * 100 : 0;

  progressBar.style.width = `${progress}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

/* ─── LANGUAGE ─── */
const langBtns = document.querySelectorAll(".lang-btn");
const translatable = document.querySelectorAll("[data-ka][data-it]");
const soundLabel = document.querySelector(".sound-label");
const soundBtn = document.getElementById("soundBtn");

let currentLang = "ka";
let musicPlaying = false;

const placeholders = {
  ka: {
    name: "სახელი",
    phone: "ტელეფონი",
    message: "შეტყობინება"
  },
  it: {
    name: "Nome",
    phone: "Telefono",
    message: "Messaggio"
  }
};

function setLanguage(lang) {
  currentLang = lang;
  body.dataset.lang = lang;
  document.documentElement.lang = lang;

  translatable.forEach((el) => {
    const value = el.dataset[lang];
    if (value) el.textContent = value;
  });

  document.querySelectorAll("input[name='name']").forEach((el) => {
    el.placeholder = placeholders[lang].name;
  });

  document.querySelectorAll("input[name='phone']").forEach((el) => {
    el.placeholder = placeholders[lang].phone;
  });

  document.querySelectorAll("textarea[name='message']").forEach((el) => {
    el.placeholder = placeholders[lang].message;
  });

  langBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
    btn.setAttribute("aria-pressed", btn.dataset.lang === lang ? "true" : "false");
  });

  if (soundLabel) {
    soundLabel.textContent = musicPlaying
      ? lang === "ka" ? "პაუზა" : "pausa"
      : lang === "ka" ? "მუსიკა" : "musica";
  }

  if (soundBtn) {
    soundBtn.setAttribute(
      "aria-label",
      musicPlaying
        ? lang === "ka" ? "მუსიკის შეჩერება" : "Metti in pausa la musica"
        : lang === "ka" ? "მუსიკის ჩართვა" : "Riproduci musica"
    );
  }
}

langBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    setLanguage(btn.dataset.lang);
  });
});

/* ─── MUSIC ─── */
const music = document.getElementById("bgMusic");
let fadeTimer = null;

if (soundBtn && music) {
  soundBtn.addEventListener("click", async () => {
    try {
      clearInterval(fadeTimer);

      if (!musicPlaying) {
        music.volume = 0;
        await music.play();

        musicPlaying = true;
        soundBtn.classList.add("playing");
        fadeAudio(music, 0, 0.28, 1100);
      } else {
        musicPlaying = false;
        soundBtn.classList.remove("playing");
        fadeAudio(music, music.volume, 0, 700, () => {
          music.pause();
        });
      }

      setLanguage(currentLang);
    } catch {
      musicPlaying = false;
      soundBtn.classList.remove("playing");
      setLanguage(currentLang);
    }
  });
}

function fadeAudio(audio, from, to, duration, done) {
  clearInterval(fadeTimer);

  const steps = 28;
  const stepTime = duration / steps;
  let currentStep = 0;

  fadeTimer = setInterval(() => {
    currentStep++;

    const progress = currentStep / steps;
    const eased = 1 - Math.pow(1 - progress, 3);

    audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));

    if (currentStep >= steps) {
      clearInterval(fadeTimer);
      audio.volume = to;
      if (done) done();
    }
  }, stepTime);
}

/* ─── RSVP FORM ─── */
const form = document.getElementById("rsvpForm");
const successMsg = document.getElementById("successMsg");

if (form && successMsg) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    form.classList.add("is-sending");

    setTimeout(() => {
      form.style.display = "none";
      successMsg.style.display = "block";
      successMsg.classList.add("visible");
    }, 450);
  });
}

/* ─── REVEAL ON SCROLL ─── */
const revealItems = document.querySelectorAll(".reveal");

if (!reduceMotion && revealItems.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.16,
    rootMargin: "0px 0px -8% 0px"
  });

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 0.04, 0.22)}s`;
    observer.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

/* ─── PREMIUM TAP / CLICK FEEDBACK ─── */
document.querySelectorAll("a, button").forEach((el) => {
  el.addEventListener("pointerdown", () => el.classList.add("is-pressed"));
  el.addEventListener("pointerup", () => el.classList.remove("is-pressed"));
  el.addEventListener("pointerleave", () => el.classList.remove("is-pressed"));
});

/* ─── INIT ─── */
setLanguage("ka");
body.classList.add("site-ready");