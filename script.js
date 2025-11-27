const burgerBtn = document.querySelector('.burger__btn');
const nav = document.querySelector('.nav');
const navItems = document.querySelectorAll('.nav__item');
const navActive = document.querySelectorAll('.nav__active');



burgerBtn.addEventListener('click', () => {
  nav.classList.toggle('nav__active');
  burgerBtn.classList.toggle('burger__btn-active');
  document.body.classList.toggle('no-scroll');
})

navItems.forEach(item => {
  item.addEventListener('click', () => {
    nav.classList.toggle('nav__active');
    burgerBtn.classList.toggle('burger__btn-active');
    document.body.classList.remove('no-scroll');
  });
})

const year = document.querySelector('.year');
const thisYear = new Date().getFullYear();
year.textContent = thisYear;





document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector(".marquee-track");
  const container = document.querySelector(".marquee-scroll");
  if (!track || !container) return;

  let lastScrollY = window.pageYOffset;
  let animationId = null;
  let isScrolling = false;
  let cloneWidth = 0;
  let x = 0;

  function setupMarquee() {
    // очищаем от старых клонов
    [...track.querySelectorAll(".clone")].forEach(el => el.remove());

    const originalWidth = track.scrollWidth;

    // клонируем, пока ширина не перекроет два раза контейнер
    while (track.scrollWidth < container.offsetWidth * 2) {
      const clone = track.cloneNode(true);
      clone.classList.add("clone");
      track.appendChild(clone);
    }

    cloneWidth = originalWidth;
    x = 0;
    track.style.transform = "translateX(0px)";
  }

  setupMarquee();
  window.addEventListener("resize", setupMarquee);

  window.addEventListener("scroll", () => {
    isScrolling = true;

    if (!animationId) animationId = requestAnimationFrame(animate);

    clearTimeout(window._scrollTimer);
    window._scrollTimer = setTimeout(() => {
      isScrolling = false;
    }, 150);
  });

  function animate() {
    if (!isScrolling) {
      animationId = null;
      return;
    }

    const curr = window.pageYOffset;
    const delta = curr - lastScrollY;
    lastScrollY = curr;

    if (delta !== 0) {
      x -= delta * 0.5;

      // бесшовное повторение
      if (x <= -cloneWidth) x += cloneWidth;
      if (x >= 0) x -= cloneWidth;

      track.style.transform = `translateX(${x}px)`;
    }

    animationId = requestAnimationFrame(animate);
  }
});



// ------------------------------------------------------------------------




document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector(".slider__track");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const prevBtn = document.querySelector(".slider__btn.prev");
  const nextBtn = document.querySelector(".slider__btn.next");
  const viewport = document.querySelector(".slider__viewport");

  if (!track || slides.length === 0 || !prevBtn || !nextBtn || !viewport) return;

  // --- ОТКЛЮЧЕНИЕ СЛАЙДЕРА НА УЗКИХ ЭКРАНАХ (<= 920px) ---
  if (window.innerWidth <= 1100) {
    track.style.transform = "";
    track.style.transition = "";
    track.style.width = "";
    return;
  }

  const gap = 10;
  const visibleSlides = 7;
  const originalLength = slides.length;

  let slideWidth = slides[0].offsetWidth || 208;
  let activeSlideWidth = slides.find(s => s.classList.contains("active"))?.offsetWidth || 316;
  let totalWidth = slideWidth + gap;
  let viewportWidth = viewport.offsetWidth;

  let initialIndex = slides.findIndex(s => s.classList.contains("active"));
  if (initialIndex === -1) initialIndex = 2; // по умолчанию 9-й слайд (index 8)

  const clonesBefore = slides.slice(-visibleSlides).reverse().map(s => s.cloneNode(true));
  const clonesAfter = slides.slice(0, visibleSlides).map(s => s.cloneNode(true));
  clonesBefore.forEach(c => track.prepend(c));
  clonesAfter.forEach(c => track.append(c));

  const allSlides = Array.from(track.querySelectorAll(".slide"));

  track.style.width = `${allSlides.length * totalWidth}px`;

  let positionIndex = visibleSlides + initialIndex;
  let isTransitioning = false;

  function isMobileView() {
    return window.innerWidth <= 920;
  }

  function updateActive(instant = false) {
    if (isMobileView()) return;

    // убрать active со всех
    allSlides.forEach(slide => {
      if (slide.classList.contains("active")) {
        if (instant) slide.style.transition = "none";
        slide.classList.remove("active");
        if (instant) requestAnimationFrame(() => { slide.style.transition = ""; });
      }
    });

    // расчёт translateX (сохранена твоя формула)
    const translateX = viewportWidth * 0.665 - (positionIndex * totalWidth) - activeSlideWidth;

    if (instant) {
      track.style.transition = "none";
      track.style.transform = `translateX(${translateX}px)`;
      void track.offsetWidth; // рефлоу
    } else {
      track.style.transition = "transform 0.6s ease";
      track.style.transform = `translateX(${translateX}px)`;
    }

    // назначаем active
    const activeSlide = allSlides[positionIndex];
    if (activeSlide) {
      if (instant) activeSlide.style.transition = "none";
      requestAnimationFrame(() => {
        activeSlide.classList.add("active");
        if (instant) requestAnimationFrame(() => { activeSlide.style.transition = ""; });
      });
    }

    updateButtonPositions();
  }

  function updateButtonPositions() {
    if (isMobileView()) return;

    // Реальное положение активного слайда относительно viewport
    const activeCenter = viewportWidth * 0.7; // Центр активного слайда
    const activeLeftEdge = activeCenter - (activeSlideWidth / 2); // Левый край активного слайда
    const activeRightEdge = activeCenter + (activeSlideWidth / 2); // Правый край активного слайда

    // Позиция левой стрелки: 16px слева от левого края активного слайда
    const prevLeft = Math.max(0, activeLeftEdge - 330);

    // Позиция правой стрелки: 16px справа от правого края активного слайда
    const nextRight = Math.max(0, viewportWidth - (activeRightEdge - 247));

    prevBtn.style.left = `${prevLeft}px`;
    nextBtn.style.right = `${nextRight}px`;
  }

  function nextSlide() {
    if (isTransitioning || isMobileView()) return;
    isTransitioning = true;
    positionIndex++;
    updateActive();
    track.addEventListener(
      "transitionend",
      () => {
        // если дошли до конца клонов — "перепрыгиваем" на первый реальный
        if (positionIndex >= visibleSlides + originalLength) {
          positionIndex = visibleSlides; // первый реальный
          updateActive(true);
        }
        isTransitioning = false;
      },
      { once: true }
    );
  }

  function prevSlide() {
    if (isTransitioning || isMobileView()) return;
    isTransitioning = true;
    positionIndex--;
    updateActive();
    track.addEventListener(
      "transitionend",
      () => {
        // если дошли до начала клонов — "перепрыгиваем" на последний реальный
        if (positionIndex < visibleSlides) {
          positionIndex = visibleSlides + originalLength - 1; // последний реальный
          updateActive(true);
        }
        isTransitioning = false;
      },
      { once: true }
    );
  }

  // свайпы (сохранён как у тебя)
  let startX = 0;
  track.addEventListener("touchstart", e => {
    if (!isMobileView()) startX = e.touches[0].clientX;
  });
  track.addEventListener("touchend", e => {
    if (!isMobileView()) {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? nextSlide() : prevSlide();
    }
  });

  nextBtn.addEventListener("click", nextSlide);
  prevBtn.addEventListener("click", prevSlide);

  // реагируем на ресайз: пересчёт viewport и ширин, и обновление трека
  window.addEventListener("resize", () => {
    const newViewportWidth = viewport.offsetWidth;
    if (newViewportWidth !== viewportWidth) {
      viewportWidth = newViewportWidth;
      // пересчитать реальные ширины на случай, если css изменился
      slideWidth = slides[0].offsetWidth || slideWidth;
      activeSlideWidth = slides.find(s => s.classList.contains("active"))?.offsetWidth || activeSlideWidth;
      totalWidth = slideWidth + gap;
      // обновить width трека
      track.style.width = `${allSlides.length * totalWidth}px`;
      updateActive(true); // instant пересчёт
    }
  });

  // инициализация
  updateButtonPositions();
  updateActive(true);
});






// Повесь этот скрипт в конце body или в отдельном файле, подключенном после DOM
(function () {
  const item = document.querySelector('.how__item--cross');
  if (!item) return;

  const line1 = item.querySelector('.cross-line--diag1');
  const line2 = item.querySelector('.cross-line--diag2');

  if (!line1 || !line2) return;

  function updateCross() {
    const rect = item.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    // диагональ (в пикселях)
    const d = Math.hypot(w, h); // Math.sqrt(w*w + h*h)

    // угол в радианах; угол между горизонталью и диагональю
    const angleRad = Math.atan2(h, w);
    const angleDeg = angleRad * 180 / Math.PI;

    // применяем
    line1.style.width = `${d}px`;
    line1.style.transform = `rotate(${angleDeg}deg)`;

    line2.style.width = `${d}px`;
    line2.style.transform = `rotate(${-angleDeg}deg)`;
  }

  // Обновляем при загрузке
  updateCross();

  // ResizeObserver для отслеживания изменения размеров самого элемента (лучше, чем window.resize)
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(updateCross);
    ro.observe(item);
  } else {
    // fallback — при ресайзе окна
    window.addEventListener('resize', updateCross);
  }

  // Дополнительно: если на странице есть изменения (например шрифты грузятся или контент появляется),
  // можно запустить обновление ещё раз после window.load
  window.addEventListener('load', updateCross);
})();


document.querySelectorAll('.how__item').forEach(item => {
  if (item.querySelector('.border-left')) return; // уже есть
  
  item.insertAdjacentHTML('afterbegin', 
    '<span class="border-left"></span>' +
    '<span class="border-right"></span>'
  );
});