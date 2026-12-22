/**
 * ROVER VISION OS v7.0 — Mission Analytics & Official Printable PDF Generator
 */
window.MissionReport = (function () {
  const PROJECT_META = {
    projectTitle: "ROVER VISION OS — Autonomous Smart Recognition System",
    university: "Faculty of Engineering — Hardware & Software Project",
    teamMembers: "Engineering Project Team (Customizable)"
  };

  const startedAt = new Date();

  function computeStats(reportLog) {
    const stats = { total: reportLog.length, electronics: 0, hardware: 0, humans: 0, obstacles: 0 };
    reportLog.forEach((r) => {
      if (r.entity_type === 'human' || r.entity_type === 'vip_human') stats.humans++;
      else if (r.entity_type === 'hardware_component') stats.hardware++;
      else if (r.entity_type === 'obstacle') stats.obstacles++;
      else if (r.entity_type !== 'unknown') stats.electronics++;
    });
    return stats;
  }

  function renderAnalyticsWidget(containerEl, reportLog) {
    if (!containerEl) return;
    const s = computeStats(reportLog);
    const maxVal = Math.max(1, s.total);
    const pct = (n) => Math.round((n / maxVal) * 100);

    containerEl.innerHTML = `
      <div class="analytics-grid">
        <div class="a-card cyan">
          <div class="a-num mono">${s.electronics + s.hardware}</div>
          <div class="a-lbl">Devices & Items</div>
          <div class="a-bar"><span style="width:${pct(s.electronics + s.hardware)}%"></span></div>
        </div>
        <div class="a-card red">
          <div class="a-num mono">${s.humans}</div>
          <div class="a-lbl">Humans & VIP</div>
          <div class="a-bar"><span style="width:${pct(s.humans)}%"></span></div>
        </div>
        <div class="a-card amber">
          <div class="a-num mono">${s.obstacles}</div>
          <div class="a-lbl">Obstacles</div>
          <div class="a-bar"><span style="width:${pct(s.obstacles)}%"></span></div>
        </div>
      </div>
    `;
  }

  function getSpokenSummaryEgyptian(reportLog) {
    const s = computeStats(reportLog);
    if (s.total === 0) return "تقرير الجولة فاضي لحد دلوقتي يا هندسة، شغّل الكاميرا وافحص أول هدف عشان أجهزلك الإحصائيات.";
    return `تقرير الجولة لحد دلوقتي يا هندسة: فحصنا إجمالي ${s.total} أهداف. منهم ${s.electronics + s.hardware} أجهزة ومنتجات، و${s.humans} عناصر بشرية وشخصيات، و${s.obstacles} عوائق.`;
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function exportPrintablePdf(reportLog) {
    const s = computeStats(reportLog);
    const nowStr = new Date().toLocaleString('en-GB');
    const win = window.open('', '_blank', 'width=1024,height=780');
    if (!win) return false;

    const cardsHtml = reportLog.length
      ? reportLog
          .map((r, i) => {
            const isVip = r.entity_type === 'vip_human';
            const isHuman = r.entity_type === 'human';
            const footerLine = isVip
              ? `<div class="price-line gold"><strong>VIP Welcomed:</strong> ${esc(r.vip_role || '')} — ${esc(r.ar_name)}</div>`
              : isHuman
              ? `<div class="price-line red"><strong>Safety Protocol:</strong> ${esc(r.safety_profile?.zone_ar || 'Human Safety Active')} (${esc(r.safety_profile?.distance || '—')})</div>`
              : `<div class="price-line"><strong>Egypt Price (New):</strong> ${esc(r.prices_egp?.new_range || '—')} &nbsp;|&nbsp; <strong>Used:</strong> ${esc(r.prices_egp?.used_range || '—')}</div>`;
            return `
          <div class="item-card">
            <div class="item-top">
              ${r.snapshot ? `<img src="${r.snapshot}" class="item-img" />` : ''}
              <div class="item-info">
                <div class="badge">${esc(r.category)} • #${reportLog.length - i} • ${esc(r.timestamp)}</div>
                <h3>${esc(r.brand_and_model)} — <span class="ar">${esc(r.ar_name)}</span></h3>
                <p class="ar">${esc(r.description_ar)}</p>
                ${footerLine}
              </div>
            </div>
          </div>`;
          })
          .join('')
      : `<p class="ar" style="text-align:center;padding:30px;color:#64748b;">لا توجد عناصر مسجلة في هذه الجولة بعد.</p>`;

    win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Mission Report — Rover Vision OS</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet"/>
  <style>
    body { font-family: 'Inter', 'Cairo', sans-serif; color: #0f172a; margin: 28px; background: #fff; }
    .ar { font-family: 'Cairo', sans-serif; direction: rtl; unicode-bidi: plaintext; }
    header { border-bottom: 3px solid #0284c7; padding-bottom: 14px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    .meta { font-size: 12px; color: #475569; }
    .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px; text-align: center; background: #f8fafc; }
    .kpi .n { font-size: 24px; font-weight: 700; color: #0284c7; }
    .kpi .l { font-size: 11px; color: #475569; text-transform: uppercase; }
    .item-card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; margin-bottom: 12px; page-break-inside: avoid; }
    .item-top { display: flex; gap: 14px; align-items: flex-start; }
    .item-img { width: 130px; height: 96px; object-fit: cover; border-radius: 8px; border: 1px solid #cbd5e1; flex-shrink: 0; }
    .item-info { flex: 1; }
    .badge { font-size: 11px; color: #0284c7; font-weight: 700; margin-bottom: 4px; }
    .item-info h3 { margin: 0 0 6px; font-size: 15px; }
    .item-info p { margin: 0 0 8px; font-size: 13px; color: #334155; }
    .price-line { font-size: 12px; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 6px 10px; border-radius: 6px; color: #065f46; }
    .price-line.red { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
    .price-line.gold { background: #fffbeb; border-color: #fde68a; color: #92400e; }
    footer { margin-top: 26px; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
    @media print { body { margin: 12mm; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${esc(PROJECT_META.projectTitle)}</h1>
      <div class="meta">${esc(PROJECT_META.university)} &nbsp;•&nbsp; ${esc(PROJECT_META.teamMembers)}</div>
    </div>
    <div class="meta" style="text-align:right"><strong>Generated:</strong> ${esc(nowStr)}<br/><strong>Mission Start:</strong> ${esc(startedAt.toLocaleTimeString('en-US'))}</div>
  </header>
  <div class="kpi-row">
    <div class="kpi"><div class="n">${s.total}</div><div class="l">Total Scanned</div></div>
    <div class="kpi"><div class="n">${s.electronics + s.hardware}</div><div class="l">Devices & Items</div></div>
    <div class="kpi"><div class="n" style="color:#dc2626">${s.humans}</div><div class="l">Humans & VIP</div></div>
    <div class="kpi"><div class="n" style="color:#d97706">${s.obstacles}</div><div class="l">Obstacles</div></div>
  </div>
  ${cardsHtml}
  <footer><span>ROVER VISION OS v7.0 — Automated Computer Vision Mission Log</span><span>Printed Official Copy</span></footer>
  <script>window.onload = () => setTimeout(() => window.print(), 350);</script>
</body>
</html>`);
    win.document.close();
    return true;
  }

  return { computeStats, renderAnalyticsWidget, getSpokenSummaryEgyptian, exportPrintablePdf, PROJECT_META };
})();
