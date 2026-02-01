// Smooth scroll
document.querySelectorAll("a[href^='#']").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    document
      .querySelector(link.getAttribute("href"))
      .scrollIntoView({ behavior: "smooth" });
  });
});

// Hero entrance (after first paint)
window.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero");
  requestAnimationFrame(() => {
    hero.classList.add("is-ready");
  });
});

window.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector(".hero--poem");
  requestAnimationFrame(() => hero.classList.add("is-ready"));
});

// ===== Reading progress =====
const fill = document.getElementById("readbarFill");
window.addEventListener("scroll", () => {
  const doc = document.documentElement;
  const total = doc.scrollHeight - doc.clientHeight;
  const progress = total > 0 ? (doc.scrollTop / total) * 100 : 0;
  fill.style.width = progress.toFixed(2) + "%";
});

// ===== Living Quote (gentle, premium) =====
const quoteEl = document.getElementById("livingQuoteText");
const quoteBox = document.querySelector(".living-quote");

const quotes = [
  "إن صفاء النية يسبق صفاء العبادة.",
  "العلم رحمةٌ إذا اقترن بالحكمة.",
  "الكلمة الصادقة تُصلح ما لا تصلحه الضوضاء.",
  "إحسان الظن يفتح أبواب الفهم قبل الحوار.",
  "الخشوع ليس صوتًا مرتفعًا… بل قلبٌ حاضر.",
];

let qi = 0;
function setQuote() {
  if (!quoteEl) return;
  quoteBox.classList.remove("is-swap");
  // Force reflow to restart animation cleanly
  void quoteBox.offsetWidth;

  quoteEl.textContent = quotes[qi % quotes.length];
  quoteBox.classList.add("is-swap");
  qi++;
}

setQuote();
setInterval(setQuote, 6000);

// ===== Reading Mode =====
const reading = document.getElementById("reading");
const openReading = document.getElementById("openReading");
const closeReading = document.getElementById("closeReading");
const themeBtn = document.getElementById("toggleTheme");
const themeLabel = document.getElementById("themeLabel");

const fontMinus = document.getElementById("fontMinus");
const fontPlus = document.getElementById("fontPlus");
const copyBtn = document.getElementById("copyReading");

let readingSize = 18; // px

function setReadingSize(px) {
  readingSize = Math.max(16, Math.min(24, px));
  reading.style.setProperty("--reading-size", readingSize + "px");
}

function openReadingMode() {
  if (!reading) return;
  reading.classList.add("is-open");
  reading.setAttribute("aria-hidden", "false");
  setReadingSize(readingSize);
  document.body.style.overflow = "hidden";
}

function closeReadingMode() {
  if (!reading) return;
  reading.classList.remove("is-open");
  reading.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

openReading?.addEventListener("click", openReadingMode);
closeReading?.addEventListener("click", closeReadingMode);

reading?.addEventListener("click", (e) => {
  if (e.target && e.target.hasAttribute("data-close")) closeReadingMode();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && reading?.classList.contains("is-open")) {
    closeReadingMode();
  }
});

// Font size
fontMinus?.addEventListener("click", () => setReadingSize(readingSize - 1));
fontPlus?.addEventListener("click", () => setReadingSize(readingSize + 1));

// Theme toggle (Light/Dark inside overlay)
themeBtn?.addEventListener("click", () => {
  reading.classList.toggle("is-dark");
  const isDark = reading.classList.contains("is-dark");
  themeLabel.textContent = isDark ? "داكن" : "فاتح";
});

// Copy text
copyBtn?.addEventListener("click", async () => {
  const content = document.getElementById("readingContent");
  if (!content) return;

  const text = content.innerText.trim();
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "تم النسخ ✓";
    setTimeout(() => (copyBtn.textContent = "نسخ"), 1200);
  } catch {
    // fallback بسيط
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    copyBtn.textContent = "تم النسخ ✓";
    setTimeout(() => (copyBtn.textContent = "نسخ"), 1200);
  }
});

// ===== Paper sound (WebAudio) =====
let audioCtx;
function playPaper() {
  if (!audioCtx)
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  const noise = audioCtx.createBufferSource();
  const buffer = audioCtx.createBuffer(
    1,
    audioCtx.sampleRate * 0.15,
    audioCtx.sampleRate,
  );
  const data = buffer.getChannelData(0);

  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.15;
  }

  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1200;

  const gain = audioCtx.createGain();
  gain.gain.value = 0.12;

  noise.connect(filter).connect(gain).connect(audioCtx.destination);
  noise.start();
}

// ===== Monument interaction =====
const monuments = document.querySelectorAll(".monument");

monuments.forEach((monument) => {
  monument.addEventListener("click", () => {
    const open = monument.classList.contains("is-open");

    monuments.forEach((m) => m.classList.remove("is-open"));
    if (!open) {
      monument.classList.add("is-open");
      playPaper();
    }
  });
});

// ===== Editorial cards mobile toggle =====
document.querySelectorAll(".e-card").forEach((card) => {
  card.addEventListener("click", () => {
    card.classList.toggle("is-open");
  });
});

/* ===== Active highlight for cards (idea #3) ===== */
const cards = document.querySelectorAll(".e-card");
function setActiveCard(card) {
  cards.forEach((c) => c.classList.remove("is-active"));
  if (card) card.classList.add("is-active");
}
cards.forEach((card) => {
  card.addEventListener("mouseenter", () => setActiveCard(card));
  card.addEventListener("mouseleave", () => setActiveCard(null));
});

/* ===== Cursor Halo (idea #4) ===== */
const halo = document.getElementById("cursorHalo");
if (halo && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let x = window.innerWidth / 2,
    y = window.innerHeight / 2;
  let tx = x,
    ty = y;

  function raf() {
    x += (tx - x) * 0.16;
    y += (ty - y) * 0.16;
    halo.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    requestAnimationFrame(raf);
  }
  raf();

  window.addEventListener("mousemove", (e) => {
    tx = e.clientX;
    ty = e.clientY;
    halo.classList.add("is-on");
  });

  document.querySelectorAll(".e-card, .btn").forEach((el) => {
    el.addEventListener("mouseenter", () => halo.classList.add("is-over"));
    el.addEventListener("mouseleave", () => halo.classList.remove("is-over"));
  });
}

/* ===== Book Modal logic ===== */
const modal = document.getElementById("bookModal");
const bmClose = document.getElementById("bmClose");
const bmTitle = document.getElementById("bmTitle");
const bmCover = document.getElementById("bmCover");
const bmBlurb = document.getElementById("bmBlurb");
const bmCopy = document.getElementById("bmCopy");
const bmReadMode = document.getElementById("bmReadMode");

let lastTriggerBtn = null;

function openBookModal({ title, cover, blurb }, triggerBtn) {
  lastTriggerBtn = triggerBtn || null;

  bmTitle.textContent = title || "عنوان الكتاب";
  bmCover.src = cover || "";
  bmCover.alt = title ? `غلاف ${title}` : "غلاف الكتاب";
  bmBlurb.textContent = blurb || "—";

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeBookModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  // رجّع التركيز لزر فتح المودال
  if (lastTriggerBtn) lastTriggerBtn.focus();
}

bmClose?.addEventListener("click", closeBookModal);
modal?.addEventListener("click", (e) => {
  if (e.target && e.target.hasAttribute("data-close")) closeBookModal();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal?.classList.contains("is-open"))
    closeBookModal();
});

/* ===== Button behavior: اقرأ -> نبذة عن الكتاب + open modal ===== */
document.querySelectorAll(".js-book").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".e-card");
    setActiveCard(card);

    // أول ضغط: غيّر النص إذا كان "اقرأ"
    if (btn.textContent.trim() === "اقرأ") {
      btn.textContent = "نبذة عن الكتاب";
    }

    openBookModal(
      {
        title: btn.dataset.title,
        cover: btn.dataset.cover,
        blurb: btn.dataset.blurb,
      },
      btn,
    );
  });
});

/* ===== Copy blurb ===== */
bmCopy?.addEventListener("click", async () => {
  const text = `${bmTitle.textContent}\n\n${bmBlurb.textContent}`.trim();
  try {
    await navigator.clipboard.writeText(text);
    bmCopy.textContent = "تم النسخ ✓";
    setTimeout(() => (bmCopy.textContent = "نسخ النبذة"), 1200);
  } catch {
    bmCopy.textContent = "لم يتم النسخ";
    setTimeout(() => (bmCopy.textContent = "نسخ النبذة"), 1200);
  }
});

/* ===== Open Reading Mode with the same book text (hooks into your reading mode) ===== */
bmReadMode?.addEventListener("click", () => {
  // يفترض إن عندك Reading Mode من قبل:
  // openReadingMode() موجودة في كود وضع القراءة
  const readingContent = document.getElementById("readingContent");
  if (readingContent) {
    readingContent.querySelector(".reading__h").textContent =
      bmTitle.textContent;
    readingContent.querySelector(".reading__q").textContent =
      bmBlurb.textContent;
  }
  closeBookModal();
  if (typeof openReadingMode === "function") openReadingMode();
});

// ===== Intelligence interaction video =====
document.querySelectorAll(".intel-open").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.textContent = "جارٍ فتح الملف…";
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = "تم فتح الملف";
    }, 900);
  });
});

// ===== Open intelligence video =====
document.querySelectorAll(".intel-open").forEach((btn) => {
  btn.addEventListener("click", () => {
    const url = btn.dataset.video;

    const modal = document.createElement("div");
    modal.style.position = "fixed";
    modal.style.inset = 0;
    modal.style.background = "rgba(0,0,0,.85)";
    modal.style.display = "grid";
    modal.style.placeItems = "center";
    modal.style.zIndex = 100000;

    modal.innerHTML = `
      <div style="width:min(900px,92vw); aspect-ratio:16/9; background:#000; border-radius:18px; overflow:hidden;">
        <iframe
          src="${url}"
          width="100%"
          height="100%"
          frameborder="0"
          allowfullscreen
        ></iframe>
      </div>
    `;

    modal.addEventListener("click", () => modal.remove());
    document.body.appendChild(modal);
  });
});

const intelModal = document.getElementById("intelModal");
const intelModalClose = document.getElementById("intelModalClose");
const intelModalFrame = document.getElementById("intelModalFrame");
const intelModalTitle = document.getElementById("intelModalTitle");
const intelModalSub = document.getElementById("intelModalSub");

let lastBtn = null;

function ytEmbedUrl(id) {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
}

function openIntelVideo({ id, title } = {}, btn) {
  if (!id) return;

  lastBtn = btn || null;

  intelModalTitle.textContent = title || "فتح التسجيل";
  intelModalSub.textContent = "جارٍ فك التشفير…";

  intelModal.classList.add("is-open", "is-loading");
  intelModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  setTimeout(() => {
    intelModalFrame.src = ytEmbedUrl(id);
    intelModal.classList.remove("is-loading");
    intelModalSub.textContent = "تم فتح البث";
  }, 650);
}

function closeIntelVideo() {
  intelModal.classList.remove("is-open", "is-loading");
  intelModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  intelModalFrame.src = "";
  if (lastBtn) lastBtn.focus();
}

intelModalClose?.addEventListener("click", closeIntelVideo);
intelModal?.addEventListener("click", (e) => {
  if (e.target && e.target.hasAttribute("data-close")) closeIntelVideo();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && intelModal?.classList.contains("is-open"))
    closeIntelVideo();
});

/* اربط زرار فتح التسجيل (لازم يكون عندك data-yt على الزر) */
document.querySelectorAll(".intel-open").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.yt; // مثال: abcDEF12345
    const title = btn
      .closest(".intel-card")
      ?.querySelector("h3")
      ?.textContent?.trim();
    openIntelVideo({ id, title }, btn);
  });
});

// Footer year auto-update
document.getElementById("year").textContent = new Date().getFullYear();

/* ========= Intelligent Footer Reveal ========= */
(() => {
  const footer = document.getElementById("footer");
  if (!footer) return;

  const items = footer.querySelectorAll("[data-reveal]");
  if (!items.length) return;

  let revealed = false;

  const revealFooter = () => {
    if (revealed) return;
    revealed = true;

    items.forEach((el, i) => {
      const delay = i * 120; // تأخير محسوب

      setTimeout(() => {
        el.style.transition =
          "opacity .9s cubic-bezier(.25,.9,.3,1)," +
          "transform .9s cubic-bezier(.25,.9,.3,1)," +
          "filter .9s cubic-bezier(.25,.9,.3,1)";

        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
        el.style.filter = "blur(0)";
      }, delay);
    });
  };

  /* Intersection Observer ذكي */
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealFooter();
          observer.disconnect();
        }
      });
    },
    {
      threshold: 0.35, // متى يبدأ الظهور
    },
  );

  observer.observe(footer);
})();

/* ========= about ========= */

/* ========= Gravity Text Reveal ========= */
(() => {
  const items = document.querySelectorAll("[data-gravity]");
  const portrait = document.querySelector(".gravity-portrait");

  if (!items.length || !portrait) return;

  const portraitRect = () => portrait.getBoundingClientRect().left;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const elRect = el.getBoundingClientRect().left;
        const pull = (portraitRect() - elRect) * 0.04; // الجاذبية

        el.style.transition =
          "opacity 1s cubic-bezier(.25,.9,.3,1)," +
          "transform 1s cubic-bezier(.25,.9,.3,1)," +
          "filter 1s cubic-bezier(.25,.9,.3,1)";

        el.style.opacity = "1";
        el.style.transform = `translateX(${pull}px) translateY(0)`;
        el.style.filter = "blur(0)";

        observer.unobserve(el);
      });
    },
    { threshold: 0.4 },
  );

  items.forEach((item) => observer.observe(item));
})();

/* ========= Aurora Header Mobile Menu ========= */
(() => {
  const header = document.getElementById("siteHeader");
  const burger = header?.querySelector(".auroraBurger");
  const menu = header?.querySelector("#mobileMenu");
  const backdrop = header?.querySelector(".auroraMenu__backdrop");
  const links = header?.querySelectorAll(".auroraMenu__link");

  if (!header || !burger || !menu || !backdrop) return;

  const openMenu = () => {
    header.classList.add("is-menu-open");
    burger.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    header.classList.remove("is-menu-open");
    burger.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  burger.addEventListener("click", () => {
    header.classList.contains("is-menu-open") ? closeMenu() : openMenu();
  });

  backdrop.addEventListener("click", closeMenu);

  links?.forEach((a) => a.addEventListener("click", closeMenu));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.classList.contains("is-menu-open"))
      closeMenu();
  });
})();
(() => {
  const bar = document.querySelector(".auroraHeader__bar");
  if (!bar) return;

  window.addEventListener("scroll", () => {
    const y = Math.min(window.scrollY, 140);
    const a = 0.1 + y / 2000;
    bar.style.background = `rgba(255,255,255,${a})`;
  });
})();
