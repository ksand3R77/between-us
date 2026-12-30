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
})();