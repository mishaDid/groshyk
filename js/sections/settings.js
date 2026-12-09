const SettingsSection = {
  render() {
    const s = Storage.state.settings;
    const themes = [
      { id: 'dark', label: 'Тёмная', icon: '🌙' },
      { id: 'light', label: 'Светлая', icon: '☀️' }
    ];
    const cards = [
      { id: 'gradient', label: 'Синяя', cls: 'card-gradient' },
      { id: 'dark', label: 'Тёмная', cls: 'card-dark' },
      { id: 'gold', label: 'Золото', cls: 'card-gold' },
      { id: 'neon', label: 'Неон', cls: 'card-neon' },
      { id: 'ocean', label: 'Океан', cls: 'card-ocean' },
      { id: 'sunset', label: 'Закат', cls: 'card-sunset' },
      { id: 'forest', label: 'Лес', cls: 'card-forest' },
      { id: 'midnight', label: 'Полночь', cls: 'card-midnight' }
    ];

    const el = Utils.el(`
      <div class="section-view">
        <div class="settings-group">
          <div class="settings-group-title">Оформление</div>
          <div class="settings-row" data-set="theme">
            <span class="si-icon">${s.theme === 'dark' ? '🌙' : '☀️'}</span>
            <span class="si-label">Тема</span>
            <span class="si-value">${s.theme === 'dark' ? 'Тёмная' : 'Светлая'}</span>
          </div>
          <div class="settings-row" data-set="animations">
            <span class="si-icon">✨</span>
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
            <span class="si-icon">🎯</span>
            <span class="si-label">Дневной лимит</span>
            <span class="si-value">${s.dailyLimit > 0 ? Utils.fmt(s.dailyLimit) : 'Выкл'}</span>
          </div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">Программа</div>
          <div class="settings-row">
            <span class="si-icon">ℹ️</span>
            <span class="si-label">Версия</span>
            <span class="si-value" id="cur-version">v${s.version}</span>
          </div>
          <button class="update-btn" id="update-btn">🔄 Проверить обновления</button>
          <div id="update-notes" class="update-notes" style="display:none"></div>
        </div>

        <div class="settings-group">
          <div class="settings-group-title">Данные</div>
          <div class="settings-row" data-set="reset">
            <span class="si-icon">🗑</span>
            <span class="si-label" style="color:var(--red)">Сбросить всё</span>
          </div>
        </div>
      </div>
    `);

    // Theme
    el.querySelector('[data-set="theme"]').onclick = () => {
      Storage.setSetting('theme', s.theme === 'dark' ? 'light' : 'dark');
      App.applySettings();
      App.refresh();
    };
    // Animations
    el.querySelector('[data-toggle="animations"]').onclick = (e) => {
      e.stopPropagation();
      Storage.setSetting('animations', !s.animations);
      App.applySettings();
      App.refresh();
    };
    // Card styles
    el.querySelectorAll('[data-card]').forEach(b => {
      b.onclick = () => {
        Storage.setSetting('cardStyle', b.dataset.card);
        App.refresh();
        App.toast('Стиль карты изменён', 'success');
      };
    });
    // Daily limit
    el.querySelector('[data-set="limit"]').onclick = () => Modals.setLimit();
    // Reset
    el.querySelector('[data-set="reset"]').onclick = () => {
      if (confirm('Удалить ВСЕ данные? Это действие необратимо.')) {
        localStorage.removeItem(Storage.KEY);
        location.reload();
      }
    };
    // Update
    el.querySelector('#update-btn').onclick = () => App.checkUpdate(true);

    return el;
  }
};
