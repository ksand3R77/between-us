/* ============================================================
   «между нами» — этап 2: экран открытия + плавный скролл
   Лайтбокс, музыка и записка — этап 3.
   ============================================================ */

(function () {
  "use strict";

  var overlay = document.getElementById("opening");
  var openBtn = document.getElementById("openBtn");
  var cover = document.getElementById("cover");

  if (!overlay || !openBtn || !cover) return;

  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Заполняется ниже: запуск музыки по клику «открыть подарок»
  var startGiftMusic = null;

  function prefersReducedMotion() {
    return reduceMotionQuery.matches;
  }

  // Блокируем прокрутку, пока оверлей открыт
  document.body.classList.add("is-locked");

  function unlockAndFocusCover() {
    document.body.classList.remove("is-locked");
    cover.setAttribute("tabindex", "-1");
    cover.focus({ preventScroll: true });
  }

  function hideOverlayImmediately() {
    overlay.classList.add("is-hidden");
    unlockAndFocusCover();
  }

  function openGift() {
    if (overlay.classList.contains("is-hidden")) return;

    // Музыка стартует по клику на «открыть подарок» (громкость задаётся ниже)
    if (startGiftMusic) startGiftMusic();

    if (prefersReducedMotion()) {
      // Без анимации — сразу скрываем оверлей
      hideOverlayImmediately();
      return;
    }

    // Короткая анимация «распечатки», затем плавное исчезновение
    openBtn.disabled = true;
    overlay.classList.add("is-opening");

    window.setTimeout(function () {
      overlay.classList.add("is-hidden");
      unlockAndFocusCover();
    }, 700);
  }

  openBtn.addEventListener("click", openGift);

  // Плавный скролл для якоря «листать дальше»
  var scrollLinks = document.querySelectorAll("a[data-scroll]");
  scrollLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var targetId = link.getAttribute("href");
      if (!targetId || targetId.charAt(0) !== "#") return;

      var target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth"
      });
    });
  });

  // ---------- Лайтбокс для раздела 4 (#moments) ----------
  var lightbox = document.getElementById("lightbox");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxContent = document.getElementById("lightboxContent");
  var lightboxPlaceholder = document.getElementById("lightboxPlaceholder");
  var lightboxImage = document.getElementById("lightboxImage");
  var lightboxCaption = document.getElementById("lightboxCaption");
  var momentButtons = document.querySelectorAll("#moments .moments__item");
  var lastFocused = null;

  function focusableInLightbox() {
    return lightbox.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])");
  }

  function openLightbox(button) {
    lastFocused = button;

    var cardImage = button.querySelector(".polaroid__photo img");
    var src =
      (cardImage && !cardImage.hidden && cardImage.getAttribute("src")) ||
      button.getAttribute("data-src") ||
      "";
    var placeholderText = button.querySelector(".polaroid__placeholder-text");
    lightboxPlaceholder.textContent = placeholderText
      ? placeholderText.textContent
      : "[фото появится позже]";
    lightboxCaption.textContent =
      (button.querySelector(".polaroid__caption") || {}).textContent || "";

    // Заглушка, пока нет реальных файлов: показываем текст-плейсхолдер
    lightboxImage.hidden = true;
    lightboxImage.removeAttribute("src");
    lightboxImage.onload = null;
    lightboxImage.onerror = null;

    if (src) {
      lightboxImage.alt = button.getAttribute("aria-label") || "фотография";
      lightboxImage.src = src;
      lightboxImage.hidden = false;
      lightboxImage.onload = function () {
        lightboxPlaceholder.hidden = true;
      };
      lightboxImage.onerror = function () {
        // Файла ещё нет — остаётся текстовая заглушка
        lightboxImage.hidden = true;
        lightboxPlaceholder.hidden = false;
      };
    }

    lightbox.hidden = false;
    if (!prefersReducedMotion()) {
      lightbox.classList.add("is-animating");
    }
    document.body.classList.add("is-locked");
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightbox.classList.remove("is-animating");
    document.body.classList.remove("is-locked");
    if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  momentButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      openLightbox(button);
    });
  });

  if (lightbox && lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);

    lightbox.querySelector(".lightbox__backdrop").addEventListener("click", closeLightbox);

    // Esc и focus trap
    lightbox.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeLightbox();
        return;
      }
      if (event.key === "Tab") {
        var focusables = focusableInLightbox();
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  // Плавное появление карточек раздела 3 при скролле
  var historyCards = document.querySelectorAll("#history .history__card");

  if (historyCards.length) {
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      historyCards.forEach(function (card) {
        card.classList.add("is-visible");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2 }
      );
      historyCards.forEach(function (card) {
        observer.observe(card);
      });
    }
  }

  // ---------- Раздел 7. Последняя записка (#note) ----------
  var noteSection = document.getElementById("note");
  var noteToggle = document.getElementById("noteToggle");
  var noteSheet = document.getElementById("noteSheet");

  function setNoteOpen(open) {
    if (!noteSection || !noteToggle) return;

    noteSection.classList.toggle("is-open", open);
    noteToggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (noteSheet) {
      noteSheet.setAttribute("aria-hidden", open ? "false" : "true");
    }
  }

  if (noteSection && noteToggle && noteSheet) {
    // sessionStorage больше не используется: при каждой загрузке
    // записка всегда свёрнута (начальное состояние задаёт HTML/CSS)
    setNoteOpen(false);

    noteToggle.addEventListener("click", function () {
      var isOpen = noteSection.classList.contains("is-open");
      setNoteOpen(!isOpen);
    });
  }

  // ---------- Музыка: плавающая кнопка ----------
  var bgAudio = document.getElementById("bgAudio");
  var musicToggle = document.getElementById("musicToggle");

  if (bgAudio && musicToggle) {
    var musicMissing = false;

    // Постоянная громкость 50% (осознанное решение)
    bgAudio.volume = 0.5;

    // Запуск музыки при открытии подарка; ошибки глотаем,
    // состояние кнопки обновят события play/error ниже
    startGiftMusic = function () {
      if (musicMissing) return;
      var playPromise = bgAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          markMusicMissing();
        });
      }
    };

    function setMusicState(playing) {
      musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
      musicToggle.setAttribute(
        "aria-label",
        playing ? "поставить музыку на паузу" : "включить музыку"
      );
      var label = musicToggle.querySelector(".music-toggle__label");
      if (label) {
        label.textContent = playing ? "пауза" : "музыка";
      }
    }

    function markMusicMissing() {
      musicMissing = true;
      musicToggle.disabled = true;
      musicToggle.setAttribute("aria-label", "музыка недоступна");
      musicToggle.setAttribute("aria-pressed", "false");
      var label = musicToggle.querySelector(".music-toggle__label");
      if (label) label.textContent = "нет трека";
    }

    // Файла нет или ошибка загрузки — сайт продолжает работать нормально
    bgAudio.addEventListener("error", markMusicMissing);

    bgAudio.addEventListener("play", function () {
      setMusicState(true);
    });

    bgAudio.addEventListener("pause", function () {
      setMusicState(false);
    });

    musicToggle.addEventListener("click", function () {
      if (musicMissing) return;

      if (!bgAudio.paused) {
        bgAudio.pause();
        return;
      }

      // Продолжить или начать; ошибки глотаем, чтобы сайт не падал
      var playPromise = bgAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          markMusicMissing();
        });
      }
    });
  }
})();