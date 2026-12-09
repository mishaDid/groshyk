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
    if (exceeded) banner = `<div class="limit-banner error">Дневной лимит исчерпан — ${Utils.fmt(today)} / ${Utils.fmt(limit)}</div>`;
    else if (warn) banner = `<div class="limit-banner warn">Лимит почти исчерпан: ${Utils.fmt(today)} / ${Utils.fmt(limit)}</div>`;
    else if (limit > 0) banner = `<div class="limit-banner info">Лимит дня: ${Utils.fmt(today)} / ${Utils.fmt(limit)}</div>`;

    const el = Utils.el(`
      <div class="section-view">
        <div class="card-wrap">${HomeSection.cardHTML(s, usd, rate)}</div>
        ${banner}
        <div class="action-row">
          <button class="action-btn income" data-action="income"><span class="ico">↑</span>Доход</button>
          <button class="action-btn expense" data-action="expense"><span class="ico">↓</span>Расход</button>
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
    el.querySelectorAll('[data-edit-balance]').forEach(b => b.onclick = (e) => { e.stopPropagation(); Modals.editBalance(); });
    return el;
  },

  cardHTML(s, usd, rate) {
    const style = s.settings.cardStyle || 'obsidian';
    return `
      <div class="bank-card" data-style="${style}">
        <div class="card-noise"></div>
        <div class="card-grid"></div>
        <div class="card-glow"></div>
        <div class="card-shine-anim"></div>

        <div class="card-top">
          <div class="card-brand-row">
            <div class="card-logo">G</div>
            <span class="card-brand-text">GROSHYK</span>
          </div>
          <div class="card-contactless">
            <svg viewBox="0 0 24 24"><path d="M6 12a6 6 0 0 1 6-6M6 12a6 6 0 0 0 6 6M10 12a2 2 0 0 1 2-2M10 12a2 2 0 0 0 2 2"/></svg>
          </div>
        </div>

        <div class="card-chip-row"><div class="card-chip"></div></div>

        <div class="card-balance-block">
          <div class="balance-label">Balance</div>
          <div class="balance-value">${Utils.fmt(s.balance)}</div>
          <div class="balance-usd">≈ $${usd} · ${rate.toFixed(2)} ₴/$</div>
        </div>

        <div class="card-number">•••• •••• •••• 7777</div>

        <div class="card-bottom">
          <div class="card-holder">
            <div class="holder-label">Card Holder</div>
            <div class="holder-name">Groshyk User</div>
          </div>
          <div class="card-valid">
            <div class="holder-label">Valid Thru</div>
            <div class="holder-name">12/28</div>
          </div>
          <div class="card-network"><span></span><span></span></div>
        </div>

        <button class="card-edit" data-edit-balance title="Изменить баланс">✎</button>
      </div>
    `;
  }
};
