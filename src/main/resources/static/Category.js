var ICON_CHOICES = ["tag", "coffee", "utensils", "map-pin", "bag", "music", "heart", "book", "gift", "home", "phone"];
var COLORS = ["#c2410c", "#0369a1", "#be185d", "#6d28d9", "#15803d", "#b45309", "#0f766e", "#4338ca"];
var COLOR_NAMES = ["Orange", "Blue", "Pink", "Purple", "Green", "Amber", "Teal", "Indigo"];

var pageTitleEl = document.getElementById("pageTitle");
var pageIntroEl = document.getElementById("pageIntro");
var backLinkEl = document.getElementById("backLink");
var nameInputEl = document.getElementById("nameInput");
var iconPicksEl = document.getElementById("iconPicks");
var colorPicksEl = document.getElementById("colorPicks");
var previewEl = document.getElementById("preview");
var previewIconEl = document.getElementById("previewIcon");
var previewNameEl = document.getElementById("previewName");
var errorMsgEl = document.getElementById("errorMsg");
var saveBtnEl = document.getElementById("saveBtn");

var params = new URLSearchParams(window.location.search);
var editId = params.get("id");

var selectedIcon = ICON_CHOICES[0];
var selectedColor = COLORS[0];

function updatePreview() {
  previewEl.style.setProperty("--c", selectedColor);
  previewIconEl.innerHTML = iconSvg(selectedIcon);
  var name = nameInputEl.value.trim();
  previewNameEl.textContent = name === "" ? "Your button" : name;
}

function buildIconPicks() {
  ICON_CHOICES.forEach(function (icon) {
    var wrapper = document.createElement("div");
    wrapper.className = "pick";

    var input = document.createElement("input");
    input.type = "radio";
    input.name = "icon";
    input.id = "icon-" + icon;
    input.value = icon;
    input.checked = icon === selectedIcon;
    input.addEventListener("change", function () {
      selectedIcon = icon;
      updatePreview();
    });

    var label = document.createElement("label");
    label.htmlFor = input.id;
    label.setAttribute("aria-label", icon);
    label.innerHTML = iconSvg(icon);

    wrapper.appendChild(input);
    wrapper.appendChild(label);
    iconPicksEl.appendChild(wrapper);
  });
}

function buildColorPicks() {
  COLORS.forEach(function (color, index) {
    var wrapper = document.createElement("div");
    wrapper.className = "pick swatch";
    wrapper.style.setProperty("--sw", color);

    var input = document.createElement("input");
    input.type = "radio";
    input.name = "color";
    input.id = "color-" + index;
    input.value = color;
    input.checked = color === selectedColor;
    input.addEventListener("change", function () {
      selectedColor = color;
      updatePreview();
    });

    var label = document.createElement("label");
    label.htmlFor = input.id;
    label.setAttribute("aria-label", COLOR_NAMES[index]);

    wrapper.appendChild(input);
    wrapper.appendChild(label);
    colorPicksEl.appendChild(wrapper);
  });
}

async function start() {
  if (editId) {
    var response = await fetch("/api/categories/" + editId);
    if (!response.ok) {
      throw new Error("Could not find that button");
    }
    var category = await response.json();

    nameInputEl.value = category.name;
    selectedIcon = category.icon;
    selectedColor = category.color;

    pageTitleEl.textContent = "Edit button";
    pageIntroEl.textContent = "Change the name, icon or color of this button.";
    saveBtnEl.textContent = "Save changes";
    backLinkEl.href = "manage.html";
  }

  buildIconPicks();
  buildColorPicks();
  updatePreview();
}

saveBtnEl.addEventListener("click", async function () {
  var name = nameInputEl.value.trim();
  if (name === "") {
    errorMsgEl.textContent = "Please enter a name for your button.";
    return;
  }

  var url = "/api/categories";
  var method = "POST";
  if (editId) {
    url = "/api/categories/" + editId;
    method = "PUT";
  }

  var response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name, icon: selectedIcon, color: selectedColor })
  });

  if (response.ok) {
    window.location.href = editId ? "manage.html" : "index.html";
  } else if (response.status === 409) {
    errorMsgEl.textContent = "You already have a button with that name.";
  } else {
    errorMsgEl.textContent = "Could not save. Please try again.";
  }
});

nameInputEl.addEventListener("input", function () {
  errorMsgEl.textContent = "";
  updatePreview();
});

start().catch(function (error) {
  errorMsgEl.textContent = "Problem: " + error.message;
});