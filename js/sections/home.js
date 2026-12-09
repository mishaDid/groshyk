const HomeSection = {
  render() {
    const s = Storage.state;
    const rate = s.settings.rate?.USD || 41.5;
    const usd = (s.balance / rate).toFixed(2);
    const limit = s.settings.dailyLimit;
    const today = Storage.todayExpenses();
    const exceeded = limit > 0 && today >= limit;
    const warn = limit > 0 && today >= limit * 0.8 && today < limit;

    let banner = '';
    if (exceeded) banner = `<div class="limit-banner error">⚠️ Дневной лимит исчерпан (${Utils.fmt(today)} / ${Utils.fmt(limit)}). Не тратьте больше сегодня!</div>`;
    else if (warn) banner = `<div class="limit-banner warn">⚠️ Лимит почти исчерпан: ${Utils.fmt(today)} / ${Utils.fmt(limit)}</div>`;
    else if (limit > 0) banner = `<div class="limit-banner info">Дневной лимит: потрачено ${Utils.fmt(today)} из ${Utils.fmt(limit)}</div>`;

    const el = Utils.el(`
      <div class="section-view">
        <div class="card-wrap">${HomeSection.cardHTML(s, usd, rate)}</div>
        ${banner}
        <div class="action-row">
          <button class="action-btn income" data-action="income"><span class="ico">↑</span><span>Доход</span></button>
          <button class="action-btn expense" data-action="expense"><span class="ico">↓</span><span>Расход</span></button>
        </div>
        <div class="quick-info">
          <div class="qi-card">
            <div class="qi-label">Сегодня расход</div>
            <div class="qi-value red">-${Utils.fmt(Storage.periodStats('day').expense)}</div>
          </div>
          <div class="qi-card">
            <div class="qi-label">Сегодня доход</div>
            <div class="qi-value green">+${Utils.fmt(Storage.periodStats('day').income)}</div>
          </div>
        </div>
      </div>
    `);

    el.querySelector('[data-action="income"]').onclick = () => Modals.transaction('income');
    el.querySelector('[data-action="expense"]').onclick = () => Modals.transaction('expense');
    el.querySelectorAll('[data-edit-balance]').forEach(b => b.onclick = () => Modals.editBalance());
    return el;
  },

  cardHTML(s, usd, rate) {
    const style = s.settings.cardStyle || 'gradient';
    return `
      <div class="bank-card card-${style}">
        <div class="card-shine"></div>
        <div class="card-top">
          <div class="card-chip"></div>
          <div class="card-brand">ГРОШИК</div>
        </div>
        <div class="card-balance">
          <div class="card-label">Баланс</div>
          <div class="card-amount">${Utils.fmt(s.balance)}</div>
          <div class="card-usd">≈ $${usd} · курс ${rate.toFixed(2)} ₴/$</div>
        </div>
        <div class="card-bottom">
          <div class="card-num">•••• •••• •••• 7777</div>
          <img src="assets/avatar.svg" alt="" class="card-avatar">
        </div>
        <button class="card-edit" data-edit-balance title="Изменить баланс">✎</button>
      </div>
    `;
  }
};
