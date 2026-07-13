/* ═══════════════════════════════════════════════════════════
   RUWA — Ruang Jiwa  |  script-v3.js
   Quiet Luxury — lean, no heavy animation libraries.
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
    <div class="p-card reveal">
      <div class="p-card-img">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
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
  setTimeout(() => el.remove(), 3200);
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

/* ── NAV SCROLL STATE ────────────────────────────────────── */
function initNav() {
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ── SCROLL REVEALS (IntersectionObserver — ringan) ──────── */
function initReveals() {
  const show = (el, delay = 0) => {
    if (el.dataset.shown) return;
    el.dataset.shown = '1';
    setTimeout(() => {
      el.style.transition = 'opacity 0.9s cubic-bezier(0.22,1,0.36,1), transform 0.9s cubic-bezier(0.22,1,0.36,1), clip-path 1.1s cubic-bezier(0.22,1,0.36,1)';
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
      if (el.classList.contains('reveal-img')) el.style.clipPath = 'inset(0% 0 0 0)';
    }, delay);
  };

  const els = [...document.querySelectorAll('.reveal, .reveal-img')];
  els.forEach((el, i) => {
    if (el.classList.contains('p-card')) el.dataset.delay = (i % 4) * 90;
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      // Tampilkan jika terlihat ATAU sudah terlewati (scroll cepat / anchor jump)
      if (e.isIntersecting || e.boundingClientRect.top < 0) {
        show(e.target, Number(e.target.dataset.delay || 0));
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.01, rootMargin: '0px 0px -30px 0px' });

  els.forEach(el => io.observe(el));

  // Jaring pengaman: setiap scroll, tampilkan apa pun yang sudah lewat di atas viewport
  window.addEventListener('scroll', () => {
    els.forEach(el => {
      if (!el.dataset.shown && el.getBoundingClientRect().bottom < window.innerHeight) show(el);
    });
  }, { passive: true });
}

/* ── SUBTLE HERO PARALLAX ────────────────────────────────── */
function initParallax() {
  const heroImg = document.getElementById('heroImg');
  const atmosImg = document.getElementById('atmosImg');
  if (!heroImg) return;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) {
        heroImg.style.transform = `scale(1.06) translateY(${y * 0.12}px)`;
      }
      if (atmosImg) {
        const r = atmosImg.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          const progress = (window.innerHeight - r.top) / (window.innerHeight + r.height);
          atmosImg.style.transform = `translateY(${(progress - 0.5) * -40}px)`;
        }
      }
      ticking = false;
    });
  }, { passive: true });
}

/* ── EVENT BINDINGS ──────────────────────────────────────── */
function bindEvents() {
  document.getElementById('cartBtn').addEventListener('click', () => {
    renderCartUI();
    openModal('cartModal');
  });
  document.getElementById('closeCart').addEventListener('click', () => closeModal('cartModal'));

  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (!cart.length) { toast('Keranjang Anda kosong'); return; }
    closeModal('cartModal');
    openModal('checkoutModal');
  });
  document.getElementById('closeCheckout').addEventListener('click', () => closeModal('checkoutModal'));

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

  document.getElementById('backHome').addEventListener('click', () => {
    closeAllModals();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    toast('Terima kasih! Pesan Anda telah dikirim.');
    e.target.reset();
  });

  document.getElementById('backdrop').addEventListener('click', closeAllModals);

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
  initNav();
  initReveals();
  initParallax();
});

/* Global untuk inline onclick */
window.sendSuggestion = sendSuggestion;
window.addToCart      = addToCart;
window.changeQty      = changeQty;
window.removeFromCart = removeFromCart;
