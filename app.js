const $ = (id) => document.getElementById(id);

const HISTORY_KEY = "loan-history-v1";
const COUNT_KEY = "loan-calcs-total";

let lastResult = null;

const PRESETS = [
  { label: "300M ₫ · 10% · 24 mo", amount: 300000000, rate: 10, term: 24 },
  { label: "500M ₫ · 8% · 36 mo", amount: 500000000, rate: 8, term: 36 },
  { label: "100M ₫ · 12% · 12 mo", amount: 100000000, rate: 12, term: 12 },
  { label: "1B ₫ · 9% · 60 mo", amount: 1000000000, rate: 9, term: 60 },
  { label: "200M ₫ · 7% · 18 mo", amount: 200000000, rate: 7, term: 18 },
];

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
}
function saveHistory(list) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 5))); } catch { /* private mode */ }
}
function totalCalcs() {
  return parseInt(localStorage.getItem(COUNT_KEY) || "0", 10) || 0;
}
function fmtVnd(n) {
  return Math.round(n).toLocaleString("en-US") + " ₫";
}
function fmtShort(n) {
  if (n >= 1000000000) return (n / 1000000000).toFixed(2).replace(/\.?0+$/, "") + "B ₫";
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M ₫";
  return fmtVnd(n);
}

function readInputs() {
  const amount = parseFloat($("amountInput").value);
  const rate = parseFloat($("rateInput").value);
  const term = parseInt($("termInput").value, 10);
  if (!amount || amount <= 0 || rate === undefined || rate === null || isNaN(rate) || rate < 0 || !term || term <= 0) return null;
  return { amount: amount, rate: rate, term: term };
}

function calculate(record) {
  const input = readInputs();
  const monthlyValue = $("monthlyValue");
  if (!input) {
    monthlyValue.textContent = "—";
    $("monthlyLabel").textContent = "per month";
    $("totalNote").textContent = "";
    $("interestNote").textContent = "";
    $("yearsNote").textContent = "—";
    $("payoffNote").textContent = "Payoff date: —";
    $("principalLabel").textContent = "Principal —";
    $("interestLabel").textContent = "Interest —";
    $("principalSeg").style.flex = "1";
    $("interestSeg").style.flex = "0";
    $("copyBtn").disabled = true;
    lastResult = null;
    return;
  }

  const r = input.rate / 100 / 12;
  const n = input.term;
  const monthly = r === 0 ? input.amount / n : input.amount * r / (1 - Math.pow(1 + r, -n));
  const total = monthly * n;
  const interest = total - input.amount;

  const payoff = new Date();
  payoff.setMonth(payoff.getMonth() + n);
  const payoffText = payoff.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const years = n / 12;
  const yearsText = years % 1 === 0 ? years + (years === 1 ? " year" : " years") : years.toFixed(1) + " years";

  monthlyValue.textContent = fmtVnd(monthly) + " / mo";
  $("monthlyLabel").textContent = "per month for " + n + " months";
  $("totalNote").textContent = "Total repaid: " + fmtVnd(total) + " (" + fmtShort(total) + ").";
  $("interestNote").textContent = "Total interest: " + fmtVnd(interest) + " — " + ((interest / total) * 100).toFixed(1) + "% of everything you repay.";
  $("yearsNote").textContent = yearsText;
  $("payoffNote").textContent = "Payoff date: " + payoffText + " (if you start this month).";
  $("principalLabel").textContent = "Principal " + fmtShort(input.amount);
  $("interestLabel").textContent = "Interest " + fmtShort(interest);
  $("principalSeg").style.flex = String(Math.max(1, input.amount));
  $("interestSeg").style.flex = String(Math.max(1, interest));

  lastResult = {
    monthly: fmtVnd(monthly),
    total: fmtVnd(total),
    interest: fmtVnd(interest),
    label: fmtShort(input.amount) + " · " + input.rate + "% · " + n + " mo",
    amount: input.amount,
    rate: input.rate,
    term: n,
  };
  $("copyBtn").disabled = false;
  $("statLast").textContent = fmtShort(monthly);
  $("statInterest").textContent = fmtShort(interest);
  $("statTerm").textContent = n + " mo";

  if (record) {
    try { localStorage.setItem(COUNT_KEY, String(totalCalcs() + 1)); } catch { /* private mode */ }
    $("statCalcs").textContent = String(totalCalcs());
    const history = loadHistory();
    history.unshift({
      monthly: fmtVnd(monthly),
      interest: fmtVnd(interest),
      label: lastResult.label,
      when: new Date().toLocaleString(),
    });
    saveHistory(history);
    renderHistory();
  }
}

function renderHistory() {
  const list = $("historyList");
  const history = loadHistory();
  if (!history.length) {
    list.innerHTML = "<li class=\"muted\">Nothing calculated yet — your last 5 calculations will show up here.</li>";
    return;
  }
  list.innerHTML = "";
  history.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = entry.monthly + " / mo · interest " + entry.interest + " — " + entry.label + " (" + entry.when + ")";
    li.addEventListener("click", () => {
      const m = entry.label.match(/([\d.]+)([BM]) ₫ · ([\d.]+)% · (\d+) mo/);
      if (m) {
        const mult = m[2] === "B" ? 1000000000 : 1000000;
        $("amountInput").value = Math.round(parseFloat(m[1]) * mult);
        $("rateInput").value = m[3];
        $("termInput").value = m[4];
        calculate(false);
      }
    });
    list.appendChild(li);
  });
}

function renderPresets() {
  const list = $("presetList");
  PRESETS.forEach((p) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset";
    btn.textContent = p.label;
    btn.addEventListener("click", () => {
      $("amountInput").value = p.amount;
      $("rateInput").value = p.rate;
      $("termInput").value = p.term;
      calculate(true);
    });
    list.appendChild(btn);
  });
}

$("amountChips").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-amount]");
  if (!btn) return;
  $("amountInput").value = btn.dataset.amount;
  calculate(true);
});
$("rateChips").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-rate]");
  if (!btn) return;
  $("rateInput").value = btn.dataset.rate;
  calculate(true);
});
$("termChips").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-term]");
  if (!btn) return;
  $("termInput").value = btn.dataset.term;
  calculate(true);
});

["amountInput", "rateInput", "termInput"].forEach((id) => {
  $(id).addEventListener("input", () => calculate(false));
});
["amountInput", "rateInput", "termInput"].forEach((id) => {
  $(id).addEventListener("change", () => calculate(true));
});

$("copyBtn").addEventListener("click", async () => {
  if (!lastResult) return;
  const text = "Loan " + lastResult.label + ": " + lastResult.monthly + " per month, total interest " + lastResult.interest + ", total repaid " + lastResult.total + ".";
  try {
    await navigator.clipboard.writeText(text);
    $("copyBtn").textContent = "✓ Copied";
  } catch {
    $("copyBtn").textContent = "Copy failed";
  }
  setTimeout(() => { $("copyBtn").textContent = "📋 Copy"; }, 1800);
});

$("clearHistoryBtn").addEventListener("click", () => {
  saveHistory([]);
  renderHistory();
});

$("statCalcs").textContent = String(totalCalcs());
renderPresets();
renderHistory();
calculate(false);
