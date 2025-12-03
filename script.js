const products = [
  { id: 1, name: 'Photocard Giselle', price: 85000, image: 'images/Giselle.jpeg' },
  { id: 2, name: 'Photocard Mingyu', price: 250000, image: 'images/Mingyu.jpeg' },
  { id: 3, name: 'Photocard Wonyoung', price: 350000, image: 'images/Wonyoung.jpeg' },
  { id: 4, name: 'Photocard Jisung', price: 150000, image: 'images/Jisung.jpeg' },
  { id: 5, name: 'Photocard Jeno', price: 200000, image: 'images/Jeno.jpeg' },
  { id: 6, name: 'Photocard Winter', price: 120000, image: 'images/Winter.jpeg' }
];

let cart = [];
let orders = JSON.parse(localStorage.getItem('shopiah_orders') || '[]');
let currentOrderId = null;

// Init saat halaman load
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  setupNavigation();
  updateCartCount();
  setupCheckoutForm();
});

// Load produk dinamis
function loadProducts() {
  const list = document.getElementById('productList');
  if (!list) return;
  
  list.innerHTML = products.map(p => `
    <div class="product-card">
      <img src="${p.image}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p class="product-price">Rp ${formatPrice(p.price)}</p>
      <button class="btn-add" onclick="addToCart(${p.id})">Tambah ke Keranjang</button>
    </div>
  `).join('');
}

// tambah ke keranjang
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const item = cart.find(i => i.id === id);
  
  item ? item.quantity++ : cart.push({ ...product, quantity: 1 });
  updateCartCount();
  alert('Produk ditambahkan ke keranjang!');
}

// update jumlah di header
function updateCartCount() {
  const el = document.getElementById('cartCount');
  if (el) el.textContent = cart.reduce((sum, i) => sum + i.quantity, 0);
}

// menampilkan keranjang
function showCart() {
  const cartItems = document.getElementById('cartItems');
  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-state"><h3>Keranjang Kosong</h3></div>';
    document.getElementById('totalPrice').textContent = '0';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <h3>${item.name}</h3>
        <p>Rp ${formatPrice(item.price)} x ${item.quantity}</p>
      </div>
      <button onclick="removeItem(${item.id})">Hapus</button>
    </div>
  `).join('');

  const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  document.getElementById('totalPrice').textContent = formatPrice(total);
}

// Hapus item
function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  showCart();
  updateCartCount();
}

// Checkout
function checkout() {
  if (cart.length === 0) return alert('Keranjang kosong!');
  
  const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  document.getElementById('checkoutTotal').textContent = formatPrice(total);
  showSection('checkout');
}

// Setup form checkout
function setupCheckoutForm() {
  const form = document.getElementById('checkoutForm');
  if (!form) return;
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const data = {
      nama: document.getElementById('nama').value,
      alamat: document.getElementById('alamat').value,
      telepon: document.getElementById('telepon').value,
      metodePembayaran: document.getElementById('metodePembayaran').value
    };
    
    processPayment(data);
  });
}

// Proses pembayaran
function processPayment(data) {
  const total = cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  const metode = data.metodePembayaran;
  
  const paymentInfo = {
    transfer: `
      <h3>Transfer Bank</h3>
      <p><strong>Bank:</strong> Mandiri</p>
      <p><strong>No. Rekening:</strong> 1234567890</p>
      <p><strong>Atas Nama:</strong> Shop.iah</p>
      <p><strong>Jumlah Transfer:</strong> Rp ${formatPrice(total)}</p>
      <p style="margin-top: 15px; color: #e74c3c;">Transfer sesuai nominal dan simpan bukti!</p>
    `,
    ewallet: `
      <h3>E-Wallet</h3>
      <p><strong>Pilih:</strong> GoPay / OVO / Dana</p>
      <p><strong>Nomor:</strong> 081234567890</p>
      <p><strong>Atas Nama:</strong> Shop.iah</p>
      <p><strong>Jumlah:</strong> Rp ${formatPrice(total)}</p>
    `,
    cod: `
      <h3>COD (Cash on Delivery)</h3>
      <p><strong>Bayar saat barang diterima:</strong> Rp ${formatPrice(total)}</p>
      <p style="color: #27ae60; margin-top: 10px;">Pesanan akan segera diproses!</p>
    `
  };
  
  document.getElementById('paymentInfo').innerHTML = `<div class="payment-box">${paymentInfo[metode]}</div>`;
  window.tempOrder = { customerData: data, items: [...cart], total, metode };
  showSection('payment');
}

// Konfirmasi pembayaran
function confirmPayment() {
  if (!window.tempOrder) return;
  localStorage.setItem('shopiah_orders', JSON.stringify(orders));
  
  const order = {
    id: Date.now(),
    ...window.tempOrder,
    status: 'pending',
    date: new Date().toISOString()
  };
  
  orders.push(order);
  
  // Reset
  cart = [];
  updateCartCount();
  document.getElementById('checkoutForm').reset();
  delete window.tempOrder;
  
  alert('Pesanan berhasil dibuat! Cek di Pesanan Saya');
  showSection('pesanan');
  loadOrders();
}

// Load pesanan
function loadOrders() {
  const orderList = document.getElementById('orderList');
  if (!orderList) return;
  
  if (orders.length === 0) {
    orderList.innerHTML = '<div class="empty-state"><h3>Belum Ada Pesanan</h3></div>';
    return;
  }
  
  orderList.innerHTML = orders.slice().reverse().map(o => `
    <div class="order-card" onclick="showOrderDetail(${o.id})">
      <h3>Pesanan #${o.id}</h3>
      <p><strong>Total:</strong> Rp ${formatPrice(o.total)}</p>
      <p><strong>Tanggal:</strong> ${formatDate(o.date)}</p>
      <span class="order-status">${o.status}</span>
    </div>
  `).join('');
}

// Detail pesanan
function showOrderDetail(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  
  currentOrderId = orderId;
  
  document.getElementById('orderDetail').innerHTML = `
    <h3>Pesanan #${order.id}</h3>
    <p><strong>Nama:</strong> ${order.customerData.nama}</p>
    <p><strong>Alamat:</strong> ${order.customerData.alamat}</p>
    <p><strong>Telepon:</strong> ${order.customerData.telepon}</p>
    <p><strong>Metode:</strong> ${getMetodeName(order.metode)}</p>
    
    <h4 style="margin-top: 20px;">Item Pesanan:</h4>
    ${order.items.map(i => `
      <div style="padding: 10px; background: #f8f9fa; margin: 10px 0; border-radius: 4px;">
        <strong>${i.name}</strong> - ${i.quantity} x Rp ${formatPrice(i.price)}
      </div>
    `).join('')}
    
    <div style="margin-top: 20px; padding: 15px; background: #f8f9fa; border-radius: 4px;">
      <h3>Total: Rp ${formatPrice(order.total)}</h3>
    </div>
  `;
  
  const modal = document.getElementById('orderModal');
  modal.style.display = 'flex';
}

// Tutup modal
function closeModal() {
  document.getElementById('orderModal').style.display = 'none';
  currentOrderId = null;
}

// Setup navigasi
function setupNavigation() {
  document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.getAttribute('href').substring(1);
      
      if (section === 'keranjang') showCart();
      else if (section === 'pesanan') loadOrders();
      
      showSection(section);
    });
  });
}

// Tampilkan section
function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
  const target = document.getElementById(id);
  if (target) target.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Helper functions
function formatPrice(price) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('id-ID', { 
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getMetodeName(metode) {
  const names = { transfer: 'Transfer Bank', ewallet: 'E-Wallet', cod: 'Cash on Delivery' };
  return names[metode] || metode;
}

// Close modal kalo klik di luar
window.onclick = (e) => {
  const modal = document.getElementById('orderModal');
  if (e.target === modal) closeModal();
}