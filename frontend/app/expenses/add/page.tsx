"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { addExpense } from "@/services/api";

export default function AddExpensePage() {
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await addExpense({ amount, description });
      router.push("/expenses");
    } catch (err) {
      setError("Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "2rem auto" }}>
      <h2>Add Expense</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}>
          <label>Amount:</label>
          <input type="number" min={1} value={amount} onChange={e => setAmount(Number(e.target.value))} style={{ width: "100%" }} required />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Description:</label>
          <input type="text" value={description} onChange={e => setDescription(e.target.value)} style={{ width: "100%" }} />
        </div>
        <button type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Saving..." : "Add"}
        </button>
        {error && <div style={{ color: "red", marginTop: 8 }}>{error}</div>}
      </form>
    </div>
  );
}

