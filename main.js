const foods = [

  { id:1, name:"Margherita Pizza",
    desc:"Classic tomato sauce, fresh mozzarella & basil on crispy crust",
    price:299, emoji:"🍕", category:"pizza", rating:"4.8",
    time:"25 min", badge:"Bestseller", veg:true,
    img:"https://www.acouplecooks.com/wp-content/uploads/2022/10/Margherita-Pizza-093.jpg" },

  { id:2, name:"Smoky BBQ Burger", desc:"Double beef patty, cheddar, jalapeños & smoky BBQ sauce", price:249, emoji:"🍔", category:"burger", rating:"4.7", time:"20 min", badge:"Trending 🔥", veg:false, bg:"#FFF8E8" },
  { id:3, name:"Chicken Biryani", desc:"Aromatic basmati rice with tender chicken & house spices", price:199, emoji:"🍛", category:"biryani", rating:"4.9", time:"30 min", badge:"Chef's Pick", veg:false, bg:"#F0FFF4" },
  { id:4, name:"Salmon Sushi Roll", desc:"Fresh Atlantic salmon with cucumber, avocado & sesame", price:399, emoji:"🍱", category:"sushi", rating:"4.6", time:"35 min", badge:"New", veg:false, bg:"#F0F8FF" },
  { id:5, name:"Tiramisu", desc:"Classic Italian dessert with espresso-soaked ladyfingers", price:149, emoji:"🍰", category:"dessert", rating:"4.8", time:"15 min", badge:null, veg:true, bg:"#FDF0FF" },
  { id:6, name:"Paneer Tikka Masala", desc:"Soft paneer in rich spiced tomato-cream gravy", price:179, emoji:"🍛", category:"biryani", rating:"4.7", time:"28 min", badge:"Popular", veg:true, bg:"#FFF5F0" },
  { id:7, name:"Pepperoni Feast", desc:"Loaded with double pepperoni, mushrooms & cheese blend", price:349, emoji:"🍕", category:"pizza", rating:"4.8", time:"22 min", badge:"20% OFF", veg:false, bg:"#FFF0E8" },
  { id:8, name:"Chocolate Lava Cake", desc:"Warm chocolate cake with molten center & vanilla ice cream", price:129, emoji:"🍫", category:"dessert", rating:"4.9", time:"12 min", badge:"Must Try", veg:true, bg:"#FFF5E8" },
];

let cart = {};
let currentCategory = 'all';
let currentFilter = 'all';
let favs = new Set();

function renderFoods(list) {
  const grid = document.getElementById('foodGrid');
  grid.innerHTML = list.map(f => `
    <div class="food-card reveal" id="fc${f.id}">
      <div class="food-img" style="background:${f.bg}">
        ${f.badge ? `<div class="food-badge">${f.badge}</div>` : ''}
        <button class="food-fav" onclick="toggleFav(${f.id}, this)">${favs.has(f.id) ? '❤️' : '🤍'}</button>
        ${f.emoji}
      </div>
      <div class="food-info">
        <div class="food-name">${f.name}</div>
        <div class="food-desc">${f.desc}</div>
        <div class="food-meta">
          <span class="food-rating">⭐ ${f.rating}</span>
          <span class="food-time">${f.time}</span>
          ${f.veg ? '<span style="font-size:0.78rem;background:#E8FFF0;color:var(--green);padding:3px 10px;border-radius:50px;font-weight:600">🌱 Veg</span>' : ''}
        </div>
        <div class="food-footer">
          <div class="food-price"><span class="currency">₹</span>${f.price}</div>
          <button class="btn-add" onclick="addToCart(${f.id})">+</button>
        </div>
      </div>
    </div>
  `).join('');
  observeReveal();
}

function filterFoods(q) {
  const query = q.toLowerCase();
  let list = foods.filter(f =>
    (currentCategory === 'all' || f.category === currentCategory) &&
    (f.name.toLowerCase().includes(query) || f.desc.toLowerCase().includes(query))
  );
  renderFoods(list);
}

function filterByCategory(cat, el) {
  document.querySelectorAll('.cat-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  currentCategory = cat;
  filterFoods(document.getElementById('searchInput').value);
}

function setSort(type, el) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  currentFilter = type;
  let list = [...foods];
  if (type === 'popular') list.sort((a,b) => parseFloat(b.rating) - parseFloat(a.rating));
  else if (type === 'fast') list.sort((a,b) => parseInt(a.time) - parseInt(b.time));
  else if (type === 'veg') list = list.filter(f => f.veg);
  if (currentCategory !== 'all') list = list.filter(f => f.category === currentCategory);
  renderFoods(list);
}

function toggleFav(id, btn) {
  if (favs.has(id)) { favs.delete(id); btn.textContent = '🤍'; showToast('Removed from wishlist'); }
  else { favs.add(id); btn.textContent = '❤️'; showToast('Added to wishlist ❤️'); }
}

function addToCart(id) {
  const food = foods.find(f => f.id === id);
  if (!cart[id]) cart[id] = { ...food, qty: 0 };
  cart[id].qty++;
  updateCartUI();
  showToast(`${food.emoji} ${food.name} added to cart!`);
  // Button animation
  const btn = document.querySelector(`#fc${id} .btn-add`);
  if (btn) { btn.style.background = 'var(--fire)'; setTimeout(() => btn.style.background = '', 600); }
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  updateCartUI();
}

function updateCartUI() {
  const total = Object.values(cart).reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartCount').textContent = total;
  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');
  const items = Object.values(cart);
  if (!items.length) {
    itemsEl.innerHTML = `<div class="cart-empty"><div class="empty-emoji">🍽️</div><p style="font-weight:600;margin-bottom:8px">Your cart is empty</p><p style="font-size:0.85rem">Add some delicious food!</p></div>`;
    footerEl.style.display = 'none'; return;
  }
  itemsEl.innerHTML = items.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${item.price * item.qty}</div>
      </div>
      <div class="qty-ctrl">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join('');
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = Math.round(sub * 0.05);
  document.getElementById('subtotal').textContent = '₹' + sub;
  document.getElementById('taxAmt').textContent = '₹' + tax;
  document.getElementById('totalAmt').textContent = '₹' + (sub + tax);
  footerEl.style.display = 'block';
}

function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
  document.body.style.overflow = document.getElementById('cartSidebar').classList.contains('open') ? 'hidden' : '';
}

function placeOrder() {
  cart = {};
  updateCartUI();
  toggleCart();
  showToast('🎉 Order placed! Delivering in 30 min');
}

function copyCode() {
  navigator.clipboard.writeText('FEAST2026').catch(() => {});
  showToast('✅ Code FEAST2026 copied!');
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.innerHTML = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

function observeReveal() {
  const els = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }});
  }, { threshold: 0.1 });
  els.forEach(el => { if (!el.classList.contains('visible')) obs.observe(el); });
}

// Init
renderFoods(foods);
observeReveal();