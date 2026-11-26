/* Hartono Household Budget — SVG chart builders.
   Plain inline SVG, computed from the month's figures in plain JS.
   No chart library, no network. */

(function (global) {
  'use strict';

  var B = global.HartonoBudget;

  /* Escape text that goes into the SVG markup. */
  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Horizontal bar chart: one bar per spending category, longest bar
     scaled to the chart width, values shown at the end of each bar.
     Returns an SVG string, or a short note when there is nothing to draw. */
  function spendingBarChart(byCategory) {
    var entries = Object.keys(byCategory)
      .map(function (name) { return { name: name, amount: byCategory[name] }; })
      .sort(function (a, b) { return b.amount - a.amount; });
    if (entries.length === 0) {
      return '<p class="muted">No spending recorded this month yet — add a transaction and the chart fills in.</p>';
    }
    var max = entries[0].amount;
    var rowH = 34, labelW = 118, valueW = 78;
    var width = 640;
    var barArea = width - labelW - valueW;
    var height = entries.length * rowH + 8;
    var rows = entries.map(function (e, i) {
      var y = 8 + i * rowH;
      var barW = Math.max(4, Math.round((e.amount / max) * barArea));
      var color = B.categoryColor(e.name);
      /* Long bars carry their value inside the bar in white, so the
         figure never collides with the bar's end on a narrow screen;
         short bars keep the value just past the bar in grey. */
      var value = barW >= 110
        ? '<text x="' + (labelW + barW - 8) + '" y="' + (y + 15) + '" font-size="13" font-weight="700" fill="#fffdf6" text-anchor="end">' + esc(B.money(e.amount)) + '</text>'
        : '<text x="' + (labelW + barW + 8) + '" y="' + (y + 15) + '" font-size="13" fill="#6d7263">' + esc(B.money(e.amount)) + '</text>';
      return '' +
        '<text x="0" y="' + (y + 15) + '" font-size="13" fill="#24301f">' + esc(e.name) + '</text>' +
        '<rect x="' + labelW + '" y="' + y + '" width="' + barW + '" height="20" rx="4" fill="' + color + '"></rect>' +
        value;
    }).join('');
    return '<svg viewBox="0 0 ' + width + ' ' + height + '" width="100%" role="img" ' +
      'aria-label="Spending by category bar chart">' + rows + '</svg>';
  }

  /* A compact donut for income vs spending, drawn as an SVG ring with two
     arcs. Returns an SVG string. */
  function incomeVsSpendingDonut(income, spending) {
    var total = income + spending;
    if (total <= 0) return '<p class="muted">No income or spending this month yet.</p>';
    var size = 180, r = 70, cx = 90, cy = 90;
    var spentAngle = (spending / total) * 360;
    var spent = polar(cx, cy, r, -90, -90 + spentAngle);
    var saved = polar(cx, cy, r, -90 + spentAngle, 270);
    var large = spentAngle > 180 ? 1 : 0;
    var savedLarge = (360 - spentAngle) > 180 ? 1 : 0;
    var savedPct = Math.round((income - spending) / income * 100);
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="180" height="180" role="img" ' +
      'aria-label="Donut chart of spending versus income">' +
      '<path d="M ' + spent.x1 + ' ' + spent.y1 + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + spent.x2 + ' ' + spent.y2 + '" fill="none" stroke="#a83a28" stroke-width="26"></path>' +
      '<path d="M ' + saved.x1 + ' ' + saved.y1 + ' A ' + r + ' ' + r + ' 0 ' + savedLarge + ' 1 ' + saved.x2 + ' ' + saved.y2 + '" fill="none" stroke="#2f6b3c" stroke-width="26"></path>' +
      '<text x="90" y="86" text-anchor="middle" font-size="22" font-weight="700" fill="#24301f">' + savedPct + '%</text>' +
      '<text x="90" y="106" text-anchor="middle" font-size="12" fill="#6d7263">left over</text>' +
      '</svg>';
  }

  function polar(cx, cy, r, a1, a2) {
    var rad = function (deg) { return (deg * Math.PI) / 180; };
    return {
      x1: (cx + r * Math.cos(rad(a1))).toFixed(2),
      y1: (cy + r * Math.sin(rad(a1))).toFixed(2),
      x2: (cx + r * Math.cos(rad(a2))).toFixed(2),
      y2: (cy + r * Math.sin(rad(a2))).toFixed(2)
    };
  }

  global.HartonoCharts = {
    spendingBarChart: spendingBarChart,
    incomeVsSpendingDonut: incomeVsSpendingDonut,
    esc: esc
  };
})(window);
