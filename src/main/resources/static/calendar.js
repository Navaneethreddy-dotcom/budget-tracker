var now = new Date();
var viewYear = now.getFullYear();
var viewMonth = now.getMonth() + 1;
var todayKey = now.toLocaleDateString("en-CA");
var selectedKey = todayKey;
var monthExpenses = [];

var monthTitleEl = document.getElementById("monthTitle");
var monthTotalEl = document.getElementById("monthTotal");
var daysEl = document.getElementById("days");
var detailTitleEl = document.getElementById("detailTitle");
var detailTotalEl = document.getElementById("detailTotal");
var detailListEl = document.getElementById("detailList");
var prevBtnEl = document.getElementById("prevBtn");
var nextBtnEl = document.getElementById("nextBtn");
var problemEl = document.getElementById("problem");

function pad(number) {
  return String(number).padStart(2, "0");
}

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function shortMoney(value) {
  if (value >= 10000) {
    return "₹" + new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value);
  }
  return money(value);
}

function timeText(spentAt) {
  return new Date(spentAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function dayKey(day) {
  return viewYear + "-" + pad(viewMonth) + "-" + pad(day);
}

function isCurrentMonth() {
  return viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;
}

function totalsByDay() {
  var totals = {};
  monthExpenses.forEach(function (expense) {
    var key = String(expense.spentAt).substring(0, 10);
    totals[key] = (totals[key] || 0) + Number(expense.amount);
  });
  return totals;
}

function showProblem(error) {
  problemEl.textContent = "Problem: " + (error && error.message ? error.message : error);
}

function renderGrid() {
  var totals = totalsByDay();
  var firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay();
  var daysInMonth = new Date(viewYear, viewMonth, 0).getDate();

  daysEl.innerHTML = "";

  for (var blank = 0; blank < firstWeekday; blank++) {
    daysEl.appendChild(document.createElement("span"));
  }

  for (var day = 1; day <= daysInMonth; day++) {
    (function (dayNumber) {
      var key = dayKey(dayNumber);
      var amount = totals[key];

      var button = document.createElement("button");
      button.type = "button";
      button.className = "d";
      if (amount) {
        button.classList.add("h");
      }
      if (key === todayKey) {
        button.classList.add("t");
      }
      if (key === selectedKey) {
        button.classList.add("s");
      }
      button.setAttribute("aria-pressed", key === selectedKey ? "true" : "false");
      button.setAttribute(
        "aria-label",
        dayNumber + " " + monthTitleEl.textContent + (amount ? ", spent " + money(amount) : ", nothing spent")
      );
      button.textContent = String(dayNumber);

      if (amount) {
        var small = document.createElement("small");
        small.textContent = shortMoney(amount);
        button.appendChild(small);
      }

      button.addEventListener("click", function () {
        selectedKey = key;
        render();
      });
      daysEl.appendChild(button);
    })(day);
  }
}

function renderDetail() {
  var dayExpenses = monthExpenses.filter(function (expense) {
    return String(expense.spentAt).substring(0, 10) === selectedKey;
  });

  var parts = selectedKey.split("-");
  var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  var dateText = date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  detailTitleEl.textContent = selectedKey === todayKey ? dateText + " · Today" : dateText;

  var total = 0;
  detailListEl.innerHTML = "";

  if (dayExpenses.length === 0) {
    detailTotalEl.textContent = "";
    var empty = document.createElement("p");
    empty.className = "muted";
    empty.style.marginTop = "12px";
    empty.textContent = "Nothing spent on this day.";
    detailListEl.appendChild(empty);
    return;
  }

  dayExpenses.forEach(function (expense) {
    total = total + Number(expense.amount);

    var row = document.createElement("div");
    row.className = "detail-row";

    var left = document.createElement("span");
    left.textContent = expense.category.name + " · " + timeText(expense.spentAt);
    if (expense.note) {
      var note = document.createElement("small");
      note.textContent = expense.note;
      left.appendChild(note);
    }

    var amount = document.createElement("b");
    amount.textContent = "−" + money(expense.amount);

    row.appendChild(left);
    row.appendChild(amount);
    detailListEl.appendChild(row);
  });

  detailTotalEl.textContent = "−" + money(total);
}

function render() {
  monthTitleEl.textContent = new Date(viewYear, viewMonth - 1, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric"
  });

  var monthTotal = 0;
  monthExpenses.forEach(function (expense) {
    monthTotal = monthTotal + Number(expense.amount);
  });
  monthTotalEl.textContent = "Spent this month: " + money(monthTotal);

  nextBtnEl.disabled = isCurrentMonth();

  renderGrid();
  renderDetail();
}

async function loadMonth() {
  problemEl.textContent = "";
  var response = await fetch("/api/expenses/month?year=" + viewYear + "&month=" + viewMonth);
  if (!response.ok) {
    throw new Error("Could not load this month");
  }
  monthExpenses = await response.json();
  render();
}

function changeMonth(step) {
  viewMonth = viewMonth + step;
  if (viewMonth < 1) {
    viewMonth = 12;
    viewYear = viewYear - 1;
  } else if (viewMonth > 12) {
    viewMonth = 1;
    viewYear = viewYear + 1;
  }
  selectedKey = isCurrentMonth() ? todayKey : dayKey(1);
  loadMonth().catch(showProblem);
}

prevBtnEl.addEventListener("click", function () {
  changeMonth(-1);
});
nextBtnEl.addEventListener("click", function () {
  changeMonth(1);
});

loadMonth().catch(showProblem);