const GoalsSection = {
  render() {
    const el = Utils.el(`
      <div class="section-view">
        <div class="goals-header">
          <h2>Мои цели</h2>
          <button class="btn-add-goal" id="btn-add-goal">+ Поставить цель</button>
        </div>
        <div id="goals-list"></div>
      </div>
    `);
    el.querySelector('#btn-add-goal').onclick = () => Modals.createGoal();
    this.renderList(el.querySelector('#goals-list'));
    return el;
  },
  renderList(container) {
    const goals = Storage.state.goals;
    if (!goals.length) {
    // В renderList замените empty-state:
container.innerHTML = `<div class="empty-state"><div class="big">◎</div>Пока нет целей.<br>Нажмите «Поставить цель», чтобы начать.</div>`;
      return;
    }
    container.innerHTML = goals.map(g => {
      const pct = Math.min(100, (g.saved / g.target) * 100);
      const remaining = Math.max(0, g.target - g.saved);
      let deadline = '';
      if (g.deadline) {
        const d = new Date(g.deadline);
        const diff = Math.ceil((d - new Date()) / 86400000);
        const urgent = diff <= 7 && diff >= 0;
        const overdue = diff < 0;
        const text = overdue ? `Просрочено на ${-diff} дн.` : diff === 0 ? 'Сегодня последний день!' : `${diff} дн. до дедлайна`;
        deadline = `<div class="goal-deadline ${urgent || overdue ? 'urgent' : ''}">📅 ${Utils.formatDate(g.deadline)} · ${text}</div>`;
      }
      return `
        <div class="goal-card" data-id="${g.id}">
          <div class="goal-top">
            <div>
              <h3 class="goal-title">${Utils.escapeHtml(g.title)}</h3>
              ${deadline}
            </div>
            <button class="goal-del" data-del="${g.id}">🗑</button>
          </div>
          <div class="goal-amounts">
            <span class="goal-saved">${Utils.fmt(g.saved)}</span>
            <span class="goal-target">из ${Utils.fmt(g.target)}</span>
          </div>
          <div class="goal-progress">
            <div class="goal-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="goal-pct">${pct.toFixed(1)}% · осталось ${Utils.fmt(remaining)}</div>
          <button class="goal-add-btn" data-add="${g.id}">+ Добавить деньги к цели</button>
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-add]').forEach(b => {
      b.onclick = () => Modals.addToGoal(b.dataset.add);
    });
    container.querySelectorAll('[data-del]').forEach(b => {
      b.onclick = () => {
        if (confirm('Удалить цель?')) {
          Storage.deleteGoal(b.dataset.del);
          App.refresh();
          App.toast('Цель удалена', 'success');
        }
      };
    });
  }
};
