const products = [
  { id: 1, name: 'AirFlex Sneakers', category: 'Apparel', price: 89, rating: 4.7, stock: 42, popularity: 97 },
  { id: 2, name: 'Classic Denim Jacket', category: 'Apparel', price: 120, rating: 4.3, stock: 21, popularity: 81 },
  { id: 3, name: 'NoiseCancel Headphones', category: 'Electronics', price: 240, rating: 4.8, stock: 9, popularity: 93 },
  { id: 4, name: '4K Action Camera', category: 'Electronics', price: 199, rating: 4.4, stock: 16, popularity: 74 },
  { id: 5, name: 'Smart Lamp Set', category: 'Home Goods', price: 65, rating: 4.2, stock: 0, popularity: 58 },
  { id: 6, name: 'Minimalist Coffee Table', category: 'Home Goods', price: 310, rating: 4.6, stock: 7, popularity: 69 }
];

const cart = new Map();

const dom = {
  productGrid: document.querySelector('#productGrid'),
  searchInput: document.querySelector('#searchInput'),
  categoryFilter: document.querySelector('#categoryFilter'),
  priceFilter: document.querySelector('#priceFilter'),
  sortFilter: document.querySelector('#sortFilter'),
  priceLabel: document.querySelector('#priceLabel'),
  stockSummary: document.querySelector('#stockSummary'),
  cartButton: document.querySelector('#cartButton'),
  closeCart: document.querySelector('#closeCart'),
  cartDrawer: document.querySelector('#cartDrawer'),
  cartItems: document.querySelector('#cartItems'),
  cartCount: document.querySelector('#cartCount'),
  subtotal: document.querySelector('#subtotal'),
  tax: document.querySelector('#tax'),
  total: document.querySelector('#total'),
  drawerSubtotal: document.querySelector('#drawerSubtotal'),
  clearCart: document.querySelector('#clearCart'),
  checkoutForm: document.querySelector('#checkoutForm'),
  checkoutMessage: document.querySelector('#checkoutMessage')
};

function getFilteredProducts() {
  const query = dom.searchInput.value.trim().toLowerCase();
  const category = dom.categoryFilter.value;
  const maxPrice = Number(dom.priceFilter.value);
  const sortBy = dom.sortFilter.value;

  let filtered = products.filter((product) => {
    const queryMatch = product.name.toLowerCase().includes(query);
    const categoryMatch = category === 'all' || product.category === category;
    const priceMatch = product.price <= maxPrice;
    return queryMatch && categoryMatch && priceMatch;
  });

  filtered = filtered.sort((a, b) => {
    if (sortBy === 'priceAsc') return a.price - b.price;
    if (sortBy === 'priceDesc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return b.popularity - a.popularity;
  });

  return filtered;
}

function renderProducts() {
  const filtered = getFilteredProducts();
  dom.productGrid.innerHTML = filtered.map((product) => `
    <article class="product">
      <h3>${product.name}</h3>
      <p class="meta">${product.category} • ⭐ ${product.rating} • ${product.stock} in stock</p>
      <p><strong>$${product.price.toFixed(2)}</strong></p>
      <button data-id="${product.id}" ${product.stock === 0 ? 'disabled' : ''}>${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}</button>
    </article>
  `).join('');

  const totalStock = filtered.reduce((sum, item) => sum + item.stock, 0);
  dom.stockSummary.textContent = `${filtered.length} products, ${totalStock} units available`;
}

function renderCart() {
  const cartList = [...cart.values()];
  const subtotal = cartList.reduce((sum, item) => sum + item.price * item.qty, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax + 6.99;

  dom.cartItems.innerHTML = cartList.length ? cartList.map((item) => `
    <li>${item.name} × ${item.qty} <strong>$${(item.price * item.qty).toFixed(2)}</strong></li>
  `).join('') : '<li>Your cart is empty.</li>';

  dom.cartCount.textContent = cartList.reduce((sum, item) => sum + item.qty, 0);
  dom.subtotal.textContent = `$${subtotal.toFixed(2)}`;
  dom.tax.textContent = `$${tax.toFixed(2)}`;
  dom.total.textContent = `$${total.toFixed(2)}`;
  dom.drawerSubtotal.textContent = `$${subtotal.toFixed(2)}`;
}

function addToCart(productId) {
  const product = products.find((item) => item.id === Number(productId));
  if (!product || product.stock === 0) return;

  const current = cart.get(product.id);
  const nextQty = current ? current.qty + 1 : 1;
  cart.set(product.id, { ...product, qty: Math.min(nextQty, product.stock) });
  renderCart();
}

function toggleCart(open) {
  dom.cartDrawer.classList.toggle('open', open);
  dom.cartDrawer.setAttribute('aria-hidden', String(!open));
}

['input', 'change'].forEach((eventName) => {
  dom.searchInput.addEventListener(eventName, renderProducts);
  dom.categoryFilter.addEventListener(eventName, renderProducts);
  dom.priceFilter.addEventListener(eventName, () => {
    dom.priceLabel.textContent = `$${dom.priceFilter.value}`;
    renderProducts();
  });
  dom.sortFilter.addEventListener(eventName, renderProducts);
});

dom.productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  addToCart(button.dataset.id);
});

dom.cartButton.addEventListener('click', () => toggleCart(true));
dom.closeCart.addEventListener('click', () => toggleCart(false));
dom.clearCart.addEventListener('click', () => {
  cart.clear();
  renderCart();
});

dom.checkoutForm.addEventListener('submit', (event) => {
  event.preventDefault();
  dom.checkoutMessage.textContent = 'Prototype order placed! Confirmation email/SMS would be triggered here.';
  cart.clear();
  renderCart();
});

renderProducts();
renderCart();
