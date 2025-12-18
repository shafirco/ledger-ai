"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { uploadReceipt, type ReceiptUploadResponse } from "@/services/api";
import PageTransition from "@/components/PageTransition";
import { 
  containerVariants, 
  itemVariants, 
  buttonVariants, 
  cardVariants,
  summaryVariants
} from "@/utils/animations";

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ReceiptUploadResponse | null>(null);
  const [error, setError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB");
      return;
    }

    setSelectedFile(file);
    setError("");

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      // Simulate file input change
      const mockEvent = {
        target: { files: [file] }
      } as React.ChangeEvent<HTMLInputElement>;
      handleFileSelect(mockEvent);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setError("");

    try {
      const response = await uploadReceipt(selectedFile);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <PageTransition>
      <div style={{ 
        maxWidth: '800px', 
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
                gap: '0.5rem',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
              }}
            >
              ← Back to Dashboard
            </motion.button>
          </motion.div>

          {/* Header */}
          <motion.div
            style={{
              textAlign: 'center',
              marginBottom: '2rem'
            }}
            variants={itemVariants}
          >
            <h1 style={{ 
              fontSize: '2rem',
              fontWeight: '700',
              color: '#1a202c',
              margin: '0 0 0.5rem 0'
            }}>
              📄 Receipt Upload
            </h1>
            <p style={{ 
              color: '#6c757d',
              fontSize: '1.1rem',
              margin: 0
            }}>
              Upload a receipt image and we'll extract the expense details automatically
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div
                key="upload-form"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                {/* Upload Area */}
                <motion.div
                  variants={cardVariants}
                  initial="rest"
                  whileHover="hover"
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '16px',
                    padding: '2rem',
                    marginBottom: '2rem',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}
                >
                  {!selectedFile ? (
                    <motion.div
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onClick={() => fileInputRef.current?.click()}
                      variants={itemVariants}
                      style={{
                        border: '2px dashed #e9ecef',
                        borderRadius: '12px',
                        padding: '3rem 2rem',
                        textAlign: 'center',
                        cursor: 'pointer',
                        backgroundColor: '#f8f9fa',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📁</div>
                      <h3 style={{ 
                        margin: '0 0 0.5rem 0', 
                        color: '#1a202c',
                        fontSize: '1.25rem'
                      }}>
                        Drop receipt here or click to browse
                      </h3>
                      <p style={{ 
                        color: '#6c757d',
                        margin: 0,
                        fontSize: '0.95rem'
                      }}>
                        Supports JPEG, PNG, GIF (max 10MB)
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      {/* File Preview */}
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'auto 1fr auto',
                        gap: '1.5rem',
                        alignItems: 'center'
                      }}>
                        {preview && (
                          <motion.img
                            src={preview}
                            alt="Receipt preview"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                            style={{
                              width: '120px',
                              height: '120px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              border: '1px solid #e9ecef'
                            }}
                          />
                        )}
                        
                        <div>
                          <h4 style={{ 
                            margin: '0 0 0.25rem 0', 
                            color: '#1a202c',
                            fontSize: '1.1rem'
                          }}>
                            {selectedFile.name}
                          </h4>
                          <p style={{ 
                            color: '#6c757d',
                            margin: '0 0 0.5rem 0',
                            fontSize: '0.9rem'
                          }}>
                            {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                          <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <motion.button
                              onClick={handleUpload}
                              disabled={uploading}
                              variants={buttonVariants}
                              initial="rest"
                              whileHover={!uploading ? "hover" : "rest"}
                              whileTap={!uploading ? "tap" : "rest"}
                              style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: uploading ? '#e9ecef' : '#0070f3',
                                color: uploading ? '#6c757d' : 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: uploading ? 'not-allowed' : 'pointer',
                                fontSize: '0.9rem',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                              }}
                            >
                              {uploading && (
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                  style={{
                                    width: '14px',
                                    height: '14px',
                                    border: '2px solid transparent',
                                    borderTop: '2px solid currentColor',
                                    borderRadius: '50%'
                                  }}
                                />
                              )}
                              {uploading ? 'Processing...' : 'Upload & Process'}
                            </motion.button>
                            
                            <motion.button
                              onClick={resetForm}
                              disabled={uploading}
                              variants={buttonVariants}
                              initial="rest"
                              whileHover={!uploading ? "hover" : "rest"}
                              whileTap={!uploading ? "tap" : "rest"}
                              style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: '#f8f9fa',
                                color: '#495057',
                                border: '1px solid #e9ecef',
                                borderRadius: '6px',
                                cursor: uploading ? 'not-allowed' : 'pointer',
                                fontSize: '0.9rem'
                              }}
                            >
                              Clear
                            </motion.button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      backgroundColor: '#f8d7da',
                      color: '#721c24',
                      padding: '1rem',
                      borderRadius: '8px',
                      border: '1px solid #f5c6cb',
                      marginBottom: '2rem'
                    }}
                  >
                    {error}
                  </motion.div>
                )}

                {/* Tips */}
                <motion.div
                  variants={itemVariants}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.7)',
                    padding: '1.5rem',
                    borderRadius: '12px',
                    border: '1px solid rgba(0,0,0,0.05)',
                    backdropFilter: 'blur(10px)'
                  }}
                >
                  <h4 style={{ 
                    margin: '0 0 1rem 0',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#495057'
                  }}>
                    💡 Tips for Best Results
                  </h4>
                  <ul style={{ 
                    margin: 0,
                    paddingLeft: '1.25rem',
                    fontSize: '0.9rem',
                    color: '#6c757d',
                    lineHeight: '1.6'
                  }}>
                    <li>Ensure the receipt is well-lit and in focus</li>
                    <li>Include the entire receipt with all text visible</li>
                    <li>Avoid shadows or reflections on the receipt</li>
                    <li>The total amount should be clearly visible</li>
                  </ul>
                </motion.div>
              </motion.div>
            ) : (
              /* Results Display */
              <motion.div
                key="results"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                {/* Success Message */}
                <motion.div
                  variants={summaryVariants}
                  style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '16px',
                    marginBottom: '2rem',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                    border: '1px solid rgba(40, 167, 69, 0.2)',
                    borderLeft: '4px solid #28a745'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <motion.div
                      style={{ fontSize: '2rem' }}
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      ✅
                    </motion.div>
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem 0', color: '#28a745' }}>
                        Receipt Processed Successfully!
                      </h3>
                      <p style={{ margin: 0, color: '#6c757d' }}>
                        {result.message}
                      </p>
                    </div>
                  </div>

                  {/* Expense Details */}
                  {result.expense && (
                    <div style={{
                      backgroundColor: '#f8f9fa',
                      padding: '1rem',
                      borderRadius: '8px',
                      marginTop: '1rem'
                    }}>
                      <h4 style={{ margin: '0 0 0.5rem 0', color: '#1a202c', fontSize: '1rem' }}>
                        Created Expense:
                      </h4>
                      <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem' }}>
                        <div>
                          <strong>Amount:</strong> ${(result.expense.amount / 100).toFixed(2)}
                        </div>
                        <div>
                          <strong>Description:</strong> {result.expense.description}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>

                {/* OCR Text Display */}
                {result.receipt.ocr_text && (
                  <motion.div
                    variants={itemVariants}
                    style={{
                      backgroundColor: 'white',
                      padding: '2rem',
                      borderRadius: '16px',
                      marginBottom: '2rem',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                      border: '1px solid rgba(0,0,0,0.05)'
                    }}
                  >
                    <h4 style={{ 
                      margin: '0 0 1rem 0', 
                      color: '#1a202c',
                      fontSize: '1.1rem'
                    }}>
                      📄 Extracted Text:
                    </h4>
                    <div style={{
                      backgroundColor: '#f8f9fa',
                      padding: '1rem',
                      borderRadius: '8px',
                      fontFamily: 'monospace',
                      fontSize: '0.85rem',
                      color: '#495057',
                      whiteSpace: 'pre-wrap',
                      maxHeight: '200px',
                      overflowY: 'auto',
                      border: '1px solid #e9ecef'
                    }}>
                      {result.receipt.ocr_text}
                    </div>
                  </motion.div>
                )}

                {/* Action Buttons */}
                <motion.div
                  variants={itemVariants}
                  style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}
                >
                  <motion.button
                    onClick={() => router.push('/dashboard/expenses')}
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
                    View All Expenses
                  </motion.button>
                  
                  <motion.button
                    onClick={resetForm}
                    variants={buttonVariants}
                    initial="rest"
                    whileHover="hover"
                    whileTap="tap"
                    style={{
                      padding: '0.75rem 2rem',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '500'
                    }}
                  >
                    Upload Another
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </PageTransition>
  );
}

