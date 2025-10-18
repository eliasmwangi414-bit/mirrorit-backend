'use strict';

// ---- Catalog Data ----
const PRODUCTS = [
  { id: 'classic-rect', name: 'Classic Rectangular', price: 180, image: 'https://images.unsplash.com/photo-1604014237800-1c9102c0881b?q=80&w=1200&auto=format&fit=crop', description: 'Timeless rectangular mirror with polished edges.' },
  { id: 'arched-glow', name: 'Arched Glow', price: 240, image: 'https://images.unsplash.com/photo-1598300188907-ec2b0b4bf153?q=80&w=1200&auto=format&fit=crop', description: 'Elegant arched mirror, adds height and light.' },
  { id: 'round-aura', name: 'Round Aura', price: 210, image: 'https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=1200&auto=format&fit=crop', description: 'Modern round mirror, perfect for entryways and baths.' },
  { id: 'full-length', name: 'Full-Length Studio', price: 320, image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?q=80&w=1200&auto=format&fit=crop', description: 'Floor mirror ideal for wardrobes and studios.' },
  { id: 'hex-shine', name: 'Hex Shine', price: 260, image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?q=80&w=1200&auto=format&fit=crop', description: 'Geometric hexagon mirror for a bold statement.' },
  { id: 'vanity-lit', name: 'Vanity Lit', price: 400, image: 'https://images.unsplash.com/photo-1616596876465-5e5f96365df1?q=80&w=1200&auto=format&fit=crop', description: 'LED-backlit vanity mirror for makeup perfection.' }
];

// ---- Utilities ----
const currency = (n) => `KSh ${n.toLocaleString()}`;
const select = (sel) => document.querySelector(sel);
const selectAll = (sel) => Array.from(document.querySelectorAll(sel));
const getParam = (key) => new URLSearchParams(location.search).get(key);

const STORAGE_KEYS = {
  cart: 'mirroit_cart',
  order: 'mirroit_order',
};

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; }
}
function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---- Cart State ----
function getCart() {
  return readStorage(STORAGE_KEYS.cart, []);
}
function setCart(items) {
  writeStorage(STORAGE_KEYS.cart, items);
  updateCartCount();
}
function addToCart(productId, qty = 1) {
  const cart = getCart();
  const found = cart.find((i) => i.id === productId);
  if (found) {
    found.qty += qty;
  } else {
    cart.push({ id: productId, qty });
  }
  setCart(cart);
  toast('Added to cart');
}
function updateQty(productId, qty) {
  const cart = getCart().map((i) => i.id === productId ? { ...i, qty } : i).filter((i) => i.qty > 0);
  setCart(cart);
}
function removeFromCart(productId) {
  const cart = getCart().filter((i) => i.id !== productId);
  setCart(cart);
}
function clearCart() { setCart([]); }

function cartWithProducts() {
  const cart = getCart();
  const merged = cart.map((item) => {
    const product = PRODUCTS.find((p) => p.id === item.id);
    return { ...item, product, lineTotal: item.qty * (product?.price ?? 0) };
  });
  const subtotal = merged.reduce((sum, i) => sum + i.lineTotal, 0);
  return { items: merged, subtotal };
}

function updateCartCount() {
  const { items } = cartWithProducts();
  const count = items.reduce((n, i) => n + i.qty, 0);
  const el = select('#cartCount');
  if (el) el.textContent = String(count);
}

// ---- Toast ----
let toastTimer;
function toast(message) {
  let el = select('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.style.position = 'fixed';
    el.style.bottom = '20px';
    el.style.left = '50%';
    el.style.transform = 'translateX(-50%)';
    el.style.background = '#1b2230';
    el.style.border = '1px solid #2a3344';
    el.style.color = 'white';
    el.style.padding = '10px 14px';
    el.style.borderRadius = '10px';
    el.style.boxShadow = '0 10px 30px rgba(0,0,0,.35)';
    el.style.zIndex = '1000';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.style.opacity = '0', 1400);
}

// ---- Page Bootstrapping ----
function boot() {
  const year = select('#year');
  if (year) year.textContent = String(new Date().getFullYear());
  updateCartCount();

  const path = location.pathname;
  if (path.endsWith('index.html') || path === '/' || path === '/workspace' || path === '/workspace/') {
    renderHome();
  } else if (path.endsWith('shop.html')) {
    renderShop();
  } else if (path.endsWith('product.html')) {
    renderProduct();
  } else if (path.endsWith('cart.html')) {
    renderCart();
  } else if (path.endsWith('checkout.html')) {
    renderCheckout();
  } else if (path.endsWith('confirmation.html')) {
    renderConfirmation();
  }
}

// ---- Renderers ----
function renderHome() {
  const grid = select('#popularGrid');
  if (!grid) return;
  const popular = PRODUCTS.slice(0, 3);
  grid.innerHTML = popular.map(cardHtml).join('');
  bindCardButtons(grid);
}

function renderShop() {
  const grid = select('#shopGrid');
  if (!grid) return;
  grid.innerHTML = PRODUCTS.map(cardHtml).join('');
  bindCardButtons(grid);
}

function cardHtml(product) {
  const { id, name, price, image, description } = product;
  return `
    <article class="product-card">
      <a href="product.html?id=${id}"><img src="${image}" alt="${name}"/></a>
      <div class="content">
        <h3>${name}</h3>
        <p>${description}</p>
        <div class="price">${currency(price)}</div>
        <div class="actions">
          <a class="btn secondary" href="product.html?id=${id}">View</a>
          <button class="btn primary" data-add="${id}">Add to cart</button>
        </div>
      </div>
    </article>
  `;
}

function bindCardButtons(root) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-add]');
    if (btn) {
      const id = btn.getAttribute('data-add');
      addToCart(id, 1);
    }
  });
}

function renderProduct() {
  const id = getParam('id');
  const product = PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
  const detail = select('#productDetail');
  const crumb = select('#crumbName');
  if (crumb) crumb.textContent = product.name;
  if (!detail) return;

  detail.innerHTML = `
    <div class="gallery">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="info">
      <h1>${product.name}</h1>
      <p>${product.description}</p>
      <p><strong>Price:</strong> <span class="price">${currency(product.price)}</span></p>
      <div style="display:flex; gap:8px; margin-top:10px;">
        <button class="btn primary" id="addBtn">Add to cart</button>
        <a class="btn secondary" href="cart.html">Go to cart</a>
      </div>
    </div>
  `;

  const addBtn = select('#addBtn');
  addBtn?.addEventListener('click', () => addToCart(product.id, 1));
}

function renderCart() {
  const host = select('#cartSection');
  if (!host) return;
  const { items, subtotal } = cartWithProducts();

  if (items.length === 0) {
    host.innerHTML = `<p>Your cart is empty.</p>`;
    const checkoutLink = select('#checkoutBtn');
    if (checkoutLink) checkoutLink.setAttribute('href', 'shop.html');
    return;
  }

  const rows = items.map((i) => `
    <div class="row">
      <div>
        <div style="font-weight:600">${i.product.name}</div>
        <div class="helper">${currency(i.product.price)}</div>
      </div>
      <div class="qty">
        <button data-dec="${i.id}">-</button>
        <div>${i.qty}</div>
        <button data-inc="${i.id}">+</button>
      </div>
      <div>${currency(i.product.price * i.qty)}</div>
      <div class="total"><button class="btn" data-rem="${i.id}">Remove</button></div>
    </div>
  `).join('');

  host.innerHTML = `
    <div class="row header"><div>Item</div><div>Qty</div><div>Price</div><div class="total">Action</div></div>
    ${rows}
    <div class="row" style="font-weight:700"><div>Subtotal</div><div></div><div></div><div class="total">${currency(subtotal)}</div></div>
  `;

  host.addEventListener('click', (e) => {
    const inc = e.target.closest('button[data-inc]');
    const dec = e.target.closest('button[data-dec]');
    const rem = e.target.closest('button[data-rem]');
    if (inc) {
      const id = inc.getAttribute('data-inc');
      const item = getCart().find((x) => x.id === id);
      updateQty(id, (item?.qty ?? 1) + 1);
      renderCart();
    }
    if (dec) {
      const id = dec.getAttribute('data-dec');
      const item = getCart().find((x) => x.id === id);
      updateQty(id, Math.max(0, (item?.qty ?? 1) - 1));
      renderCart();
    }
    if (rem) {
      const id = rem.getAttribute('data-rem');
      removeFromCart(id);
      renderCart();
    }
  });
}

function renderCheckout() {
  const host = select('#checkoutSection');
  if (!host) return;
  const { items, subtotal } = cartWithProducts();
  if (items.length === 0) {
    host.innerHTML = `<p>Your cart is empty. <a class="btn" href="shop.html">Shop now</a></p>`;
    return;
  }

  const deposit = Math.round(subtotal * 0.5);

  const itemsHtml = items.map((i) => `
    <div style="display:flex; justify-content:space-between;">
      <div>${i.product.name} × ${i.qty}</div>
      <div>${currency(i.lineTotal)}</div>
    </div>
  `).join('');

  host.innerHTML = `
    <div class="card">
      <h2>Payment</h2>
      <p class="helper">Pay 50% of your order total to Till Number: <strong>XXXXXX</strong>.</p>
      <div class="form-row">
        <div>
          <div class="label">M-Pesa Confirmation Code</div>
          <input id="mpesaCode" class="input" autocomplete="one-time-code" placeholder="e.g. ABC123DEF4" maxlength="10"/>
          <div id="codeError" class="error" style="display:none">Invalid M-Pesa code. Enter 10 uppercase letters and digits.</div>
          <div class="helper">We will verify your code format before placing the order.</div>
        </div>
        <div>
          <div class="label">Deposit Due Now</div>
          <div style="font-size:24px; font-weight:800; color: var(--accent);">${currency(deposit)}</div>
          <div class="helper">Total: ${currency(subtotal)} • Remaining after deposit: ${currency(subtotal - deposit)}</div>
        </div>
      </div>
      <button id="placeOrderBtn" class="btn primary" style="margin-top:12px;" disabled>Confirm Payment & Place Order</button>
    </div>

    <aside class="card">
      <h2>Order Summary</h2>
      ${itemsHtml}
      <hr style="border-color:#1a2432; margin: 12px 0;"/>
      <div style="display:flex; justify-content:space-between; font-weight:700;">
        <div>Total</div>
        <div>${currency(subtotal)}</div>
      </div>
    </aside>
  `;

  const codeInput = select('#mpesaCode');
  const errorEl = select('#codeError');
  const placeBtn = select('#placeOrderBtn');

  const validate = () => {
    const code = codeInput.value.trim().toUpperCase();
    codeInput.value = code;
    const valid = code.length === 10 && /^[A-Z0-9]+$/.test(code);
    errorEl.style.display = valid ? 'none' : 'block';
    placeBtn.disabled = !valid;
    return { valid, code };
  };

  codeInput.addEventListener('input', validate);
  codeInput.addEventListener('blur', validate);

  placeBtn.addEventListener('click', () => {
    const { valid, code } = validate();
    if (!valid) return;

    const order = {
      id: 'ORD-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      items: items.map((i) => ({ id: i.product.id, name: i.product.name, price: i.product.price, qty: i.qty, lineTotal: i.lineTotal })),
      subtotal,
      deposit,
      remaining: subtotal - deposit,
      mpesaCode: code,
      createdAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.order, order);
    clearCart();
    alert('✅ Payment confirmed. Your order has been placed successfully.');
    location.href = 'confirmation.html';
  });
}

function renderConfirmation() {
  const host = select('#confirmationSection');
  if (!host) return;
  const order = readStorage(STORAGE_KEYS.order, null);
  if (!order) {
    host.innerHTML = `<p>No recent order found. <a class="btn" href="shop.html">Shop now</a></p>`;
    return;
  }

  host.innerHTML = `
    <div class="summary">
      <div class="order-box">
        <h2>Payment confirmed. Your order has been placed successfully.</h2>
        <p class="helper">Order <strong>${order.id}</strong> • Placed on ${new Date(order.createdAt).toLocaleString()}</p>
        <h3>Items</h3>
        ${order.items.map((i) => `<div style=\"display:flex; justify-content:space-between;\"><div>${i.name} × ${i.qty}</div><div>${currency(i.lineTotal)}</div></div>`).join('')}
        <hr style="border-color:#1a2432; margin: 12px 0;"/>
        <div style="display:flex; justify-content:space-between;"><div>Total</div><div>${currency(order.subtotal)}</div></div>
        <div style="display:flex; justify-content:space-between;"><div>Deposit (50%)</div><div>${currency(order.deposit)}</div></div>
        <div style="display:flex; justify-content:space-between; font-weight:700;"><div>Remaining Balance</div><div>${currency(order.remaining)}</div></div>
        <p class="helper">M-Pesa Code: <strong>${order.mpesaCode}</strong></p>
        <div class="center" style="margin-top: 12px;">
          <a class="btn primary" href="shop.html">Continue Shopping</a>
        </div>
      </div>

      <div class="order-box">
        <h3>What happens next?</h3>
        <p>Our team will contact you within 24 hours to schedule measurement and installation. Keep your phone on for updates.</p>
      </div>
    </div>
  `;
}

// Expose validation for reference
function confirmMpesaPayment() {
  const code = document.getElementById('mpesaCode')?.value?.trim().toUpperCase() ?? '';
  if (code.length === 10 && /^[A-Z0-9]+$/.test(code)) {
    alert('✅ Payment confirmed. Order placed successfully.');
    return true;
  } else {
    alert('⚠️ Invalid M-Pesa code. Please try again.');
    return false;
  }
}

window.addEventListener('DOMContentLoaded', boot);
