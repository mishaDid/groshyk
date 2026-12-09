const Charts = {
  line({ data, width = 320, height = 120, color = '#4f8cff' }) {
    if (!data.length) return '<div class="chart-empty">Нет данных</div>';
    const max = Math.max(...data.map(d => d.value), 1);
    const step = width / Math.max(data.length - 1, 1);
    const points = data.map((d, i) => [i * step, height - (d.value / max) * (height - 20) - 10]);
    const path = points.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const area = path + ` L${width},${height} L0,${height} Z`;
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    return `<svg viewBox="0 0 ${width} ${height}" class="chart-line" preserveAspectRatio="none">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity=".4"/>
        <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      <path d="${area}" fill="url(#${id})"/>
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  },
  bars({ data, width = 320, height = 120, color = '#4f8cff' }) {
    if (!data.length) return '<div class="chart-empty">Нет данных</div>';
    const max = Math.max(...data.map(d => d.value), 1);
    const gap = 4;
    const bw = (width - gap * (data.length - 1)) / data.length;
    const bars = data.map((d, i) => {
      const h = (d.value / max) * (height - 20);
      const x = i * (bw + gap);
      const y = height - h;
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(h, 1).toFixed(1)}" rx="3" fill="${color}" opacity="${(0.45 + 0.55 * (d.value / max)).toFixed(2)}"/>`;
    }).join('');
    return `<svg viewBox="0 0 ${width} ${height}" class="chart-bars" preserveAspectRatio="none">${bars}</svg>`;
  },
  donut({ segments, size = 130, thickness = 16 }) {
    const total = segments.reduce((s, x) => s + x.value, 0);
    if (!total) return '<div class="chart-empty">Нет данных</div>';
    const r = size / 2 - thickness / 2 - 2;
    const c = 2 * Math.PI * r;
    let offset = 0;
    const circles = segments.map(seg => {
      const len = (seg.value / total) * c;
      const el = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${seg.color}" stroke-width="${thickness}" stroke-dasharray="${len.toFixed(2)} ${c.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${size / 2} ${size / 2})" stroke-linecap="round"/>`;
      offset += len;
      return el;
    }).join('');
    return `<svg viewBox="0 0 ${size} ${size}" class="chart-donut">${circles}</svg>`;
  }
};
