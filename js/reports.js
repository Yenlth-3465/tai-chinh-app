// ============================================
// REPORTS.JS - Financial Reports
// ============================================

const REPORTS = (() => {
  let chartLine = null;
  let chartBar = null;
  let chartExpCat = null;
  let chartIncCat = null;

  let selectedYear = UTILS.currentYear();
  let selectedMonth = UTILS.currentYear();

  function render() {
    const years = UTILS.generateYears();
    const months = Array.from({length:12},(_,i)=>i+1);

    const content = `
      <div class="filter-bar" style="margin-bottom:24px">
        <div class="filter-group">
          <label>Năm:</label>
          <select class="filter-select" id="rpt-year" onchange="REPORTS.changeYear(this.value)">
            ${years.map(y=>`<option value="${y}" ${y===selectedYear?'selected':''}>${y}</option>`).join('')}
          </select>
        </div>
        <div class="filter-group">
          <label>So sánh tháng:</label>
          <select class="filter-select" id="rpt-month" onchange="REPORTS.changeMonth(this.value)">
            ${months.map(m=>`<option value="${m}">${UTILS.monthName(m)}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Overview Stats -->
      <div id="rpt-annual-stats" class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px"></div>

      <!-- Charts Row 1 -->
      <div class="grid-2" style="margin-bottom:20px">
        <div class="glass-card">
          <div class="card-header">
            <h3 class="card-title">📊 Thu-Chi theo tháng <span id="rpt-year-label" style="color:var(--accent-blue)"></span></h3>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:260px">
              <canvas id="chart-annual-bar"></canvas>
            </div>
          </div>
        </div>
        <div class="glass-card">
          <div class="card-header">
            <h3 class="card-title">📈 Xu hướng tích lũy</h3>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:260px">
              <canvas id="chart-line"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Row 2 -->
      <div class="grid-2" style="margin-bottom:20px">
        <div class="glass-card">
          <div class="card-header">
            <h3 class="card-title">💸 Chi tiêu theo danh mục <span id="rpt-month-label" style="color:var(--accent-red)"></span></h3>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:260px">
              <canvas id="chart-exp-cat"></canvas>
            </div>
            <div id="exp-cat-legend" style="margin-top:16px"></div>
          </div>
        </div>
        <div class="glass-card">
          <div class="card-header">
            <h3 class="card-title">💰 Thu nhập theo danh mục <span id="rpt-month-label2" style="color:var(--accent-green)"></span></h3>
          </div>
          <div class="card-body">
            <div class="chart-container" style="height:260px">
              <canvas id="chart-inc-cat"></canvas>
            </div>
            <div id="inc-cat-legend" style="margin-top:16px"></div>
          </div>
        </div>
      </div>

      <!-- Transaction table -->
      <div class="glass-card">
        <div class="card-header">
          <h3 class="card-title" id="rpt-table-title">📋 Thống kê chi tiết</h3>
        </div>
        <div style="overflow-x:auto">
          <table class="data-table" id="rpt-table">
            <thead>
              <tr>
                <th>Tháng</th>
                <th>Thu nhập</th>
                <th>Chi tiêu</th>
                <th>Tiết kiệm</th>
                <th>Tỷ lệ tiết kiệm</th>
              </tr>
            </thead>
            <tbody id="rpt-table-body"></tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('page-content').innerHTML = content;
    const now = new Date();
    document.getElementById('rpt-month').value = now.getMonth() + 1;
    updateAll();
  }

  function changeYear(y) {
    selectedYear = parseInt(y);
    updateAll();
  }

  function changeMonth(m) {
    selectedMonth = parseInt(m);
    updateCategoryCharts();
  }

  function updateAll() {
    renderAnnualStats();
    renderAnnualBarChart();
    renderLineChart();
    updateCategoryCharts();
    renderTable();
    const el = document.getElementById('rpt-year-label');
    if (el) el.textContent = selectedYear;
  }

  function updateCategoryCharts() {
    const m = parseInt(document.getElementById('rpt-month')?.value || UTILS.currentMonth());
    selectedMonth = m;
    renderExpCatChart(m, selectedYear);
    renderIncCatChart(m, selectedYear);
    const label = UTILS.monthName(m);
    const el1 = document.getElementById('rpt-month-label');
    const el2 = document.getElementById('rpt-month-label2');
    if (el1) el1.textContent = label;
    if (el2) el2.textContent = label;
  }

  function renderAnnualStats() {
    const report = DATA.getMonthlyReport(selectedYear);
    const income = report.reduce((s,r) => s + r.income, 0);
    const expense = report.reduce((s,r) => s + r.expense, 0);
    const saving = income - expense;
    const rate = income ? Math.round((saving / income) * 100) : 0;

    const el = document.getElementById('rpt-annual-stats');
    if (!el) return;
    el.innerHTML = `
      <div class="stat-card income" style="padding:16px">
        <div class="stat-card-label">Tổng Thu ${selectedYear}</div>
        <div class="stat-card-value" style="font-size:20px;color:var(--accent-green)">${UTILS.formatCurrencyShort(income)}</div>
      </div>
      <div class="stat-card expense" style="padding:16px">
        <div class="stat-card-label">Tổng Chi ${selectedYear}</div>
        <div class="stat-card-value" style="font-size:20px;color:var(--accent-red)">${UTILS.formatCurrencyShort(expense)}</div>
      </div>
      <div class="stat-card balance" style="padding:16px">
        <div class="stat-card-label">Tiết kiệm ${selectedYear}</div>
        <div class="stat-card-value" style="font-size:20px;color:var(--accent-blue)">${UTILS.formatCurrencyShort(saving)}</div>
      </div>
      <div class="stat-card budget" style="padding:16px">
        <div class="stat-card-label">Tỷ lệ tiết kiệm</div>
        <div class="stat-card-value" style="font-size:20px;color:var(--accent-purple)">${rate}%</div>
      </div>
    `;
  }

  function renderAnnualBarChart() {
    const canvas = document.getElementById('chart-annual-bar');
    if (!canvas) return;
    const report = DATA.getMonthlyReport(selectedYear);
    const now = new Date();

    if (chartBar) chartBar.destroy();
    chartBar = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: report.map(r => 'T' + r.month),
        datasets: [
          {
            label: 'Thu nhập',
            data: report.map(r => r.income),
            backgroundColor: 'rgba(0,214,143,0.7)',
            borderColor: '#00d68f',
            borderWidth: 2,
            borderRadius: 4,
          },
          {
            label: 'Chi tiêu',
            data: report.map(r => r.expense),
            backgroundColor: 'rgba(255,71,87,0.7)',
            borderColor: '#ff4757',
            borderWidth: 2,
            borderRadius: 4,
          }
        ]
      },
      options: chartOptions()
    });
  }

  function renderLineChart() {
    const canvas = document.getElementById('chart-line');
    if (!canvas) return;
    const report = DATA.getMonthlyReport(selectedYear);
    let cumulative = 0;
    const cumulativeData = report.map(r => {
      cumulative += (r.income - r.expense);
      return Math.max(0, cumulative);
    });

    if (chartLine) chartLine.destroy();
    chartLine = new Chart(canvas, {
      type: 'line',
      data: {
        labels: report.map(r => 'T' + r.month),
        datasets: [{
          label: 'Tích lũy',
          data: cumulativeData,
          borderColor: '#3d84ff',
          backgroundColor: 'rgba(61,132,255,0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#3d84ff',
          pointRadius: 4,
        }]
      },
      options: chartOptions()
    });
  }

  function renderExpCatChart(month, year) {
    const canvas = document.getElementById('chart-exp-cat');
    if (!canvas) return;
    const stats = DATA.getCategoryStats('expense', month, year);
    if (chartExpCat) chartExpCat.destroy();

    if (stats.length === 0) {
      canvas.parentElement.innerHTML = '<div class="empty-state" style="padding:40px"><div class="empty-icon">💸</div><p>Chưa có dữ liệu chi tiêu</p></div>';
      return;
    }

    const colors = ['#ff4757','#f97316','#fbbf24','#a855f7','#3d84ff','#06b6d4','#10b981','#ec4899','#6b7280','#ef4444'];
    chartExpCat = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: stats.map(c => c.name),
        datasets: [{ data: stats.map(c => c.amount), backgroundColor: colors.slice(0,stats.length), borderColor: '#16162a', borderWidth: 2 }]
      },
      options: doughnutOptions()
    });

    const legend = document.getElementById('exp-cat-legend');
    if (legend) legend.innerHTML = renderLegend(stats, colors);
  }

  function renderIncCatChart(month, year) {
    const canvas = document.getElementById('chart-inc-cat');
    if (!canvas) return;
    const stats = DATA.getCategoryStats('income', month, year);
    if (chartIncCat) chartIncCat.destroy();

    if (stats.length === 0) {
      canvas.parentElement.innerHTML = '<div class="empty-state" style="padding:40px"><div class="empty-icon">💰</div><p>Chưa có dữ liệu thu nhập</p></div>';
      return;
    }

    const colors = ['#00d68f','#3d84ff','#a855f7','#fbbf24','#06b6d4','#f97316'];
    chartIncCat = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: stats.map(c => c.name),
        datasets: [{ data: stats.map(c => c.amount), backgroundColor: colors.slice(0,stats.length), borderColor: '#16162a', borderWidth: 2 }]
      },
      options: doughnutOptions()
    });

    const legend = document.getElementById('inc-cat-legend');
    if (legend) legend.innerHTML = renderLegend(stats, colors);
  }

  function renderLegend(stats, colors) {
    const total = stats.reduce((s,c) => s + c.amount, 0);
    return stats.map((c, i) => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 0;font-size:13px">
        <div style="display:flex;align-items:center;gap:8px">
          <span style="width:10px;height:10px;border-radius:2px;background:${colors[i]};display:inline-block;flex-shrink:0"></span>
          <span>${c.icon} ${c.name}</span>
        </div>
        <div style="text-align:right">
          <span style="font-weight:600">${UTILS.formatCurrencyShort(c.amount)}</span>
          <span style="color:var(--text-muted);margin-left:6px">${UTILS.percentageOf(c.amount,total)}%</span>
        </div>
      </div>
    `).join('');
  }

  function renderTable() {
    const report = DATA.getMonthlyReport(selectedYear);
    const tbody = document.getElementById('rpt-table-body');
    if (!tbody) return;

    let totalIncome = 0, totalExpense = 0;
    tbody.innerHTML = report.map(r => {
      totalIncome += r.income;
      totalExpense += r.expense;
      const saving = r.income - r.expense;
      const rate = r.income ? Math.round((saving / r.income) * 100) : 0;
      const rateColor = rate >= 20 ? 'var(--accent-green)' : rate >= 0 ? 'var(--accent-yellow)' : 'var(--accent-red)';
      return `
        <tr>
          <td><strong>${UTILS.monthName(r.month)}</strong></td>
          <td class="text-green">${UTILS.formatCurrencyShort(r.income)}</td>
          <td class="text-red">${UTILS.formatCurrencyShort(r.expense)}</td>
          <td style="color:${saving >= 0 ? 'var(--accent-blue)' : 'var(--accent-red)'}">${UTILS.formatCurrencyShort(saving)}</td>
          <td><span style="color:${rateColor};font-weight:600">${rate}%</span></td>
        </tr>
      `;
    }).join('');

    // Total row
    const totalSaving = totalIncome - totalExpense;
    const totalRate = totalIncome ? Math.round((totalSaving / totalIncome) * 100) : 0;
    tbody.innerHTML += `
      <tr style="border-top:2px solid var(--glass-border);font-weight:700">
        <td>📊 Tổng cả năm</td>
        <td class="text-green">${UTILS.formatCurrencyShort(totalIncome)}</td>
        <td class="text-red">${UTILS.formatCurrencyShort(totalExpense)}</td>
        <td style="color:var(--accent-blue)">${UTILS.formatCurrencyShort(totalSaving)}</td>
        <td style="color:var(--accent-purple)">${totalRate}%</td>
      </tr>
    `;
  }

  function chartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#9090b8', font: { family: 'Inter', size: 12 } } },
        tooltip: { callbacks: { label: ctx => ' ' + UTILS.formatCurrency(ctx.raw) } }
      },
      scales: {
        x: { ticks: { color: '#9090b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#9090b8', callback: v => UTILS.formatCurrencyShort(v) }, grid: { color: 'rgba(255,255,255,0.05)' } }
      }
    };
  }

  function doughnutOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '60%',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ' ' + UTILS.formatCurrency(ctx.raw) } }
      }
    };
  }

  return { render, changeYear, changeMonth };
})();
