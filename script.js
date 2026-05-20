// ── JACOB SPORTS — script.js ──

const PRODUCTS = [
  { id: 1,  name: 'Pro Elite Running Shoes',       cat: 'Footwear',    price: 14500, oldPrice: 17000, emoji: '👟', badge: 'Best Seller', desc: 'Lightweight carbon-plate running shoes built for speed and endurance.' },
  { id: 2,  name: 'Jacob Training Gloves',         cat: 'Accessories', price: 5500,  oldPrice: null,  emoji: '🥊', badge: 'New',         desc: 'Premium leather gloves with wrist support for heavy bag and pad work.' },
  { id: 3,  name: 'Carbon Fibre Badminton Racket', cat: 'Racket Sports',price: 8500,  oldPrice: 11000, emoji: '🏸', badge: 'Sale',        desc: 'Tournament-grade racket with isometric head for a larger sweet spot.' },
  { id: 4,  name: 'All-Sport Water Bottle 1L',     cat: 'Accessories', price: 2800,  oldPrice: null,  emoji: '💧', badge: null,          desc: 'Insulated stainless steel bottle — keeps drinks cold for 24 hours.' },
  { id: 5,  name: 'Match Football – Size 5',       cat: 'Football',    price: 6500,  oldPrice: null,  emoji: '⚽', badge: null,          desc: 'FIFA-quality match ball with butyl bladder for consistent bounce.' },
  { id: 6,  name: 'Weightlifting Barbell 20kg',    cat: 'Gym & Fitness',price: 25000, oldPrice: 28000, emoji: '🏋️', badge: 'Sale',      desc: 'Olympic-specification straight bar with knurled grip zones.' },
  { id: 7,  name: 'Pro Swim Goggles',              cat: 'Swimming',    price: 4000,  oldPrice: null,  emoji: '🥽', badge: 'New',         desc: 'Anti-fog UV-protected lenses with dual-seal silicone gaskets.' },
  { id: 8,  name: 'Compression Run Tights',        cat: 'Apparel',     price: 7500,  oldPrice: 9000,  emoji: '🩱', badge: 'Sale',        desc: 'Graduated compression fabric for muscle support and faster recovery.' },
  { id: 9,  name: 'Basketball – Indoor/Outdoor',   cat: 'Basketball',  price: 8000,  oldPrice: null,  emoji: '🏀', badge: null,          desc: 'Composite leather with deep channel design for superior grip and control.' },
  { id: 10, name: 'Tennis Racket Pro 300g',        cat: 'Racket Sports',price: 12000, oldPrice: 15000, emoji: '🎾', badge: 'Best Seller', desc: 'Graphite frame with open string pattern for heavy topspin players.' },
  { id: 11, name: 'Resistance Band Set (5pc)',     cat: 'Gym & Fitness',price: 3500,  oldPrice: null,  emoji: '💪', badge: null,          desc: 'Five resistance levels from light to ultra-heavy for full-body training.' },
  { id: 12, name: 'Cycling Helmet Pro',            cat: 'Cycling',     price: 9500,  oldPrice: null,  emoji: '⛑️', badge: 'New',         desc: 'Aerodynamic shell with 18 vents and MIPS brain protection system.' },
];

// ── Cart State ──
let cart = JSON.parse(localStorage.getItem('jacob_cart') || '[]');

function saveCart() {
  localStorage.setItem('jacob_cart', JSON.stringify(cart));
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

function addToCart(id) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`✓ ${product.name} added to cart`);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
  renderCartPage();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  updateCartUI();
  renderCartPage();
}

function updateCartUI() {
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = getCartCount();
  });
}

// ── Toast ──
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ── Product Card Builder ──
function buildProductCard(p) {
  const badgeHtml = p.badge
    ? `<span class="badge ${p.badge === 'Sale' ? 'sale' : ''}">${p.badge}</span>`
    : '';
  const oldPriceHtml = p.oldPrice
    ? `<span class="old-price">KSh ${p.oldPrice.toLocaleString()}</span>`
    : '';
  return `
    <div class="product-card">
      <div class="product-img">
        ${badgeHtml}
        ${p.emoji}
      </div>
      <div class="product-info">
        <p class="product-cat">${p.cat}</p>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-footer">
          <div>
            <span class="product-price">KSh ${p.price.toLocaleString()}</span>
            ${oldPriceHtml}
          </div>
          <button class="add-to-cart" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>
    </div>
  `;
}

// ── Index Page: Featured Products ──
function renderFeatured() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;
  const featured = PRODUCTS.filter(p => p.badge).slice(0, 4);
  grid.innerHTML = featured.map(buildProductCard).join('');
}

// ── Shop Page ──
function renderShop() {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  let filtered = [...PRODUCTS];

  // Category filter
  const checkedCats = [...document.querySelectorAll('.cat-filter:checked')].map(el => el.value);
  if (checkedCats.length) {
    filtered = filtered.filter(p => checkedCats.includes(p.cat));
  }

  // Price filter
  const maxPrice = parseInt(document.getElementById('price-range')?.value || 999);
  filtered = filtered.filter(p => p.price <= maxPrice);

  // Sort
  const sort = document.getElementById('sort-select')?.value || 'default';
  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));

  const countEl = document.getElementById('results-count');
  if (countEl) countEl.textContent = `${filtered.length} products`;

  grid.innerHTML = filtered.length
    ? filtered.map(buildProductCard).join('')
    : '<p style="color:var(--gray);padding:2rem 0;">No products match your filters.</p>';
}

function initShopFilters() {
  const priceRange = document.getElementById('price-range');
  const priceDisplay = document.getElementById('price-display');

  if (priceRange) {
    priceRange.addEventListener('input', () => {
      priceDisplay.textContent = `Up to KSh ${parseInt(priceRange.value).toLocaleString()}`;
      renderShop();
    });
  }

  document.querySelectorAll('.cat-filter').forEach(el => {
    el.addEventListener('change', renderShop);
  });

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) sortSelect.addEventListener('change', renderShop);
}

// ── Cart Page ──
function renderCartPage() {
  const container = document.getElementById('cart-items');
  const summaryEl = document.getElementById('cart-summary-block');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Head to the shop and find something great.</p>
        <a href="shop.html" class="btn-primary" style="display:inline-block;margin-top:1.5rem;">Shop Now</a>
      </div>`;
    if (summaryEl) summaryEl.style.display = 'none';
    return;
  }

  if (summaryEl) summaryEl.style.display = 'block';

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-info">
        <p class="cart-item-cat">${item.cat}</p>
        <p class="cart-item-name">${item.name}</p>
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <div>
        <p class="cart-item-price">KSh ${(item.price * item.qty).toLocaleString()}</p>
        <button class="remove-btn" onclick="removeFromCart(${item.id})" title="Remove">✕</button>
      </div>
    </div>
  `).join('');

  const subtotal = getCartTotal();
  const shipping = subtotal > 10000 ? 0 : 500;
  const total = subtotal + shipping;

  document.getElementById('subtotal').textContent = `KSh ${subtotal.toLocaleString()}`;
  document.getElementById('shipping').textContent = shipping === 0 ? 'FREE' : `KSh ${shipping.toLocaleString()}`;
  document.getElementById('total').textContent = `KSh ${total.toLocaleString()}`;
}

function checkout() {
  if (cart.length === 0) return;
  showToast('🎉 Order placed! Thank you for shopping with Jacob Sports.');
  cart = [];
  saveCart();
  updateCartUI();
  renderCartPage();
}

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
  renderFeatured();
  renderShop();
  initShopFilters();
  renderCartPage();
});
