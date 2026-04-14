// ============================================
// CATEGORIES.JS - Category Management
// ============================================

const CATEGORIES = (() => {
  let activeTab = 'expense';

  function render() {
    const content = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px">
        <div class="tab-bar" style="width:300px">
          <button class="tab-btn active" id="tab-expense" onclick="CATEGORIES.switchTab('expense')">💸 Chi tiêu</button>
          <button class="tab-btn" id="tab-income" onclick="CATEGORIES.switchTab('income')">💰 Thu nhập</button>
        </div>
        <button class="btn btn-success btn-sm" onclick="CATEGORIES.openModal()">＋ Thêm danh mục</button>
      </div>

      <div class="glass-card">
        <div class="card-header">
          <h3 class="card-title" id="cat-title">📂 Danh mục Chi tiêu</h3>
          <span id="cat-count" class="badge badge-expense"></span>
        </div>
        <div id="cat-grid"></div>
      </div>

      <!-- Modal -->
      <div class="modal-overlay" id="cat-modal">
        <div class="modal" style="max-width:400px">
          <div class="modal-header">
            <h3 class="modal-title">Thêm danh mục</h3>
            <button class="btn-close" onclick="CATEGORIES.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Loại *</label>
              <select class="form-control" id="cat-type">
                <option value="expense">Chi tiêu</option>
                <option value="income">Thu nhập</option>
              </select>
            </div>
            <div class="form-group">
              <label>Tên danh mục *</label>
              <div class="input-wrapper">
                <span class="input-icon">✏️</span>
                <input type="text" class="form-control" id="cat-name" placeholder="VD: Du lịch...">
              </div>
            </div>
            <div class="form-group">
              <label>Icon (emoji) *</label>
              <div class="input-wrapper">
                <span class="input-icon">😊</span>
                <input type="text" class="form-control" id="cat-icon" placeholder="VD: ✈️ 🎯 🏖️...">
              </div>
            </div>
            <div style="background:rgba(255,255,255,0.05);border-radius:var(--radius-md);padding:12px;margin-top:8px;font-size:13px;color:var(--text-muted)">
              💡 Gợi ý emoji: ✈️ 🏖️ 🎯 🎨 🐶 🌿 💊 🛠️ 🎓 👗 🍕 ☕ 🎸 🏋️ 🌍
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" onclick="CATEGORIES.closeModal()">Hủy</button>
            <button class="btn btn-primary" onclick="CATEGORIES.save()">💾 Lưu</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('page-content').innerHTML = content;
    renderCategories();
  }

  function switchTab(tab) {
    activeTab = tab;
    document.getElementById('tab-expense').className = tab === 'expense' ? 'tab-btn active' : 'tab-btn';
    document.getElementById('tab-income').className = tab === 'income' ? 'tab-btn active' : 'tab-btn';
    renderCategories();
  }

  function renderCategories() {
    const cats = DATA.getCategories();
    const list = cats[activeTab] || [];
    const txs = DATA.getTransactions();

    const title = document.getElementById('cat-title');
    const countEl = document.getElementById('cat-count');
    if (title) title.textContent = `📂 Danh mục ${activeTab === 'expense' ? 'Chi tiêu' : 'Thu nhập'}`;
    if (countEl) {
      countEl.textContent = list.length + ' danh mục';
      countEl.className = `badge badge-${activeTab}`;
    }

    const container = document.getElementById('cat-grid');
    if (!container) return;

    if (list.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">📂</div><h3>Chưa có danh mục</h3><p>Thêm danh mục đầu tiên!</p></div>`;
      return;
    }

    container.innerHTML = `
      <div class="category-grid">
        ${list.map(c => {
          const count = txs.filter(t => t.categoryId === c.id).length;
          return `
            <div class="category-card">
              <div class="cat-icon">${c.icon}</div>
              <div class="cat-name">${c.name}</div>
              <div class="cat-count">${count} giao dịch</div>
              <div class="cat-actions">
                <button class="btn-icon delete" onclick="CATEGORIES.deleteCategory('${activeTab}','${c.id}')" title="Xóa">🗑️</button>
              </div>
            </div>
          `;
        }).join('')}
        <div class="category-card" style="border-style:dashed;cursor:pointer;opacity:0.6" onclick="CATEGORIES.openModal()">
          <div class="cat-icon">➕</div>
          <div class="cat-name">Thêm mới</div>
        </div>
      </div>
    `;
  }

  function openModal() {
    document.getElementById('cat-type').value = activeTab;
    document.getElementById('cat-name').value = '';
    document.getElementById('cat-icon').value = '';
    document.getElementById('cat-modal')?.classList.add('show');
    setTimeout(() => document.getElementById('cat-name')?.focus(), 300);
  }

  function closeModal() {
    document.getElementById('cat-modal')?.classList.remove('show');
  }

  function save() {
    const type = document.getElementById('cat-type').value;
    const name = document.getElementById('cat-name').value.trim();
    const icon = document.getElementById('cat-icon').value.trim();

    if (!name) { UTILS.toast('Vui lòng nhập tên danh mục!', 'error'); return; }
    if (!icon) { UTILS.toast('Vui lòng nhập icon!', 'error'); return; }

    DATA.addCategory(type, { name, icon, color: '#3d84ff' });
    UTILS.toast(`Đã thêm danh mục "${name}"!`, 'success');
    closeModal();
    activeTab = type;
    renderCategories();
  }

  async function deleteCategory(type, id) {
    if (window.event) window.event.stopPropagation();
    const txCount = DATA.getTransactions().filter(t => t.categoryId === id).length;
    if (txCount > 0) {
      UTILS.toast(`Không thể xóa! Có ${txCount} giao dịch đang dùng danh mục này.`, 'error');
      return;
    }
    if (!(await UTILS.confirm('Xóa danh mục này?'))) return;
    DATA.deleteCategory(type, id);
    UTILS.toast('Đã xóa danh mục!', 'info');
    renderCategories();
  }

  return { render, switchTab, openModal, closeModal, save, deleteCategory };
})();
