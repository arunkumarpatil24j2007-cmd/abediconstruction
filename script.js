/**
 * AURA CONSTRUCTIONS KALABURAGI — Core Interactive Script
 * Canvas Scroll Engine + Side-by-Side Slider + Livspace-Style Estimator + Consultation Pill Selectors
 */

(function () {
  'use strict';

  const TOTAL_FRAMES = 152;
  const images = [];
  let loadedCount = 0;
  let currentFrame = 0;
  let targetFrame = 0;
  let isRevealed = false;
  let lastTime = performance.now();

  // DOM Elements
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderText = document.getElementById('loader-text');
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const heroPinSection = document.getElementById('hero-pin-section');
  const scrollHint = document.getElementById('scroll-hint');
  const scrollHintText = document.getElementById('scroll-hint-text');

  const textStage1 = document.getElementById('text-stage-1');
  const textStage2 = document.getElementById('text-stage-2');
  const textStage3 = document.getElementById('text-stage-3');
  const textStage4 = document.getElementById('text-stage-4');

  // Mobile Navigation Controls
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    if (!document.querySelector('.mobile-toggle')) {
      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'mobile-toggle';
      toggleBtn.setAttribute('aria-label', 'Toggle Navigation Menu');
      toggleBtn.innerHTML = '<span></span><span></span><span></span>';
      navbar.appendChild(toggleBtn);

      const navLinks = document.querySelector('.nav-links');
      toggleBtn.addEventListener('click', () => {
        toggleBtn.classList.toggle('active');
        navLinks?.classList.toggle('mobile-open');
      });
    }
  }

  let lenis = null;

  // Initialize Lenis Smooth Scroll
  function initLenis() {
    if (typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        duration: 1.3,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.2,
      });

      lenis.on('scroll', () => {
        updateScrollTarget();
      });

      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  function getFrameUrl(index) {
    const frameNum = String(index + 1).padStart(3, '0');
    return `ezgif-frame-${frameNum}.jpg`;
  }

  function revealExperience() {
    if (isRevealed) return;
    isRevealed = true;
    if (preloader && !preloader.classList.contains('hidden')) {
      preloader.classList.add('hidden');
    }
    initLenis();
    resizeCanvas();
    updateScrollTarget();
    renderFrame(0);
    startRenderLoop();
  }

  function preloadImages() {
    if (!heroPinSection) {
      if (preloader) preloader.classList.add('hidden');
      initLenis();
      return;
    }

    const safetyTimeout = setTimeout(revealExperience, 2500);

    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);

      img.onload = () => {
        loadedCount++;
        if (i === 0) {
          resizeCanvas();
          renderFrame(0);
        }
        updatePreloader(safetyTimeout);
      };

      img.onerror = () => {
        loadedCount++;
        updatePreloader(safetyTimeout);
      };

      images.push(img);
    }
  }

  function updatePreloader(safetyTimeout) {
    const percent = Math.floor((loadedCount / TOTAL_FRAMES) * 100);
    if (loaderBar) loaderBar.style.width = `${percent}%`;
    if (loaderText) loaderText.textContent = `BUILDING KALABURAGI'S LEGACY — ${percent}%`;

    if (loadedCount >= TOTAL_FRAMES) {
      clearTimeout(safetyTimeout);
      setTimeout(revealExperience, 150);
    }
  }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    renderFrame(Math.round(currentFrame));
  }

  function renderFrame(frameIndex) {
    if (!canvas || !ctx) return;
    const safeIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, frameIndex));
    const img = images[safeIndex];

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    const imgRatio = imgWidth / imgHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let renderW, renderH, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
      renderW = canvasWidth;
      renderH = canvasWidth / imgRatio;
      offsetX = 0;
      offsetY = (canvasHeight - renderH) / 2;
    } else {
      renderH = canvasHeight;
      renderW = canvasHeight * imgRatio;
      offsetX = (canvasWidth - renderW) / 2;
      offsetY = 0;
    }

    ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
  }

  function updateScrollTarget() {
    if (!heroPinSection) return;

    const rect = heroPinSection.getBoundingClientRect();
    const totalScrollable = heroPinSection.offsetHeight - window.innerHeight;

    if (totalScrollable <= 0) return;

    const currentScroll = Math.max(0, -rect.top);
    const scrollFraction = Math.min(1, Math.max(0, currentScroll / totalScrollable));

    targetFrame = Math.min(TOTAL_FRAMES - 1, Math.floor(scrollFraction * TOTAL_FRAMES));

    updateTextStages(scrollFraction);
  }

  function updateTextStages(fraction) {
    if (fraction > 0.95) {
      if (scrollHintText) scrollHintText.textContent = "SCROLL FOR CALCULATOR & CTAS";
      scrollHint?.classList.remove('hidden');
    } else if (fraction > 0.03) {
      scrollHint?.classList.add('hidden');
    } else {
      if (scrollHintText) scrollHintText.textContent = "SCROLL TO DISCOVER";
      scrollHint?.classList.remove('hidden');
    }

    if (fraction < 0.22) {
      setStageState(textStage1, 'active');
      setStageState(textStage2, 'idle');
      setStageState(textStage3, 'idle');
      setStageState(textStage4, 'idle');
    }
    else if (fraction >= 0.22 && fraction < 0.26) {
      setStageState(textStage1, 'exit-up');
      setStageState(textStage2, 'idle');
      setStageState(textStage3, 'idle');
      setStageState(textStage4, 'idle');
    }
    else if (fraction >= 0.26 && fraction < 0.48) {
      setStageState(textStage1, 'exit-up');
      setStageState(textStage2, 'active');
      setStageState(textStage3, 'idle');
      setStageState(textStage4, 'idle');
    }
    else if (fraction >= 0.48 && fraction < 0.52) {
      setStageState(textStage1, 'exit-up');
      setStageState(textStage2, 'exit-up');
      setStageState(textStage3, 'idle');
      setStageState(textStage4, 'idle');
    }
    else if (fraction >= 0.52 && fraction < 0.74) {
      setStageState(textStage1, 'exit-up');
      setStageState(textStage2, 'exit-up');
      setStageState(textStage3, 'active');
      setStageState(textStage4, 'idle');
    }
    else if (fraction >= 0.74 && fraction < 0.78) {
      setStageState(textStage1, 'exit-up');
      setStageState(textStage2, 'exit-up');
      setStageState(textStage3, 'exit-up');
      setStageState(textStage4, 'idle');
    }
    else if (fraction >= 0.78 && fraction <= 0.96) {
      setStageState(textStage1, 'exit-up');
      setStageState(textStage2, 'exit-up');
      setStageState(textStage3, 'exit-up');
      setStageState(textStage4, 'active');
    }
    else {
      setStageState(textStage1, 'exit-up');
      setStageState(textStage2, 'exit-up');
      setStageState(textStage3, 'exit-up');
      setStageState(textStage4, 'exit-up');
    }
  }

  function setStageState(element, state) {
    if (!element) return;
    element.classList.remove('active', 'exit-up');
    if (state === 'active') element.classList.add('active');
    if (state === 'exit-up') element.classList.add('exit-up');
  }

  function startRenderLoop() {
    function animate(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const lerpSpeed = 1 - Math.exp(-14 * dt);
      const diff = targetFrame - currentFrame;

      if (Math.abs(diff) > 0.001) {
        currentFrame += diff * lerpSpeed;
        renderFrame(Math.round(currentFrame));
      } else if (Math.round(currentFrame) !== targetFrame) {
        currentFrame = targetFrame;
        renderFrame(targetFrame);
      }

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  // --------------------------------------------------------------------------
  // SIDE-BY-SIDE BEFORE / AFTER SLIDER ENGINE (Homepage Only)
  // --------------------------------------------------------------------------
  function initSideBySideSlider() {
    const container = document.getElementById('side-by-side-container');
    const beforeWrapper = document.getElementById('sbs-before-wrapper');
    const divider = document.getElementById('sbs-divider');

    if (!container || !beforeWrapper || !divider) return;

    let isDragging = false;

    function setPosition(clientX) {
      const rect = container.getBoundingClientRect();
      const x = clientX - rect.left;
      let pct = (x / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));

      beforeWrapper.style.width = `${pct}%`;
      divider.style.left = `${pct}%`;
    }

    container.addEventListener('mousemove', (e) => {
      setPosition(e.clientX);
    });

    container.addEventListener('mouseleave', () => {
      beforeWrapper.style.width = '50%';
      divider.style.left = '50%';
    });

    container.addEventListener('touchstart', (e) => {
      isDragging = true;
      if (e.touches[0]) setPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      if (e.touches[0]) setPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });
  }

  // Event Listeners
  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('touchmove', updateScrollTarget, { passive: true });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      preloadImages();
      initSideBySideSlider();
    });
  } else {
    preloadImages();
    initSideBySideSlider();
  }

})();

// --------------------------------------------------------------------------
// HOUSE CONSTRUCTION ESTIMATOR (Livspace-Inspired Interactive Calculation)
// --------------------------------------------------------------------------
let selectedFloorMultiplier = 1.0;
let selectedPackageRate = 2650;

function selectFloorType(floors, multiplier, btn) {
  selectedFloorMultiplier = multiplier;
  const buttons = btn.parentElement.querySelectorAll('button');
  buttons.forEach(b => b.style.background = 'rgba(0,0,0,0.04)');
  buttons.forEach(b => b.style.borderColor = 'rgba(0,0,0,0.12)');
  buttons.forEach(b => b.style.color = '#111318');
  btn.style.background = '#111318';
  btn.style.color = '#ffffff';
  btn.style.borderColor = '#111318';

  calculateKalaburagiCost();
}

function selectPackage(rate, card) {
  selectedPackageRate = rate;
  const cards = card.parentElement.querySelectorAll('.package-card');
  cards.forEach(c => c.style.borderColor = 'rgba(0,0,0,0.08)');
  cards.forEach(c => c.style.background = '#ffffff');
  card.style.borderColor = 'var(--gold-accent)';
  card.style.background = 'rgba(200,134,16,0.04)';

  const select = document.getElementById('calc-tier');
  if (select) select.value = rate;

  calculateKalaburagiCost();
}

function setSqft(val) {
  const input = document.getElementById('calc-sqft');
  const slider = document.getElementById('calc-sqft-slider');
  if (input) input.value = val;
  if (slider) slider.value = val;
  calculateKalaburagiCost();
}

function calculateKalaburagiCost() {
  const sqftInput = document.getElementById('calc-sqft');
  const tierInput = document.getElementById('calc-tier');
  const resultElem = document.getElementById('calc-result');
  const breakdownElem = document.getElementById('calc-breakdown-text');

  if (!sqftInput || !resultElem) return;

  let sqft = parseFloat(sqftInput.value) || 0;
  let rate = parseFloat(tierInput ? tierInput.value : selectedPackageRate) || selectedPackageRate;

  // Add-ons calculation
  let addonsTotal = 0;
  const addonSolar = document.getElementById('addon-solar');
  const addonSump = document.getElementById('addon-sump');
  const addonSmart = document.getElementById('addon-smart');
  const addonGarden = document.getElementById('addon-garden');

  if (addonSolar && addonSolar.checked) addonsTotal += 180000;
  if (addonSump && addonSump.checked) addonsTotal += 120000;
  if (addonSmart && addonSmart.checked) addonsTotal += 250000;
  if (addonGarden && addonGarden.checked) addonsTotal += 150000;

  let total = (sqft * rate * selectedFloorMultiplier) + addonsTotal;

  let formatted = '';
  if (total >= 10000000) {
    formatted = '₹' + (total / 10000000).toFixed(2) + ' Crores';
  } else {
    formatted = '₹' + (total / 100000).toFixed(2) + ' Lakhs';
  }

  resultElem.textContent = formatted;

  if (breakdownElem) {
    breakdownElem.textContent = `Includes Fe-550D TMT Steel, UltraTech Cement, Shahabad Cladding, Floor Multiplier (${selectedFloorMultiplier}x) & Selected Add-ons.`;
  }
}

// --------------------------------------------------------------------------
// CONSULTATION PILL SELECTORS (Second Screenshot Design Reference)
// --------------------------------------------------------------------------
let selectedDaySlot = "Wed. 19 Aug";
let selectedTimeSlot = "10:00 AM";
let selectedConsultMode = "Sedam Road Studio Visit";

function selectPill(type, value, btn) {
  const parent = btn.parentElement;
  const pills = parent.querySelectorAll('.slot-pill');
  pills.forEach(p => p.classList.remove('active'));
  btn.classList.add('active');

  if (type === 'day') selectedDaySlot = value;
  if (type === 'time') selectedTimeSlot = value;
  if (type === 'mode') selectedConsultMode = value;

  const preview = document.getElementById('pill-booking-preview');
  if (preview) {
    preview.textContent = `${selectedDaySlot} • ${selectedTimeSlot} (${selectedConsultMode})`;
  }
}
