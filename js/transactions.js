// ============================================
// TRANSACTIONS.JS - Transaction Management
// ============================================

const TRANSACTIONS = (() => {
  let editingId = null;
  let currentType = 'expense';
  let filters = {
    type: 'all',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    categoryId: 'all',
    search: ''
  };

  function render() {
    const years = UTILS.generateYears();
    const cats = DATA.getCategories();

    const content = `
      <div class="filter-bar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input type="text" id="tx-search" placeholder="Tìm kiếm giao dịch..." value="${filters.search}" oninput="TRANSACTIONS.handleSearch(this.value)">
        </div>

        <div class="filter-group">
          <label>Loại:</label>
          <select class="filter-select" id="filter-type" onchange="TRANSACTIONS.applyFilter()">
            <option value="all" ${filters.type === 'all' ? 'selected' : ''}>Tất cả</option>
            <option value="income" ${filters.type === 'income' ? 'selected' : ''}>Thu nhập</option>
            <option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Chi tiêu</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Tháng:</label>
          <select class="filter-select" id="filter-month" onchange="TRANSACTIONS.applyFilter()">
            <option value="">Tất cả</option>
            ${Array.from({length:12},(_,i)=>`<option value="${i+1}" ${filters.month == i+1 ? 'selected' : ''}>${UTILS.monthName(i+1)}</option>`).join('')}
          </select>
        </div>

        <div class="filter-group">
          <label>Năm:</label>
          <select class="filter-select" id="filter-year" onchange="TRANSACTIONS.applyFilter()">
            ${years.map(y => `<option value="${y}" ${filters.year == y ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
        </div>

        <button class="btn btn-success btn-sm" onclick="TRANSACTIONS.openModal()">
          ＋ Thêm giao dịch
        </button>
      </div>

      <div id="tx-stats" class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:20px"></div>

      <div class="glass-card">
        <div class="card-header">
          <h3 class="card-title" id="tx-count-label">Danh sách giao dịch</h3>
          <button class="btn btn-outline btn-sm" onclick="TRANSACTIONS.exportCSV()">📥 Xuất CSV</button>
        </div>
        <div id="tx-list"></div>
      </div>

      <!-- Modal -->
      <div class="modal-overlay" id="tx-modal">
        <div class="modal">
          <div class="modal-header">
            <h3 class="modal-title" id="modal-title">Thêm giao dịch</h3>
            <button class="btn-close" onclick="TRANSACTIONS.closeModal()">×</button>
          </div>
          <div class="modal-body">
            <div class="type-selector" id="type-selector">
              <button class="type-btn active-expense" id="btn-expense" onclick="TRANSACTIONS.setType('expense')">💸 Chi tiêu</button>
              <button class="type-btn" id="btn-income" onclick="TRANSACTIONS.setType('income')">💰 Thu nhập</button>
            </div>

            <div class="form-group">
              <label>Tên giao dịch *</label>
              <div class="input-wrapper">
                <span class="input-icon">✏️</span>
                <input type="text" class="form-control" id="tx-name" placeholder="VD: Lương tháng 3..." required>
              </div>
            </div>

            <div class="form-group">
              <label>Số tiền (VNĐ) *</label>
              <div class="input-wrapper">
                <span class="input-icon">💵</span>
                <input type="number" class="form-control" id="tx-amount" placeholder="0" min="0" required>
              </div>
            </div>

            <div class="form-group">
              <label>Danh mục *</label>
              <select class="form-control" id="tx-category"></select>
            </div>

            <div class="form-group">
              <label>Ngày giao dịch *</label>
              <input type="date" class="form-control" id="tx-date" value="${UTILS.today()}">
            </div>

            <div class="form-group">
              <label>Ghi chú</label>
              <textarea class="form-control" id="tx-note" placeholder="Ghi chú thêm..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" onclick="TRANSACTIONS.closeModal()">Hủy</button>
            <button class="btn btn-primary" id="btn-save-tx" onclick="TRANSACTIONS.save()">💾 Lưu</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('page-content').innerHTML = content;
    applyFilter();
  }

  function applyFilter() {
    filters.type = document.getElementById('filter-type')?.value || 'all';
    filters.month = document.getElementById('filter-month')?.value || '';
    filters.year = document.getElementById('filter-year')?.value || UTILS.currentYear();
    filters.categoryId = 'all';
    renderTxList();
    renderTxStats();
  }

  function handleSearch(val) {
    filters.search = val;
    renderTxList();
  }

  function renderTxStats() {
    const m = filters.month || null;
    const y = filters.year || UTILS.currentYear();
    const stats = DATA.getMonthStats(m, y);
    const el = document.getElementById('tx-stats');
    if (!el) return;
    el.innerHTML = `
      <div class="stat-card income" style="padding:16px">
        <div class="stat-card-label">Thu nhập</div>
        <div class="stat-card-value" style="font-size:20px">${UTILS.formatCurrencyShort(stats.income)}</div>
      </div>
      <div class="stat-card expense" style="padding:16px">
        <div class="stat-card-label">Chi tiêu</div>
        <div class="stat-card-value" style="font-size:20px">${UTILS.formatCurrencyShort(stats.expense)}</div>
      </div>
      <div class="stat-card balance" style="padding:16px">
        <div class="stat-card-label">Số dư kỳ</div>
        <div class="stat-card-value" style="font-size:20px">${UTILS.formatCurrencyShort(stats.income - stats.expense)}</div>
      </div>
    `;
  }

  function renderTxList() {
    const txs = DATA.filterTransactions(filters);
    const label = document.getElementById('tx-count-label');
    if (label) label.textContent = `Danh sách giao dịch (${txs.length})`;

    const container = document.getElementById('tx-list');
    if (!container) return;

    if (txs.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><h3>Không có giao dịch nào</h3><p>Thử thay đổi bộ lọc hoặc thêm giao dịch mới</p></div>`;
      return;
    }

    // Group by date
    const groups = {};
    txs.forEach(tx => {
      if (!groups[tx.date]) groups[tx.date] = [];
      groups[tx.date].push(tx);
    });

    container.innerHTML = Object.entries(groups).sort(([a],[b]) => new Date(b) - new Date(a)).map(([date, items]) => {
      const dayIncome = items.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
      const dayExpense = items.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
      return `
        <div style="padding:10px 24px 4px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.04)">
          <span style="font-size:12px;font-weight:600;color:var(--text-muted)">${UTILS.formatDateFull(date)}</span>
          <span style="font-size:12px;color:var(--text-muted)">
            ${dayIncome ? `<span class="text-green">+${UTILS.formatCurrencyShort(dayIncome)}</span>` : ''}
            ${dayExpense ? `<span class="text-red" style="margin-left:8px">-${UTILS.formatCurrencyShort(dayExpense)}</span>` : ''}
          </span>
        </div>
        ${items.map(tx => renderTxItem(tx)).join('')}
      `;
    }).join('');
  }

  function renderTxItem(tx) {
    const cat = DATA.getCategoryById(tx.categoryId);
    return `
      <div class="transaction-item">
        <div class="transaction-icon ${tx.type}-icon">${cat?.icon || '💰'}</div>
        <div class="transaction-info">
          <div class="transaction-name">${tx.name}</div>
          <div class="transaction-meta">
            <span class="badge badge-${tx.type}">${tx.type === 'income' ? 'Thu' : 'Chi'}</span>
            ${cat?.name || 'Khác'}
            ${tx.note ? `• <span style="font-style:italic">${tx.note}</span>` : ''}
          </div>
        </div>
        <div class="transaction-amount ${tx.type}">
          ${tx.type === 'income' ? '+' : '-'}${UTILS.formatCurrency(tx.amount)}
        </div>
        <div class="transaction-actions">
          <button class="btn-icon edit" title="Sửa" onclick="event.stopPropagation(); TRANSACTIONS.openModal('${tx.id}')">✏️</button>
          <button class="btn-icon delete" title="Xóa" onclick="event.stopPropagation(); TRANSACTIONS.deleteTx('${tx.id}')">🗑️</button>
        </div>
      </div>
    `;
  }

  function openModal(id = null) {
    editingId = id;
    const modal = document.getElementById('tx-modal');
    const title = document.getElementById('modal-title');

    if (id) {
      const tx = DATA.getTransactions().find(t => t.id === id);
      if (!tx) return;
      title.textContent = 'Sửa giao dịch';
      setType(tx.type, true);
      document.getElementById('tx-name').value = tx.name;
      document.getElementById('tx-amount').value = tx.amount;
      document.getElementById('tx-date').value = tx.date;
      document.getElementById('tx-note').value = tx.note || '';
      updateCategoryOptions(tx.type, tx.categoryId);
    } else {
      title.textContent = 'Thêm giao dịch';
      document.getElementById('tx-name').value = '';
      document.getElementById('tx-amount').value = '';
      document.getElementById('tx-date').value = UTILS.today();
      document.getElementById('tx-note').value = '';
      setType('expense', true);
    }

    modal?.classList.add('show');
    setTimeout(() => document.getElementById('tx-name')?.focus(), 300);
  }

  function closeModal() {
    document.getElementById('tx-modal')?.classList.remove('show');
    editingId = null;
  }

  function setType(type, silent = false) {
    currentType = type;
    const btnExp = document.getElementById('btn-expense');
    const btnInc = document.getElementById('btn-income');
    if (!btnExp || !btnInc) return;

    btnExp.className = type === 'expense' ? 'type-btn active-expense' : 'type-btn';
    btnInc.className = type === 'income' ? 'type-btn active-income' : 'type-btn';
    if (!silent) updateCategoryOptions(type);
    else if (!editingId) updateCategoryOptions(type);
  }

  function updateCategoryOptions(type, selectId = null) {
    const select = document.getElementById('tx-category');
    if (!select) return;
    const cats = DATA.getCategories();
    const list = cats[type] || [];
    select.innerHTML = list.map(c => `<option value="${c.id}" ${selectId === c.id ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('');
  }

  function save() {
    const name = document.getElementById('tx-name').value.trim();
    const amount = parseFloat(document.getElementById('tx-amount').value);
    const categoryId = document.getElementById('tx-category').value;
    const date = document.getElementById('tx-date').value;
    const note = document.getElementById('tx-note').value.trim();

    if (!name) { UTILS.toast('Vui lòng nhập tên giao dịch!', 'error'); return; }
    if (!amount || amount <= 0) { UTILS.toast('Vui lòng nhập số tiền hợp lệ!', 'error'); return; }
    if (!date) { UTILS.toast('Vui lòng chọn ngày giao dịch!', 'error'); return; }

    const session = AUTH.getSession();
    const txData = { type: currentType, name, amount, categoryId, date, note, userId: session?.userId };

    if (editingId) {
      DATA.updateTransaction(editingId, txData);
      UTILS.toast('Đã cập nhật giao dịch!', 'success');
    } else {
      DATA.addTransaction(txData);
      UTILS.toast('Đã thêm giao dịch mới!', 'success');
    }

    closeModal();
    renderTxList();
    renderTxStats();
  }

  async function deleteTx(id) {
    if (window.event) window.event.stopPropagation();
    if (!(await UTILS.confirm('Bạn có chắc muốn xóa giao dịch này?'))) return;
    DATA.deleteTransaction(id);
    UTILS.toast('Đã xóa giao dịch!', 'info');
    renderTxList();
    renderTxStats();
  }

  function exportCSV() {
    const txs = DATA.filterTransactions(filters);
    if (txs.length === 0) { UTILS.toast('Không có dữ liệu để xuất!', 'warning'); return; }

    const headers = ['Ngày', 'Tên', 'Loại', 'Danh mục', 'Số tiền', 'Ghi chú'];
    const rows = txs.map(tx => {
      const cat = DATA.getCategoryById(tx.categoryId);
      return [tx.date, tx.name, tx.type === 'income' ? 'Thu' : 'Chi', cat?.name || '', tx.amount, tx.note || ''];
    });

    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `giao-dich-${UTILS.currentYear()}.csv`;
    a.click(); URL.revokeObjectURL(url);
    UTILS.toast('Đã xuất file CSV!', 'success');
  }

  return { render, openModal, closeModal, setType, save, deleteTx, applyFilter, handleSearch, exportCSV };
})();
