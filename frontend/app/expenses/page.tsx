"use client";
import { useEffect, useState } from "react";
import { getExpenses, ExpenseOut } from "@/services/api";
import { useRouter } from "next/navigation";

export default function ExpensesListPage() {
  const [expenses, setExpenses] = useState<ExpenseOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    getExpenses()
      .then(setExpenses)
      .catch(() => setError("Failed to load expenses"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Expenses</h2>
        <button onClick={() => router.push("/expenses/add")}>Add Expense</button>
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : (
        <table style={{ width: "100%", marginTop: 12 }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left" }}>Amount</th>
              <th style={{ textAlign: "left" }}>Description</th>
              <th style={{ textAlign: "left" }}>Date</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map((exp) => (
              <tr key={exp.id}>
                <td>{exp.amount}</td>
                <td>{exp.description}</td>
                <td>{new Date(exp.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

