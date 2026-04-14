// ============================================
// DATA.JS - Data Layer (CRUD + localStorage)
// ============================================

const DATA = (() => {
  const KEYS = {
    transactions: 'finance_transactions',
    categories: 'finance_categories',
    budgets: 'finance_budgets',
  };

  // ─── CATEGORIES ─────────────────────────────
  const defaultCategories = {
    income: [
      { id: 'ci1', name: 'Lương', icon: '💼', color: '#00d68f' },
      { id: 'ci2', name: 'Thưởng', icon: '🎁', color: '#fbbf24' },
      { id: 'ci3', name: 'Đầu tư', icon: '📈', color: '#3d84ff' },
      { id: 'ci4', name: 'Freelance', icon: '💻', color: '#a855f7' },
      { id: 'ci5', name: 'Cho thuê', icon: '🏠', color: '#f97316' },
      { id: 'ci6', name: 'Khác (Thu)', icon: '💰', color: '#06b6d4' },
    ],
    expense: [
      { id: 'ce1', name: 'Ăn uống', icon: '🍜', color: '#ff4757' },
      { id: 'ce2', name: 'Di chuyển', icon: '🚗', color: '#f97316' },
      { id: 'ce3', name: 'Mua sắm', icon: '🛍️', color: '#a855f7' },
      { id: 'ce4', name: 'Hóa đơn', icon: '💡', color: '#fbbf24' },
      { id: 'ce5', name: 'Y tế', icon: '🏥', color: '#06b6d4' },
      { id: 'ce6', name: 'Giáo dục', icon: '📚', color: '#3d84ff' },
      { id: 'ce7', name: 'Giải trí', icon: '🎮', color: '#ec4899' },
      { id: 'ce8', name: 'Nhà ở', icon: '🏡', color: '#10b981' },
      { id: 'ce9', name: 'Thể thao', icon: '⚽', color: '#f59e0b' },
      { id: 'ce10', name: 'Khác (Chi)', icon: '📦', color: '#6b7280' },
    ]
  };

  function getCategories() {
    const stored = localStorage.getItem(KEYS.categories);
    if (!stored) {
      localStorage.setItem(KEYS.categories, JSON.stringify(defaultCategories));
      return defaultCategories;
    }
    return JSON.parse(stored);
  }

  function saveCategories(cats) {
    localStorage.setItem(KEYS.categories, JSON.stringify(cats));
  }

  function addCategory(type, cat) {
    const cats = getCategories();
    const id = 'c' + Date.now();
    cats[type].push({ id, ...cat });
    saveCategories(cats);
    return id;
  }

  function deleteCategory(type, id) {
    const cats = getCategories();
    cats[type] = cats[type].filter(c => c.id !== id);
    saveCategories(cats);
  }

  function getCategoryById(id) {
    const cats = getCategories();
    return [...cats.income, ...cats.expense].find(c => c.id === id) || null;
  }

  // ─── TRANSACTIONS ────────────────────────────
  function generateSampleData() {
    const now = new Date();
    const transactions = [];
    const session = AUTH.getSession();
    const userId = session ? session.userId : 'u1';

    // Generate last 3 months of data
    for (let m = 2; m >= 0; m--) {
      const month = new Date(now.getFullYear(), now.getMonth() - m, 1);

      // Income entries
      const incomeEntries = [
        { name: 'Lương tháng ' + (month.getMonth() + 1), amount: 25000000, catId: 'ci1' },
        { name: 'Thưởng doanh số', amount: 5000000, catId: 'ci2' },
      ];
      if (m === 0) incomeEntries.push({ name: 'Thu nhập Freelance', amount: 3500000, catId: 'ci4' });

      incomeEntries.forEach((e, i) => {
        const d = new Date(month.getFullYear(), month.getMonth(), 5 + i * 7);
        if (d <= now) {
          transactions.push({
            id: 'tx_sample_i_' + m + '_' + i,
            type: 'income',
            name: e.name,
            amount: e.amount,
            categoryId: e.catId,
            date: d.toISOString().split('T')[0],
            note: '',
            userId,
            createdAt: d.toISOString()
          });
        }
      });

      // Expense entries
      const expenseEntries = [
        { name: 'Mua thực phẩm', amount: 3200000, catId: 'ce1' },
        { name: 'Xăng xe', amount: 600000, catId: 'ce2' },
        { name: 'Tiền nhà', amount: 7000000, catId: 'ce8' },
        { name: 'Hóa đơn điện nước', amount: 1200000, catId: 'ce4' },
        { name: 'Mua quần áo', amount: 1500000, catId: 'ce3' },
        { name: 'Khám sức khỏe', amount: 500000, catId: 'ce5' },
        { name: 'Học phí con', amount: 2500000, catId: 'ce6' },
        { name: 'Xem phim, giải trí', amount: 400000, catId: 'ce7' },
      ];

      expenseEntries.forEach((e, i) => {
        const d = new Date(month.getFullYear(), month.getMonth(), 3 + i * 3);
        if (d <= now) {
          transactions.push({
            id: 'tx_sample_e_' + m + '_' + i,
            type: 'expense',
            name: e.name,
            amount: e.amount,
            categoryId: e.catId,
            date: d.toISOString().split('T')[0],
            note: '',
            userId,
            createdAt: d.toISOString()
          });
        }
      });
    }

    return transactions;
  }

  function getTransactions() {
    const stored = localStorage.getItem(KEYS.transactions);
    if (!stored) {
      const sample = generateSampleData();
      localStorage.setItem(KEYS.transactions, JSON.stringify(sample));
      return sample;
    }
    return JSON.parse(stored);
  }

  function saveTransactions(txs) {
    localStorage.setItem(KEYS.transactions, JSON.stringify(txs));
  }

  function addTransaction(tx) {
    const txs = getTransactions();
    const id = 'tx_' + Date.now();
    const newTx = { id, ...tx, createdAt: new Date().toISOString() };
    txs.unshift(newTx);
    saveTransactions(txs);
    return newTx;
  }

  function updateTransaction(id, updates) {
    const txs = getTransactions();
    const idx = txs.findIndex(t => t.id === id);
    if (idx === -1) return false;
    txs[idx] = { ...txs[idx], ...updates, updatedAt: new Date().toISOString() };
    saveTransactions(txs);
    return txs[idx];
  }

  function deleteTransaction(id) {
    const txs = getTransactions();
    const filtered = txs.filter(t => t.id !== id);
    saveTransactions(filtered);
    return filtered.length !== txs.length;
  }

  function filterTransactions({ type, month, year, categoryId, search } = {}) {
    let txs = getTransactions();
    if (type && type !== 'all') txs = txs.filter(t => t.type === type);
    if (year) txs = txs.filter(t => new Date(t.date).getFullYear() === parseInt(year));
    if (month) txs = txs.filter(t => new Date(t.date).getMonth() + 1 === parseInt(month));
    if (categoryId && categoryId !== 'all') txs = txs.filter(t => t.categoryId === categoryId);
    if (search) {
      const q = search.toLowerCase();
      txs = txs.filter(t => t.name.toLowerCase().includes(q) || (t.note && t.note.toLowerCase().includes(q)));
    }
    return txs.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  // ─── BUDGETS ─────────────────────────────────
  const defaultBudgets = [
    { id: 'bg1', categoryId: 'ce1', name: 'Ăn uống', amount: 5000000, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
    { id: 'bg2', categoryId: 'ce2', name: 'Di chuyển', amount: 1000000, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
    { id: 'bg3', categoryId: 'ce3', name: 'Mua sắm', amount: 2000000, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
    { id: 'bg4', categoryId: 'ce7', name: 'Giải trí', amount: 800000, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
    { id: 'bg5', categoryId: 'ce8', name: 'Nhà ở', amount: 8000000, month: new Date().getMonth() + 1, year: new Date().getFullYear() },
  ];

  function getBudgets(month, year) {
    const stored = localStorage.getItem(KEYS.budgets);
    const all = stored ? JSON.parse(stored) : defaultBudgets;
    if (!stored) localStorage.setItem(KEYS.budgets, JSON.stringify(defaultBudgets));
    if (month && year) {
      return all.filter(b => b.month === parseInt(month) && b.year === parseInt(year));
    }
    return all;
  }

  function saveBudgets(budgets) {
    localStorage.setItem(KEYS.budgets, JSON.stringify(budgets));
  }

  function addBudget(budget) {
    const all = getBudgets();
    const id = 'bg_' + Date.now();
    const newBudget = { id, ...budget };
    all.push(newBudget);
    saveBudgets(all);
    return newBudget;
  }

  function updateBudget(id, updates) {
    const all = getBudgets();
    const idx = all.findIndex(b => b.id === id);
    if (idx === -1) return false;
    all[idx] = { ...all[idx], ...updates };
    saveBudgets(all);
    return all[idx];
  }

  function deleteBudget(id) {
    const all = getBudgets();
    saveBudgets(all.filter(b => b.id !== id));
  }

  // ─── SUMMARY STATS ───────────────────────────
  function getMonthStats(month, year) {
    const txs = filterTransactions({ month, year });
    const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense, count: txs.length };
  }

  function getTotalBalance() {
    const txs = getTransactions();
    const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return income - expense;
  }

  function getMonthlyReport(year) {
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    return months.map(m => {
      const stats = getMonthStats(m, year);
      return { month: m, ...stats };
    });
  }

  function getCategoryStats(type, month, year) {
    const txs = filterTransactions({ type, month, year });
    const catMap = {};
    txs.forEach(tx => {
      if (!catMap[tx.categoryId]) catMap[tx.categoryId] = { amount: 0, count: 0 };
      catMap[tx.categoryId].amount += tx.amount;
      catMap[tx.categoryId].count++;
    });
    const cats = getCategories();
    const list = (type === 'income' ? cats.income : cats.expense).map(c => ({
      ...c,
      amount: catMap[c.id]?.amount || 0,
      count: catMap[c.id]?.count || 0
    }));
    return list.filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);
  }

  function resetSampleData() {
    localStorage.removeItem(KEYS.transactions);
    localStorage.removeItem(KEYS.categories);
    localStorage.removeItem(KEYS.budgets);
  }

  return {
    getCategories, saveCategories, addCategory, deleteCategory, getCategoryById,
    getTransactions, addTransaction, updateTransaction, deleteTransaction, filterTransactions,
    getBudgets, addBudget, updateBudget, deleteBudget,
    getMonthStats, getTotalBalance, getMonthlyReport, getCategoryStats,
    resetSampleData
  };
})();
