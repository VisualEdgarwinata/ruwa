/* ═══════════════════════════════════════════════════════════
   RUWA — Ruang Jiwa  |  script-v2.js
   ═══════════════════════════════════════════════════════════ */

/* ── DATA ────────────────────────────────────────────────── */
const PRODUCTS = [
  { id: 1, name: 'Midnight Serenity', price: 250000, desc: 'Lavender & sandalwood untuk relaksasi mendalam', tag: 'RELAKSASI', img: 'img/p1.png' },
  { id: 2, name: 'Golden Morning',    price: 250000, desc: 'Bergamot & vanilla untuk memulai hari dengan cerah', tag: 'ENERGI', img: 'img/p5.png' },
  { id: 3, name: 'Forest Whisper',    price: 275000, desc: 'Eucalyptus & pine untuk kesegaran alami',  tag: 'KESEGARAN', img: 'img/p4.png' },
  { id: 4, name: 'Bloom Essence',     price: 300000, desc: 'Rose & jasmine untuk keharuman bunga mewah', tag: 'ELEGAN', img: 'img/p6.png' },
];

const CHAT_REPLIES = {
  relaksasi:  'Untuk relaksasi, saya rekomendasikan **Midnight Serenity** — lavender & sandalwood yang menenangkan. Sempurna setelah hari yang panjang.',
  produk:     `Koleksi Ruwa:\n• Midnight Serenity — Rp 250.000\n• Golden Morning — Rp 250.000\n• Forest Whisper — Rp 275.000\n• Bloom Essence — Rp 300.000`,
  harga:      'Harga koleksi Ruwa mulai dari Rp 250.000 hingga Rp 300.000. Semua menggunakan bahan 100% natural.',
  energi:     '**Golden Morning** dengan bergamot & vanilla adalah pilihan tepat untuk memulai hari dengan semangat!',
  alami:      'Semua produk Ruwa dibuat dari bahan 100% natural tanpa kimia berbahaya. **Forest Whisper** paling banyak dipilih untuk kesegaran.',
  default:    'Terima kasih! Silakan tanya tentang produk, aroma untuk relaksasi, energi, atau informasi harga Ruwa.',
};

/* ── CART STATE ──────────────────────────────────────────── */
let cart = JSON.parse(localStorage.getItem('ruwa-cart-v2') || '[]');

function saveCart() {
  localStorage.setItem('ruwa-cart-v2', JSON.stringify(cart));
  renderCartUI();
  updateBadge();
}

function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const existing = cart.find(x => x.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...p, qty: 1 });
  saveCart();
  toast(`${p.name} ditambahkan ke keranjang`);
}

function removeFromCart(id) {
  cart = cart.filter(x => x.id !== id);
  saveCart();
}

function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else saveCart();
}

function calcTotals() {
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const ship = sub === 0 ? 0 : sub > 500000 ? 0 : 25000;
  return { sub, ship, total: sub + ship };
}

function rupiah(n) { return 'Rp ' + n.toLocaleString('id-ID'); }

function updateBadge() {
  const total = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartBadge').textContent = total;
}

function renderCartUI() {
  const el = document.getElementById('cartItems');
  const { sub, ship, total } = calcTotals();
  if (!cart.length) {
    el.innerHTML = '<p class="cart-empty">Keranjang Anda kosong</p>';
  } else {
    el.innerHTML = cart.map(i => `
      <div class="cart-item">
        <div class="ci-info">
          <h4>${i.name}</h4>
          <p>${rupiah(i.price)}</p>
        </div>
        <div class="ci-controls">
          <button class="ci-qty" onclick="changeQty(${i.id},-1)">−</button>
          <span class="ci-count">${i.qty}</span>
          <button class="ci-qty" onclick="changeQty(${i.id},1)">+</button>
          <button class="ci-rm" onclick="removeFromCart(${i.id})">HAPUS</button>
        </div>
      </div>
    `).join('');
  }
  document.getElementById('cartSubtotal').textContent = rupiah(sub);
  document.getElementById('cartShipping').textContent  = rupiah(ship);
  document.getElementById('cartTotal').textContent     = rupiah(total);
  document.getElementById('checkoutTotal').textContent = rupiah(total);
}

/* ── PRODUCT GRID ────────────────────────────────────────── */
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = PRODUCTS.map(p => `
    <div class="p-card">
      <div class="p-card-img">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
        <div class="p-card-overlay"></div>
      </div>
      <div class="p-card-body">
        <p class="p-tag">${p.tag}</p>
        <h3 class="p-name">${p.name}</h3>
        <p class="p-desc">${p.desc}</p>
        <p class="p-price">${rupiah(p.price)}</p>
        <button class="p-btn" onclick="addToCart(${p.id})">TAMBAH KE KERANJANG</button>
      </div>
    </div>
  `).join('');
}

/* ── TOAST ───────────────────────────────────────────────── */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ── MODALS ──────────────────────────────────────────────── */
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.getElementById('backdrop').classList.add('on');
  document.getElementById('chatWidget').style.visibility = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  if (!document.querySelector('.modal.open')) {
    document.getElementById('backdrop').classList.remove('on');
    document.getElementById('chatWidget').style.visibility = '';
  }
}
function closeAllModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('open'));
  document.getElementById('backdrop').classList.remove('on');
  document.getElementById('chatWidget').style.visibility = '';
}

/* ── CHAT ────────────────────────────────────────────────── */
function getBotReply(msg) {
  const m = msg.toLowerCase();
  for (const [key, reply] of Object.entries(CHAT_REPLIES)) {
    if (key !== 'default' && m.includes(key)) return reply;
  }
  return CHAT_REPLIES.default;
}

function appendMsg(text, who) {
  const msgs = document.getElementById('chatMsgs');
  const div = document.createElement('div');
  div.className = `msg ${who}`;
  div.innerHTML = `<div class="msg-bubble">${text.replace(/\n/g,'<br>').replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')}</div>`;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function sendSuggestion(text) {
  document.getElementById('chatInput').value = text;
  sendChat();
}

function sendChat() {
  const inp = document.getElementById('chatInput');
  const msg = inp.value.trim();
  if (!msg) return;
  appendMsg(msg, 'user');
  inp.value = '';
  setTimeout(() => appendMsg(getBotReply(msg), 'bot'), 500);
}

/* ── CUSTOM CURSOR ───────────────────────────────────────── */
function initCursor() {
  const cur    = document.getElementById('cur');
  const curDot = document.getElementById('curDot');
  if (!cur || !curDot) return;
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function loop() {
    cur.style.left    = mx + 'px';
    cur.style.top     = my + 'px';
    curDot.style.left = mx + 'px';
    curDot.style.top  = my + 'px';
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('a, button, .p-card').forEach(el => {
    el.addEventListener('mouseenter', () => cur.style.transform = 'translate(-50%,-50%) scale(1.8)');
    el.addEventListener('mouseleave', () => cur.style.transform = 'translate(-50%,-50%) scale(1)');
  });
}

/* ── 3D HERO MOUSE PARALLAX + FLOAT (multi-layer) ───────── */
function init3DHero() {
  const bottle = document.getElementById('bottleGroup');
  const rings  = document.querySelectorAll('.ring');
  const reeds  = document.querySelector('.reeds');
  if (!bottle) return;

  let tx = 0, ty = 0, cx = 0, cy = 0, t = 0;
  let rx = 0, ry = 0, crx = 0, cry = 0; // ring counter-parallax

  // Document-level for max responsiveness
  document.addEventListener('mousemove', e => {
    const vw = window.innerWidth / 2;
    const vh = window.innerHeight / 2;
    tx = ((e.clientX - vw) / vw) * 38;  // ±38deg — extreme
    ty = ((e.clientY - vh) / vh) * -26; // ±26deg
    rx = -tx * 0.4; // rings counter-rotate
    ry = -ty * 0.4;
  });

  // Reset when leaving window
  document.addEventListener('mouseleave', () => { tx = 0; ty = 0; rx = 0; ry = 0; });

  (function loop() {
    t += 0.013;
    const floatY = Math.sin(t) * 16;

    // Bottle: fast lerp for snappy feel
    cx  += (tx  - cx)  * 0.08;
    cy  += (ty  - cy)  * 0.08;
    crx += (rx  - crx) * 0.05;
    cry += (ry  - cry) * 0.05;

    bottle.style.transform =
      `translateY(${floatY}px) rotateY(${cx}deg) rotateX(${cy}deg)`;

    // Rings: counter-parallax for depth feel
    rings.forEach((r, i) => {
      const factor = 0.6 + i * 0.15;
      r.style.transform = `rotateX(75deg) translateX(${crx * factor}px) translateY(${cry * factor}px)`;
    });

    // Reeds: subtle lateral sway
    if (reeds) reeds.style.transform =
      `translateX(-50%) rotateZ(${cx * 0.12}deg)`;

    requestAnimationFrame(loop);
  })();
}

/* ── SCROLL PROGRESS ─────────────────────────────────────── */
function initScrollProgress() {
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    document.querySelector('.scroll-bar').style.width = (window.scrollY / h * 100) + '%';
  });
}

/* ── NAV SHRINK ──────────────────────────────────────────── */
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
  });
}

/* ── COUNTER ANIMATION ───────────────────────────────────── */
function animateCounters(el) {
  el.querySelectorAll('.ls-num').forEach(span => {
    const target = +span.dataset.target;
    let start = 0;
    const step = target / 50;
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      span.textContent = Math.floor(start);
      if (start >= target) clearInterval(timer);
    }, 30);
  });
}

/* ── STORY SCROLL (GSAP-driven) ──────────────────────────── */
function initStoryScroll() {
  // Handled inside initGSAP via ScrollTrigger
}

/* ── PRELOADER ───────────────────────────────────────────── */
function initPreloader() {
  const pre    = document.getElementById('preloader');
  const fill   = document.getElementById('preFill');
  if (!pre || !gsap) return;

  const tl = gsap.timeline();
  tl.to('.pre-logo-mark', { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.4)' })
    .to('.pre-wordmark',  { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }, '-=0.2')
    .to('.pre-tagline',   { opacity: 1, duration: 0.4 }, '-=0.1')
    .to(fill,             { width: '100%', duration: 1.1, ease: 'power2.inOut' }, '-=0.1')
    .to(['.pre-logo-mark','.pre-wordmark','.pre-tagline'], {
        opacity: 0, y: -20, duration: 0.4, stagger: 0.05, ease: 'power2.in'
      }, '+=0.15')
    .to(pre, {
        yPercent: -100, duration: 0.75, ease: 'power3.inOut',
        onComplete: () => { pre.style.display = 'none'; }
      }, '-=0.15');
}

/* ── LENIS SMOOTH SCROLL — removed (conflict with ScrollTrigger) ── */
function initLenis() { /* disabled */ }

/* ── SPLIT TEXT REVEAL ───────────────────────────────────── */
function initSplitReveal() {
  const targets = document.querySelectorAll(
    '.ls-text h2, .contact-form-side h2, .products-title'
  );
  targets.forEach(el => {
    const nodes = [...el.childNodes];
    el.innerHTML = '';
    const chars = [];
    nodes.forEach(node => {
      if (node.nodeType === 3) {
        [...node.textContent].forEach(c => {
          const s = document.createElement('span');
          s.className = 'char';
          s.style.display = 'inline-block';
          s.textContent = c === ' ' ? ' ' : c;
          el.appendChild(s);
          chars.push(s);
        });
      } else if (node.tagName === 'BR') {
        el.appendChild(document.createElement('br'));
      } else if (node.tagName === 'EM') {
        const em = document.createElement('em');
        [...node.textContent].forEach(c => {
          const s = document.createElement('span');
          s.className = 'char';
          s.style.display = 'inline-block';
          s.textContent = c === ' ' ? ' ' : c;
          em.appendChild(s);
          chars.push(s);
        });
        el.appendChild(em);
      }
    });
    gsap.set(chars, { yPercent: 110, opacity: 0, rotateX: -40 });
    gsap.to(chars, {
      yPercent: 0, opacity: 1, rotateX: 0,
      duration: 0.65, stagger: 0.022, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' }
    });
  });
}

/* ── MAGNETIC BUTTONS ────────────────────────────────────── */
function initMagnetic() {
  document.querySelectorAll('.btn-gold, .btn-outline, #cartBtn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width  / 2)) * 0.28;
      const y = (e.clientY - (r.top  + r.height / 2)) * 0.28;
      gsap.to(btn, { x, y, duration: 0.28, ease: 'power2.out', overwrite: true });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.65, ease: 'elastic.out(1, 0.55)' });
    });
  });
}

/* ── 3D CARD TILT ────────────────────────────────────────── */
function initCardTilt() {
  document.querySelectorAll('.p-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r   = card.getBoundingClientRect();
      const x   = (e.clientX - r.left) / r.width  - 0.5;
      const y   = (e.clientY - r.top)  / r.height - 0.5;
      gsap.to(card, {
        rotateY: x * 14, rotateX: -y * 14, scale: 1.04,
        duration: 0.35, ease: 'power2.out', overwrite: true
      });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateY: 0, rotateX: 0, scale: 1,
        duration: 0.7, ease: 'power3.out'
      });
    });
  });
}

/* ── SECTION LABEL IN-VIEW ───────────────────────────────── */
function initLabelReveal() {
  document.querySelectorAll('.section-label').forEach(el => {
    ScrollTrigger.create({
      trigger: el, start: 'top 88%',
      onEnter: () => el.classList.add('in-view'),
    });
  });
}

/* ── GSAP ANIMATIONS ─────────────────────────────────────── */
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  /* ── Hero entrance ── */
  gsap.set('.hero-left',         { x: -50, opacity: 0 });
  gsap.set('.hero-right',        { x:  50, opacity: 0 });
  gsap.set('.hero-giant.top',    { y: -40, opacity: 0 });
  gsap.set('.hero-giant.bottom', { y:  40, opacity: 0 });
  gsap.set('.hero-scroll-cue',   { opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to('.hero-left',          { x: 0, opacity: 1, duration: 1.2 }, 0.3)
    .to('.hero-right',         { x: 0, opacity: 1, duration: 1.2 }, 0.3)
    .to('.hero-giant.top',     { y: 0, opacity: 1, duration: 1.4 }, 0.5)
    .to('.hero-giant.bottom',  { y: 0, opacity: 1, duration: 1.4 }, 0.7)
    .to('.hero-scroll-cue',    { opacity: 1, duration: 1 },          1.1);

  /* ── HERO → STORY: CLIP-PATH CIRCLE WIPE (zero pixelation) ── */
  const heroZoom = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=200%',
      pin: true,
      scrub: 1,
      anticipatePin: 1,
    }
  });
  heroZoom
    // Phase 1: text + rings fade out
    .to(['.hero-left','.hero-right','.hero-scroll-cue'], {
      opacity: 0, y: -20, duration: 0.25, ease: 'power2.in'
    }, 0)
    .to('.hero-giant', { opacity: 0, duration: 0.2 }, 0)
    .to('.ring',       { opacity: 0, scale: 1.6, duration: 0.3 }, 0)
    // Phase 2: zoom into bottle scene
    .to('#scene3d', {
      scale: 5, opacity: 0, duration: 0.75,
      ease: 'power3.in', transformOrigin: '50% 58%'
    }, 0.25);

  /* ── Story: horizontal scroll (pin + translateX) ── */
  gsap.to('#storyTrack', {
    x: () => -(document.getElementById('storyTrack').scrollWidth - window.innerWidth),
    ease: 'none',
    scrollTrigger: {
      trigger: '#story',
      start: 'top top',
      end: () => '+=' + (document.getElementById('storyTrack').scrollWidth - window.innerWidth),
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    }
  });

  /* ── Products ── */
  gsap.utils.toArray('.p-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.7, delay: i * 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' }
      }
    );
  });

  /* ── Lifestyle ── */
  gsap.fromTo('.ls-text h2', { opacity:0, y:30 }, { opacity:1, y:0, duration:1, ease:'power2.out',
    scrollTrigger: { trigger: '.lifestyle', start: 'top 70%' }
  });
  gsap.fromTo('.ls-text p', { opacity:0, y:20 }, { opacity:1, y:0, duration:1, delay:0.15, ease:'power2.out',
    scrollTrigger: { trigger: '.lifestyle', start: 'top 70%' }
  });
  gsap.utils.toArray('.ls-stat').forEach((s, i) => {
    gsap.fromTo(s, { opacity:0, y:20 }, { opacity:1, y:0, duration:0.8, delay: i*0.15, ease:'power2.out',
      scrollTrigger: {
        trigger: '.ls-stats', start: 'top 85%',
        onEnter: () => animateCounters(document.querySelector('.ls-stats'))
      }
    });
  });
  gsap.to('.ls-img.a', { yPercent: -12, ease:'none', scrollTrigger:{ trigger:'.lifestyle', start:'top bottom', end:'bottom top', scrub:true } });
  gsap.to('.ls-img.b', { yPercent:  12, ease:'none', scrollTrigger:{ trigger:'.lifestyle', start:'top bottom', end:'bottom top', scrub:true } });

  /* ── Features ── */
  gsap.utils.toArray('.f-item').forEach((f, i) => {
    gsap.fromTo(f, { opacity:0, y:25 }, { opacity:1, y:0, duration:0.7, delay:i*0.1, ease:'power2.out',
      scrollTrigger: { trigger: '.features', start: 'top 78%' }
    });
  });

  /* ── Contact ── */
  gsap.to('.contact-img', {
    yPercent: -10, ease:'none',
    scrollTrigger: { trigger:'.contact', start:'top bottom', end:'bottom top', scrub:true }
  });

  /* ── Image clip-path reveals ── */
  gsap.utils.toArray('.sc-img, .contact-img-side').forEach(el => {
    gsap.fromTo(el,
      { clipPath: 'inset(100% 0 0 0)' },
      { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none none' }
      }
    );
  });

  /* ── Lifestyle images staggered clip reveal ── */
  gsap.utils.toArray('.ls-img').forEach((img, i) => {
    gsap.fromTo(img,
      { clipPath: 'inset(0 100% 0 0)' },
      { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power3.out', delay: i * 0.15,
        scrollTrigger: { trigger: img, start: 'top 88%', toggleActions: 'play none none none' }
      }
    );
  });

  /* ── Feature items enhanced ── */
  gsap.utils.toArray('.f-item').forEach((f, i) => {
    gsap.fromTo(f.querySelector('.f-n'),
      { width: 0 }, { width: 'auto', duration: 0.5, delay: i * 0.1,
        scrollTrigger: { trigger: '.features', start: 'top 78%' }
      }
    );
  });

  /* ── Footer logo dramatic reveal ── */
  gsap.fromTo('.footer-logo',
    { opacity: 0, letterSpacing: '20px' },
    { opacity: 1, letterSpacing: '4px', duration: 1.2, ease: 'power2.out',
      scrollTrigger: { trigger: '.footer', start: 'top 90%' }
    }
  );
}

/* ── EVENT BINDINGS ──────────────────────────────────────── */
function bindEvents() {
  /* Cart open */
  document.getElementById('cartBtn').addEventListener('click', () => {
    renderCartUI();
    openModal('cartModal');
  });
  document.getElementById('closeCart').addEventListener('click', () => closeModal('cartModal'));

  /* Checkout */
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (!cart.length) { toast('Keranjang Anda kosong'); return; }
    closeModal('cartModal');
    openModal('checkoutModal');
  });
  document.getElementById('closeCheckout').addEventListener('click', () => closeModal('checkoutModal'));

  /* Checkout form submit */
  document.getElementById('checkoutForm').addEventListener('submit', e => {
    e.preventDefault();
    const num = '#RW' + String(Math.floor(Math.random() * 9999)).padStart(4, '0');
    document.getElementById('orderNumber').textContent = num;
    closeModal('checkoutModal');
    openModal('successModal');
    cart = [];
    saveCart();
    e.target.reset();
  });

  /* Success back */
  document.getElementById('backHome').addEventListener('click', () => {
    closeAllModals();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* Contact form */
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    toast('Terima kasih! Pesan Anda telah dikirim.');
    e.target.reset();
  });

  /* Backdrop click */
  document.getElementById('backdrop').addEventListener('click', closeAllModals);

  /* Chat */
  document.getElementById('chatToggle').addEventListener('click', () => {
    document.getElementById('chatBox').classList.toggle('open');
  });
  document.getElementById('chatClose').addEventListener('click', () => {
    document.getElementById('chatBox').classList.remove('open');
  });
  document.getElementById('chatSend').addEventListener('click', sendChat);
  document.getElementById('chatInput').addEventListener('keypress', e => {
    if (e.key === 'Enter') sendChat();
  });
}

/* ── INIT ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateBadge();
  renderCartUI();
  bindEvents();
  initScrollProgress();
  initNav();
  initCursor();
  init3DHero();
  initStoryScroll();

  /* Wait for GSAP + Lenis to load (deferred) */
  const waitGSAP = setInterval(() => {
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      clearInterval(waitGSAP);
      initPreloader();
      initGSAP();
      initSplitReveal();
      initMagnetic();
      initCardTilt();
      initLabelReveal();
    }
  }, 100);
});

/* Make sendSuggestion globally accessible for inline onclick */
window.sendSuggestion = sendSuggestion;
window.addToCart      = addToCart;
window.changeQty      = changeQty;
window.removeFromCart = removeFromCart;
