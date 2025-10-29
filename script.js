const accounts = new Map();
const transactions = [];

function isValidAccountNumber(accNum) {
  return /^\d{5}$/.test(accNum);
}

function logTransaction(type, accountNumber, amount) {
  const timestamp = new Date().toISOString();
  transactions.push({ type, accountNumber, amount, timestamp });
  updateHistoryTable();
}

function handleAction() {
  const action = document.getElementById("actionSelector").value;
  const accNum = document.getElementById("accountNumber").value.trim();
  const name = document.getElementById("holderName").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  const outputBox = document.getElementById("outputBox");

  // Input validation styling
  const accInput = document.getElementById("accountNumber");
  accInput.className = isValidAccountNumber(accNum) ? "valid" : "invalid";

  switch (action) {
    case "create":
      if (!isValidAccountNumber(accNum) || !name || isNaN(amount) || amount < 0) {
        outputBox.innerText = "❌ Invalid input. Ensure all fields are filled correctly.";
        return;
      }
      if (accounts.has(accNum)) {
        outputBox.innerText = "❌ Account already exists!";
      } else {
        accounts.set(accNum, { name, balance: amount });
        outputBox.innerText = `✅ Account created for ${name} with $${amount.toFixed(2)}`;
        logTransaction("Create", accNum, amount);
      }
      break;

    case "deposit":
      if (!accounts.has(accNum) || isNaN(amount) || amount <= 0) {
        outputBox.innerText = "❌ Invalid account or amount.";
      } else {
        accounts.get(accNum).balance += amount;
        outputBox.innerText = `💰 Deposited $${amount.toFixed(2)}. New balance: $${accounts.get(accNum).balance.toFixed(2)}`;
        logTransaction("Deposit", accNum, amount);
      }
      break;

    case "withdraw":
      if (!accounts.has(accNum) || isNaN(amount) || amount <= 0) {
        outputBox.innerText = "❌ Invalid account or amount.";
      } else if (accounts.get(accNum).balance < amount) {
        outputBox.innerText = "❌ Insufficient funds.";
      } else {
        accounts.get(accNum).balance -= amount;
        outputBox.innerText = `💸 Withdrawn $${amount.toFixed(2)}. New balance: $${accounts.get(accNum).balance.toFixed(2)}`;
        logTransaction("Withdraw", accNum, amount);
      }
      break;

    case "balance":
      if (!accounts.has(accNum)) {
        outputBox.innerText = "❌ Account not found.";
      } else {
        const acc = accounts.get(accNum);
        outputBox.innerText = `📄 Account Holder: ${acc.name}\n💳 Balance: $${acc.balance.toFixed(2)}`;
      }
      break;

    default:
      outputBox.innerText = "❌ Invalid action.";
  }
}

function updateHistoryTable() {
  const filterAcc = document.getElementById("filterAccount").value.trim();
  const tableBody = document.querySelector("#historyTable tbody");
  tableBody.innerHTML = "";

  transactions
    .filter(t => !filterAcc || t.accountNumber.includes(filterAcc))
    .forEach(t => {
      const row = `<tr>
        <td>${t.type}</td>
        <td>${t.accountNumber}</td>
        <td>$${t.amount.toFixed(2)}</td>
        <td>${new Date(t.timestamp).toLocaleString()}</td>
      </tr>`;
      tableBody.innerHTML += row;
    });
}

function exportPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("Transaction History", 14, 10);
  doc.autoTable({
    head: [["Type", "Account", "Amount", "Timestamp"]],
    body: transactions.map(t => [
      t.type,
      t.accountNumber,
      `$${t.amount.toFixed(2)}`,
      new Date(t.timestamp).toLocaleString()
    ])
  });
  doc.save("transaction-history.pdf");
}

function exportExcel() {
  const worksheetData = [
    ["Type", "Account", "Amount", "Timestamp"],
    ...transactions.map(t => [
      t.type,
      t.accountNumber,
      t.amount,
      new Date(t.timestamp).toLocaleString()
    ])
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Transactions");
  XLSX.writeFile(workbook, "transaction-history.xlsx");
}
