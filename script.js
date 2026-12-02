// Omnitrix DNA Store - Main Script (ตรงตามสเปกสไลด์หน้า 40-46)
const STORAGE_KEY = 'bodyScentOrders'; // คงชื่อ key เดิมตามสเปกอาจารย์

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('product-list')) {
    initProductPage();
  }
  if (document.getElementById('orderForm')) {
    initOrderPage();
  }
  if (document.getElementById('ordersTable')) {
    initAdminPage();
  }
});

// ฟังก์ชันสร้างไอคอน SVG ตามสายพลัง (ไม่ต้องง้อไฟล์รูปแยก)
function getAlienGraphic(mood) {
  const colors = {
    fire: '#f97316',
    strength: '#ef4444',
    speed: '#06b6d4',
    tech: '#22c55e'
  };
  const labels = {
    fire: 'PYRO DNA',
    strength: 'STRENGTH DNA',
    speed: 'SPEED DNA',
    tech: 'TECH / COSMIC'
  };
  const c = colors[mood] || '#22c55e';
  const label = labels[mood] || 'OMNITRIX DNA';

  return `
    <svg width="110" height="110" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="52" stroke="${c}" stroke-width="2" stroke-dasharray="6 4" opacity="0.6"/>
      <circle cx="60" cy="60" r="40" fill="#090d0a" stroke="${c}" stroke-width="3"/>
      <polygon points="36,36 84,36 60,60" fill="${c}" opacity="0.85"/>
      <polygon points="36,84 84,84 60,60" fill="${c}" opacity="0.85"/>
      <circle cx="60" cy="60" r="8" fill="#090d0a" stroke="${c}" stroke-width="2"/>
    </svg>
    <span style="position:absolute; bottom:10px; right:12px; font-size:0.7rem; font-family:'Chakra Petch',sans-serif; color:${c}; border:1px solid ${c}; padding:2px 8px; border-radius:99px;">
      ${label}
    </span>
  `;
}

// 1. หน้าสินค้า (product.html)
async function initProductPage() {
  const filterBar = document.getElementById('filter-bar');
  const productList = document.getElementById('product-list');

  const moods = [
    { id: 'all', label: 'ทั้งหมด (10)' },
    { id: 'fire', label: 'สายไฟ (Fire)' },
    { id: 'strength', label: 'สายพละกำลัง (Strength)' },
    { id: 'speed', label: 'สายความเร็ว (Speed)' },
    { id: 'tech', label: 'สายเทคโนโลยี/พิเศษ (Tech)' }
  ];

  let products = [];
  try {
    const res = await fetch('products.json');
    products = await res.json();
  } catch (err) {
    productList.innerHTML = '<p style="text-align:center;color:#ef4444;">ไม่สามารถโหลดข้อมูลสินค้าได้ (กรุณาเปิดผ่าน Live Server หรือ Vercel)</p>';
    return;
  }

  // อ่าน URL parameter ?mood=xxx
  const params = new URLSearchParams(window.location.search);
  let activeMood = params.get('mood') || 'all';

  function renderFilterButtons() {
    filterBar.innerHTML = moods.map(m => `
      <button class="filter-btn ${activeMood === m.id ? 'active' : ''}" data-mood="${m.id}">
        ${m.label}
      </button>
    `).join('');

    filterBar.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeMood = btn.dataset.mood;
        renderFilterButtons();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const filtered = activeMood === 'all'
      ? products
      : products.filter(p => p.mood === activeMood);

    productList.innerHTML = filtered.map(item => `
      <div class="product-card">
        <div class="product-img-box">
          ${getAlienGraphic(item.mood)}
        </div>
        <div class="product-body">
          <div class="product-tag">${item.size}</div>
          <h3 class="product-title">${item.name}</h3>
          <p class="product-desc">${item.description}</p>
          <div class="product-footer">
            <span class="product-price">${Number(item.price).toLocaleString()} ฿</span>
            <a href="order.html?item=${encodeURIComponent(item.name)}&price=${encodeURIComponent(item.price)}" class="btn" style="padding:0.45rem 1rem; font-size:0.9rem;">
              สั่งซื้อ DNA
            </a>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderFilterButtons();
  renderProducts();
}

// 2. หน้าสั่งซื้อ (order.html)
function initOrderPage() {
  const params = new URLSearchParams(window.location.search);
  const itemParam = params.get('item') || '';
  const priceParam = params.get('price') || '';

  const itemsInput = document.getElementById('items');
  const totalInput = document.getElementById('total');

  if (itemsInput) itemsInput.value = itemParam;
  if (totalInput) totalInput.value = priceParam;

  const orderForm = document.getElementById('orderForm');
  orderForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const payload = {
      customerName: document.getElementById('customerName').value.trim(),
      contact: document.getElementById('contact').value.trim(),
      items: document.getElementById('items').value.trim(),
      total: document.getElementById('total').value.trim(),
      note: document.getElementById('note').value.trim(),
      timestamp: new Date().toISOString()
    };

    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      existing.push(payload);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
      window.location.href = 'thankyou.html';
    } catch (error) {
      console.error(error);
      alert('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    }
  });
}

// 3. หน้าแอดมิน (admin.html)
function initAdminPage() {
  const tbody = document.querySelector('#ordersTable tbody');
  if (!tbody) return;

  const raw = localStorage.getItem(STORAGE_KEY);
  const orders = raw ? JSON.parse(raw) : [];

  if (orders.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding:2rem; color:#94a3b8;">
          ยังไม่มีคำสั่งซื้อ
        </td>
      </tr>
    `;
    return;
  }

  // เรียงจาก timestamp ล่าสุดขึ้นก่อน
  orders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  tbody.innerHTML = orders.map(order => {
    const dateStr = order.timestamp
      ? new Date(order.timestamp).toLocaleString('th-TH')
      : '-';
    return `
      <tr>
        <td>${dateStr}</td>
        <td>${escapeHtml(order.customerName)}</td>
        <td>${escapeHtml(order.contact)}</td>
        <td>${escapeHtml(order.items)}</td>
        <td style="color:#22c55e; font-weight:600;">${Number(order.total || 0).toLocaleString()} ฿</td>
        <td>${escapeHtml(order.note || '-')}</td>
      </tr>
    `;
  }).join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
