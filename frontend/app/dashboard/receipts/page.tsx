"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { getReceipts, deleteReceipt, type ReceiptOut } from "@/services/api";
import PageTransition from "@/components/PageTransition";
import { 
  containerVariants, 
  itemVariants, 
  buttonVariants, 
  deleteVariants,
  modalVariants
} from "@/utils/animations";

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<ReceiptOut[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const router = useRouter();

  const loadReceipts = async () => {
    setLoading(true);
    try {
      const data = await getReceipts();
      setReceipts(data);
    } catch (err) {
      setError("Failed to load receipts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReceipts();
  }, []);

  const handleDeleteClick = (receiptId: number) => {
    setShowDeleteConfirm(receiptId);
  };

  const handleDeleteConfirm = async (receiptId: number) => {
    setShowDeleteConfirm(null);
    setDeleteLoading(receiptId);
    try {
      await deleteReceipt(receiptId);
      await loadReceipts(); // Reload the list
    } catch (err) {
      setError("Failed to delete receipt");
    } finally {
      setDeleteLoading(null);
    }
  };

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
            📄 Receipts
          </h2>
          <motion.button 
            onClick={() => router.push('/dashboard/upload')}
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
            Upload Receipt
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
              Loading receipts...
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
          ) : receipts.length === 0 ? (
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
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
              <h3 style={{ margin: '0 0 0.5rem 0', color: '#1a202c' }}>No receipts yet</h3>
              <p style={{ margin: '0 0 2rem 0', color: '#6c757d' }}>
                Start uploading receipt images to automatically extract expense details
              </p>
              <motion.button
                onClick={() => router.push('/dashboard/upload')}
                variants={buttonVariants}
                initial="rest"
                whileHover="hover"
                whileTap="tap"
                style={{
                  padding: '0.75rem 2rem',
                  backgroundColor: '#0070f3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '500'
                }}
              >
                Upload Your First Receipt
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="receipts"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                gap: '1.5rem'
              }}
            >
              <AnimatePresence>
                {receipts.map((receipt, index) => (
                  <motion.div
                    key={receipt.id}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    custom={index}
                    style={{
                      backgroundColor: 'white',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                      border: '1px solid rgba(0,0,0,0.05)'
                    }}
                  >
                    {/* Receipt Header */}
                    <div style={{
                      padding: '1.5rem',
                      backgroundColor: '#f8f9fa',
                      borderBottom: '1px solid #e9ecef'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ fontSize: '1.5rem' }}>📄</div>
                        <div style={{ flex: 1 }}>
                          <h4 style={{ 
                            margin: '0 0 0.25rem 0',
                            fontSize: '1rem',
                            fontWeight: '600',
                            color: '#1a202c'
                          }}>
                            {receipt.filename}
                          </h4>
                          <p style={{ 
                            margin: 0,
                            fontSize: '0.85rem',
                            color: '#6c757d'
                          }}>
                            {new Date(receipt.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* OCR Text Preview */}
                    {receipt.ocr_text && (
                      <div style={{ padding: '1rem 1.5rem' }}>
                        <h5 style={{ 
                          margin: '0 0 0.5rem 0',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          color: '#495057'
                        }}>
                          Extracted Text:
                        </h5>
                        <div style={{
                          backgroundColor: '#f8f9fa',
                          padding: '0.75rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          color: '#6c757d',
                          fontFamily: 'monospace',
                          maxHeight: '100px',
                          overflowY: 'auto',
                          whiteSpace: 'pre-wrap',
                          border: '1px solid #e9ecef'
                        }}>
                          {receipt.ocr_text.length > 200 
                            ? receipt.ocr_text.substring(0, 200) + '...'
                            : receipt.ocr_text
                          }
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div style={{
                      padding: '1rem 1.5rem',
                      borderTop: '1px solid #f1f3f4',
                      display: 'flex',
                      justifyContent: 'flex-end'
                    }}>
                      <motion.button
                        onClick={() => handleDeleteClick(receipt.id)}
                        disabled={deleteLoading === receipt.id}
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
                          cursor: deleteLoading === receipt.id ? 'not-allowed' : 'pointer',
                          opacity: deleteLoading === receipt.id ? 0.6 : 1,
                          fontSize: '0.85rem',
                          fontWeight: '500'
                        }}
                      >
                        {deleteLoading === receipt.id ? 'Deleting...' : 'Delete'}
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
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
                  Delete Receipt
                </h3>
                <p style={{ 
                  margin: '0 0 1.5rem 0',
                  color: '#6c757d',
                  lineHeight: '1.5'
                }}>
                  Are you sure you want to delete this receipt? This will also delete any associated expenses. This action cannot be undone.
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
