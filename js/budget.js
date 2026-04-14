// ============================================
// BUDGET.JS - Budget Management
// ============================================

const BUDGET = (() => {
  let editingId = null;

  function render() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const years = UTILS.generateYears();
    const months = Array.from({length:12},(_,i)=>i+1);

    const content = `
      <div class="filter-bar" style="margin-bottom:24px">
        <div class="filter-group">
          <label>Tháng:</label>
          <select class="filter-select" id="bgt-month" onchange="BUDGET.loadBudgets()">
            ${months.map(m=>`<option value="${m}" ${m===month?'selected':''}>${UTILS.monthName(m)}</option>`).join('')}
          </select>
        </div>
        <div class="filter-group">
          <label>Năm:</label>
          <select class="filter-select" id="bgt-year" onchange="BUDGET.loadBudgets()">
            ${years.map(y=>`<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-success btn-sm" onclick="BUDGET.openModal()">＋ Thêm ngân sách</button>
      </div>

      <div id="bgt-summary" class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:24px"></div>

      <div class="glass-card">
        <div class="card-header">
          <h3 class="card-title" id="bgt-title">📋 Theo dõi ngân sách</h3>
        </div>
        <div class="card-body" id="bgt-list"></div>
      </div>

      <!-- Modal -->
      <div class="modal-overlay" id="bgt-modal">
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title" id="bgt-modal-title">Thêm ngân sách</h3>
            <button class="btn-close" onclick="BUDGET.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Danh mục chi tiêu *</label>
              <select class="form-control" id="bgt-cat-id">
                ${DATA.getCategories().expense.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Hạn mức (VNĐ) *</label>
              <div class="input-wrapper">
                <span class="input-icon">💰</span>
                <input type="number" class="form-control" id="bgt-amount" placeholder="0" min="0">
              </div>
            </div>
            <div class="form-group">
              <label>Tháng *</label>
              <select class="form-control" id="bgt-modal-month">
                ${months.map(m=>`<option value="${m}" ${m===month?'selected':''}>${UTILS.monthName(m)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Năm *</label>
              <select class="form-control" id="bgt-modal-year">
                ${years.map(y=>`<option value="${y}" ${y===year?'selected':''}>${y}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" onclick="BUDGET.closeModal()">Hủy</button>
            <button class="btn btn-primary" onclick="BUDGET.save()">💾 Lưu</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('page-content').innerHTML = content;
    loadBudgets();
  }

  function loadBudgets() {
    const month = parseInt(document.getElementById('bgt-month')?.value || UTILS.currentMonth());
    const year = parseInt(document.getElementById('bgt-year')?.value || UTILS.currentYear());
    const budgets = DATA.getBudgets(month, year);
    const title = document.getElementById('bgt-title');
    if (title) title.textContent = `📋 Ngân sách ${UTILS.monthName(month)} ${year} (${budgets.length})`;

    renderSummary(budgets, month, year);
    renderBudgetList(budgets, month, year);
  }

  function renderSummary(budgets, month, year) {
    const txs = DATA.filterTransactions({ type: 'expense', month, year });
    const totalBudget = budgets.reduce((s,b) => s + b.amount, 0);
    const totalSpent = txs.reduce((s,t) => s + t.amount, 0);
    const remaining = totalBudget - totalSpent;

    const el = document.getElementById('bgt-summary');
    if (!el) return;
    el.innerHTML = `
      <div class="stat-card budget" style="padding:16px">
        <div class="stat-card-label">Tổng ngân sách</div>
        <div class="stat-card-value" style="font-size:20px;color:var(--accent-purple)">${UTILS.formatCurrencyShort(totalBudget)}</div>
      </div>
      <div class="stat-card expense" style="padding:16px">
        <div class="stat-card-label">Đã chi tiêu</div>
        <div class="stat-card-value" style="font-size:20px;color:var(--accent-red)">${UTILS.formatCurrencyShort(totalSpent)}</div>
      </div>
      <div class="stat-card ${remaining >= 0 ? 'income' : 'expense'}" style="padding:16px">
        <div class="stat-card-label">${remaining >= 0 ? 'Còn lại' : 'Vượt mức'}</div>
        <div class="stat-card-value" style="font-size:20px;color:${remaining>=0?'var(--accent-green)':'var(--accent-red)'}">
          ${UTILS.formatCurrencyShort(Math.abs(remaining))}
        </div>
      </div>
    `;
  }

  function renderBudgetList(budgets, month, year) {
    const container = document.getElementById('bgt-list');
    if (!container) return;

    if (budgets.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">💳</div><h3>Chưa có ngân sách</h3><p>Thêm ngân sách để theo dõi chi tiêu hiệu quả hơn!</p></div>`;
      return;
    }

    container.innerHTML = budgets.map(b => {
      const cat = DATA.getCategoryById(b.categoryId);
      const txs = DATA.filterTransactions({ type: 'expense', categoryId: b.categoryId, month, year });
      const spent = txs.reduce((s,t) => s + t.amount, 0);
      const pct = UTILS.percentageOf(spent, b.amount);
      let status = 'safe';
      if (pct >= 90) status = 'danger';
      else if (pct >= 70) status = 'warning';

      return `
        <div class="budget-item">
          <div class="budget-item-header">
            <div class="budget-item-info">
              <span style="font-size:22px">${cat?.icon || '📂'}</span>
              <span>${b.name || cat?.name}</span>
              <span class="badge badge-${pct >= 90 ? 'expense' : pct >= 70 ? 'warning' : 'income'}">${pct}%</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <div class="budget-item-amounts">
                <span>${UTILS.formatCurrencyShort(spent)}</span> / ${UTILS.formatCurrencyShort(b.amount)}
              </div>
              <button class="btn-icon edit" onclick="BUDGET.openModal('${b.id}')" title="Sửa">✏️</button>
              <button class="btn-icon delete" onclick="BUDGET.deleteBudget('${b.id}')" title="Xóa">🗑️</button>
            </div>
          </div>
          <div class="progress-bar">
            <div class="progress-fill ${status}" style="width:${pct}%"></div>
          </div>
          <div style="font-size:12px;color:var(--text-muted);margin-top:4px">
            ${pct >= 100 ? '⚠️ Đã vượt ngân sách!' : `Còn lại: ${UTILS.formatCurrencyShort(b.amount - spent)}`}
          </div>
        </div>
      `;
    }).join('<div class="divider"></div>');
  }

  function openModal(id = null) {
    editingId = id;
    const modal = document.getElementById('bgt-modal');
    const title = document.getElementById('bgt-modal-title');

    if (id) {
      const b = DATA.getBudgets().find(bg => bg.id === id);
      if (!b) return;
      title.textContent = 'Sửa ngân sách';
      document.getElementById('bgt-cat-id').value = b.categoryId;
      document.getElementById('bgt-amount').value = b.amount;
      document.getElementById('bgt-modal-month').value = b.month;
      document.getElementById('bgt-modal-year').value = b.year;
    } else {
      title.textContent = 'Thêm ngân sách';
      document.getElementById('bgt-amount').value = '';
    }

    modal?.classList.add('show');
  }

  function closeModal() {
    document.getElementById('bgt-modal')?.classList.remove('show');
    editingId = null;
  }

  function save() {
    const categoryId = document.getElementById('bgt-cat-id').value;
    const amount = parseFloat(document.getElementById('bgt-amount').value);
    const month = parseInt(document.getElementById('bgt-modal-month').value);
    const year = parseInt(document.getElementById('bgt-modal-year').value);
    const cat = DATA.getCategoryById(categoryId);

    if (!amount || amount <= 0) { UTILS.toast('Vui lòng nhập hạn mức hợp lệ!', 'error'); return; }

    const budgetData = { categoryId, name: cat?.name, amount, month, year };

    if (editingId) {
      DATA.updateBudget(editingId, budgetData);
      UTILS.toast('Đã cập nhật ngân sách!', 'success');
    } else {
      DATA.addBudget(budgetData);
      UTILS.toast('Đã thêm ngân sách mới!', 'success');
    }

    closeModal();
    loadBudgets();
  }

  async function deleteBudget(id) {
    if (window.event) window.event.stopPropagation();
    if (!(await UTILS.confirm('Xóa ngân sách này?'))) return;
    DATA.deleteBudget(id);
    UTILS.toast('Đã xóa ngân sách!', 'info');
    loadBudgets();
  }

  return { render, loadBudgets, openModal, closeModal, save, deleteBudget };
})();
