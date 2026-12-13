var budgetInputEl = document.getElementById("budgetInput");
var continueBtnEl = document.getElementById("continueBtn");
var errorMsgEl = document.getElementById("errorMsg");
var quickButtons = document.querySelectorAll(".q");

var params = new URLSearchParams(window.location.search);
var isEditing = params.get("edit") === "1";

async function checkExistingBudget() {
  var response = await fetch("/api/budget");
  if (response.status === 200) {
    var data = await response.json();
    if (isEditing) {
      budgetInputEl.value = data.monthlyBudget;
    } else {
      window.location.href = "index.html";
    }
  }
}

for (var i = 0; i < quickButtons.length; i++) {
  quickButtons[i].addEventListener("click", function (event) {
    budgetInputEl.value = event.currentTarget.dataset.amount;
    errorMsgEl.textContent = "";
  });
}

continueBtnEl.addEventListener("click", async function () {
  var amount = Number(budgetInputEl.value);

  if (!amount || amount <= 0) {
    errorMsgEl.textContent = "Please enter an amount more than 0.";
    return;
  }

  var response = await fetch("/api/budget", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ monthlyBudget: amount })
  });

  if (response.ok) {
    window.location.href = "index.html";
  } else {
    errorMsgEl.textContent = "Could not save. Please try again.";
  }
});

checkExistingBudget().catch(function (error) {
  errorMsgEl.textContent = "Problem: " + error.message;
});