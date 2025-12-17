"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { addExpense } from "@/services/api";
import PageTransition from "@/components/PageTransition";
import { 
  itemVariants, 
  buttonVariants, 
  fieldVariants,
  containerVariants 
} from "@/utils/animations";

export default function NewDashboardExpensePage() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await addExpense({ amount: Number(amount), description });
      setSuccess(true);
      setTimeout(() => {
        router.push("/dashboard/expenses");
      }, 1000);
    } catch (err) {
      setError("Failed to add expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div style={{ 
        maxWidth: '500px', 
        margin: '2rem auto', 
        padding: '0 1rem',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
      }}>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Navigation */}
          <motion.div 
            style={{ marginBottom: '2rem' }}
            variants={itemVariants}
          >
            <motion.button 
              onClick={() => router.push('/dashboard/expenses')}
              variants={buttonVariants}
              initial="rest"
              whileHover="hover"
              whileTap="tap"
              style={{ 
                padding: '0.75rem 1.5rem', 
                backgroundColor: 'white',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '500',
                color: '#495057',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
              }}
            >
              ← Back to Expenses
            </motion.button>
          </motion.div>

          {/* Main Form Card */}
          <motion.div
            variants={itemVariants}
            style={{
              backgroundColor: 'white',
              padding: '2.5rem',
              borderRadius: '16px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              border: '1px solid rgba(0,0,0,0.05)'
            }}
          >
            <motion.h2 
              style={{ 
                margin: '0 0 2rem 0',
                fontSize: '1.75rem',
                fontWeight: '700',
                color: '#1a202c',
                textAlign: 'center'
              }}
              variants={itemVariants}
            >
              Add New Expense
            </motion.h2>

            {success ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{
                  textAlign: 'center',
                  padding: '2rem',
                  color: '#28a745'
                }}
              >
                <motion.div 
                  style={{ fontSize: '3rem', marginBottom: '1rem' }}
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  ✅
                </motion.div>
                <h3 style={{ margin: '0 0 0.5rem 0', color: '#28a745' }}>
                  Expense Added Successfully!
                </h3>
                <p style={{ margin: 0, color: '#6c757d' }}>
                  Redirecting to expenses list...
                </p>
              </motion.div>
            ) : (
              <motion.form 
                onSubmit={handleSubmit} 
                style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
                variants={containerVariants}
              >
                <motion.div variants={itemVariants}>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '0.75rem', 
                    fontWeight: '600',
                    color: '#1a202c',
                    fontSize: '0.95rem'
                  }}>
                    Amount ($)
                  </label>
                  <motion.input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAmount(e.target.value)}
                    variants={fieldVariants}
                    initial="rest"
                    whileFocus="focus"
                    style={{ 
                      width: '100%', 
                      padding: '0.75rem',
                      border: '2px solid #e9ecef',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      transition: 'all 0.2s ease',
                      outline: 'none'
                    }}
                    placeholder="0.00"
                    required
                  />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label style={{ 
                    display: 'block', 
                    marginBottom: '0.75rem', 
                    fontWeight: '600',
                    color: '#1a202c',
                    fontSize: '0.95rem'
                  }}>
                    Description
                  </label>
                  <motion.input
                    type="text"
                    value={description}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDescription(e.target.value)}
                    variants={fieldVariants}
                    initial="rest"
                    whileFocus="focus"
                    style={{ 
                      width: '100%', 
                      padding: '0.75rem',
                      border: '2px solid #e9ecef',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      transition: 'all 0.2s ease',
                      outline: 'none'
                    }}
                    placeholder="Enter expense description (optional)"
                  />
                </motion.div>

                <motion.button 
                  type="submit" 
                  disabled={loading || !amount} 
                  variants={buttonVariants}
                  initial="rest"
                  whileHover={!loading && amount ? "hover" : "rest"}
                  whileTap={!loading && amount ? "tap" : "rest"}
                  style={{ 
                    width: '100%',
                    padding: '1rem',
                    backgroundColor: loading || !amount ? '#e9ecef' : '#0070f3',
                    color: loading || !amount ? '#6c757d' : 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading || !amount ? 'not-allowed' : 'pointer',
                    fontSize: '1rem',
                    fontWeight: '600',
                    marginTop: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {loading && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      style={{
                        width: '16px',
                        height: '16px',
                        border: '2px solid transparent',
                        borderTop: '2px solid currentColor',
                        borderRadius: '50%'
                      }}
                    />
                  )}
                  {loading ? 'Adding Expense...' : 'Add Expense'}
                </motion.button>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ 
                      color: '#dc3545', 
                      backgroundColor: '#f8d7da',
                      padding: '0.75rem',
                      borderRadius: '8px',
                      border: '1px solid #f5c6cb',
                      fontSize: '0.9rem',
                      textAlign: 'center'
                    }}
                  >
                    {error}
                  </motion.div>
                )}
              </motion.form>
            )}
          </motion.div>

          {/* Tips Card */}
          <motion.div
            variants={itemVariants}
            style={{
              backgroundColor: 'rgba(255,255,255,0.7)',
              padding: '1.5rem',
              borderRadius: '12px',
              marginTop: '1.5rem',
              border: '1px solid rgba(0,0,0,0.05)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <h4 style={{ 
              margin: '0 0 0.75rem 0',
              fontSize: '1rem',
              fontWeight: '600',
              color: '#495057'
            }}>
              💡 Quick Tips
            </h4>
            <ul style={{ 
              margin: 0,
              paddingLeft: '1.25rem',
              fontSize: '0.9rem',
              color: '#6c757d',
              lineHeight: '1.5'
            }}>
              <li>Enter the exact amount you spent</li>
              <li>Add a clear description to track your spending patterns</li>
              <li>Your expense will be automatically timestamped</li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </PageTransition>
  );
}


