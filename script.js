// Products Data
const products = [
    {
        id: 1,
        name: "Lavender Dreams",
        price: 125000,
        description: "Aroma lavender yang menenangkan jiwa",
        tags: ["Relaksasi", "Natural"],
        color: "#f0e6d2"
    },
    {
        id: 2,
        name: "Forest Whisper",
        price: 140000,
        description: "Kesegaran hutan dalam setiap helaan",
        tags: ["Energi", "Botani"],
        color: "#e8f5e9"
    },
    {
        id: 3,
        name: "Vanilla Sanctuary",
        price: 135000,
        description: "Kehangatan dan kenyamanan yang abadi",
        tags: ["Nyaman", "Klasik"],
        color: "#fff3e0"
    },
    {
        id: 4,
        name: "Rose Garden",
        price: 150000,
        description: "Keanggunan bunga mawar yang elegan",
        tags: ["Elegan", "Floral"],
        color: "#fce4ec"
    }
];

// Cart Storage
let cart = JSON.parse(localStorage.getItem('ruwaCart')) || [];

// DOM Elements
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const productsGrid = document.getElementById('productsGrid');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');
const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
const checkoutForm = document.getElementById('checkoutForm');
const successModal = document.getElementById('successModal');
const backToHomeBtn = document.getElementById('backToHomeBtn');
const newsletterForm = document.getElementById('newsletterForm');
const contactForm = document.getElementById('contactForm');

// Initialize
function init() {
    renderProducts();
    updateCartUI();
    attachEventListeners();
}

// Render Products
function renderProducts() {
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image-wrapper">
                <div class="product-placeholder">
                    <svg viewBox="0 0 150 200">
                        <rect width="150" height="200" fill="${product.color}" rx="15"/>
                        <ellipse cx="75" cy="60" rx="35" ry="45" fill="${adjustColor(product.color, -20)}" opacity="0.7"/>
                        <rect x="70" y="105" width="10" height="60" fill="${adjustColor(product.color, -40)}" opacity="0.6"/>
                        <circle cx="75" cy="45" r="15" fill="#fff" opacity="0.3"/>
                    </svg>
                </div>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-desc">${product.description}</p>
                <p class="product-price">Rp ${product.price.toLocaleString('id-ID')}</p>
                <div class="product-tags">
                    ${product.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Tambah ke Keranjang</button>
            </div>
        </div>
    `).join('');
}

// Adjust Color Helper
function adjustColor(color, percent) {
    const num = parseInt(color.replace("#",""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R<255?R<1?0:R:255)*0x10000 +
        (G<255?G<1?0:G:255)*0x100 + (B<255?B<1?0:B:255))
        .toString(16).slice(1);
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    showCartNotification(product.name);
}

// Remove from Cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

// Update Quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

// Save Cart
function saveCart() {
    localStorage.setItem('ruwaCart', JSON.stringify(cart));
}

// Update Cart UI
function updateCartUI() {
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Keranjang Anda kosong</p>';
        checkoutBtn.disabled = true;
        checkoutBtn.style.opacity = '0.5';
        return;
    }

    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">Rp ${(item.price * item.quantity).toLocaleString('id-ID')}</p>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.id})">Hapus</button>
        </div>
    `).join('');

    updateCartSummary();
}

// Update Cart Summary
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 500000 ? 0 : 50000;
    const total = subtotal + shipping;

    document.getElementById('subtotal').textContent = `Rp ${subtotal.toLocaleString('id-ID')}`;
    document.getElementById('shipping').textContent = shipping === 0 ? 'Gratis' : `Rp ${shipping.toLocaleString('id-ID')}`;
    document.getElementById('total').textContent = `Rp ${total.toLocaleString('id-ID')}`;
    document.getElementById('checkoutTotal').textContent = `Rp ${total.toLocaleString('id-ID')}`;
}

// Show Cart Notification
function showCartNotification(productName) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #8b6f47 0%, #d4a574 100%);
        color: white;
        padding: 1.5rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(139, 111, 71, 0.3);
        animation: slideInRight 0.5s ease-out;
        z-index: 500;
    `;
    notification.textContent = `✨ "${productName}" ditambahkan ke keranjang`;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-in forwards';
        setTimeout(() => notification.remove(), 500);
    }, 3000);
}

// Cart Modal Toggle
cartBtn.addEventListener('click', () => {
    cartModal.classList.toggle('active');
});

closeCartBtn.addEventListener('click', () => {
    cartModal.classList.remove('active');
});

// Checkout Flow
checkoutBtn.addEventListener('click', () => {
    cartModal.classList.remove('active');
    checkoutModal.classList.add('active');
});

closeCheckoutBtn.addEventListener('click', () => {
    checkoutModal.classList.remove('active');
});

checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Generate Order Number
    const orderNumber = '#RW' + Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    document.getElementById('orderNumber').textContent = orderNumber;

    // Show Success Modal
    checkoutModal.classList.remove('active');
    successModal.classList.add('active');

    // Clear Cart
    cart = [];
    saveCart();
    updateCartUI();

    // Reset Form
    checkoutForm.reset();
});

backToHomeBtn.addEventListener('click', () => {
    successModal.classList.remove('active');
    window.scrollTo(0, 0);
});

// Newsletter
newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showNotification('✨ Terima kasih! Anda telah berlangganan newsletter kami.');
    newsletterForm.reset();
});

// Contact Form
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showNotification('📧 Pesan Anda telah kami terima! Kami akan menghubungi Anda segera.');
    contactForm.reset();
});

// Notification Helper
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #8b6f47 0%, #d4a574 100%);
        color: white;
        padding: 1.5rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(139, 111, 71, 0.3);
        animation: slideInRight 0.5s ease-out;
        z-index: 500;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-in forwards';
        setTimeout(() => notification.remove(), 500);
    }, 4000);
}

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Hamburger Menu
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger) {
    hamburger.addEventListener('click', () => {
        navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
    });
}

// Close Cart Modal when Clicking Outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.cart-modal') && !e.target.closest('.cart-icon-wrapper')) {
        cartModal.classList.remove('active');
    }
});

// ─── GSAP 3D SCROLL ANIMATIONS ──────────────────────────────────────────────

function initGSAPAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Scroll progress bar
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.prepend(progressBar);

    gsap.to(progressBar, {
        width: '100%',
        ease: 'none',
        scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.3
        }
    });

    // ── Hero Parallax 3D ──
    gsap.to('.hero-text', {
        y: -60,
        rotateX: 5,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1
        }
    });

    gsap.to('.hero-image', {
        y: -100,
        rotateY: -8,
        scale: 0.95,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.5
        }
    });

    // Floating elements parallax
    gsap.to('.float-1', {
        y: -120,
        x: 30,
        rotation: 180,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 2
        }
    });

    gsap.to('.float-2', {
        y: -80,
        x: -40,
        rotation: -120,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2
        }
    });

    gsap.to('.float-3', {
        y: -160,
        x: 20,
        rotation: 240,
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 1.8
        }
    });

    // ── Section Header 3D Text Reveal ──
    gsap.utils.toArray('.section-header').forEach(header => {
        gsap.from(header.querySelector('h2'), {
            opacity: 0,
            y: 60,
            rotateX: 90,
            transformOrigin: 'top center',
            duration: 1,
            ease: 'back.out(1.7)',
            scrollTrigger: {
                trigger: header,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            }
        });

        gsap.from(header.querySelector('p'), {
            opacity: 0,
            y: 30,
            duration: 0.8,
            delay: 0.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: header,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // ── Product Cards 3D Flip-In ──
    gsap.utils.toArray('.product-card').forEach((card, i) => {
        gsap.from(card, {
            opacity: 0,
            rotateY: i % 2 === 0 ? 90 : -90,
            rotateX: 15,
            z: -200,
            scale: 0.8,
            duration: 1,
            delay: i * 0.15,
            ease: 'power4.out',
            scrollTrigger: {
                trigger: '.products-grid',
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // ── Testimonials 3D Slide In ──
    gsap.utils.toArray('.testimonial-card').forEach((card, i) => {
        const fromLeft = i % 2 === 0;
        gsap.from(card, {
            opacity: 0,
            x: fromLeft ? -100 : 100,
            rotateY: fromLeft ? 45 : -45,
            z: -150,
            duration: 1.1,
            delay: i * 0.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.testimonials-grid',
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // ── Feature Cards 3D Pop Up ──
    gsap.utils.toArray('.feature-card').forEach((card, i) => {
        gsap.from(card, {
            opacity: 0,
            y: 100,
            rotateX: 60,
            z: -100,
            scale: 0.7,
            duration: 0.9,
            delay: i * 0.15,
            ease: 'back.out(2)',
            scrollTrigger: {
                trigger: '.features-grid',
                start: 'top 80%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // ── Newsletter Section 3D Scale In ──
    gsap.from('.newsletter-content', {
        opacity: 0,
        scale: 0.7,
        rotateX: 30,
        z: -200,
        duration: 1.2,
        ease: 'elastic.out(1, 0.5)',
        scrollTrigger: {
            trigger: '.newsletter',
            start: 'top 75%',
            toggleActions: 'play none none reverse'
        }
    });

    // ── Contact Form 3D Reveal ──
    gsap.from('.contact-form', {
        opacity: 0,
        y: 80,
        rotateX: 40,
        transformOrigin: 'top center',
        duration: 1,
        ease: 'power4.out',
        scrollTrigger: {
            trigger: '.contact',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        }
    });

    // ── About Text Reveal ──
    gsap.from('.about-text', {
        opacity: 0,
        x: -100,
        rotateY: 30,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.about-text',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        }
    });
}

// ── VanillaTilt 3D Hover on Product & Feature Cards ──
function initTiltEffect() {
    if (typeof VanillaTilt === 'undefined') return;

    VanillaTilt.init(document.querySelectorAll('.product-card'), {
        max: 15,
        speed: 400,
        glare: true,
        'max-glare': 0.2,
        perspective: 800,
        scale: 1.05
    });

    VanillaTilt.init(document.querySelectorAll('.feature-card'), {
        max: 10,
        speed: 500,
        glare: true,
        'max-glare': 0.15,
        perspective: 900,
        scale: 1.03
    });

    VanillaTilt.init(document.querySelectorAll('.testimonial-card'), {
        max: 8,
        speed: 600,
        perspective: 1000,
        scale: 1.02
    });
}

// ── Mouse Parallax on Hero ──
function initMouseParallax() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    document.addEventListener('mousemove', (e) => {
        const { innerWidth, innerHeight } = window;
        const x = (e.clientX / innerWidth - 0.5) * 30;
        const y = (e.clientY / innerHeight - 0.5) * 20;

        gsap.to('.hero-text', {
            rotateY: x * 0.3,
            rotateX: -y * 0.3,
            duration: 0.8,
            ease: 'power2.out'
        });

        gsap.to('.hero-image', {
            rotateY: x * 0.5,
            rotateX: -y * 0.5,
            x: x * 0.5,
            y: y * 0.5,
            duration: 1,
            ease: 'power2.out'
        });

        gsap.to('.float-1', { x: x * 1.5, y: y * 1.5, duration: 1.2, ease: 'power2.out' });
        gsap.to('.float-2', { x: -x * 1.2, y: -y * 1.2, duration: 1.4, ease: 'power2.out' });
        gsap.to('.float-3', { x: x * 0.8, y: -y * 0.8, duration: 1, ease: 'power2.out' });
    });
}

// CSS for notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(100px); }
    }
    .scroll-progress {
        position: fixed;
        top: 0;
        left: 0;
        height: 3px;
        background: linear-gradient(90deg, #8b6f47, #d4a574, #8b6f47);
        background-size: 200% 100%;
        animation: shimmer 2s infinite;
        z-index: 9999;
        width: 0%;
    }
    @keyframes shimmer {
        0% { background-position: 0% 50%; }
        100% { background-position: 200% 50%; }
    }
`;
document.head.appendChild(style);

// ── Run after products render ──
function initAllAnimations() {
    if (typeof gsap !== 'undefined') {
        initGSAPAnimations();
        initMouseParallax();
    }
    if (typeof VanillaTilt !== 'undefined') {
        initTiltEffect();
    }
}

// ─── RUWA AI CHAT WIDGET (21st SDK powered) ─────────────────────────────────

const AGENT_API_URL = null; // Set after: npx @21st-sdk/cli deploy

const chatToggle = document.getElementById('chatToggle');
const chatBox    = document.getElementById('chatBox');
const chatClose  = document.getElementById('chatClose');
const chatInput  = document.getElementById('chatInput');
const chatSend   = document.getElementById('chatSend');
const chatMessages = document.getElementById('chatMessages');

const ruwaKnowledge = {
    products: [
        { id: 1, name: "Lavender Dreams",    price: 125000, mood: ["relaksasi","tenang","tidur"],    desc: "Aroma lavender yang menenangkan jiwa" },
        { id: 2, name: "Forest Whisper",     price: 140000, mood: ["energi","segar","produktif"],   desc: "Kesegaran hutan dalam setiap helaan" },
        { id: 3, name: "Vanilla Sanctuary",  price: 135000, mood: ["hangat","nyaman","cozy"],       desc: "Kehangatan dan kenyamanan yang abadi" },
        { id: 4, name: "Rose Garden",        price: 150000, mood: ["romantic","elegan","floral"],   desc: "Keanggunan bunga mawar yang elegan" },
    ],
    faq: {
        "tahan lama": "Aroma Ruwa tahan hingga 6–8 minggu tergantung kondisi ruangan.",
        "bahan":      "Semua produk Ruwa dibuat dari bahan 100% natural tanpa bahan kimia berbahaya.",
        "pengiriman": "Kami mengirimkan ke seluruh Indonesia. Estimasi 2–5 hari kerja.",
        "ongkir":     "Gratis ongkir untuk pembelian di atas Rp 500.000.",
    }
};

function getBotReply(text) {
    const lower = text.toLowerCase();

    if (/semua produk|daftar produk|koleksi/.test(lower)) {
        const list = ruwaKnowledge.products.map(
            p => `🌿 <b>${p.name}</b> — Rp ${p.price.toLocaleString('id-ID')}<br><small>${p.desc}</small>`
        ).join('<br><br>');
        return `Ini koleksi lengkap Ruwa kami:<br><br>${list}<br><br>Mau tahu lebih lanjut tentang salah satunya?`;
    }

    if (/harga|berapa/.test(lower)) {
        return `Harga koleksi Ruwa mulai dari <b>Rp 125.000</b>:<br>
• Lavender Dreams — Rp 125.000<br>
• Forest Whisper — Rp 140.000<br>
• Vanilla Sanctuary — Rp 135.000<br>
• Rose Garden — Rp 150.000<br><br>
Gratis ongkir untuk pembelian >Rp 500.000 ✨`;
    }

    for (const [key, answer] of Object.entries(ruwaKnowledge.faq)) {
        if (lower.includes(key)) return answer;
    }

    for (const product of ruwaKnowledge.products) {
        for (const mood of product.mood) {
            if (lower.includes(mood)) {
                return `Untuk mood <b>${mood}</b>, saya rekomendasikan ✨<br><br>
🌿 <b>${product.name}</b><br>
${product.desc}<br>
<b>Rp ${product.price.toLocaleString('id-ID')}</b><br><br>
Mau langsung ditambahkan ke keranjang?`;
            }
        }
    }

    if (/rekomen|saran|cocok/.test(lower)) {
        return `Saya bisa rekomendasikan aroma yang tepat! Ceritakan dulu:<br><br>
🌸 Mood apa yang ingin Anda rasakan?<br>
(contoh: relaksasi, semangat, romantic, hangat)`;
    }

    if (/halo|hai|hi|hello/.test(lower)) {
        return `Halo! Selamat datang di Ruwa 🌿<br>Saya siap membantu Anda menemukan aroma yang tepat untuk jiwa Anda. Apa yang bisa saya bantu?`;
    }

    return `Terima kasih telah menghubungi Ruwa! 🌿<br>
Saya bisa membantu dengan:<br>
• Rekomendasi aroma sesuai mood<br>
• Info produk & harga<br>
• Cara penggunaan reed diffuser<br><br>
Apa yang ingin Anda ketahui?`;
}

function appendMessage(text, sender) {
    const div = document.createElement('div');
    div.className = `chat-message ${sender}`;
    div.innerHTML = `<div class="message-bubble">${text}</div>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'chat-message bot';
    typing.id = 'typingIndicator';
    typing.innerHTML = `<div class="chat-typing">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
    </div>`;
    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTyping() {
    const t = document.getElementById('typingIndicator');
    if (t) t.remove();
}

async function sendMessage(text) {
    if (!text.trim()) return;
    appendMessage(text, 'user');
    chatInput.value = '';

    // Remove suggestions after first message
    const suggestions = document.querySelector('.chat-suggestions');
    if (suggestions) suggestions.remove();

    showTyping();

    if (AGENT_API_URL) {
        // When 21st agent is deployed, call the real API
        try {
            const res = await fetch(AGENT_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            removeTyping();
            appendMessage(data.reply || data.message, 'bot');
        } catch {
            removeTyping();
            appendMessage(getBotReply(text), 'bot');
        }
    } else {
        // Local knowledge base (until agent deployed)
        setTimeout(() => {
            removeTyping();
            appendMessage(getBotReply(text), 'bot');
        }, 900 + Math.random() * 600);
    }
}

window.sendSuggestion = (text) => sendMessage(text);

chatToggle.addEventListener('click', () => {
    chatBox.classList.toggle('open');
    if (chatBox.classList.contains('open')) chatInput.focus();
});

chatClose.addEventListener('click', () => chatBox.classList.remove('open'));

chatSend.addEventListener('click', () => sendMessage(chatInput.value));

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage(chatInput.value);
});

// GSAP entrance for chat widget
setTimeout(() => {
    gsap && gsap.from('.chat-widget', {
        opacity: 0, y: 30, scale: 0.8,
        duration: 0.8, delay: 1.5,
        ease: 'back.out(1.7)'
    });
}, 200);

console.log('🌿 Ruwa - Ruang Jiwa + 21st AI Chat loaded! ✨');

// Initialize App
init();
// Wait for products to render then init animations
setTimeout(initAllAnimations, 100);
