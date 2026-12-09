const Storage = {
  KEY: 'gрошик_state_v1',
  defaultState: {
    balance: 0,
    transactions: [],
    goals: [],
    settings: {
      theme: 'dark',
      animations: true,
      cardStyle: 'gradient',
      dailyLimit: 0,
      version: '1.0.0',
      rate: { USD: 41.5, updated: 0 }
    }
  },
  state: null,
  listeners: [],
  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (raw) {
        const p = JSON.parse(raw);
        this.state = {
          ...this.defaultState,
          ...p,
          settings: { ...this.defaultState.settings, ...(p.settings || {}) }
        };
      } else {
        this.state = JSON.parse(JSON.stringify(this.defaultState));
      }
    } catch (e) {
      this.state = JSON.parse(JSON.stringify(this.defaultState));
    }
    return this.state;
  },
  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) {}
    this.emit();
  },
  on(fn) { this.listeners.push(fn); },
  emit() { this.listeners.forEach(fn => { try { fn(this.state); } catch (e) {} }); },

  addTransaction(type, amount, categoryId, note) {
    const list = CATEGORIES[type];
    const cat = list.find(c => c.id === categoryId) || list[list.length - 1];
    const tx = {
      id: Utils.uid(),
      type, amount: Number(amount),
      category: categoryId,
      categoryLabel: cat.label,
      categoryEmoji: cat.emoji,
      note: note || '',
      date: new Date().toISOString()
    };
    this.state.transactions.unshift(tx);
    if (type === 'income') this.state.balance += tx.amount;
    else this.state.balance -= tx.amount;
    this.save();
    return tx;
  },
  deleteTransaction(id) {
    const idx = this.state.transactions.findIndex(t => t.id === id);
    if (idx === -1) return;
    const tx = this.state.transactions[idx];
    if (tx.type === 'income') this.state.balance -= tx.amount;
    else this.state.balance += tx.amount;
    this.state.transactions.splice(idx, 1);
    this.save();
  },
  setBalance(v) { this.state.balance = Number(v); this.save(); },
  setSetting(key, value) { this.state.settings[key] = value; this.save(); },

  addGoal(goal) {
    this.state.goals.push({
      id: Utils.uid(),
      ...goal,
      target: Number(goal.target),
      saved: Number(goal.saved) || 0,
      createdAt: new Date().toISOString()
    });
    this.save();
  },
  addToGoal(id, amount) {
    const g = this.state.goals.find(x => x.id === id);
    if (!g) return;
    g.saved = (g.saved || 0) + Number(amount);
    this.save();
  },
  deleteGoal(id) {
    this.state.goals = this.state.goals.filter(g => g.id !== id);
    this.save();
  },

  todayExpenses() {
    const t = Utils.today();
    return this.state.transactions
      .filter(x => x.type === 'expense' && x.date.slice(0, 10) === t)
      .reduce((s, x) => s + x.amount, 0);
  },
  periodStats(period) {
    const start = Utils.startOf(period).getTime();
    const tx = this.state.transactions.filter(t => new Date(t.date).getTime() >= start);
    const income = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = tx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { income, expense, tx };
  }
};
