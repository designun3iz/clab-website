// ============================================
// CLAB Main JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', function() {

  // ---- Mobile Menu Toggle ----
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function() {
      mainNav.classList.toggle('open');
      this.classList.toggle('active');
    });
  }

  // ---- Hero Slider ----
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-pagination .dot');
  let currentSlide = 0;
  let slideInterval;

  function showSlide(index) {
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    if (slides[index]) slides[index].classList.add('active');
    if (dots[index]) dots[index].classList.add('active');
    currentSlide = index;
  }

  function nextSlide() {
    showSlide((currentSlide + 1) % slides.length);
  }

  function startSlider() {
    slideInterval = setInterval(nextSlide, 5000);
  }

  if (slides.length > 0) {
    dots.forEach(dot => {
      dot.addEventListener('click', function() {
        clearInterval(slideInterval);
        showSlide(parseInt(this.dataset.slide));
        startSlider();
      });
    });
    startSlider();
  }

  // ---- Content Carousel ----
  const track = document.getElementById('contentTrack');
  const prevBtn = document.getElementById('contentPrev');
  const nextBtn = document.getElementById('contentNext');
  let carouselPos = 0;

  if (track && prevBtn && nextBtn) {
    const cards = track.children;
    function getCardWidth() {
      if (window.innerWidth <= 768) return track.parentElement.offsetWidth;
      if (window.innerWidth <= 1024) return track.parentElement.offsetWidth / 2;
      return track.parentElement.offsetWidth / 3;
    }

    function moveCarousel(dir) {
      const cardW = getCardWidth() + 24; // gap
      const maxPos = -(cards.length * cardW - track.parentElement.offsetWidth);
      carouselPos += dir * cardW;
      if (carouselPos > 0) carouselPos = 0;
      if (carouselPos < maxPos) carouselPos = maxPos;
      track.style.transform = `translateX(${carouselPos}px)`;
    }

    prevBtn.addEventListener('click', () => moveCarousel(1));
    nextBtn.addEventListener('click', () => moveCarousel(-1));
  }

  // ---- Scroll Reveal ----
  const reveals = document.querySelectorAll('.reveal');
  function checkReveal() {
    reveals.forEach(el => {
      const top = el.getBoundingClientRect().top;
      if (top < window.innerHeight - 80) {
        el.classList.add('visible');
      }
    });
  }
  window.addEventListener('scroll', checkReveal);
  checkReveal();

  // ---- Header scroll effect ----
  const header = document.querySelector('.header');
  if (header) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 10) {
        header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
      } else {
        header.style.boxShadow = 'none';
      }
    });
  }

  // ---- Campaign card hover animation ----
  document.querySelectorAll('.campaign-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-6px)';
    });
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
    });
  });

});
