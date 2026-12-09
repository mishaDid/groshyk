const Utils = {
  fmt(n, currency = '₴') {
    const num = Number(n) || 0;
    const neg = num < 0;
    const parts = Math.abs(num).toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return (neg ? '-' : '') + parts.join('.') + ' ' + currency;
  },
  fmtShort(n) {
    const abs = Math.abs(n);
    if (abs >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (abs >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return n.toFixed(0);
  },
  today() { return new Date().toISOString().slice(0, 10); },
  formatDate(iso) {
    return new Date(iso).toLocaleDateString('ru', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  formatDateTime(iso) {
    return new Date(iso).toLocaleString('ru', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  },
  startOf(period) {
    const now = new Date();
    if (period === 'day') { now.setHours(0, 0, 0, 0); return now; }
    if (period === 'week') { const d = now.getDay() || 7; now.setDate(now.getDate() - d + 1); now.setHours(0, 0, 0, 0); return now; }
    if (period === 'month') { now.setDate(1); now.setHours(0, 0, 0, 0); return now; }
    if (period === 'year') { now.setMonth(0, 1); now.setHours(0, 0, 0, 0); return now; }
  },
  uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); },
  el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  },
  escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
};

// Категории — с эмодзи + коротким кодом для совместимости
const CATEGORIES = {
  income: [
    { id: 'salary',     label: 'Зарплата',   code: 'ЗП', emoji: '💼' },
    { id: 'payout',     label: 'Выплата',    code: 'ВП', emoji: '💰' },
    { id: 'atm',        label: 'Банкомат',   code: 'БК', emoji: '🏧' },
    { id: 'transfer',   label: 'Пересылка',  code: 'ПР', emoji: '📨' },
    { id: 'other-in',   label: 'Другое',     code: 'ДР', emoji: '✨' }
  ],
  expense: [
    { id: 'shop',         label: 'Магазин',    code: 'МГ', emoji: '🛒' },
    { id: 'transfer-out', label: 'Пересылка',  code: 'ПР', emoji: '📨' },
    { id: 'withdraw',     label: 'Снятие',     code: 'СН', emoji: '🏧' },
    { id: 'internet',     label: 'Интернет',   code: 'ИН', emoji: '🌐' },
    { id: 'other-out',    label: 'Другое',     code: 'ДР', emoji: '✨' }
  ]
};
