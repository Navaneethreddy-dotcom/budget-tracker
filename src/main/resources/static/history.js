var listEl = document.getElementById("list");
var emptyEl = document.getElementById("empty");
var problemEl = document.getElementById("problem");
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

var currentExpense = null;
var deleteArmed = false;

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function dateTimeText(spentAt) {
  var date = new Date(spentAt);
  var day = date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  var time = date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  return day + " · " + time;
}

function monthTitle(key) {
  var parts = key.split("-");
  return new Date(Number(parts[0]), Number(parts[1]) - 1, 1).toLocaleString("en-US", {
    month: "long",
    year: "numeric"
  });
}

function showProblem(error) {
  problemEl.textContent = "Problem: " + (error && error.message ? error.message : error);
}

function render(expenses) {
  listEl.innerHTML = "";
  emptyEl.textContent = expenses.length === 0 ? "No expenses yet. Add one from the home screen." : "";

  var groups = {};
  var order = [];

  expenses.forEach(function (expense) {
    var key = String(expense.spentAt).substring(0, 7);
    if (!groups[key]) {
      groups[key] = { items: [], total: 0 };
      order.push(key);
    }
    groups[key].items.push(expense);
    groups[key].total = groups[key].total + Number(expense.amount);
  });

  order.forEach(function (key) {
    var head = document.createElement("div");
    head.className = "month-head";

    var title = document.createElement("h2");
    title.textContent = monthTitle(key);

    var total = document.createElement("span");
    total.textContent = "−" + money(groups[key].total);

    head.appendChild(title);
    head.appendChild(total);
    listEl.appendChild(head);

    var group = document.createElement("div");
    group.className = "hist-group";

    groups[key].items.forEach(function (expense) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "hist-row";
      row.style.setProperty("--c", expense.category.color);

      var icon = document.createElement("span");
      icon.className = "ic";
      icon.innerHTML = iconSvg(expense.category.icon);

      var main = document.createElement("span");
      main.className = "hist-main";
      var name = document.createElement("span");
      name.textContent = expense.category.name;
      var small = document.createElement("small");
      small.textContent = dateTimeText(expense.spentAt) + (expense.note ? " · " + expense.note : "");
      main.appendChild(name);
      main.appendChild(small);

      var amount = document.createElement("b");
      amount.className = "amt";
      amount.textContent = "−" + money(expense.amount);

      row.appendChild(icon);
      row.appendChild(main);
      row.appendChild(amount);
      row.addEventListener("click", function () {
        openSheet(expense);
      });
      group.appendChild(row);
    });

    listEl.appendChild(group);
  });
}

function openSheet(expense) {
  currentExpense = expense;
  deleteArmed = false;

  dateInputEl.max = new Date().toLocaleDateString("en-CA");
  dateInputEl.value = String(expense.spentAt).substring(0, 10);

  sheetIconEl.style.setProperty("--c", expense.category.color);
  sheetIconEl.innerHTML = iconSvg(expense.category.icon);
  sheetTitleEl.textContent = "Edit " + expense.category.name;

  amountInputEl.value = expense.amount;
  noteInputEl.value = expense.note ? expense.note : "";
  sheetErrorEl.textContent = "";
  sheetDeleteEl.textContent = "Delete";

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

  var response = await fetch("/api/expenses/" + currentExpense.id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: amount,
      note: noteInputEl.value.trim(),
      category: { id: currentExpense.category.id },
      spentAt: date + "T" + String(currentExpense.spentAt).substring(11, 19)
    })
  });

  if (response.ok) {
    sheetEl.close();
    loadHistory().catch(showProblem);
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
    loadHistory().catch(showProblem);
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

async function loadHistory() {
  problemEl.textContent = "";
  var response = await fetch("/api/expenses");
  if (!response.ok) {
    throw new Error("Could not load your expenses");
  }
  render(await response.json());
}

loadHistory().catch(showProblem);