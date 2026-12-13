var ICON_CHOICES = ["tag", "coffee", "utensils", "map-pin", "bag", "music", "heart", "book", "gift", "home", "phone"];
var COLORS = ["#c2410c", "#0369a1", "#be185d", "#6d28d9", "#15803d", "#b45309", "#0f766e", "#4338ca"];
var COLOR_NAMES = ["Orange", "Blue", "Pink", "Purple", "Green", "Amber", "Teal", "Indigo"];

var nameInputEl = document.getElementById("nameInput");
var iconPicksEl = document.getElementById("iconPicks");
var colorPicksEl = document.getElementById("colorPicks");
var previewEl = document.getElementById("preview");
var previewIconEl = document.getElementById("previewIcon");
var previewNameEl = document.getElementById("previewName");
var errorMsgEl = document.getElementById("errorMsg");
var saveBtnEl = document.getElementById("saveBtn");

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

saveBtnEl.addEventListener("click", async function () {
  var name = nameInputEl.value.trim();
  if (name === "") {
    errorMsgEl.textContent = "Please enter a name for your button.";
    return;
  }

  var response = await fetch("/api/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: name, icon: selectedIcon, color: selectedColor })
  });

  if (response.ok) {
    window.location.href = "index.html";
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

buildIconPicks();
buildColorPicks();
updatePreview();