var listEl = document.getElementById("list");
var emptyEl = document.getElementById("empty");
var addBtnEl = document.getElementById("addBtn");
var problemEl = document.getElementById("problem");

var sheetEl = document.getElementById("sheet");
var sheetTitleEl = document.getElementById("sheetTitle");
var amountInputEl = document.getElementById("amountInput");
var categorySelectEl = document.getElementById("categorySelect");
var noteInputEl = document.getElementById("noteInput");
var dateBoxEl = document.getElementById("dateBox");
var startInputEl = document.getElementById("startInput");
var sheetErrorEl = document.getElementById("sheetError");
var sheetCancelEl = document.getElementById("sheetCancel");
var sheetDeleteEl = document.getElementById("sheetDelete");
var sheetSaveEl = document.getElementById("sheetSave");

var rules = [];
var categories = [];
var editing = null;
var deleteArmed = false;

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function ordinal(number) {
  var rest = number % 100;
  if (rest >= 11 && rest <= 13) {
    return number + "th";
  }
  var last = number % 10;
  if (last === 1) {
    return number + "st";
  }
  if (last === 2) {
    return number + "nd";
  }
  if (last === 3) {
    return number + "rd";
  }
  return number + "th";
}

function showProblem(error) {
  problemEl.textContent = "Problem: " + (error && error.message ? error.message : error);
}

function render() {
  listEl.innerHTML = "";
  emptyEl.textContent = rules.length === 0 ? "No recurring expenses yet." : "";

  rules.forEach(function (rule) {
    var card = document.createElement("div");
    card.className = "rule";

    var top = document.createElement("div");
    top.className = "rule-top";

    var icon = document.createElement("span");
    icon.className = "ic";
    icon.style.setProperty("--c", rule.category.color);
    icon.innerHTML = iconSvg(rule.category.icon);

    var main = document.createElement("span");
    main.className = "rule-main";
    var title = document.createElement("b");
    title.textContent = rule.note ? rule.note : rule.category.name;
    var small = document.createElement("small");
    small.textContent =
      rule.category.name + " · every month on the " + ordinal(rule.dayOfMonth) + (rule.active ? "" : " · Paused");
    main.appendChild(title);
    main.appendChild(small);

    var amount = document.createElement("span");
    amount.className = "rule-amt";
    amount.textContent = "−" + money(rule.amount);

    top.appendChild(icon);
    top.appendChild(main);
    top.appendChild(amount);

    var actions = document.createElement("div");
    actions.className = "rule-actions";

    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "m-btn";
    toggle.textContent = rule.active ? "Pause" : "Resume";
    toggle.addEventListener("click", function () {
      toggleRule(rule).catch(showProblem);
    });

    var edit = document.createElement("button");
    edit.type = "button";
    edit.className = "m-btn";
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", "Edit " + title.textContent);
    edit.addEventListener("click", function () {
      openSheet(rule);
    });

    actions.appendChild(toggle);
    actions.appendChild(edit);

    card.appendChild(top);
    card.appendChild(actions);
    listEl.appendChild(card);
  });
}

async function loadAll() {
  problemEl.textContent = "";
  var responses = await Promise.all([fetch("/api/recurring"), fetch("/api/categories")]);
  if (!responses[0].ok || !responses[1].ok) {
    throw new Error("Could not load your recurring expenses");
  }
  rules = await responses[0].json();
  categories = await responses[1].json();
  render();
}

function fillCategories(selectedId) {
  categorySelectEl.innerHTML = "";
  categories.forEach(function (category) {
    var option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    if (category.id === selectedId) {
      option.selected = true;
    }
    categorySelectEl.appendChild(option);
  });
}

function openSheet(rule) {
  editing = rule;
  deleteArmed = false;
  sheetErrorEl.textContent = "";
  sheetDeleteEl.textContent = "Delete";

  if (rule) {
    sheetTitleEl.textContent = "Edit recurring expense";
    amountInputEl.value = rule.amount;
    noteInputEl.value = rule.note ? rule.note : "";
    fillCategories(rule.category.id);
    dateBoxEl.hidden = true;
    sheetDeleteEl.hidden = false;
    sheetSaveEl.textContent = "Save";
  } else {
    sheetTitleEl.textContent = "New recurring expense";
    amountInputEl.value = "";
    noteInputEl.value = "";
    fillCategories(null);
    startInputEl.value = new Date().toLocaleDateString("en-CA");
    dateBoxEl.hidden = false;
    sheetDeleteEl.hidden = true;
    sheetSaveEl.textContent = "Add";
  }

  sheetEl.showModal();
  amountInputEl.focus();
}

async function saveRule() {
  var amount = Number(amountInputEl.value);
  if (!amount || amount <= 0) {
    sheetErrorEl.textContent = "Please enter an amount more than 0.";
    return;
  }

  var body = {
    amount: amount,
    note: noteInputEl.value.trim(),
    category: { id: Number(categorySelectEl.value) }
  };

  var url = "/api/recurring";
  var method = "POST";

  if (editing) {
    url = "/api/recurring/" + editing.id;
    method = "PUT";
    body.active = editing.active;
  } else {
    if (!startInputEl.value) {
      sheetErrorEl.textContent = "Please pick the first date.";
      return;
    }
    body.startDate = startInputEl.value;
  }

  var response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (response.ok) {
    sheetEl.close();
    loadAll().catch(showProblem);
  } else if (response.status === 400) {
    sheetErrorEl.textContent = "Please check the amount and date. The first date can be at most 24 months back.";
  } else {
    sheetErrorEl.textContent = "Could not save. Please try again.";
  }
}

async function deleteRule() {
  if (!deleteArmed) {
    deleteArmed = true;
    sheetDeleteEl.textContent = "Tap again to delete";
    return;
  }

  var response = await fetch("/api/recurring/" + editing.id, { method: "DELETE" });
  if (response.ok) {
    sheetEl.close();
    loadAll().catch(showProblem);
  } else {
    sheetErrorEl.textContent = "Could not delete. Please try again.";
  }
}

async function toggleRule(rule) {
  var response = await fetch("/api/recurring/" + rule.id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: rule.amount,
      note: rule.note,
      category: { id: rule.category.id },
      active: !rule.active
    })
  });
  if (!response.ok) {
    throw new Error("Could not update the rule");
  }
  await loadAll();
}

addBtnEl.addEventListener("click", function () {
  openSheet(null);
});
sheetCancelEl.addEventListener("click", function () {
  sheetEl.close();
});
sheetSaveEl.addEventListener("click", function () {
  saveRule().catch(function (error) {
    sheetErrorEl.textContent = "Problem: " + error.message;
  });
});
sheetDeleteEl.addEventListener("click", function () {
  deleteRule().catch(function (error) {
    sheetErrorEl.textContent = "Problem: " + error.message;
  });
});

loadAll().catch(showProblem);