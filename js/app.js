const App = {
  currentSection: 'home',
  newVersion: null,

  async init() {
    Storage.load();
    this.applySettings();
    this.setupNav();
    this.setupModals();
    this.render();
    this.setupZoomBlock();
    this.lockOrientation();
    this.registerSW();
    await this.updateRate();
    this.checkUpdate();

    // Обновление курса раз в 24 часа при активности
    setInterval(() => this.updateRate(), 3600000);
  },

  setupNav() {
    document.querySelectorAll('.nav button').forEach(b => {
      b.onclick = () => this.goTo(b.dataset.section);
    });
  },

  goTo(name) {
    if (name === this.currentSection) return;
    this.currentSection = name;
    document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('active', b.dataset.section === name));
    this.render();
    const sections = document.getElementById('sections');
    sections.scrollTop = 0;
  },

  render() {
    const sectionsEl = document.getElementById('sections');
    sectionsEl.innerHTML = '';
    const map = {
      home: HomeSection,
      stats: StatsSection,
      goals: GoalsSection,
      history: HistorySection,
      settings: SettingsSection
    };
    const sec = map[this.currentSection] || HomeSection;
    try {
      sectionsEl.appendChild(sec.render());
    } catch (e) {
      console.error(e);
      sectionsEl.innerHTML = '<div class="empty-state">Ошибка отображения</div>';
    }
    document.getElementById('version-badge').textContent = 'v' + Storage.state.settings.version;
  },

  refresh() {
    // Перерисовка текущей секции
    this.render();
  },

  applySettings() {
    const s = Storage.state.settings;
    document.documentElement.setAttribute('data-theme', s.theme);
    if (s.animations) document.documentElement.removeAttribute('data-no-anim');
    else document.documentElement.setAttribute('data-no-anim', '');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', s.theme === 'dark' ? '#0b0d12' : '#eef1f7');
  },

  setupModals() {
    Modals.init();
  },

  setupZoomBlock() {
    // Блокировка пинч-зума на iOS
    document.addEventListener('gesturestart', e => e.preventDefault());
    document.addEventListener('gesturechange', e => e.preventDefault());
    document.addEventListener('gestureend', e => e.preventDefault());
    // Блокировка двойного тапа
    let lastTouch = 0;
    document.addEventListener('touchend', e => {
      const now = Date.now();
      if (now - lastTouch <= 300) e.preventDefault();
      lastTouch = now;
    }, { passive: false });
  },

  lockOrientation() {
    try {
      if (screen.orientation?.lock) screen.orientation.lock('portrait').catch(() => {});
    } catch (e) {}
  },

  registerSW() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  },

  async updateRate() {
    const s = Storage.state.settings.rate || {};
    const now = Date.now();
    if (s.updated && now - s.updated < 86400000) return s.USD;
    try {
      const r = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
      const data = await r.json();
      const uah = data?.rates?.UAH;
      if (uah) {
        Storage.setSetting('rate', { USD: uah, updated: now });
        if (this.currentSection === 'home') this.render();
      }
    } catch (e) {}
  },

  async checkUpdate(manual = false) {
    try {
      const r = await fetch('version.json?_=' + Date.now(), { cache: 'no-store' });
      const data = await r.json();
      const cur = Storage.state.settings.version || '1.0.0';
      const notesEl = document.getElementById('update-notes');
      if (data.version && data.version !== cur) {
        this.newVersion = data.version;
        if (notesEl) {
          notesEl.style.display = 'block';
          notesEl.textContent = `Доступна новая версия ${data.version}! Нажмите «Обновить».`;
          const btn = document.getElementById('update-btn');
          if (btn) {
            btn.textContent = `🔄 Обновить до ${data.version}`;
            btn.onclick = () => this.doUpdate(data.version);
          }
        }
        if (manual === false) this.toast(`Доступно обновление ${data.version}`, 'success');
      } else if (manual) {
        this.toast('У вас последняя версия ✓', 'success');
      }
    } catch (e) {
      if (manual) this.toast('Не удалось проверить обновления', 'error');
    }
  },

  async doUpdate(version) {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const r of regs) await r.unregister();
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
    } catch (e) {}
    Storage.setSetting('version', version);
    // Перезагрузка с обходом кеша
    const url = location.pathname + '?v=' + Date.now();
    location.replace(url);
  },

  toast(msg, type = '') {
    const root = document.getElementById('toast-root');
    const el = Utils.el(`<div class="toast ${type}">${msg}</div>`);
    root.appendChild(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 300);
    }, 2200);
  }
};

// === Модальные окна ===
const Modals = {
  root: null,
  current: null,
  init() { this.root = document.getElementById('modal-root'); },
  open(contentEl) {
    const overlay = Utils.el(`<div class="modal-overlay"></div>`);
    const modal = Utils.el(`<div class="modal"></div>`);
    modal.appendChild(contentEl);
    overlay.appendChild(modal);
    this.root.appendChild(overlay);
    this.current = overlay;
    requestAnimationFrame(() => overlay.classList.add('open'));
    overlay.addEventListener('click', e => { if (e.target === overlay) this.close(); });
    return { close: () => this.close() };
  },
  close() {
    if (!this.current) return;
    this.current.classList.remove('open');
    const c = this.current;
    setTimeout(() => c.remove(), 350);
    this.current = null;
  },

  transaction(type) {
    const isIncome = type === 'income';
    const cats = CATEGORIES[type];
    const content = Utils.el(`
      <div class="modal-inner">
        <div class="modal-header">
          <h3>${isIncome ? 'Добавить доход' : 'Добавить расход'}</h3>
          <button class="close-btn">✕</button>
        </div>
        <div class="amount-input-wrap ${isIncome ? 'income' : 'expense'}">
          <span class="cur">₴</span>
          <input type="text" inputmode="decimal" class="amount-input" placeholder="0" autocomplete="off">
        </div>
        <div class="cats-label">Категория</div>
        <div class="cats-grid">
          ${cats.map((c, i) => `<button class="cat-btn ${i === 0 ? 'active' : ''}" data-cat="${c.id}">
            <span class="cat-emoji">${c.emoji}</span>
            <span class="cat-label">${c.label}</span>
          </button>`).join('')}
        </div>
        <button class="submit-btn ${isIncome ? 'green' : 'red'}">${isIncome ? 'Добавить доход' : 'Добавить расход'}</button>
      </div>
    `);

    let selected = cats[0].id;
    content.querySelectorAll('.cat-btn').forEach(b => {
      b.onclick = () => {
        content.querySelectorAll('.cat-btn').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        selected = b.dataset.cat;
      };
    });

    const input = content.querySelector('.amount-input');
    setTimeout(() => input.focus(), 350);
    const submit = () => {
      const raw = input.value.replace(',', '.').replace(/\s/g, '');
      const val = parseFloat(raw);
      if (!val || val <= 0) {
        input.classList.add('shake');
        setTimeout(() => input.classList.remove('shake'), 500);
        return;
      }
      Storage.addTransaction(type, val, selected);
      this.close();
      App.refresh();
      App.toast(isIncome ? `Доход ${Utils.fmt(val)} добавлен` : `Расход ${Utils.fmt(val)} добавлен`, 'success');
    };
    content.querySelector('.submit-btn').onclick = submit;
    input.onkeydown = e => { if (e.key === 'Enter') submit(); };
    content.querySelector('.close-btn').onclick = () => this.close();
    this.open(content);
  },

  editBalance() {
    const content = Utils.el(`
      <div class="modal-inner">
        <div class="modal-header">
          <h3>Изменить баланс</h3>
          <button class="close-btn">✕</button>
        </div>
        <p class="modal-desc">Введите сумму, которая будет на карте. Без добавления транзакции.</p>
        <div class="amount-input-wrap">
          <span class="cur">₴</span>
          <input type="text" inputmode="decimal" class="amount-input" placeholder="0" value="${Storage.state.balance}" autocomplete="off">
        </div>
        <button class="submit-btn green">Сохранить</button>
      </div>
    `);
    const input = content.querySelector('.amount-input');
    setTimeout(() => { input.focus(); input.select(); }, 350);
    const submit = () => {
      const val = parseFloat(input.value.replace(',', '.').replace(/\s/g, ''));
      if (isNaN(val)) return;
      Storage.setBalance(val);
      this.close();
      App.refresh();
      App.toast('Баланс обновлён', 'success');
    };
    content.querySelector('.submit-btn').onclick = submit;
    input.onkeydown = e => { if (e.key === 'Enter') submit(); };
    content.querySelector('.close-btn').onclick = () => this.close();
    this.open(content);
  },

  createGoal() {
    const content = Utils.el(`
      <div class="modal-inner">
        <div class="modal-header">
          <h3>Новая цель</h3>
          <button class="close-btn">✕</button>
        </div>
        <div class="form-row">
          <label>Название</label>
          <input class="form-input" id="g-title" placeholder="Например: Новый телефон" autocomplete="off">
        </div>
        <div class="form-row">
          <label>Цель (сумма)</label>
          <input class="form-input" id="g-target" type="text" inputmode="decimal" placeholder="0" autocomplete="off">
        </div>
        <div class="form-row">
          <label>Уже есть</label>
          <input class="form-input" id="g-saved" type="text" inputmode="decimal" placeholder="0" value="0" autocomplete="off">
        </div>
        <div class="form-row">
          <label>Дедлайн (необязательно)</label>
          <input class="form-input" id="g-deadline" type="date">
        </div>
        <button class="submit-btn blue">Создать цель</button>
      </div>
    `);

    const submit = () => {
      const title = content.querySelector('#g-title').value.trim();
      const target = parseFloat(content.querySelector('#g-target').value.replace(',', '.').replace(/\s/g, ''));
      const saved = parseFloat(content.querySelector('#g-saved').value.replace(',', '.').replace(/\s/g, '')) || 0;
      const deadline = content.querySelector('#g-deadline').value || '';
      if (!title || !target || target <= 0) {
        App.toast('Заполните название и сумму', 'error');
        return;
      }
      Storage.addGoal({ title, target, saved, deadline });
      this.close();
      App.refresh();
      App.toast('Цель создана', 'success');
    };
    content.querySelector('.submit-btn').onclick = submit;
    content.querySelector('.close-btn').onclick = () => this.close();
    this.open(content);
  },

  addToGoal(id) {
    const goal = Storage.state.goals.find(g => g.id === id);
    if (!goal) return;
    const content = Utils.el(`
      <div class="modal-inner">
        <div class="modal-header">
          <h3>Добавить к цели</h3>
          <button class="close-btn">✕</button>
        </div>
        <p class="modal-desc">${Utils.escapeHtml(goal.title)} — нужно ещё ${Utils.fmt(Math.max(0, goal.target - goal.saved))}</p>
        <div class="amount-input-wrap">
          <span class="cur">₴</span>
          <input type="text" inputmode="decimal" class="amount-input" placeholder="0" autocomplete="off">
        </div>
        <button class="submit-btn green">Добавить</button>
      </div>
    `);
    const input = content.querySelector('.amount-input');
    setTimeout(() => input.focus(), 350);
    const submit = () => {
      const val = parseFloat(input.value.replace(',', '.').replace(/\s/g, ''));
      if (!val || val <= 0) return;
      Storage.addToGoal(id, val);
      this.close();
      App.refresh();
      App.toast(`Добавлено ${Utils.fmt(val)} к цели`, 'success');
    };
    content.querySelector('.submit-btn').onclick = submit;
    input.onkeydown = e => { if (e.key === 'Enter') submit(); };
    content.querySelector('.close-btn').onclick = () => this.close();
    this.open(content);
  },

  setLimit() {
    const cur = Storage.state.settings.dailyLimit || 0;
    const content = Utils.el(`
      <div class="modal-inner">
        <div class="modal-header">
          <h3>Дневной лимит</h3>
          <button class="close-btn">✕</button>
        </div>
        <p class="modal-desc">Установите лимит трат на день. Введите 0, чтобы отключить.</p>
        <div class="amount-input-wrap">
          <span class="cur">₴</span>
          <input type="text" inputmode="decimal" class="amount-input" placeholder="0" value="${cur || ''}" autocomplete="off">
        </div>
        <button class="submit-btn blue">Сохранить</button>
      </div>
    `);
    const input = content.querySelector('.amount-input');
    setTimeout(() => input.focus(), 350);
    const submit = () => {
      const val = parseFloat(input.value.replace(',', '.').replace(/\s/g, '')) || 0;
      Storage.setSetting('dailyLimit', Math.max(0, val));
      this.close();
      App.refresh();
      App.toast(val > 0 ? `Лимит: ${Utils.fmt(val)}/день` : 'Лимит отключён', 'success');
    };
    content.querySelector('.submit-btn').onclick = submit;
    input.onkeydown = e => { if (e.key === 'Enter') submit(); };
    content.querySelector('.close-btn').onclick = () => this.close();
    this.open(content);
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
