// ============================================
// DASHBOARD.JS - Dashboard Page
// ============================================

const DASHBOARD = (() => {
  let chartMonthly = null;
  let chartCategory = null;

  function render() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const stats = DATA.getMonthStats(month, year);
    const prevStats = DATA.getMonthStats(month === 1 ? 12 : month - 1, month === 1 ? year - 1 : year);
    const totalBalance = DATA.getTotalBalance();

    const content = `
      <div class="stats-grid">
        <div class="stat-card balance">
          <div class="stat-card-header">
            <span class="stat-card-label">Số dư tổng</span>
            <div class="stat-card-icon">💰</div>
          </div>
          <div class="stat-card-value" id="stat-balance">${UTILS.formatCurrencyShort(totalBalance)}</div>
          <div class="stat-card-sub">Tất cả thời gian</div>
        </div>

        <div class="stat-card income">
          <div class="stat-card-header">
            <span class="stat-card-label">Thu nhập tháng ${month}</span>
            <div class="stat-card-icon">📈</div>
          </div>
          <div class="stat-card-value" id="stat-income">${UTILS.formatCurrencyShort(stats.income)}</div>
          ${renderTrend(stats.income, prevStats.income)}
        </div>

        <div class="stat-card expense">
          <div class="stat-card-header">
            <span class="stat-card-label">Chi tiêu tháng ${month}</span>
            <div class="stat-card-icon">📉</div>
          </div>
          <div class="stat-card-value" id="stat-expense">${UTILS.formatCurrencyShort(stats.expense)}</div>
          ${renderTrend(stats.expense, prevStats.expense, true)}
        </div>

        <div class="stat-card budget">
          <div class="stat-card-header">
            <span class="stat-card-label">Tiết kiệm tháng ${month}</span>
            <div class="stat-card-icon">💎</div>
          </div>
          <div class="stat-card-value" id="stat-save">${UTILS.formatCurrencyShort(Math.max(0, stats.income - stats.expense))}</div>
          <div class="stat-card-sub">${stats.count} giao dịch</div>
        </div>
      </div>

      <div class="grid-2 mt-20" style="margin-bottom:20px">
        <div class="glass-card">
          <div class="card-header">
            <h3 class="card-title">📊 Thu-Chi 6 tháng gần nhất</h3>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:220px">
              <canvas id="chart-monthly"></canvas>
            </div>
          </div>
        </div>

        <div class="glass-card">
          <div class="card-header">
            <h3 class="card-title">🥧 Chi tiêu theo danh mục</h3>
            <span class="text-muted" style="font-size:13px">Tháng ${month}</span>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:220px">
              <canvas id="chart-category"></canvas>
            </div>
          </div>
        </div>
      </div>

      <div class="glass-card">
        <div class="card-header">
          <h3 class="card-title">🕐 Giao dịch gần đây</h3>
          <button class="btn btn-outline btn-sm" onclick="APP.navigate('transactions')">Xem tất cả</button>
        </div>
        <div id="recent-transactions"></div>
      </div>
    `;

    document.getElementById('page-content').innerHTML = content;
    renderRecentTransactions();
    setTimeout(() => renderCharts(month, year), 100);
  }

  function renderTrend(current, previous, inverse = false) {
    if (!previous) return `<div class="stat-card-sub">Chưa có dữ liệu trước</div>`;
    const pct = UTILS.percentageOf(Math.abs(current - previous), previous);
    const up = current >= previous;
    const good = inverse ? !up : up;
    return `
      <div class="stat-trend ${good ? 'up' : 'down'}">
        ${good ? '↑' : '↓'} ${pct}% so với tháng trước
      </div>
    `;
  }

  function renderRecentTransactions() {
    const txs = DATA.filterTransactions({}).slice(0, 8);
    const container = document.getElementById('recent-transactions');
    if (!container) return;

    if (txs.length === 0) {
      container.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><h3>Chưa có giao dịch</h3><p>Thêm giao dịch đầu tiên của bạn!</p></div>`;
      return;
    }

    container.innerHTML = txs.map(tx => {
      const cat = DATA.getCategoryById(tx.categoryId);
      return `
        <div class="transaction-item">
          <div class="transaction-icon ${tx.type}-icon">${cat?.icon || (tx.type === 'income' ? '💰' : '💸')}</div>
          <div class="transaction-info">
            <div class="transaction-name">${tx.name}</div>
            <div class="transaction-meta">${cat?.name || 'Khác'} • ${UTILS.formatDate(tx.date)}</div>
          </div>
          <div class="transaction-amount ${tx.type}">
            ${tx.type === 'income' ? '+' : '-'}${UTILS.formatCurrencyShort(tx.amount)}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderCharts(month, year) {
    renderMonthlyChart(year);
    renderCategoryChart(month, year);
  }

  function renderMonthlyChart(year) {
    const canvas = document.getElementById('chart-monthly');
    if (!canvas) return;
    const report = DATA.getMonthlyReport(year);
    const now = new Date();
    const recent = report.filter(r => {
      const d = new Date(year, r.month - 1, 1);
      return d <= now;
    }).slice(-6);

    if (chartMonthly) chartMonthly.destroy();
    chartMonthly = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: recent.map(r => UTILS.monthName(r.month)),
        datasets: [
          {
            label: 'Thu nhập',
            data: recent.map(r => r.income),
            backgroundColor: 'rgba(0, 214, 143, 0.7)',
            borderColor: '#00d68f',
            borderWidth: 2,
            borderRadius: 6,
          },
          {
            label: 'Chi tiêu',
            data: recent.map(r => r.expense),
            backgroundColor: 'rgba(255, 71, 87, 0.7)',
            borderColor: '#ff4757',
            borderWidth: 2,
            borderRadius: 6,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#9090b8', font: { family: 'Inter', size: 12 } } },
          tooltip: {
            callbacks: { label: ctx => ' ' + UTILS.formatCurrency(ctx.raw) }
          }
        },
        scales: {
          x: { ticks: { color: '#9090b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: {
            ticks: {
              color: '#9090b8',
              callback: v => UTILS.formatCurrencyShort(v)
            },
            grid: { color: 'rgba(255,255,255,0.05)' }
          }
        }
      }
    });
  }

  function renderCategoryChart(month, year) {
    const canvas = document.getElementById('chart-category');
    if (!canvas) return;
    const stats = DATA.getCategoryStats('expense', month, year);

    if (stats.length === 0) {
      canvas.parentElement.innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div><p>Chưa có dữ liệu chi tiêu</p></div>';
      return;
    }

    const colors = ['#ff4757','#f97316','#fbbf24','#a855f7','#3d84ff','#06b6d4','#10b981','#ec4899','#6b7280','#ef4444'];

    if (chartCategory) chartCategory.destroy();
    chartCategory = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: stats.map(c => c.name),
        datasets: [{
          data: stats.map(c => c.amount),
          backgroundColor: colors.slice(0, stats.length),
          borderColor: '#16162a',
          borderWidth: 3,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'right',
            labels: { color: '#9090b8', font: { family: 'Inter', size: 11 }, padding: 10, boxWidth: 12 }
          },
          tooltip: {
            callbacks: { label: ctx => ' ' + UTILS.formatCurrency(ctx.raw) }
          }
        }
      }
    });
  }

  return { render };
})();
