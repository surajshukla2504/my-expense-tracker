
const form = document.getElementById("transaction-form");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const transactionList = document.getElementById("transaction-list");
const filter = document.getElementById("filter");

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set today's date
date.valueAsDate = new Date();

// Format currency
function formatMoney(value) {
    return "₹" + value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Update summary
function updateSummary() {
    const income = transactions
        .filter(t => t.type === "income")
        .reduce((total, t) => total + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((total, t) => total + t.amount, 0);

    document.getElementById("income").textContent =
        formatMoney(income);

    document.getElementById("expense").textContent =
        formatMoney(expense);

    document.getElementById("balance").textContent =
        formatMoney(income - expense);
}

// Display transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    const selectedFilter = filter.value;

    const filteredTransactions = transactions.filter(t =>
        selectedFilter === "all" || t.type === selectedFilter
    );

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<li class="empty">No transactions found.</li>';
    }

    filteredTransactions.forEach(t => {
        const li = document.createElement("li");
        li.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const heading = document.createElement("h4");
        heading.textContent = t.description;

        const details = document.createElement("small");
        details.textContent = `${t.category} • ${t.date}`;

        info.append(heading, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const price = document.createElement("span");
        price.className = "transaction-amount " +
            (t.type === "income" ? "positive" : "negative");

        price.textContent =
            (t.type === "income" ? "+" : "-") +
            formatMoney(t.amount);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(t.id);
        });

        right.append(price, deleteButton);
        li.append(info, right);

        transactionList.appendChild(li);
    });

    updateSummary();
}

// Add transaction
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const transaction = {
        id: Date.now(),
        description: description.value.trim(),
        amount: Number(amount.value),
        type: type.value,
        category: category.value,
        date: date.value
    };

    if (
        !transaction.description ||
        !Number.isFinite(transaction.amount) ||
        transaction.amount <= 0 ||
        !transaction.date
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    transactions.push(transaction);

    saveTransactions();
    displayTransactions();

    form.reset();
    date.valueAsDate = new Date();
});

// Delete transaction
function deleteTransaction(id) {
    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(t => t.id !== id);

    saveTransactions();
    displayTransactions();
}

// Filter transactions
filter.addEventListener("change", displayTransactions);

// Initial display
displayTransactions();
