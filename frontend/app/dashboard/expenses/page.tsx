"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { getExpenses, deleteExpense, type ExpenseOut, type PaginatedExpensesResponse } from "@/services/api";
import PageTransition from "@/components/PageTransition";
import { 
  containerVariants, 
  itemVariants, 
  buttonVariants, 
  cardVariants,
  summaryVariants,
  deleteVariants,
  modalVariants
} from "@/utils/animations";

export default function DashboardExpensesPage() {
  const [expensesData, setExpensesData] = useState<PaginatedExpensesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const router = useRouter();

  const loadExpenses = async (page: number = 1) => {
    setLoading(true);
    try {
      const data = await getExpenses(page, 15);
      setExpensesData(data);
      setCurrentPage(page);
    } catch (err) {
      setError("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleDeleteClick = (expenseId: number) => {
    setShowDeleteConfirm(expenseId);
  };

  const handleDeleteConfirm = async (expenseId: number) => {
    setShowDeleteConfirm(null);
    setDeleteLoading(expenseId);
    try {
      await deleteExpense(expenseId);
      await loadExpenses(currentPage);
    } catch (err) {
      setError("Failed to delete expense");
    } finally {
      setDeleteLoading(null);
    }
  };

  const totalAmount = expensesData?.expenses.reduce((sum, exp) => sum + exp.amount, 0) || 0;

  return (
    <PageTransition>
      <div style={{ 
        maxWidth: '900px', 
        margin: '2rem auto', 
        padding: '0 1rem',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
      }}>
        {/* Navigation */}
        <motion.div 
          style={{ marginBottom: '1.5rem' }}
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.button 
            onClick={() => router.push('/dashboard')}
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
              gap: '0.5rem'
            }}
          >
            ← Back to Dashboard
          </motion.button>
        </motion.div>

        {/* Header */}
        <motion.div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem',
          }}
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <h2 style={{ 
            margin: 0,
            fontSize: '2rem',
            fontWeight: '700',
            color: '#1a202c'
          }}>
            Expenses
          </h2>
          <motion.button 
            onClick={() => router.push('/dashboard/expenses/new')}
            variants={buttonVariants}
            initial="rest"
            whileHover="hover"
            whileTap="tap"
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#0070f3',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '0.95rem',
              fontWeight: '500'
            }}
          >
            Add Expense
          </motion.button>
        </motion.div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '200px',
                fontSize: '1.1rem',
                color: '#6c757d'
              }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                style={{
                  width: '24px',
                  height: '24px',
                  border: '3px solid #e9ecef',
                  borderTop: '3px solid #0070f3',
                  borderRadius: '50%',
                  marginRight: '0.75rem'
                }}
              />
              Loading expenses...
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                backgroundColor: '#f8d7da',
                color: '#721c24',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #f5c6cb'
              }}
            >
              {error}
            </motion.div>
          ) : !expensesData || expensesData.expenses.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                textAlign: 'center',
                padding: '4rem 2rem',
                backgroundColor: 'white',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#1a202c' }}>No expenses yet</h3>
              <p style={{ margin: 0, color: '#6c757d' }}>
                Start tracking your expenses by adding your first entry
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="expenses"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {/* Summary Visualization */}
              <motion.div 
                variants={summaryVariants}
                style={{
                  backgroundColor: 'white',
                  padding: '1.5rem',
                  borderRadius: '12px',
                  marginBottom: '2rem',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  border: '1px solid rgba(0,0,0,0.05)'
                }}
              >
                <h3 style={{ 
                  margin: '0 0 1rem 0', 
                  fontSize: '1.25rem',
                  fontWeight: '600',
                  color: '#1a202c'
                }}>
                  Summary
                </h3>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1.5rem' 
                }}>
                  <div style={{
                    textAlign: 'center',
                    padding: '1rem',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px'
                  }}>
                    <div style={{ 
                      fontSize: '1.75rem', 
                      fontWeight: '700',
                      color: '#0070f3',
                      marginBottom: '0.25rem'
                    }}>
                      ${totalAmount}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                      Total Expenses
                    </div>
                  </div>
                  <div style={{
                    textAlign: 'center',
                    padding: '1rem',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '8px'
                  }}>
                    <div style={{ 
                      fontSize: '1.75rem', 
                      fontWeight: '700',
                      color: '#28a745',
                      marginBottom: '0.25rem'
                    }}>
                      {expensesData.total}
                    </div>
                    <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                      Total Items
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Expenses List */}
              <motion.div 
                style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  border: '1px solid rgba(0,0,0,0.05)'
                }}
                variants={itemVariants}
              >
                {/* Table Header */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '100px 1fr 150px 100px',
                  gap: '1rem',
                  padding: '1rem 1.5rem',
                  backgroundColor: '#f8f9fa',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  color: '#495057',
                  borderBottom: '1px solid #e9ecef'
                }}>
                  <div>Amount</div>
                  <div>Description</div>
                  <div>Date</div>
                  <div>Actions</div>
                </div>

                {/* Table Body */}
                <motion.div variants={containerVariants}>
                  <AnimatePresence>
                    {expensesData.expenses.map((exp, index) => (
                      <motion.div
                        key={exp.id}
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        exit="hidden"
                        custom={index}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '100px 1fr 150px 100px',
                          gap: '1rem',
                          padding: '1rem 1.5rem',
                          borderBottom: index < expensesData.expenses.length - 1 ? '1px solid #f1f3f4' : 'none',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ 
                          fontWeight: '600', 
                          color: '#1a202c',
                          fontSize: '0.95rem'
                        }}>
                          ${exp.amount}
                        </div>
                        <div style={{ 
                          color: '#495057',
                          fontSize: '0.95rem'
                        }}>
                          {exp.description || 'No description'}
                        </div>
                        <div style={{ 
                          fontSize: '0.85rem', 
                          color: '#6c757d'
                        }}>
                          {new Date(exp.created_at).toLocaleDateString()}
                        </div>
                        <motion.button
                          onClick={() => handleDeleteClick(exp.id)}
                          disabled={deleteLoading === exp.id}
                          variants={deleteVariants}
                          initial="rest"
                          whileHover="hover"
                          whileTap="tap"
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: deleteLoading === exp.id ? 'not-allowed' : 'pointer',
                            opacity: deleteLoading === exp.id ? 0.6 : 1,
                            fontSize: '0.85rem',
                            fontWeight: '500'
                          }}
                        >
                          {deleteLoading === exp.id ? 'Deleting...' : 'Delete'}
                        </motion.button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </motion.div>

              {/* Pagination */}
              <motion.div 
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '2rem',
                  padding: '1.5rem',
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  border: '1px solid rgba(0,0,0,0.05)'
                }}
                variants={itemVariants}
              >
                <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
                  Page {expensesData.page} of {Math.ceil(expensesData.total / 15)} 
                  ({expensesData.total} total expenses)
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <motion.button
                    onClick={() => loadExpenses(currentPage - 1)}
                    disabled={currentPage === 1 || loading}
                    variants={buttonVariants}
                    initial="rest"
                    whileHover={currentPage !== 1 ? "hover" : "rest"}
                    whileTap={currentPage !== 1 ? "tap" : "rest"}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: currentPage === 1 ? '#f8f9fa' : '#0070f3',
                      color: currentPage === 1 ? '#6c757d' : 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    Previous
                  </motion.button>
                  <motion.button
                    onClick={() => loadExpenses(currentPage + 1)}
                    disabled={!expensesData.has_more || loading}
                    variants={buttonVariants}
                    initial="rest"
                    whileHover={expensesData.has_more ? "hover" : "rest"}
                    whileTap={expensesData.has_more ? "tap" : "rest"}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: !expensesData.has_more ? '#f8f9fa' : '#0070f3',
                      color: !expensesData.has_more ? '#6c757d' : 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: !expensesData.has_more ? 'not-allowed' : 'pointer',
                      fontSize: '0.9rem'
                    }}
                  >
                    Next
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: 1000
              }}
              onClick={() => setShowDeleteConfirm(null)}
            >
              <motion.div
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={(e: React.MouseEvent) => e.stopPropagation()}
                style={{
                  backgroundColor: 'white',
                  padding: '2rem',
                  borderRadius: '12px',
                  maxWidth: '400px',
                  margin: '1rem',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
                }}
              >
                <h3 style={{ 
                  margin: '0 0 1rem 0',
                  color: '#1a202c',
                  fontSize: '1.25rem'
                }}>
                  Confirm Delete
                </h3>
                <p style={{ 
                  margin: '0 0 1.5rem 0',
                  color: '#6c757d',
                  lineHeight: '1.5'
                }}>
                  Are you sure you want to delete this expense? This action cannot be undone.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <motion.button
                    onClick={() => setShowDeleteConfirm(null)}
                    variants={buttonVariants}
                    initial="rest"
                    whileHover="hover"
                    whileTap="tap"
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#f8f9fa',
                      color: '#495057',
                      border: '1px solid #e9ecef',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    onClick={() => handleDeleteConfirm(showDeleteConfirm)}
                    variants={deleteVariants}
                    initial="rest"
                    whileHover="hover"
                    whileTap="tap"
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                  >
                    Delete
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
