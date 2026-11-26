/* Hartono Household Budget — routing, rendering and event wiring.
   Hash routes: #dashboard, #transactions, #budgets, #goals, #bills.
   Every view is rendered from the state in data.js; every control on
   the page works and writes back to localStorage. */

(function () {
  'use strict';

  var B = window.HartonoBudget;
  var C = window.HartonoCharts;
  var state = B.loadState();
  var currentMonth = '2026-11'; /* November 2026 is the home month. */

  var view = document.getElementById('view');
  var monthLabel = document.getElementById('month-label');

  /* ---------- small rendering helpers ---------- */

  function esc(s) { return C.esc(s); }

  function dot(category) {
    return '<span class="cat-dot" style="background:' + B.categoryColor(category) + '"></span>';
  }

  function setActiveNav(route) {
    document.querySelectorAll('.main-nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === route);
    });
  }

  function updateMonthLabel() {
    monthLabel.textContent = B.monthLabel(currentMonth);
  }

  function budgetStatus(spent, limit) {
    if (limit <= 0) return { cls: 'neutral', label: 'No limit set' };
    var pct = spent / limit;
    if (pct >= 1) return { cls: 'over', label: 'Over budget' };
    if (pct >= 0.8) return { cls: 'warn', label: 'Almost there' };
    return { cls: 'ok', label: 'On track' };
  }

  function barClass(spent, limit) {
    if (limit <= 0) return '';
    var pct = spent / limit;
    if (pct >= 1) return 'red';
    if (pct >= 0.8) return 'amber';
    return '';
  }

  function upcomingBills(monthKey) {
    return state.bills
      .filter(function (bill) { return !B.isBillPaid(state, monthKey, bill.id); })
      .sort(function (a, b) { return a.dueDay - b.dueDay; });
  }

  /* ---------- dashboard ---------- */

  function renderDashboard() {
    var totals = B.monthTotals(state, currentMonth);
    var txns = B.transactionsForMonth(state, currentMonth);
    var recent = txns.slice(0, 6);
    var upcoming = upcomingBills(currentMonth);
    var unpaidTotal = upcoming.reduce(function (sum, b) { return sum + b.amount; }, 0);
    var savedPct = totals.income > 0 ? Math.round((totals.income - totals.spending) / totals.income * 100) : 0;

    var budgetRows = B.CATEGORIES.map(function (cat) {
      var spent = totals.byCategory[cat.name] || 0;
      var limit = state.budgetLimits[cat.name] || 0;
      if (limit <= 0 && spent <= 0) return '';
      var pct = limit > 0 ? Math.min(100, Math.round(spent / limit * 100)) : 0;
      var st = budgetStatus(spent, limit);
      return '<div class="bar-row">' +
        '<span class="bar-label">' + esc(cat.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill ' + barClass(spent, limit) + '" style="display:block;width:' + pct + '%"></span></span>' +
        '<span class="bar-figure">' + B.money(spent) + ' / ' + B.money(limit) + ' <span class="pill ' + st.cls + '">' + st.label + '</span></span>' +
        '</div>';
    }).join('');

    var recentRows = recent.map(function (t) {
      return '<li><span>' + dot(t.category) + esc(t.desc) +
        '<br><span class="small muted">' + B.formatDate(t.date) + ' · ' + esc(t.category) + '</span></span>' +
        '<span class="right amount ' + (t.type === 'income' ? 'income' : 'expense') + '">' +
        (t.type === 'income' ? '+' : '−') + B.money(t.amount) + '</span></li>';
    }).join('') || '<li class="muted">No transactions this month yet.</li>';

    var billRows = upcoming.slice(0, 5).map(function (b) {
      return '<li><span>' + esc(b.name) +
        '<br><span class="small muted">Due ' + B.monthLabel(currentMonth).split(' ')[0] + ' ' + b.dueDay + '</span></span>' +
        '<span class="right">' + B.money(b.amount) + '</span></li>';
    }).join('') || '<li class="muted">All bills are paid for this month. Nicely done.</li>';

    view.innerHTML =
      '<h2>' + B.monthLabel(currentMonth) + ' at a glance</h2>' +
      '<p class="section-intro">Maya &amp; Daniel Hartono, two kids, one shared plan. Income in, bills out, and what is left for the fun stuff — all for ' + B.monthLabel(currentMonth) + '.</p>' +
      '<div class="grid grid-4">' +
        '<div class="card stat"><div class="label">Income</div><div class="value positive">' + B.money(totals.income) + '</div><div class="sub">Salary + freelance</div></div>' +
        '<div class="card stat"><div class="label">Spending</div><div class="value">' + B.money(totals.spending) + '</div><div class="sub">' + txns.filter(function (t) { return t.type === 'expense'; }).length + ' expenses this month</div></div>' +
        '<div class="card stat"><div class="label">Left over</div><div class="value ' + (totals.left >= 0 ? 'positive' : 'negative') + '">' + B.money(totals.left) + '</div><div class="sub">' + savedPct + '% of income unspent</div></div>' +
        '<div class="card stat"><div class="label">Bills still due</div><div class="value">' + upcoming.length + '</div><div class="sub">' + B.money(unpaidTotal) + ' to pay</div></div>' +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:16px">' +
        '<div class="card"><h3>Spending by category <span class="hint">— ' + B.monthLabel(currentMonth) + '</span></h3>' + C.spendingBarChart(totals.byCategory) + '</div>' +
        '<div class="card"><h3>Income vs spending</h3>' +
          '<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">' + C.incomeVsSpendingDonut(totals.income, totals.spending) +
          '<div><p style="margin:0 0 6px"><span class="cat-dot" style="background:#2f6b3c"></span>Kept: <strong>' + B.money(totals.left) + '</strong></p>' +
          '<p style="margin:0 0 6px"><span class="cat-dot" style="background:#a83a28"></span>Spent: <strong>' + B.money(totals.spending) + '</strong></p>' +
          '<p style="margin:0" class="small muted">The family aims to keep at least 15% of income each month. This month: ' + savedPct + '%.</p></div></div></div>' +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:16px">' +
        '<div class="card"><h3>Budget vs actual</h3>' + budgetRows +
          '<p style="margin-top:14px"><a href="#budgets">Adjust a budget &rarr;</a></p></div>' +
        '<div class="card"><h3>Recent transactions</h3><ul class="clean-list">' + recentRows + '</ul>' +
          '<p style="margin-top:14px"><a href="#transactions">See all transactions &rarr;</a></p></div>' +
      '</div>' +
      '<div class="grid" style="margin-top:16px"><div class="card"><h3>Upcoming bills</h3><ul class="clean-list">' + billRows + '</ul>' +
        '<p style="margin-top:14px"><a href="#bills">Manage bills &rarr;</a></p></div></div>';
  }

  /* ---------- transactions ---------- */

  function renderTransactions(filterCategory, filterType) {
    var txns = B.transactionsForMonth(state, currentMonth);
    if (filterCategory && filterCategory !== 'all') txns = txns.filter(function (t) { return t.category === filterCategory; });
    if (filterType && filterType !== 'all') txns = txns.filter(function (t) { return t.type === filterType; });

    var catOptions = ['<option value="all">All categories</option>'].concat(
      B.CATEGORIES.map(function (c) { return '<option value="' + esc(c.name) + '"' + (filterCategory === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }),
      B.INCOME_CATEGORIES.map(function (n) { return '<option value="' + esc(n) + '"' + (filterCategory === n ? ' selected' : '') + '>' + esc(n) + '</option>'; })
    ).join('');

    var rows = txns.map(function (t) {
      return '<tr><td>' + B.formatDate(t.date) + '</td><td>' + esc(t.desc) + '</td>' +
        '<td>' + dot(t.category) + '<span class="cat-name">' + esc(t.category) + '</span></td>' +
        '<td class="amount ' + (t.type === 'income' ? 'income' : 'expense') + '">' + (t.type === 'income' ? '+' : '−') + B.money(t.amount) + '</td>' +
        '<td><button type="button" class="danger small" data-delete-txn="' + esc(t.id) + '">Delete</button></td></tr>';
    }).join('');

    var totals = B.monthTotals(state, currentMonth);

    view.innerHTML =
      '<h2>Transactions — ' + B.monthLabel(currentMonth) + '</h2>' +
      '<p class="section-intro">Every dollar in and out. Income this month: <strong>' + B.money(totals.income) + '</strong> · Spending: <strong>' + B.money(totals.spending) + '</strong> · ' + txns.length + ' transactions shown.</p>' +
      '<div class="grid grid-2">' +
      '<div class="card"><h3>Add a transaction</h3>' +
        '<form id="add-txn-form">' +
        '<div class="form-row"><div class="field"><label for="txn-desc">Description</label><input id="txn-desc" name="desc" required maxlength="80" placeholder="e.g. Fred Meyer weekly shop"></div>' +
        '<div class="field"><label for="txn-amount">Amount ($)</label><input id="txn-amount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div></div>' +
        '<div class="form-row"><div class="field"><label for="txn-category">Category</label><select id="txn-category" name="category">' +
          B.CATEGORIES.map(function (c) { return '<option>' + esc(c.name) + '</option>'; }).join('') +
          B.INCOME_CATEGORIES.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="field"><label for="txn-date">Date</label><input id="txn-date" name="date" type="date" required value="' + currentMonth + '-26"></div></div>' +
        '<div class="form-row"><div class="field"><label for="txn-type">Type</label><select id="txn-type" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>' +
        '<div class="field"><label>&nbsp;</label><button type="submit" style="width:100%">Add transaction</button></div></div>' +
        '</form></div>' +
      '<div class="card"><h3>Filter</h3>' +
        '<div class="field"><label for="filter-category">Category</label><select id="filter-category">' + catOptions + '</select></div>' +
        '<div class="field"><label for="filter-type">Type</label><select id="filter-type">' +
          '<option value="all"' + (filterType === 'all' ? ' selected' : '') + '>Income and expenses</option>' +
          '<option value="income"' + (filterType === 'income' ? ' selected' : '') + '>Income only</option>' +
          '<option value="expense"' + (filterType === 'expense' ? ' selected' : '') + '>Expenses only</option>' +
        '</select></div>' +
        '<p class="small muted">Filters apply instantly. Deleting a transaction updates the dashboard totals right away.</p></div>' +
      '</div>' +
      '<div class="card" style="margin-top:16px"><div class="table-scroll"><table>' +
      '<thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>' +
      '<tbody>' + (rows || '<tr><td colspan="5" class="muted">No transactions match this filter.</td></tr>') + '</tbody>' +
      '</table></div></div>';

    document.getElementById('add-txn-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var form = ev.target;
      var amount = Math.round(parseFloat(form.amount.value) * 100) / 100;
      if (!(amount > 0) || !form.desc.value.trim() || !form.date.value) return;
      state.transactions.push({
        id: 't-user-' + (state.nextId++),
        date: form.date.value,
        desc: form.desc.value.trim(),
        amount: amount,
        category: form.category.value,
        type: form.type.value
      });
      B.saveState(state);
      var key = B.monthKeyOf(form.date.value);
      if (key !== currentMonth) { currentMonth = key; updateMonthLabel(); }
      renderTransactions(filterCategory, filterType);
      var note = document.createElement('p');
      note.className = 'notice';
      note.innerHTML = '<strong>Added.</strong> ' + esc(form.desc.value.trim()) + ' — ' + B.money(amount) + '.';
      view.insertBefore(note, view.firstChild);
      window.scrollTo(0, 0);
    });

    document.getElementById('filter-category').addEventListener('change', function (ev) {
      renderTransactions(ev.target.value, document.getElementById('filter-type').value);
    });
    document.getElementById('filter-type').addEventListener('change', function (ev) {
      renderTransactions(document.getElementById('filter-category').value, ev.target.value);
    });
  }

  /* ---------- budgets ---------- */

  function renderBudgets() {
    var totals = B.monthTotals(state, currentMonth);
    var rows = B.CATEGORIES.map(function (cat) {
      var spent = totals.byCategory[cat.name] || 0;
      var limit = state.budgetLimits[cat.name] || 0;
      var remaining = limit - spent;
      var pct = limit > 0 ? Math.min(100, Math.round(spent / limit * 100)) : 0;
      var st = budgetStatus(spent, limit);
      return '<div class="card" style="margin-bottom:12px">' +
        '<div class="bar-row"><span class="bar-label">' + dot(cat.name) + esc(cat.name) + '</span>' +
        '<span class="bar-track"><span class="bar-fill ' + barClass(spent, limit) + '" style="display:block;width:' + pct + '%"></span></span>' +
        '<span class="bar-figure">' + B.money(spent) + ' of ' + B.money(limit) + '</span></div>' +
        '<div class="goal-meta"><span><span class="pill ' + st.cls + '">' + st.label + '</span> · ' + pct + '% used</span>' +
        '<span class="' + (remaining < 0 ? 'amount negative' : '') + '">' + (remaining < 0 ? B.money(remaining) + ' over' : B.money(remaining) + ' left') + '</span></div>' +
        '<form class="inline-form budget-edit" data-category="' + esc(cat.name) + '" style="margin-top:10px">' +
        '<label for="limit-' + esc(cat.name) + '" class="small">Monthly limit $</label>' +
        '<input id="limit-' + esc(cat.name) + '" name="limit" type="number" min="0" step="5" value="' + limit + '" aria-label="Monthly limit for ' + esc(cat.name) + '">' +
        '<button type="submit" class="secondary small">Update limit</button></form></div>';
    }).join('');

    var totalLimit = B.CATEGORIES.reduce(function (s, c) { return s + (state.budgetLimits[c.name] || 0); }, 0);
    var overCount = B.CATEGORIES.filter(function (c) {
      var spent = totals.byCategory[c.name] || 0;
      return spent > (state.budgetLimits[c.name] || 0);
    }).length;

    view.innerHTML =
      '<h2>Budgets — ' + B.monthLabel(currentMonth) + '</h2>' +
      '<p class="section-intro">Monthly limits for every spending category. Total planned spending: <strong>' + B.money(totalLimit) + '</strong>. ' +
      (overCount === 0 ? 'No category is over its limit this month.' : overCount + (overCount === 1 ? ' category is' : ' categories are') + ' over the limit — marked in red below.') + '</p>' +
      '<div class="notice"><strong>How it works:</strong> a bar turns amber past 80% of its limit and red once it is over. Change any limit below and the dashboard updates at once.</div>' +
      rows;

    view.querySelectorAll('.budget-edit').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var cat = form.getAttribute('data-category');
        var value = Math.max(0, Math.round(parseFloat(form.limit.value) || 0));
        state.budgetLimits[cat] = value;
        B.saveState(state);
        renderBudgets();
      });
    });
  }

  /* ---------- goals ---------- */

  function renderGoals() {
    var cards = state.goals.map(function (g) {
      var pct = Math.min(100, Math.round(g.saved / g.target * 100));
      var remaining = Math.max(0, g.target - g.saved);
      var done = g.saved >= g.target;
      return '<div class="card goal-card"><div class="goal-top"><h3 style="margin:0">' + esc(g.name) + '</h3>' +
        '<span class="goal-amount">' + B.money(g.saved) + '</span></div>' +
        '<p class="small muted" style="margin:6px 0 0">' + esc(g.note) + '</p>' +
        '<div class="bar-track"><span class="bar-fill" style="display:block;width:' + pct + '%"></span></div>' +
        '<div class="goal-meta"><span>' + pct + '% funded</span><span>Target ' + B.money(g.target) + ' · ' + B.money(remaining) + ' to go</span></div>' +
        (done ? '<p style="margin:10px 0 0"><span class="pill ok">Goal reached — nicely done!</span></p>' :
        '<form class="inline-form goal-add" data-goal="' + esc(g.id) + '" style="margin-top:12px">' +
        '<label for="add-' + esc(g.id) + '" class="small">Add $</label>' +
        '<input id="add-' + esc(g.id) + '" name="amount" type="number" min="1" step="1" value="50" aria-label="Amount to add to ' + esc(g.name) + '">' +
        '<button type="submit" class="small">Add money</button></form>') +
        '</div>';
    }).join('');

    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);

    view.innerHTML =
      '<h2>Savings goals</h2>' +
      '<p class="section-intro">Money set aside on purpose. ' + B.money(totalSaved) + ' saved across ' + state.goals.length + ' goals, toward ' + B.money(totalTarget) + ' in total. Adding money moves it into the goal right away.</p>' +
      '<div class="grid grid-2">' + cards + '</div>' +
      '<div class="card" style="margin-top:16px"><h3>Start a new goal</h3>' +
      '<form id="new-goal-form"><div class="form-row">' +
      '<div class="field"><label for="goal-name">Goal name</label><input id="goal-name" name="name" required maxlength="60" placeholder="e.g. New bikes for the kids"></div>' +
      '<div class="field"><label for="goal-target">Target amount ($)</label><input id="goal-target" name="target" type="number" min="1" step="1" required placeholder="1000"></div></div>' +
      '<div class="form-row"><div class="field"><label for="goal-saved">Already saved ($)</label><input id="goal-saved" name="saved" type="number" min="0" step="1" value="0"></div>' +
      '<div class="field"><label for="goal-note">Why this goal? (optional)</label><input id="goal-note" name="note" maxlength="120" placeholder="e.g. For summer rides together"></div></div>' +
      '<button type="submit">Create goal</button></form></div>';

    view.querySelectorAll('.goal-add').forEach(function (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var id = form.getAttribute('data-goal');
        var amount = Math.round(parseFloat(form.amount.value) || 0);
        if (amount <= 0) return;
        state.goals.forEach(function (g) { if (g.id === id) g.saved += amount; });
        B.saveState(state);
        renderGoals();
      });
    });

    document.getElementById('new-goal-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var form = ev.target;
      var target = Math.round(parseFloat(form.target.value) || 0);
      var saved = Math.max(0, Math.round(parseFloat(form.saved.value) || 0));
      if (!form.name.value.trim() || target <= 0) return;
      state.goals.push({
        id: 'goal-user-' + (state.nextId++),
        name: form.name.value.trim(),
        target: target,
        saved: Math.min(saved, target),
        note: form.note.value.trim() || 'A new goal for the Hartono family.'
      });
      B.saveState(state);
      renderGoals();
    });
  }

  /* ---------- bills ---------- */

  function renderBills() {
    var rows = state.bills
      .slice()
      .sort(function (a, b) { return a.dueDay - b.dueDay; })
      .map(function (bill) {
        var paid = B.isBillPaid(state, currentMonth, bill.id);
        return '<tr><td><span class="cat-name">' + esc(bill.name) + '</span><br><span class="small muted">' + esc(bill.category) + (bill.autopay ? ' · autopay' : ' · manual') + '</span></td>' +
          '<td>' + B.monthLabel(currentMonth).split(' ')[0] + ' ' + bill.dueDay + '</td>' +
          '<td class="amount">' + B.money(bill.amount) + '</td>' +
          '<td>' + (paid ? '<span class="pill ok">Paid</span>' : '<span class="pill warn">Unpaid</span>') + '</td>' +
          '<td><button type="button" class="' + (paid ? 'secondary' : '') + ' small" data-toggle-bill="' + esc(bill.id) + '">' + (paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>';
      }).join('');

    var paidCount = state.bills.filter(function (b) { return B.isBillPaid(state, currentMonth, b.id); }).length;
    var paidTotal = state.bills.reduce(function (s, b) { return s + (B.isBillPaid(state, currentMonth, b.id) ? b.amount : 0); }, 0);
    var dueTotal = state.bills.reduce(function (s, b) { return s + (B.isBillPaid(state, currentMonth, b.id) ? 0 : b.amount); }, 0);

    view.innerHTML =
      '<h2>Bills — ' + B.monthLabel(currentMonth) + '</h2>' +
      '<p class="section-intro">Recurring bills, due on the same day each month. ' + paidCount + ' of ' + state.bills.length + ' paid (' + B.money(paidTotal) + '), ' + B.money(dueTotal) + ' still to pay. Tap a button to flip a bill between paid and unpaid — the dashboard count updates too.</p>' +
      '<div class="card"><div class="table-scroll"><table>' +
      '<thead><tr><th>Bill</th><th>Due</th><th class="amount">Amount</th><th>Status</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div></div>' +
      '<div class="notice" style="margin-top:16px"><strong>Tip:</strong> rent and utilities are on autopay, so they usually show as paid early in the month. Water and the gym are paid by hand — those are the ones to watch.</div>';

    view.querySelectorAll('[data-toggle-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-bill');
        var now = B.isBillPaid(state, currentMonth, id);
        B.setBillPaid(state, currentMonth, id, !now);
        renderBills();
      });
    });
  }

  /* ---------- router ---------- */

  var ROUTES = {
    dashboard: renderDashboard,
    transactions: function () { renderTransactions('all', 'all'); },
    budgets: renderBudgets,
    goals: renderGoals,
    bills: renderBills
  };

  function route() {
    var hash = (location.hash || '#dashboard').replace(/^#\/?/, '');
    var name = ROUTES[hash] ? hash : 'dashboard';
    setActiveNav(name);
    ROUTES[name]();
    window.scrollTo(0, 0);
  }

  document.getElementById('month-prev').addEventListener('click', function () {
    currentMonth = B.shiftMonth(currentMonth, -1);
    updateMonthLabel();
    route();
  });
  document.getElementById('month-next').addEventListener('click', function () {
    currentMonth = B.shiftMonth(currentMonth, 1);
    updateMonthLabel();
    route();
  });

  document.getElementById('reset-data').addEventListener('click', function () {
    if (window.confirm('Reset all figures to the original November 2026 seed data? Your added transactions, goal money and bill changes will be lost.')) {
      state = B.resetState();
      currentMonth = '2026-11';
      updateMonthLabel();
      route();
    }
  });

  window.addEventListener('hashchange', route);
  updateMonthLabel();
  route();
})();
