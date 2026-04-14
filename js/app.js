// ============================================
// APP.JS - Main Application Router
// ============================================

const APP = (() => {
  const pages = {
    dashboard: { title: 'Dashboard', subtitle: 'Tổng quan tài chính', module: () => DASHBOARD.render() },
    transactions: { title: 'Giao dịch', subtitle: 'Thu nhập & Chi tiêu', module: () => TRANSACTIONS.render() },
    reports: { title: 'Báo cáo', subtitle: 'Phân tích tài chính', module: () => REPORTS.render() },
    budget: { title: 'Ngân sách', subtitle: 'Kiểm soát chi tiêu', module: () => BUDGET.render() },
    categories: { title: 'Danh mục', subtitle: 'Phân loại thu-chi', module: () => CATEGORIES.render() },
  };

  let currentPage = 'dashboard';

  function init() {
    AUTH.init();

    if (AUTH.isLoggedIn()) {
      showApp();
    } else {
      showLoginPage();
    }

    // Login form
    document.getElementById('login-form')?.addEventListener('submit', handleLogin);

    // Keyboard shortcut: ESC closes modals
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeAllModals();
    });

    // Click outside modal closes it
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeAllModals();
      });
    });
  }

  function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');

    const result = AUTH.login(username, password);
    if (result.success) {
      errorEl.classList.remove('show');
      showApp();
    } else {
      errorEl.textContent = result.message;
      errorEl.classList.add('show');
    }
  }

  function showLoginPage() {
    document.getElementById('login-page').style.display = 'flex';
    document.getElementById('app').classList.remove('active');
  }

  function showApp() {
    const session = AUTH.getSession();
    document.getElementById('login-page').style.display = 'none';
    document.getElementById('app').classList.add('active');

    // Populate user info in sidebar
    const nameEl = document.getElementById('sidebar-user-name');
    const roleEl = document.getElementById('sidebar-user-role');
    const avatarEl = document.getElementById('sidebar-user-avatar');
    if (nameEl) nameEl.textContent = session?.fullName || 'Người dùng';
    if (roleEl) roleEl.textContent = session?.role === 'admin' ? '👑 Quản trị viên' : '👤 Thành viên';
    if (avatarEl) avatarEl.textContent = session?.avatar || '👤';

    // Update clock
    updateClock();
    setInterval(updateClock, 60000);

    navigate('dashboard');
  }

  function navigate(page) {
    if (!pages[page]) return;
    currentPage = page;

    // Update nav items
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.page === page);
    });

    // Update topbar
    const p = pages[page];
    const titleEl = document.getElementById('topbar-title');
    const subtitleEl = document.getElementById('topbar-subtitle');
    if (titleEl) titleEl.textContent = p.title;
    if (subtitleEl) subtitleEl.textContent = p.subtitle;

    // Render page
    p.module();

    // Close sidebar on mobile
    document.querySelector('.sidebar')?.classList.remove('open');

    // Re-attach close handlers for dynamically created modals
    setTimeout(attachModalCloseHandlers, 50);
  }

  function attachModalCloseHandlers() {
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.onclick = e => {
        if (e.target === overlay) overlay.classList.remove('show');
      };
    });
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-overlay.show').forEach(m => m.classList.remove('show'));
  }

  function toggleSidebar() {
    document.querySelector('.sidebar')?.classList.toggle('open');
  }

  function updateClock() {
    const el = document.getElementById('topbar-clock');
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) +
      ' • ' + now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  async function logout() {
    if (await UTILS.confirm('Bạn có chắc muốn đăng xuất?')) {
      AUTH.logout();
    }
  }

  return { init, navigate, logout, toggleSidebar };
})();

// Boot
document.addEventListener('DOMContentLoaded', () => APP.init());
