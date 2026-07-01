const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}`;

async function runTests() {
  console.log("=== STARTING TRANSACTION API VERIFICATION ===");
  const timestamp = Date.now();
  const userAEmail = `user_a_${timestamp}@example.com`;
  const userBEmail = `user_b_${timestamp}@example.com`;
  const password = "Password123";

  let tokenA = "";
  let tokenB = "";
  let transactionId = null;

  // 1. Register User A
  console.log("\n1. Register User A...");
  const regARes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: "User A", email: userAEmail, password, user_type: "student" })
  });
  const regA = await regARes.json();
  console.log("Response:", regA);
  if (!regA.success) throw new Error("User A registration failed");

  // 2. Register User B
  console.log("\n2. Register User B...");
  const regBRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: "User B", email: userBEmail, password, user_type: "professional" })
  });
  const regB = await regBRes.json();
  console.log("Response:", regB);
  if (!regB.success) throw new Error("User B registration failed");

  // 3. Login User A
  console.log("\n3. Login User A...");
  const loginARes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: userAEmail, password })
  });
  const loginA = await loginARes.json();
  tokenA = loginA.data.token;
  console.log("Login User A Success");

  // 4. Login User B
  console.log("\n4. Login User B...");
  const loginBRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: userBEmail, password })
  });
  const loginB = await loginBRes.json();
  tokenB = loginB.data.token;
  console.log("Login User B Success");

  const headersA = { "Content-Type": "application/json", "Authorization": `Bearer ${tokenA}` };
  const headersB = { "Content-Type": "application/json", "Authorization": `Bearer ${tokenB}` };

  // 5. User A Creates Transaction
  console.log("\n5. User A creates a transaction...");
  const createRes = await fetch(`${BASE_URL}/api/transactions`, {
    method: "POST",
    headers: headersA,
    body: JSON.stringify({
      category_id: 1, // Food
      amount: 100.50,
      transaction_type: "expense",
      description: "User A Groceries",
      transaction_date: "2026-06-23"
    })
  });
  const createData = await createRes.json();
  console.log("Response:", createData);
  if (!createData.success) throw new Error("Transaction creation failed");
  transactionId = createData.data.transaction_id;

  // 6. User B Tries to Read User A's Transaction (Expect 403)
  console.log("\n6. User B attempts to view User A's transaction (Expect 403)...");
  const readResB = await fetch(`${BASE_URL}/api/transactions/${transactionId}`, {
    method: "GET",
    headers: headersB
  });
  console.log("Status Code:", readResB.status);
  const readDataB = await readResB.json();
  console.log("Response:", readDataB);
  if (readResB.status !== 403) throw new Error("Expected status 403 on foreign access");

  // 7. User B Tries to Update User A's Transaction (Expect 403)
  console.log("\n7. User B attempts to update User A's transaction (Expect 403)...");
  const updateResB = await fetch(`${BASE_URL}/api/transactions/${transactionId}`, {
    method: "PUT",
    headers: headersB,
    body: JSON.stringify({
      category_id: 2, // Travel
      amount: 200.00,
      transaction_type: "expense",
      description: "Hacked update",
      transaction_date: "2026-06-23"
    })
  });
  console.log("Status Code:", updateResB.status);
  const updateDataB = await updateResB.json();
  console.log("Response:", updateDataB);
  if (updateResB.status !== 403) throw new Error("Expected status 403 on foreign update");

  // 8. User B Tries to Delete User A's Transaction (Expect 403)
  console.log("\n8. User B attempts to delete User A's transaction (Expect 403)...");
  const deleteResB = await fetch(`${BASE_URL}/api/transactions/${transactionId}`, {
    method: "DELETE",
    headers: headersB
  });
  console.log("Status Code:", deleteResB.status);
  const deleteDataB = await deleteResB.json();
  console.log("Response:", deleteDataB);
  if (deleteResB.status !== 403) throw new Error("Expected status 403 on foreign delete");

  // 9. User A Fetches All Transactions (Expect 1 transaction)
  console.log("\n9. User A fetches all transactions...");
  const listResA = await fetch(`${BASE_URL}/api/transactions`, {
    method: "GET",
    headers: headersA
  });
  const listDataA = await listResA.json();
  console.log("Transactions List length:", listDataA.data.length);
  if (listDataA.data.length !== 1) throw new Error("Transactions count mismatch");

  // 10. User A Fetches Transaction By ID (Expect 200 OK)
  console.log("\n10. User A fetches transaction by ID...");
  const readResA = await fetch(`${BASE_URL}/api/transactions/${transactionId}`, {
    method: "GET",
    headers: headersA
  });
  const readDataA = await readResA.json();
  console.log("Response:", readDataA);
  if (!readDataA.success) throw new Error("User A failed to read own transaction");

  // 11. User A Updates Transaction (Expect 200 OK)
  console.log("\n11. User A updates transaction...");
  const updateResA = await fetch(`${BASE_URL}/api/transactions/${transactionId}`, {
    method: "PUT",
    headers: headersA,
    body: JSON.stringify({
      category_id: 3, // Shopping
      amount: 150.00,
      transaction_type: "expense",
      description: "User A Shopping",
      transaction_date: "2026-06-24"
    })
  });
  const updateDataA = await updateResA.json();
  console.log("Response:", updateDataA);
  if (!updateDataA.success) throw new Error("User A failed to update own transaction");

  // 12. User A Deletes Transaction (Expect 200 OK)
  console.log("\n12. User A deletes transaction...");
  const deleteResA = await fetch(`${BASE_URL}/api/transactions/${transactionId}`, {
    method: "DELETE",
    headers: headersA
  });
  const deleteDataA = await deleteResA.json();
  console.log("Response:", deleteDataA);
  if (!deleteDataA.success) throw new Error("User A failed to delete own transaction");

  // 13. User A Tries to Fetch Deleted Transaction (Expect 404)
  console.log("\n13. User A attempts to view deleted transaction (Expect 404)...");
  const readDeletedRes = await fetch(`${BASE_URL}/api/transactions/${transactionId}`, {
    method: "GET",
    headers: headersA
  });
  console.log("Status Code:", readDeletedRes.status);
  const readDeletedData = await readDeletedRes.json();
  console.log("Response:", readDeletedData);
  if (readDeletedRes.status !== 404) throw new Error("Expected status 404 on deleted transaction");

  console.log("\n=== ALL TRANSACTION API TESTS PASSED SUCCESSFULLY ===");
  process.exit(0);
}

runTests().catch(err => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
