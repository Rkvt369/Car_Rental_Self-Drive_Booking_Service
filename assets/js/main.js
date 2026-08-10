/**
 * DriveGo - Main Script
 * Handles Theme Toggle, RTL Toggle, Navigation Drawer, and Animations.
 */

// Runs the moment this file is reached. Without it, `[data-reveal]` content would
// stay at opacity 0 forever if scripting is unavailable or this file fails to load.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initRTL();
  initNav();
  initBackToTop();
  initReveal();
  initEstimator();
  initPanels();
  initConfigurator();
  initSlider();
  initCounters();
});

/* ==========================================================================
   BACK TO TOP
   ========================================================================== */
function initBackToTop() {
  // Injected rather than repeated in every page's markup
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Back to top');
  btn.innerHTML = '<i class="ph ph-arrow-up"></i>';
  document.body.appendChild(btn);

  const onScroll = () => btn.classList.toggle('is-visible', window.scrollY > 400);

  btn.addEventListener('click', () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   THEME TOGGLE (Dark / Light Mode)
   ========================================================================== */
function initTheme() {
  const themeToggles = document.querySelectorAll('.theme-toggle');
  const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
  const currentTheme = localStorage.getItem('theme');

  // Determine initial theme
  if (currentTheme == 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else if (currentTheme == 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else if (prefersDarkScheme.matches) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  updateThemeIcons();

  themeToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      let theme = document.documentElement.getAttribute('data-theme');
      
      if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
      }
      updateThemeIcons();
    });
  });
}

function updateThemeIcons() {
  const theme = document.documentElement.getAttribute('data-theme');
  const icons = document.querySelectorAll('.theme-toggle i');
  
  icons.forEach(icon => {
    if (theme === 'dark') {
      icon.classList.remove('ph-moon');
      icon.classList.add('ph-sun');
    } else {
      icon.classList.remove('ph-sun');
      icon.classList.add('ph-moon');
    }
  });
}

/* ==========================================================================
   RTL TOGGLE
   ========================================================================== */
function initRTL() {
  const rtlToggles = document.querySelectorAll('.rtl-toggle');
  
  rtlToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      const isRTL = document.documentElement.getAttribute('dir') === 'rtl';
      
      if (isRTL) {
        document.documentElement.setAttribute('dir', 'ltr');
        document.body.classList.remove('rtl');
      } else {
        document.documentElement.setAttribute('dir', 'rtl');
        document.body.classList.add('rtl');
      }
    });
  });
}

/* ==========================================================================
   NAVIGATION DRAWER
   ========================================================================== */
function initNav() {
  const hamburger = document.querySelector('.hamburger');
  const drawer = document.querySelector('.drawer');
  const drawerOverlay = document.querySelector('.drawer-overlay');
  const drawerClose = document.querySelector('.drawer-close');

  if (!hamburger || !drawer) return;

  const toggleDrawer = () => {
    drawer.classList.toggle('active');
    if (drawerOverlay) drawerOverlay.classList.toggle('active');
  };

  hamburger.addEventListener('click', toggleDrawer);
  if (drawerClose) drawerClose.addEventListener('click', toggleDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', toggleDrawer);

  // Smooth sticky header on scroll
  const header = document.querySelector('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
}

/* ==========================================================================
   SCROLL REVEAL
   ========================================================================== */
function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  items.forEach(el => observer.observe(el));
}

/* ==========================================================================
   SHARED HELPERS
   ========================================================================== */
const money = (value) => '₹' + Math.round(value).toLocaleString('en-IN');

// Paints the filled portion of a range input to match its current value
function paintRange(input) {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = ((Number(input.value) - min) / (max - min)) * 100;
  input.style.setProperty('--fill', pct + '%');
}

// Counts an element's text from its current number up to `target`
function animateNumber(el, target, format = (v) => Math.round(v).toString(), duration = 700) {
  // Cancel any in-flight run so rapid updates can't fight over the same element
  if (el._numAnim) cancelAnimationFrame(el._numAnim);

  const settle = () => {
    el._numAnim = null;
    el.dataset.current = target;
    el.textContent = format(target);
  };

  // Skip the tween when frames won't render or motion is unwanted
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.hidden || reduceMotion) {
    settle();
    return;
  }

  const start = performance.now();
  const from = Number(el.dataset.current || 0);

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    if (progress >= 1) {
      settle();
      return;
    }
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = format(from + (target - from) * eased);
    el._numAnim = requestAnimationFrame(step);
  };

  el._numAnim = requestAnimationFrame(step);
}

/* ==========================================================================
   INTERACTIVE: FARE ESTIMATOR
   ========================================================================== */
function initEstimator() {
  const root = document.querySelector('[data-estimator]');
  if (!root) return;

  // Daily rates and per-km excess charges mirror the published pricing page
  const CLASSES = {
    hatchback: { name: 'Urban Agile',       label: 'Hatchback', daily: 1499, perKm: 10, freeKm: 200 },
    sedan:     { name: 'Executive Comfort', label: 'Sedan',     daily: 2299, perKm: 12, freeKm: 200 },
    suv:       { name: 'Terrain Command',   label: 'SUV',       daily: 3499, perKm: 15, freeKm: 250 },
    luxury:    { name: 'Performance Elite', label: 'Luxury',    daily: 8999, perKm: 25, freeKm: 150 }
  };

  // Tiers match the Daily / Weekly (7-29) / Monthly (30+) bands on the pricing page
  const DISCOUNTS = [
    { min: 30, rate: 0.26, note: 'Monthly rate applied' },
    { min: 7,  rate: 0.13, note: 'Weekly rate applied' }
  ];

  const TAX_RATE = 0.18;

  const state = {
    vehicle: 'sedan',
    days: 4,
    distance: 600,
    addons: new Set(['insurance'])
  };

  const classBtns = root.querySelectorAll('[data-class]');
  const daysInput = root.querySelector('[data-days]');
  const distInput = root.querySelector('[data-distance]');
  const addonBtns = root.querySelectorAll('[data-addon]');

  const out = {
    total:      root.querySelector('[data-out="total"]'),
    vehicle:    root.querySelector('[data-out="vehicle"]'),
    perDay:     root.querySelector('[data-out="perday"]'),
    base:       root.querySelector('[data-out="base"]'),
    discount:   root.querySelector('[data-out="discount"]'),
    distance:   root.querySelector('[data-out="distance"]'),
    addons:     root.querySelector('[data-out="addons"]'),
    tax:        root.querySelector('[data-out="tax"]'),
    savings:    root.querySelector('[data-out="savings"]'),
    addonTags:  root.querySelector('[data-out="addon-tags"]'),
    daysLabel:  root.querySelector('[data-label="days"]'),
    distLabel:  root.querySelector('[data-label="distance"]')
  };

  const addonPrice = (btn) => Number(btn.dataset.price || 0);
  const isPerDay = (btn) => btn.dataset.unit === 'day';

  function calculate() {
    const spec = CLASSES[state.vehicle];
    const base = spec.daily * state.days;

    const tier = DISCOUNTS.find(d => state.days >= d.min);
    const discount = tier ? base * tier.rate : 0;

    const includedKm = spec.freeKm * state.days;
    const excessKm = Math.max(0, state.distance - includedKm);
    const distanceCost = excessKm * spec.perKm;

    let addonCost = 0;
    addonBtns.forEach(btn => {
      if (!state.addons.has(btn.dataset.addon)) return;
      addonCost += isPerDay(btn) ? addonPrice(btn) * state.days : addonPrice(btn);
    });

    const subtotal = base - discount + distanceCost + addonCost;
    const tax = subtotal * TAX_RATE;

    return {
      spec, base, discount, tier, includedKm, excessKm,
      distanceCost, addonCost, tax, total: subtotal + tax
    };
  }

  function render() {
    const r = calculate();

    if (out.total) {
      out.total.classList.remove('is-updating');
      void out.total.offsetWidth; // restart the pulse animation
      out.total.classList.add('is-updating');
      animateNumber(out.total, r.total, money);
    }

    if (out.vehicle)  out.vehicle.textContent  = r.spec.name + ' · ' + r.spec.label;
    if (out.perDay)   out.perDay.textContent   = money(r.total / state.days) + ' / day all-in';
    if (out.base)     out.base.textContent     = money(r.base);
    if (out.distance) out.distance.textContent = r.excessKm > 0
      ? money(r.distanceCost) + ' (' + r.excessKm.toLocaleString('en-IN') + ' km extra)'
      : 'Included';
    if (out.addons)   out.addons.textContent   = r.addonCost > 0 ? money(r.addonCost) : '—';
    if (out.tax)      out.tax.textContent      = money(r.tax);

    if (out.discount) {
      out.discount.textContent = r.discount > 0 ? '− ' + money(r.discount) : '—';
    }

    if (out.savings) {
      if (r.tier) {
        out.savings.style.display = 'inline-flex';
        out.savings.querySelector('[data-savings-text]').textContent =
          r.tier.note + ' · save ' + money(r.discount);
      } else {
        out.savings.style.display = 'none';
      }
    }

    if (out.addonTags) {
      const tags = [...addonBtns]
        .filter(btn => state.addons.has(btn.dataset.addon))
        .map(btn => '<span class="quote-addon-tag">' + btn.dataset.name + '</span>');
      out.addonTags.innerHTML = tags.length
        ? tags.join('')
        : '<span class="quote-addon-tag">No extras selected</span>';
    }

    if (out.daysLabel) {
      out.daysLabel.textContent = state.days + (state.days === 1 ? ' day' : ' days');
    }
    if (out.distLabel) {
      out.distLabel.textContent = state.distance.toLocaleString('en-IN') + ' km';
    }
  }

  classBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      state.vehicle = btn.dataset.class;
      classBtns.forEach(b => b.classList.toggle('active', b === btn));
      render();
    });
  });

  addonBtns.forEach(btn => {
    const key = btn.dataset.addon;
    btn.classList.toggle('active', state.addons.has(key));
    btn.setAttribute('aria-pressed', state.addons.has(key));

    btn.addEventListener('click', () => {
      if (state.addons.has(key)) state.addons.delete(key);
      else state.addons.add(key);
      btn.classList.toggle('active', state.addons.has(key));
      btn.setAttribute('aria-pressed', state.addons.has(key));
      render();
    });
  });

  if (daysInput) {
    daysInput.value = state.days;
    paintRange(daysInput);
    daysInput.addEventListener('input', () => {
      state.days = Number(daysInput.value);
      paintRange(daysInput);
      render();
    });
  }

  if (distInput) {
    distInput.value = state.distance;
    paintRange(distInput);
    distInput.addEventListener('input', () => {
      state.distance = Number(distInput.value);
      paintRange(distInput);
      render();
    });
  }

  classBtns.forEach(b => b.classList.toggle('active', b.dataset.class === state.vehicle));
  render();
}

/* ==========================================================================
   INTERACTIVE: EXPANDING EXPERIENCE PANELS
   ========================================================================== */
function initPanels() {
  const group = document.querySelector('[data-panels]');
  if (!group) return;

  const panels = group.querySelectorAll('.panel');
  if (!panels.length) return;

  const activate = (panel) => {
    panels.forEach(p => {
      const isActive = p === panel;
      p.classList.toggle('active', isActive);
      p.setAttribute('aria-expanded', isActive);
    });
  };

  panels.forEach(panel => {
    panel.setAttribute('tabindex', '0');
    panel.addEventListener('click', () => activate(panel));
    panel.addEventListener('mouseenter', () => activate(panel));
    panel.addEventListener('focus', () => activate(panel));
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate(panel);
      }
    });
  });

  activate(panels[0]);
}

/* ==========================================================================
   INTERACTIVE: FLEET CONFIGURATOR
   ========================================================================== */
function initConfigurator() {
  const root = document.querySelector('[data-configurator]');
  if (!root) return;

  const VEHICLES = {
    sedan: {
      tag: 'Sedan',
      name: 'Executive Comfort',
      blurb: 'A composed highway cruiser with adaptive damping and a whisper-quiet cabin.',
      price: 2299,
      img: 'assets/images/config-sedan.jpg',
      meters: { Power: 68, Comfort: 88, Efficiency: 74, Space: 62 },
      specs: ['5 Seats', 'Automatic', '2 Large Bags', '16 km/l']
    },
    suv: {
      tag: 'SUV',
      name: 'Terrain Command',
      blurb: 'Three rows, all-wheel traction and ground clearance built for the long weekend.',
      price: 3499,
      img: 'assets/images/config-suv.jpg',
      meters: { Power: 82, Comfort: 79, Efficiency: 54, Space: 95 },
      specs: ['7 Seats', 'Automatic', '4 Large Bags', '12 km/l']
    },
    electric: {
      tag: 'Electric',
      name: 'Eco Charge',
      blurb: 'Instant torque, zero tailpipe emissions and 480 km of real-world range.',
      price: 5999,
      img: 'assets/images/config-electric.jpg',
      meters: { Power: 90, Comfort: 84, Efficiency: 98, Space: 70 },
      specs: ['5 Seats', 'Single Speed', '2 Large Bags', '480 km range']
    },
    luxury: {
      tag: 'Luxury',
      name: 'Performance Elite',
      blurb: 'Hand-finished interior, launch control, and a soundtrack worth the detour.',
      price: 8999,
      img: 'assets/images/config-luxury.jpg',
      meters: { Power: 99, Comfort: 92, Efficiency: 46, Space: 40 },
      specs: ['2 Seats', 'Automatic', '1 Cabin Bag', '9 km/l']
    }
  };

  const tabs = root.querySelectorAll('[data-vehicle]');
  const swatches = root.querySelectorAll('[data-hue]');
  const stageImg = root.querySelector('[data-stage-img]');
  const tagEl = root.querySelector('[data-config="tag"]');
  const nameEl = root.querySelector('[data-config="name"]');
  const blurbEl = root.querySelector('[data-config="blurb"]');
  const priceEl = root.querySelector('[data-config="price"]');
  const specsEl = root.querySelector('[data-config="specs"]');
  const metersEl = root.querySelector('[data-config="meters"]');

  let currentHue = 0;

  function applyHue() {
    if (!stageImg) return;
    stageImg.style.filter = 'hue-rotate(' + currentHue + 'deg) saturate(1.05)';
  }

  function renderVehicle(key) {
    const v = VEHICLES[key];
    if (!v) return;

    if (stageImg) {
      stageImg.classList.add('swapping');
      setTimeout(() => {
        stageImg.src = v.img;
        stageImg.alt = v.name;
        stageImg.classList.remove('swapping');
      }, 220);
    }

    if (tagEl)   tagEl.textContent   = v.tag;
    if (nameEl)  nameEl.textContent  = v.name;
    if (blurbEl) blurbEl.textContent = v.blurb;

    if (priceEl) {
      animateNumber(priceEl, v.price, (val) => money(val));
    }

    if (specsEl) {
      specsEl.innerHTML = v.specs
        .map(s => '<div class="spec-item"><i class="ph ph-check-circle"></i> ' + s + '</div>')
        .join('');
    }

    if (metersEl) {
      metersEl.innerHTML = Object.entries(v.meters).map(([label, value]) => `
        <div class="meter-row">
          <div class="meter-head"><span>${label}</span><strong>${value}</strong></div>
          <div class="meter-track"><div class="meter-fill" data-target="${value}"></div></div>
        </div>
      `).join('');

      // Let the bars start at zero, then grow on the next frame
      requestAnimationFrame(() => {
        metersEl.querySelectorAll('.meter-fill').forEach(fill => {
          fill.style.width = fill.dataset.target + '%';
        });
      });
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.toggle('active', t === tab));
      renderVehicle(tab.dataset.vehicle);
    });
  });

  swatches.forEach(sw => {
    sw.addEventListener('click', () => {
      swatches.forEach(s => s.classList.toggle('active', s === sw));
      currentHue = Number(sw.dataset.hue);
      applyHue();
    });
  });

  const initial = root.querySelector('[data-vehicle].active') || tabs[0];
  if (initial) {
    initial.classList.add('active');
    renderVehicle(initial.dataset.vehicle);
  }
  applyHue();
}

/* ==========================================================================
   INTERACTIVE: TESTIMONIAL SLIDER
   ========================================================================== */
function initSlider() {
  const root = document.querySelector('[data-slider]');
  if (!root) return;

  const track = root.querySelector('.slider-track');
  const slides = root.querySelectorAll('.slide');
  const dotsWrap = root.querySelector('[data-slider-dots]');
  const prevBtn = root.querySelector('[data-slider-prev]');
  const nextBtn = root.querySelector('[data-slider-next]');
  if (!track || slides.length < 2) return;

  let index = 0;
  let timer = null;

  const dots = [...slides].map((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
    dot.addEventListener('click', () => go(i));
    if (dotsWrap) dotsWrap.appendChild(dot);
    return dot;
  });

  function go(next) {
    index = (next + slides.length) % slides.length;
    // RTL flips the direction the track travels
    const dir = document.documentElement.getAttribute('dir') === 'rtl' ? 1 : -1;
    track.style.transform = 'translateX(' + (dir * index * 100) + '%)';
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
  }

  const start = () => { timer = setInterval(() => go(index + 1), 6000); };
  const stop = () => { clearInterval(timer); };
  const restart = () => { stop(); start(); };

  if (prevBtn) prevBtn.addEventListener('click', () => { go(index - 1); restart(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { go(index + 1); restart(); });

  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { go(index - 1); restart(); }
    if (e.key === 'ArrowRight') { go(index + 1); restart(); }
  });

  go(0);
  start();
}

/* ==========================================================================
   ANIMATED STAT COUNTERS
   ========================================================================== */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const run = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const decimals = Number(el.dataset.decimals || 0);
    animateNumber(
      el,
      target,
      (v) => v.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }) + suffix,
      1400
    );
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(run);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}
