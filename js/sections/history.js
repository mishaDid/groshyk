const HistorySection = {
  filter: 'all',
  render() {
    const el = Utils.el(`<div class="section-view"></div>`);
    this.mount(el);
    return el;
  },
  resolveEmoji(t) {
    if (t.categoryEmoji) return t.categoryEmoji;
    const found = (CATEGORIES[t.type] || []).find(c => c.id === t.category);
    return found?.emoji || t.categoryCode || '·';
  },
  mount(el) {
    const filters = [
      { id: 'all', label: 'Все' },
      { id: 'income', label: 'Доходы' },
      { id: 'expense', label: 'Расходы' }
    ];
    const rows = Storage.state.transactions
      .filter(t => this.filter === 'all' || t.type === this.filter);

    let content = '';
    if (!rows.length) {
      content = `<div class="empty-state"><div class="big">◌</div>История пуста.<br>Добавьте первую операцию.</div>`;
    } else {
      content = rows.map(t => `
        <div class="tx-item" data-id="${t.id}">
          <div class="tx-icon ${t.type}">${this.resolveEmoji(t)}</div>
          <div class="tx-info">
            <div class="tx-cat">${Utils.escapeHtml(t.categoryLabel)}</div>
            <div class="tx-date">${Utils.formatDateTime(t.date)}</div>
          </div>
          <div class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${Utils.fmt(t.amount)}</div>
          <button class="tx-del" data-del="${t.id}">✕</button>
        </div>
      `).join('');
    }

    el.innerHTML = `
      <div class="history-filters">
        ${filters.map(f => `<button data-f="${f.id}" class="${this.filter === f.id ? 'active' : ''}">${f.label}</button>`).join('')}
      </div>
      ${content}
    `;

    el.querySelectorAll('.history-filters button').forEach(b => {
      b.onclick = () => { this.filter = b.dataset.f; el.innerHTML = ''; this.mount(el); };
    });
    el.querySelectorAll('[data-del]').forEach(b => {
      b.onclick = () => {
        if (confirm('Удалить операцию? Баланс будет скорректирован.')) {
          Storage.deleteTransaction(b.dataset.del);
          App.refresh();
          App.toast('Операция удалена', 'success');
        }
      };
    });
  }
};
