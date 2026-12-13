var greetingEl = document.getElementById("greeting");
var budgetTextEl = document.getElementById("budgetText");
var totalAmtEl = document.getElementById("totalAmt");
var spentAmtEl = document.getElementById("spentAmt");
var leftAmtEl = document.getElementById("leftAmt");
var leftChipEl = document.getElementById("leftChip");
var safeTextEl = document.getElementById("safeText");
var gridEl = document.getElementById("grid");
var todayListEl = document.getElementById("todayList");
var emptyTodayEl = document.getElementById("emptyToday");
var dateInputEl = document.getElementById("dateInput");

var sheetEl = document.getElementById("sheet");
var sheetIconEl = document.getElementById("sheetIcon");
var sheetTitleEl = document.getElementById("sheetTitle");
var amountInputEl = document.getElementById("amountInput");
var noteInputEl = document.getElementById("noteInput");
var sheetErrorEl = document.getElementById("sheetError");
var sheetCancelEl = document.getElementById("sheetCancel");
var sheetDeleteEl = document.getElementById("sheetDelete");
var sheetSaveEl = document.getElementById("sheetSave");

var currentCategory = null;
var currentExpense = null;
var deleteArmed = false;

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function timeText(spentAt) {
  return new Date(spentAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function showProblem(error) {
  safeTextEl.textContent = "Problem: " + (error && error.message ? error.message : error);
  safeTextEl.classList.add("over");
}

function renderSummary(summary) {
  var budget = Number(summary.budget);
  var spent = Number(summary.spent);
  var remaining = Number(summary.remaining);

  var monthName = new Date().toLocaleString("en-US", { month: "long" });
  greetingEl.textContent = "Hey! Here’s your " + monthName;
  budgetTextEl.textContent = "Monthly budget " + money(budget);

  totalAmtEl.textContent = money(budget);
  spentAmtEl.textContent = money(spent);
  leftAmtEl.textContent = money(remaining);

  leftChipEl.classList.remove("warn", "over");
  safeTextEl.classList.remove("over");

  if (remaining < 0) {
    leftChipEl.classList.add("over");
    safeTextEl.classList.add("over");
    safeTextEl.textContent = "You’re " + money(Math.abs(remaining)) + " over your budget this month.";
  } else if (remaining === 0) {
    leftChipEl.classList.add("over");
    safeTextEl.classList.add("over");
    safeTextEl.textContent = "Your budget is fully used. Nothing left to spend this month.";
  } else {
    if (spent / budget >= 0.8) {
      leftChipEl.classList.add("warn");
    }
    var dayWord = summary.daysLeft === 1 ? "day" : "days";
    safeTextEl.textContent =
      "You can spend about " + money(summary.dailySafe) + " per day for the next " +
      summary.daysLeft + " " + dayWord + ".";
  }
}

function renderTiles(categories) {
  gridEl.innerHTML = "";

  categories.forEach(function (category) {
    var button = document.createElement("button");
    button.className = "tile";
    button.type = "button";
    button.style.setProperty("--c", category.color);

    var icon = document.createElement("span");
    icon.className = "ic";
    icon.innerHTML = iconSvg(category.icon);

    var label = document.createElement("span");
    label.textContent = category.name;

    button.appendChild(icon);
    button.appendChild(label);
    button.addEventListener("click", function () {
      openSheet(category, null);
    });
    gridEl.appendChild(button);
  });

  var addLink = document.createElement("a");
  addLink.className = "tile add";
  addLink.href = "category.html";
  var addIcon = document.createElement("span");
  addIcon.className = "ic";
  addIcon.innerHTML = iconSvg("plus");
  var addLabel = document.createElement("span");
  addLabel.textContent = "Add own";
  addLink.appendChild(addIcon);
  addLink.appendChild(addLabel);
  gridEl.appendChild(addLink);
}

function renderToday(expenses) {
  todayListEl.innerHTML = "";
  var todayText = new Date().toLocaleDateString("en-CA");
  var todays = expenses.filter(function (expense) {
    return String(expense.spentAt).startsWith(todayText);
  });

  emptyTodayEl.textContent = todays.length === 0 ? "Nothing spent today yet." : "";

  todays.forEach(function (expense) {
    var row = document.createElement("button");
    row.className = "row-btn";
    row.type = "button";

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
    row.addEventListener("click", function () {
      openSheet(expense.category, expense);
    });
    todayListEl.appendChild(row);
  });
}

function openSheet(category, expense) {
  currentCategory = category;
  currentExpense = expense;
  deleteArmed = false;

  var today = new Date().toLocaleDateString("en-CA");
  dateInputEl.max = today;
  dateInputEl.value = expense ? String(expense.spentAt).substring(0, 10) : today;

  sheetIconEl.style.setProperty("--c", category.color);
  sheetIconEl.innerHTML = iconSvg(category.icon);
  sheetTitleEl.textContent = expense ? "Edit " + category.name : category.name;

  amountInputEl.value = expense ? expense.amount : "";
  noteInputEl.value = expense && expense.note ? expense.note : "";
  sheetErrorEl.textContent = "";
  sheetDeleteEl.hidden = !expense;
  sheetDeleteEl.textContent = "Delete";
  sheetSaveEl.textContent = expense ? "Save" : "Add";

  sheetEl.showModal();
  amountInputEl.focus();
}

async function saveExpense() {
  var amount = Number(amountInputEl.value);
  if (!amount || amount <= 0) {
    sheetErrorEl.textContent = "Please enter an amount more than 0.";
    return;
  }

  var date = dateInputEl.value;
  if (!date) {
    sheetErrorEl.textContent = "Please pick a date.";
    return;
  }

  var time;
  if (currentExpense) {
    time = String(currentExpense.spentAt).substring(11, 19);
  } else {
    time = new Date().toLocaleTimeString("en-GB");
  }

  var body = {
    amount: amount,
    note: noteInputEl.value.trim(),
    category: { id: currentCategory.id },
    spentAt: date + "T" + time
  };

  var url = "/api/expenses";
  var method = "POST";
  if (currentExpense) {
    url = "/api/expenses/" + currentExpense.id;
    method = "PUT";
  }

  var response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (response.ok) {
    sheetEl.close();
    loadAll().catch(showProblem);
  } else {
    sheetErrorEl.textContent = "Could not save. Please try again.";
  }
}

async function deleteExpense() {
  if (!deleteArmed) {
    deleteArmed = true;
    sheetDeleteEl.textContent = "Tap again to delete";
    return;
  }

  var response = await fetch("/api/expenses/" + currentExpense.id, { method: "DELETE" });
  if (response.ok) {
    sheetEl.close();
    loadAll().catch(showProblem);
  } else {
    sheetErrorEl.textContent = "Could not delete. Please try again.";
  }
}

sheetCancelEl.addEventListener("click", function () {
  sheetEl.close();
});
sheetSaveEl.addEventListener("click", saveExpense);
sheetDeleteEl.addEventListener("click", deleteExpense);
amountInputEl.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    saveExpense();
  }
});
noteInputEl.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    saveExpense();
  }
});

async function loadAll() {
  var responses = await Promise.all([
    fetch("/api/summary"),
    fetch("/api/categories"),
    fetch("/api/expenses")
  ]);

  if (responses[0].status === 204) {
    window.location.href = "setup.html";
    return;
  }

  var summary = await responses[0].json();
  var categories = await responses[1].json();
  var expenses = await responses[2].json();

  renderSummary(summary);
  renderTiles(categories);
  renderToday(expenses);
}

loadAll().catch(showProblem);
