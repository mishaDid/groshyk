const StatsSection = {
  period: 'week',
  render() {
    const el = Utils.el(`<div class="section-view"></div>`);
    this.mount(el);
    return el;
  },
  mount(el) {
    const period = this.period;
    const stats = Storage.periodStats(period);
    const total = stats.income + stats.expense || 1;

    const el2 = Utils.el(`
      <div>
        <div class="period-tabs">
          <button data-p="day" class="${period === 'day' ? 'active' : ''}">День</button>
          <button data-p="week" class="${period === 'week' ? 'active' : ''}">Неделя</button>
          <button data-p="month" class="${period === 'month' ? 'active' : ''}">Месяц</button>
          <button data-p="year" class="${period === 'year' ? 'active' : ''}">Год</button>
        </div>
        <div class="stat-cards">
          <div class="stat-card income">
            <div class="label">Доход</div>
            <div class="value">+${Utils.fmt(stats.income)}</div>
          </div>
          <div class="stat-card expense">
            <div class="label">Расход</div>
            <div class="value">-${Utils.fmt(stats.expense)}</div>
          </div>
        </div>
        <div class="chart-block">
          <div class="chart-title"><span>${this.labelFor(period)}</span><span style="color:var(--text-2);font-size:11px">${Utils.fmtShort(Math.max(stats.income, stats.expense))}</span></div>
          ${Charts.bars({ data: this.chartData(period), color: '#4f8cff' })}
        </div>
        <div class="chart-block">
          <div class="chart-title"><span>Категории расходов</span></div>
          ${this.donutHTML(stats.tx)}
        </div>
      </div>
    `);

    el2.querySelectorAll('.period-tabs button').forEach(b => {
      b.onclick = () => { this.period = b.dataset.p; el.innerHTML = ''; this.mount(el); };
    });
    el.appendChild(el2);
  },
  labelFor(p) {
    return { day: 'По часам за сегодня', week: 'За последние 7 дней', month: 'За последние 30 дней', year: 'По месяцам' }[p];
  },
  chartData(period) {
    const now = new Date();
    const data = [];
    if (period === 'day') {
      for (let h = 0; h < 24; h += 4) {
        const v = Storage.state.transactions
          .filter(t => {
            const d = new Date(t.date);
            return d.toDateString() === now.toDateString() && d.getHours() >= h && d.getHours() < h + 4 && t.type === 'expense';
          })
          .reduce((s, t) => s + t.amount, 0);
        data.push({ value: v });
      }
    } else if (period === 'week' || period === 'month') {
      const days = period === 'week' ? 7 : 30;
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const key = d.toDateString();
        const v = Storage.state.transactions
          .filter(t => new Date(t.date).toDateString() === key && t.type === 'expense')
          .reduce((s, t) => s + t.amount, 0);
        data.push({ value: v });
      }
    } else {
      for (let m = 11; m >= 0; m--) {
        const d = new Date(); d.setMonth(d.getMonth() - m);
        const v = Storage.state.transactions
          .filter(t => {
            const td = new Date(t.date);
            return td.getMonth() === d.getMonth() && td.getFullYear() === d.getFullYear() && t.type === 'expense';
          })
          .reduce((s, t) => s + t.amount, 0);
        data.push({ value: v });
      }
    }
    return data;
  },
  donutHTML(tx) {
    const colors = ['#4f8cff', '#22c55e', '#f5b400', '#ef4444', '#7c5cff', '#00e5ff'];
    const byCat = {};
    tx.filter(t => t.type === 'expense').forEach(t => {
      byCat[t.categoryLabel] = (byCat[t.categoryLabel] || 0) + t.amount;
    });
    const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    if (!entries.length) return '<div class="chart-empty">Нет расходов за период</div>';
    const total = entries.reduce((s, e) => s + e[1], 0);
    const segments = entries.map((e, i) => ({ value: e[1], color: colors[i % colors.length] }));
    const legend = entries.map((e, i) => `<div class="legend-item">
      <span class="legend-dot" style="background:${colors[i % colors.length]}"></span>
      <span class="legend-name">${Utils.escapeHtml(e[0])}</span>
      <span class="legend-val">${Utils.fmt(e[1])}</span>
    </div>`).join('');
    return `<div class="donut-wrap">${Charts.donut({ segments })}<div class="donut-legend">${legend}</div></div>`;
  }
};
