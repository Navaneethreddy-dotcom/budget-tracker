var BAR_AREA = 130;
var CIRCLE_R = 60;
var SVG_NS = "http://www.w3.org/2000/svg";

var now = new Date();
var viewYear = now.getFullYear();
var viewMonth = now.getMonth() + 1;
var mode = 1;
var budget = 0;
var requestId = 0;

var toggleButtons = document.querySelectorAll(".sg button");
var monthNavEl = document.getElementById("monthNav");
var monthTitleEl = document.getElementById("monthTitle");
var prevBtnEl = document.getElementById("prevBtn");
var nextBtnEl = document.getElementById("nextBtn");
var catTitleEl = document.getElementById("catTitle");
var donutEl = document.getElementById("donut");
var legendEl = document.getElementById("legend");
var emptyMsgEl = document.getElementById("emptyMsg");
var barsEl = document.getElementById("bars");
var monthsRowEl = document.getElementById("monthsRow");
var biggestEl = document.getElementById("biggest");
var avgLabelEl = document.getElementById("avgLabel");
var avgValueEl = document.getElementById("avgValue");
var problemEl = document.getElementById("problem");

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function softColor(hex) {
  if (document.documentElement.getAttribute("data-theme") !== "dark") {
    return hex;
  }
  var value = parseInt(hex.replace("#", ""), 16);
  var red = (value >> 16) & 255;
  var green = (value >> 8) & 255;
  var blue = value & 255;
  function mix(channel) {
    return Math.round(channel * 0.55 + 255 * 0.45);
  }
  return "rgb(" + mix(red) + "," + mix(green) + "," + mix(blue) + ")";
}

function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function shortMoney(value) {
  return "₹" + new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function showProblem(error) {
  problemEl.textContent = "Problem: " + (error && error.message ? error.message : error);
}

function isCurrentMonth() {
  return viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;
}

function monthLabel() {
  return new Date(viewYear, viewMonth - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" });
}

function svgEl(name, attributes) {
  var element = document.createElementNS(SVG_NS, name);
  for (var key in attributes) {
    element.setAttribute(key, attributes[key]);
  }
  return element;
}

function renderDonut(categories) {
  var total = 0;
  categories.forEach(function (category) {
    total = total + Number(category.total);
  });

  donutEl.innerHTML = "";
  legendEl.innerHTML = "";

  var svg = svgEl("svg", { viewBox: "0 0 160 160", width: "140", height: "140", role: "img" });
  svg.setAttribute(
    "aria-label",
    total === 0 ? "No spending in this period" : "Spending by category, total " + money(total)
  );

  var group = svgEl("g", { fill: "none", "stroke-width": "22", transform: "rotate(-90 80 80)" });
  var circumference = 2 * Math.PI * CIRCLE_R;

  if (total === 0) {
    group.appendChild(svgEl("circle", { cx: "80", cy: "80", r: String(CIRCLE_R), stroke: "#f0e2cc" }));
  } else {
    var offset = 0;
    categories.forEach(function (category) {
      var length = (Number(category.total) / total) * circumference;
      group.appendChild(
        svgEl("circle", {
          cx: "80",
          cy: "80",
          r: String(CIRCLE_R),
          stroke: category.color,
          "stroke-dasharray": length + " " + circumference,
          "stroke-dashoffset": String(-offset)
        })
      );
      offset = offset + length;
    });
  }
  svg.appendChild(group);

  var label = svgEl("text", {
    x: "80",
    y: "86",
    "text-anchor": "middle",
    "font-size": "16",
    "font-weight": "700",
    fill: "#2b2118"
  });
  label.textContent = money(total);
  svg.appendChild(label);
  donutEl.appendChild(svg);

  categories.forEach(function (category) {
    var row = document.createElement("div");
    row.className = "lg";

    var dot = document.createElement("i");
    dot.style.background = category.color;

    var name = document.createElement("span");
    name.textContent = category.name;

    var amount = document.createElement("b");
    amount.textContent = money(category.total);

    row.appendChild(dot);
    row.appendChild(name);
    row.appendChild(amount);
    row.title = Math.round((Number(category.total) / total) * 100) + "%";
    legendEl.appendChild(row);
  });

  emptyMsgEl.textContent = total === 0 ? "No spending in this period." : "";
}

function renderStats(categories) {
  var total = 0;
  categories.forEach(function (category) {
    total = total + Number(category.total);
  });

  if (categories.length === 0) {
    biggestEl.textContent = "–";
  } else {
    biggestEl.textContent = categories[0].name + " · " + money(categories[0].total);
  }

  if (mode === 1) {
    var days = isCurrentMonth() ? now.getDate() : new Date(viewYear, viewMonth, 0).getDate();
    avgLabelEl.textContent = "Daily average";
    avgValueEl.textContent = money(total / days);
  } else {
    avgLabelEl.textContent = "Monthly average";
    avgValueEl.textContent = money(total / 6);
  }
}

function renderBars(monthly) {
  var max = budget;
  monthly.forEach(function (item) {
    if (Number(item.total) > max) {
      max = Number(item.total);
    }
  });
  if (max <= 0) {
    max = 1;
  }

  barsEl.innerHTML = "";
  monthsRowEl.innerHTML = "";

  if (budget > 0) {
    var line = document.createElement("div");
    line.className = "bl";
    line.style.bottom = (budget / max) * BAR_AREA + "px";
    var lineLabel = document.createElement("small");
    lineLabel.textContent = "Budget " + money(budget);
    line.appendChild(lineLabel);
    barsEl.appendChild(line);
  }

  monthly.forEach(function (item, index) {
    var total = Number(item.total);
    var monthName = new Date(item.year, item.month - 1, 1).toLocaleString("en-US", { month: "short" });

    var column = document.createElement("div");
    column.className = "br";
    column.setAttribute("role", "img");
    column.setAttribute("aria-label", monthName + " " + item.year + ": " + money(total));

    var value = document.createElement("small");
    value.textContent = total > 0 ? shortMoney(total) : "";

    var bar = document.createElement("span");
    var height = (total / max) * BAR_AREA;
    if (total > 0 && height < 3) {
      height = 3;
    }
    bar.style.height = height + "px";

    if (budget > 0 && total > budget) {
      bar.style.background = "#c81e1e";
    } else if (index === monthly.length - 1) {
      bar.style.background = "#2b2118";
    } else {
      bar.style.background = "#ecd3a8";
    }

    column.appendChild(value);
    column.appendChild(bar);
    barsEl.appendChild(column);

    var label = document.createElement("span");
    label.textContent = monthName;
    monthsRowEl.appendChild(label);
  });
}

function chartUrl(path, months) {
  var url = "/api/charts/" + path + "?months=" + months;
  if (mode === 1) {
    url = url + "&year=" + viewYear + "&month=" + viewMonth;
  }
  return url;
}

function updateHeader() {
  monthNavEl.hidden = mode !== 1;
  monthTitleEl.textContent = monthLabel();
  nextBtnEl.disabled = isCurrentMonth();
  catTitleEl.textContent = mode === 1 ? "By category · " + monthLabel() : "By category · last 6 months";
}

async function loadBudget() {
  var response = await fetch("/api/budget");
  if (response.status === 204) {
    window.location.href = "setup.html";
    return false;
  }
  var data = await response.json();
  budget = Number(data.monthlyBudget);
  return true;
}

async function loadCharts() {
  var thisRequest = ++requestId;
  problemEl.textContent = "";
  updateHeader();

  var responses = await Promise.all([
    fetch(chartUrl("monthly", 6)),
    fetch(chartUrl("categories", mode))
  ]);

  if (!responses[0].ok || !responses[1].ok) {
    throw new Error("Could not load the charts");
  }

  var monthly = await responses[0].json();
  var categories = await responses[1].json();

  if (thisRequest !== requestId) {
    return;
  }

  renderBars(monthly);
  renderDonut(categories);
  renderStats(categories);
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
  loadCharts().catch(showProblem);
}

toggleButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    mode = Number(button.dataset.months);
    toggleButtons.forEach(function (other) {
      var isOn = other === button;
      other.classList.toggle("on", isOn);
      other.setAttribute("aria-pressed", isOn ? "true" : "false");
    });
    loadCharts().catch(showProblem);
  });
});

prevBtnEl.addEventListener("click", function () {
  changeMonth(-1);
});
nextBtnEl.addEventListener("click", function () {
  changeMonth(1);
});

loadBudget()
  .then(function (ok) {
    if (ok) {
      return loadCharts();
    }
  })
  .catch(showProblem);
