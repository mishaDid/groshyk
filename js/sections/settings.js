const SettingsSection = {
  render() {
    const s = Storage.state.settings;
    const cards = [
      { id: 'obsidian', cls: 'cs-obsidian', label: 'Obsidian' },
      { id: 'platinum', cls: 'cs-platinum', label: 'Platinum' },
      { id: 'graphite', cls: 'cs-graphite', label: 'Graphite' },
      { id: 'emerald', cls: 'cs-emerald', label: 'Emerald' },
      { id: 'navy', cls: 'cs-navy', label: 'Navy' },
      { id: 'copper', cls: 'cs-copper', label: 'Copper' },
      { id: 'titanium', cls: 'cs-titanium', label: 'Titanium' },
      { id: 'midnight', cls: 'cs-midnight', label: 'Midnight' }
    ];

    const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

    const el = Utils.el(`
      <div class="section-view">
        <div class="settings-group">
          <div class="settings-group-title">Оформление</div>
          <div class="settings-row" data-set="theme">
            <span class="si-icon">${s.theme === 'dark' ? icon('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>') : icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')}</span>
            <span class="si-label">Тема</span>
            <span class="si-value">${s.theme === 'dark' ? 'Тёмная' : 'Светлая'}</span>
          </div>
          <div class="settings-row" data-set="animations">
            <span class="si-icon">${icon('<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>')}</span>
            <span class="si-label">Анимации</span>
            <div class="switch ${s.animations ? 'on' : ''}" data-toggle="animations"></div>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">Стиль карты</div>
          <div class="card-styles">
            ${cards.map(c => `<div class="card-style-opt ${c.cls} ${s.cardStyle === c.id ? 'active' : ''}" data-card="${c.id}" title="${c.label}"></div>`).join('')}
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">Финансы</div>
          <div class="settings-row" data-set="limit">
            <span class="si-icon">${icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')}</span>
            <span class="si-label">Дневной лимит</span>
            <span class="si-value">${s.dailyLimit > 0 ? Utils.fmt(s.dailyLimit) : 'Выкл'}</span>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">Программа</div>
          <div class="settings-row">
            <span class="si-icon">${icon('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>')}</span>
            <span class="si-label">Версия</span>
            <span class="si-value" id="cur-version">v${s.version}</span>
          </div>
          <button class="update-btn" id="update-btn">Проверить обновления</button>
          <div id="update-notes" class="update-notes" style="display:none"></div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">Данные</div>
          <div class="settings-row" data-set="reset">
            <span class="si-icon">${icon('<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>')}</span>
            <span class="si-label" style="color:var(--red)">Сбросить все данные</span>
          </div>
        </div>
      </div>
    `);

    el.querySelector('[data-set="theme"]').onclick = () => {
      Storage.setSetting('theme', s.theme === 'dark' ? 'light' : 'dark');
      App.applySettings();
      App.refresh();
    };
    el.querySelector('[data-toggle="animations"]').onclick = (e) => {
      e.stopPropagation();
      Storage.setSetting('animations', !s.animations);
      App.applySettings();
      App.refresh();
    };
    el.querySelectorAll('[data-card]').forEach(b => {
      b.onclick = () => {
        Storage.setSetting('cardStyle', b.dataset.card);
        App.refresh();
        App.toast('Стиль карты изменён', 'success');
      };
    });
    el.querySelector('[data-set="limit"]').onclick = () => Modals.setLimit();
    el.querySelector('[data-set="reset"]').onclick = () => {
      if (confirm('Удалить все данные? Действие необратимо.')) {
        localStorage.removeItem(Storage.KEY);
        location.reload();
      }
    };
    el.querySelector('#update-btn').onclick = () => App.checkUpdate(true);

    return el;
  }
};
