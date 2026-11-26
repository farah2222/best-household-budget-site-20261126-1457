/* Hartono Household Budget — seed data, storage and money helpers.
   All figures are invented for the fictional Hartono family (Maya and
   Daniel Hartono, Portland, Oregon) and are stored in US dollars.
   State lives in localStorage under one key; the seed below is the
   starting point and the footer "Reset" button restores it. */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'hartono-household-budget-v1';

  /* Categories with a colour used for dots and chart bars. */
  var CATEGORIES = [
    { name: 'Groceries', color: '#2f6b3c' },
    { name: 'Housing', color: '#1f4d2a' },
    { name: 'Utilities', color: '#2f5d7c' },
    { name: 'Transport', color: '#b97e14' },
    { name: 'Dining Out', color: '#c25e3a' },
    { name: 'Entertainment', color: '#7a5c9e' },
    { name: 'Health', color: '#3a8a7a' },
    { name: 'Clothing', color: '#8a6d4b' },
    { name: 'Subscriptions', color: '#5c7a3a' },
    { name: 'Savings', color: '#2f6b3c' },
    { name: 'Kids', color: '#a83a28' },
    { name: 'Other', color: '#6d7263' }
  ];

  var INCOME_CATEGORIES = ['Salary', 'Freelance', 'Refund', 'Other Income'];

  /* Monthly spending limits, one per category. */
  var BUDGET_LIMITS = {
    'Groceries': 650,
    'Housing': 1450,
    'Utilities': 240,
    'Transport': 320,
    'Dining Out': 280,
    'Entertainment': 150,
    'Health': 180,
    'Clothing': 120,
    'Subscriptions': 85,
    'Savings': 800,
    'Kids': 200,
    'Other': 100
  };

  /* Recurring bills: same every month, due on a fixed day. */
  var BILLS = [
    { id: 'rent', name: 'Rent — Maple Street apartment', amount: 1450.00, dueDay: 1, category: 'Housing', autopay: true },
    { id: 'electric', name: 'Portland General Electric', amount: 128.40, dueDay: 12, category: 'Utilities', autopay: true },
    { id: 'internet', name: 'Comcast internet', amount: 79.99, dueDay: 15, category: 'Utilities', autopay: true },
    { id: 'phone', name: 'T-Mobile family plan', amount: 65.00, dueDay: 18, category: 'Utilities', autopay: true },
    { id: 'water', name: 'City water & sewer', amount: 46.75, dueDay: 20, category: 'Utilities', autopay: false },
    { id: 'insurance', name: 'Renters + car insurance', amount: 132.00, dueDay: 25, category: 'Other', autopay: true },
    { id: 'netflix', name: 'Netflix', amount: 15.49, dueDay: 5, category: 'Subscriptions', autopay: true },
    { id: 'spotify', name: 'Spotify family', amount: 11.99, dueDay: 7, category: 'Subscriptions', autopay: true },
    { id: 'gym', name: 'Family gym membership', amount: 39.00, dueDay: 8, category: 'Health', autopay: false }
  ];

  var GOALS = [
    { id: 'emergency', name: 'Emergency fund', target: 10000, saved: 6250, note: 'Six months of essentials, for peace of mind.' },
    { id: 'holiday', name: 'Summer holiday trip', target: 2400, saved: 980, note: 'A week at the Oregon coast next July.' },
    { id: 'laptop', name: 'New laptop for Maya', target: 1400, saved: 560, note: 'Replacing the 2019 laptop before it gives up.' },
    { id: 'renovation', name: 'Kitchen refresh', target: 5000, saved: 1250, note: 'New counters and paint, done in stages.' }
  ];

  /* Seed transactions. November 2026 is the full month; October and the
     first week of December are included so month navigation shows real
     figures instead of empty pages. Amounts are positive; `type` decides
     the sign. */
  var SEED_TRANSACTIONS = [
    /* ---- October 2026 ---- */
    { id: 't-oct-01', date: '2026-10-01', desc: 'Salary — Daniel (school district)', amount: 4850.00, category: 'Salary', type: 'income' },
    { id: 't-oct-02', date: '2026-10-01', desc: 'Rent — Maple Street apartment', amount: 1450.00, category: 'Housing', type: 'expense' },
    { id: 't-oct-03', date: '2026-10-03', desc: 'Fred Meyer weekly shop', amount: 142.60, category: 'Groceries', type: 'expense' },
    { id: 't-oct-04', date: '2026-10-06', desc: 'Netflix', amount: 15.49, category: 'Subscriptions', type: 'expense' },
    { id: 't-oct-05', date: '2026-10-07', desc: 'Chevron — petrol', amount: 48.20, category: 'Transport', type: 'expense' },
    { id: 't-oct-06', date: '2026-10-10', desc: 'Fred Meyer weekly shop', amount: 128.35, category: 'Groceries', type: 'expense' },
    { id: 't-oct-07', date: '2026-10-11', desc: 'Maya freelance — logo design', amount: 540.00, category: 'Freelance', type: 'income' },
    { id: 't-oct-08', date: '2026-10-13', desc: 'Portland General Electric', amount: 121.80, category: 'Utilities', type: 'expense' },
    { id: 't-oct-09', date: '2026-10-15', desc: 'Comcast internet', amount: 79.99, category: 'Utilities', type: 'expense' },
    { id: 't-oct-10', date: '2026-10-17', desc: 'Fred Meyer weekly shop', amount: 156.90, category: 'Groceries', type: 'expense' },
    { id: 't-oct-11', date: '2026-10-18', desc: 'Dinner at Pine State Biscuits', amount: 46.50, category: 'Dining Out', type: 'expense' },
    { id: 't-oct-12', date: '2026-10-21', desc: 'TriMet monthly passes', amount: 100.00, category: 'Transport', type: 'expense' },
    { id: 't-oct-13', date: '2026-10-24', desc: 'Fred Meyer weekly shop', amount: 134.75, category: 'Groceries', type: 'expense' },
    { id: 't-oct-14', date: '2026-10-26', desc: 'Kids — school book fair', amount: 38.00, category: 'Kids', type: 'expense' },
    { id: 't-oct-15', date: '2026-10-28', desc: 'Cinema — family movie night', amount: 52.00, category: 'Entertainment', type: 'expense' },
    { id: 't-oct-16', date: '2026-10-30', desc: 'Transfer to emergency fund', amount: 800.00, category: 'Savings', type: 'expense' },
    /* ---- November 2026 ---- */
    { id: 't-nov-01', date: '2026-11-01', desc: 'Salary — Daniel (school district)', amount: 4850.00, category: 'Salary', type: 'income' },
    { id: 't-nov-02', date: '2026-11-01', desc: 'Rent — Maple Street apartment', amount: 1450.00, category: 'Housing', type: 'expense' },
    { id: 't-nov-03', date: '2026-11-02', desc: 'Fred Meyer weekly shop', amount: 148.20, category: 'Groceries', type: 'expense' },
    { id: 't-nov-04', date: '2026-11-03', desc: 'Pharmacy — flu medicine', amount: 24.60, category: 'Health', type: 'expense' },
    { id: 't-nov-05', date: '2026-11-04', desc: 'Coffee with friends', amount: 18.75, category: 'Dining Out', type: 'expense' },
    { id: 't-nov-06', date: '2026-11-05', desc: 'Netflix', amount: 15.49, category: 'Subscriptions', type: 'expense' },
    { id: 't-nov-07', date: '2026-11-06', desc: 'Chevron — petrol', amount: 52.40, category: 'Transport', type: 'expense' },
    { id: 't-nov-08', date: '2026-11-07', desc: 'Farmers market', amount: 36.80, category: 'Groceries', type: 'expense' },
    { id: 't-nov-09', date: '2026-11-08', desc: 'Spotify family', amount: 11.99, category: 'Subscriptions', type: 'expense' },
    { id: 't-nov-10', date: '2026-11-09', desc: 'Fred Meyer weekly shop', amount: 161.45, category: 'Groceries', type: 'expense' },
    { id: 't-nov-11', date: '2026-11-10', desc: 'Kids — soccer cleats', amount: 64.99, category: 'Kids', type: 'expense' },
    { id: 't-nov-12', date: '2026-11-11', desc: 'Dinner at Le Pigeon', amount: 86.00, category: 'Dining Out', type: 'expense' },
    { id: 't-nov-13', date: '2026-11-12', desc: 'Portland General Electric', amount: 128.40, category: 'Utilities', type: 'expense' },
    { id: 't-nov-14', date: '2026-11-13', desc: 'Maya freelance — brand refresh', amount: 620.00, category: 'Freelance', type: 'income' },
    { id: 't-nov-15', date: '2026-11-14', desc: 'Fred Meyer weekly shop', amount: 139.90, category: 'Groceries', type: 'expense' },
    { id: 't-nov-16', date: '2026-11-15', desc: 'Comcast internet', amount: 79.99, category: 'Utilities', type: 'expense' },
    { id: 't-nov-17', date: '2026-11-16', desc: 'New winter coats (kids)', amount: 112.00, category: 'Clothing', type: 'expense' },
    { id: 't-nov-18', date: '2026-11-17', desc: 'Cinema — family movie night', amount: 48.50, category: 'Entertainment', type: 'expense' },
    { id: 't-nov-19', date: '2026-11-18', desc: 'T-Mobile family plan', amount: 65.00, category: 'Utilities', type: 'expense' },
    { id: 't-nov-20', date: '2026-11-19', desc: 'Fred Meyer weekly shop', amount: 127.30, category: 'Groceries', type: 'expense' },
    { id: 't-nov-21', date: '2026-11-20', desc: 'City water & sewer', amount: 46.75, category: 'Utilities', type: 'expense' },
    { id: 't-nov-22', date: '2026-11-21', desc: 'Lunch at food carts', amount: 32.40, category: 'Dining Out', type: 'expense' },
    { id: 't-nov-23', date: '2026-11-22', desc: 'Chevron — petrol', amount: 44.80, category: 'Transport', type: 'expense' },
    { id: 't-nov-24', date: '2026-11-23', desc: 'Fred Meyer — Thanksgiving shop', amount: 214.60, category: 'Groceries', type: 'expense' },
    { id: 't-nov-25', date: '2026-11-24', desc: 'Dentist check-up — Daniel', amount: 85.00, category: 'Health', type: 'expense' },
    { id: 't-nov-26', date: '2026-11-25', desc: 'Renters + car insurance', amount: 132.00, category: 'Other', type: 'expense' },
    { id: 't-nov-27', date: '2026-11-25', desc: 'Transfer to emergency fund', amount: 800.00, category: 'Savings', type: 'expense' },
    { id: 't-nov-28', date: '2026-11-26', desc: 'Thanksgiving dinner groceries', amount: 96.15, category: 'Groceries', type: 'expense' },
    { id: 't-nov-29', date: '2026-11-26', desc: 'Board games — family night', amount: 34.99, category: 'Entertainment', type: 'expense' },
    /* ---- December 2026 (first week) ---- */
    { id: 't-dec-01', date: '2026-12-01', desc: 'Salary — Daniel (school district)', amount: 4850.00, category: 'Salary', type: 'income' },
    { id: 't-dec-02', date: '2026-12-01', desc: 'Rent — Maple Street apartment', amount: 1450.00, category: 'Housing', type: 'expense' },
    { id: 't-dec-03', date: '2026-12-02', desc: 'Fred Meyer weekly shop', amount: 151.75, category: 'Groceries', type: 'expense' },
    { id: 't-dec-04', date: '2026-12-03', desc: 'Holiday lights for the porch', amount: 42.50, category: 'Other', type: 'expense' },
    { id: 't-dec-05', date: '2026-12-05', desc: 'Netflix', amount: 15.49, category: 'Subscriptions', type: 'expense' },
    { id: 't-dec-06', date: '2026-12-06', desc: 'Chevron — petrol', amount: 49.60, category: 'Transport', type: 'expense' },
    { id: 't-dec-07', date: '2026-12-07', desc: 'Fred Meyer weekly shop', amount: 138.20, category: 'Groceries', type: 'expense' },
    { id: 't-dec-08', date: '2026-12-08', desc: 'Spotify family', amount: 11.99, category: 'Subscriptions', type: 'expense' }
  ];

  /* Which bills were already paid in each seeded month. */
  var SEED_PAID = {
    '2026-10': ['rent', 'electric', 'internet', 'phone', 'water', 'insurance', 'netflix', 'spotify', 'gym'],
    '2026-11': ['rent', 'electric', 'internet', 'netflix', 'spotify', 'gym'],
    '2026-12': ['rent', 'netflix']
  };

  function seedState() {
    return {
      transactions: SEED_TRANSACTIONS.map(function (t) { return Object.assign({}, t); }),
      budgetLimits: Object.assign({}, BUDGET_LIMITS),
      goals: GOALS.map(function (g) { return Object.assign({}, g); }),
      bills: BILLS.map(function (b) { return Object.assign({}, b); }),
      paid: JSON.parse(JSON.stringify(SEED_PAID)),
      nextId: 1000
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions)) return parsed;
      }
    } catch (e) { /* corrupted storage: fall through to the seed */ }
    var fresh = seedState();
    saveState(fresh);
    return fresh;
  }

  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }

  function resetState() {
    var fresh = seedState();
    saveState(fresh);
    return fresh;
  }

  /* ---- money + date helpers ---- */

  function money(amount) {
    var sign = amount < 0 ? '-' : '';
    return sign + '$' + Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function monthKeyOf(dateStr) { return dateStr.slice(0, 7); }

  function monthLabel(key) {
    var parts = key.split('-');
    var names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return names[Number(parts[1]) - 1] + ' ' + parts[0];
  }

  function shiftMonth(key, delta) {
    var parts = key.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1 + delta, 1);
    var m = d.getMonth() + 1;
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : '' + m);
  }

  function formatDate(dateStr) {
    var parts = dateStr.split('-');
    var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return names[Number(parts[1]) - 1] + ' ' + Number(parts[2]) + ', ' + parts[0];
  }

  function categoryColor(name) {
    var found = null;
    CATEGORIES.forEach(function (c) { if (c.name === name) found = c.color; });
    return found || '#6d7263';
  }

  function transactionsForMonth(state, key) {
    return state.transactions
      .filter(function (t) { return monthKeyOf(t.date) === key; })
      .sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  function monthTotals(state, key) {
    var income = 0, spending = 0;
    var byCategory = {};
    state.transactions.forEach(function (t) {
      if (monthKeyOf(t.date) !== key) return;
      if (t.type === 'income') { income += t.amount; return; }
      spending += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    });
    return { income: income, spending: spending, left: income - spending, byCategory: byCategory };
  }

  function isBillPaid(state, monthKey, billId) {
    var list = state.paid[monthKey] || [];
    return list.indexOf(billId) !== -1;
  }

  function setBillPaid(state, monthKey, billId, paid) {
    var list = state.paid[monthKey] || (state.paid[monthKey] = []);
    var i = list.indexOf(billId);
    if (paid && i === -1) list.push(billId);
    if (!paid && i !== -1) list.splice(i, 1);
    saveState(state);
  }

  global.HartonoBudget = {
    CATEGORIES: CATEGORIES,
    INCOME_CATEGORIES: INCOME_CATEGORIES,
    STORAGE_KEY: STORAGE_KEY,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    money: money,
    monthKeyOf: monthKeyOf,
    monthLabel: monthLabel,
    shiftMonth: shiftMonth,
    formatDate: formatDate,
    categoryColor: categoryColor,
    transactionsForMonth: transactionsForMonth,
    monthTotals: monthTotals,
    isBillPaid: isBillPaid,
    setBillPaid: setBillPaid
  };
})(window);
