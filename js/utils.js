// ============================================
// UTILS.JS - Shared Utilities
// ============================================

const UTILS = (() => {
  const VND = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

  function formatCurrency(amount) {
    return VND.format(amount);
  }

  function formatCurrencyShort(amount) {
    if (Math.abs(amount) >= 1_000_000_000) return (amount / 1_000_000_000).toFixed(1) + ' tỷ';
    if (Math.abs(amount) >= 1_000_000) return (amount / 1_000_000).toFixed(1) + ' triệu';
    if (Math.abs(amount) >= 1_000) return (amount / 1_000).toFixed(0) + 'K';
    return VND.format(amount);
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function formatDateFull(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function today() {
    return new Date().toISOString().split('T')[0];
  }

  function currentMonth() { return new Date().getMonth() + 1; }
  function currentYear() { return new Date().getFullYear(); }

  function monthName(m) {
    const names = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6',
                   'Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
    return names[m - 1] || '';
  }

  function generateYears() {
    const y = currentYear();
    const years = [];
    for (let i = y - 3; i <= y + 1; i++) years.push(i);
    return years;
  }

  function percentageOf(part, total) {
    if (!total) return 0;
    return Math.min(100, Math.round((part / total) * 100));
  }

  function toast(message, type = 'success', duration = 3000) {
    const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
    const container = document.getElementById('toast-container') || createToastContainer();
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-msg">${message}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => el.remove(), 300);
    }, duration);
  }

  function createToastContainer() {
    const div = document.createElement('div');
    div.id = 'toast-container';
    div.className = 'toast-container';
    document.body.appendChild(div);
    return div;
  }

  function confirm(message) {
    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay show';
      overlay.style.zIndex = '10000';
      overlay.innerHTML = `
        <div class="modal" style="max-width:320px;margin:auto">
          <div class="modal-body" style="text-align:center;padding:32px 24px">
            <div style="font-size:40px;margin-bottom:16px">⚠️</div>
            <h3 style="margin-bottom:8px;font-size:18px">Xác nhận</h3>
            <p style="color:var(--text-secondary);font-size:14px">${message}</p>
          </div>
          <div style="display:flex;gap:12px;padding:0 24px 24px;justify-content:center">
            <button class="btn btn-outline" id="btn-conf-no" style="flex:1">Hủy</button>
            <button class="btn btn-danger" id="btn-conf-yes" style="flex:1;background:var(--accent-red);color:white;border:none">Đồng ý</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
      const btnNo = document.getElementById('btn-conf-no');
      const btnYes = document.getElementById('btn-conf-yes');
      btnNo.onclick = () => { overlay.remove(); resolve(false); };
      btnYes.onclick = () => { overlay.remove(); resolve(true); };
    });
  }

  function animateNumber(el, start, end, duration = 800) {
    const diff = end - start;
    const startTime = performance.now();
    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + diff * ease);
      el.textContent = formatCurrencyShort(current);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = formatCurrencyShort(end);
    }
    requestAnimationFrame(update);
  }

  return { formatCurrency, formatCurrencyShort, formatDate, formatDateFull, today, currentMonth, currentYear, monthName, generateYears, percentageOf, toast, animateNumber };
})();
