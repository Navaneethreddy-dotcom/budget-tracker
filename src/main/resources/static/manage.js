var listEl = document.getElementById("list");
var problemEl = document.getElementById("problem");
var confirmEl = document.getElementById("confirm");
var confirmTitleEl = document.getElementById("confirmTitle");
var confirmTextEl = document.getElementById("confirmText");
var moveBoxEl = document.getElementById("moveBox");
var moveSelectEl = document.getElementById("moveSelect");
var confirmErrorEl = document.getElementById("confirmError");
var confirmCancelEl = document.getElementById("confirmCancel");
var confirmDeleteEl = document.getElementById("confirmDelete");

var categories = [];
var target = null;
var usageCount = 0;

function showProblem(error) {
  problemEl.textContent = "Problem: " + (error && error.message ? error.message : error);
}

function render() {
  listEl.innerHTML = "";

  categories.forEach(function (category) {
    var row = document.createElement("div");
    row.className = "m-row";

    var icon = document.createElement("span");
    icon.className = "ic";
    icon.style.setProperty("--c", category.color);
    icon.innerHTML = iconSvg(category.icon);

    var name = document.createElement("span");
    name.className = "m-name";
    name.textContent = category.name;

    var edit = document.createElement("a");
    edit.className = "m-btn";
    edit.href = "category.html?id=" + category.id;
    edit.textContent = "Edit";
    edit.setAttribute("aria-label", "Edit " + category.name);

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "m-btn del";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + category.name);
    remove.addEventListener("click", function () {
      askDelete(category).catch(showProblem);
    });

    row.appendChild(icon);
    row.appendChild(name);
    row.appendChild(edit);
    row.appendChild(remove);
    listEl.appendChild(row);
  });
}

async function loadCategories() {
  problemEl.textContent = "";
  var response = await fetch("/api/categories");
  if (!response.ok) {
    throw new Error("Could not load your buttons");
  }
  categories = await response.json();
  render();
}

async function askDelete(category) {
  problemEl.textContent = "";

  if (categories.length <= 1) {
    showProblem("You need at least one button.");
    return;
  }

  var response = await fetch("/api/categories/" + category.id + "/usage");
  if (!response.ok) {
    throw new Error("Could not check this button");
  }
  var data = await response.json();

  target = category;
  usageCount = Number(data.count);
  confirmErrorEl.textContent = "";
  confirmTitleEl.textContent = "Delete " + category.name + "?";

  if (usageCount === 0) {
    confirmTextEl.textContent = "No expenses use this button.";
    moveBoxEl.hidden = true;
  } else {
    var word = usageCount === 1 ? "expense uses" : "expenses use";
    confirmTextEl.textContent =
      usageCount + " " + word + " this button. Choose where to move them before it is deleted.";

    moveSelectEl.innerHTML = "";
    categories.forEach(function (other) {
      if (other.id !== category.id) {
        var option = document.createElement("option");
        option.value = other.id;
        option.textContent = other.name;
        moveSelectEl.appendChild(option);
      }
    });
    moveBoxEl.hidden = false;
  }

  confirmEl.showModal();
}

async function confirmDelete() {
  var url = "/api/categories/" + target.id;
  if (usageCount > 0) {
    url = url + "?moveTo=" + moveSelectEl.value;
  }

  var response = await fetch(url, { method: "DELETE" });
  if (response.ok) {
    confirmEl.close();
    loadCategories().catch(showProblem);
  } else {
    confirmErrorEl.textContent = "Could not delete. Please try again.";
  }
}

confirmCancelEl.addEventListener("click", function () {
  confirmEl.close();
});
confirmDeleteEl.addEventListener("click", function () {
  confirmDelete().catch(function (error) {
    confirmErrorEl.textContent = "Problem: " + error.message;
  });
});

loadCategories().catch(showProblem);