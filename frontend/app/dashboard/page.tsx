'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { healthCheck } from '@/services/api'
import { getCurrentUser, logout } from '@/services/auth'
import PageTransition from '@/components/PageTransition'
import { 
  containerVariants, 
  itemVariants, 
  buttonVariants, 
  cardVariants,
  summaryVariants 
} from '@/utils/animations'

export default function DashboardPage() {
  const router = useRouter()
  const [healthStatus, setHealthStatus] = useState<string>('Loading...')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    healthCheck()
      .then((data) => {
        setHealthStatus(data.status === 'ok' ? 'Connected ✓' : 'Error')
      })
      .catch(() => {
        setHealthStatus('Disconnected ✗')
      })

    getCurrentUser()
      .then(setUser)
      .catch(() => {
        router.push('/login')
      })
  }, [router])

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  return (
    <PageTransition>
      <div style={{ 
        padding: '2rem', 
        maxWidth: '1200px', 
        margin: '0 auto',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
      }}>
        {/* Header */}
        <motion.div 
          style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '2rem'
          }}
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1 
            style={{ 
              fontSize: '2.5rem',
              fontWeight: '700',
              color: '#1a202c',
              margin: 0,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            LedgerAI
          </motion.h1>
          
          <motion.button
            onClick={handleLogout}
            variants={buttonVariants}
            initial="rest"
            whileHover="hover"
            whileTap="tap"
            style={{ 
              padding: '0.75rem 1.5rem', 
              backgroundColor: '#dc3545', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '0.95rem'
            }}
          >
            Logout
          </motion.button>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Status Card */}
          <motion.div 
            variants={summaryVariants}
            style={{
              backgroundColor: 'white',
              padding: '1.5rem',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              marginBottom: '2rem',
              border: '1px solid rgba(0,0,0,0.05)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: healthStatus.includes('✓') ? '#28a745' : '#dc3545'
              }} />
              <p style={{ margin: 0, fontSize: '1rem', color: '#495057' }}>
                Backend Status: <strong style={{ color: '#1a202c' }}>{healthStatus}</strong>
              </p>
            </div>
          </motion.div>

          <AnimatePresence>
            {user && (
              <motion.div
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                {/* User Info Card */}
                <motion.div 
                  variants={cardVariants}
                  initial="rest"
                  whileHover="hover"
                  style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    marginBottom: '2rem',
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}
                >
                  <h3 style={{ 
                    margin: '0 0 1rem 0', 
                    color: '#1a202c',
                    fontSize: '1.25rem',
                    fontWeight: '600'
                  }}>
                    Welcome back!
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <p style={{ margin: 0, fontSize: '1rem', color: '#495057' }}>
                      Email: <strong style={{ color: '#1a202c' }}>{user.email}</strong>
                    </p>
                    {user.account && (
                      <p style={{ margin: 0, fontSize: '1rem', color: '#495057' }}>
                        Account: <strong style={{ color: '#1a202c' }}>{user.account.name}</strong>
                      </p>
                    )}
                  </div>
                </motion.div>

                {/* Action Cards */}
                <motion.div 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                    gap: '1.5rem'
                  }}
                  variants={containerVariants}
                >
                  <motion.div
                    variants={itemVariants}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push('/dashboard/expenses')}
                    style={{
                      backgroundColor: 'white',
                      padding: '2rem',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                      cursor: 'pointer',
                      border: '1px solid rgba(0,0,0,0.05)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📊</div>
                    <h3 style={{ 
                      margin: '0 0 0.5rem 0', 
                      color: '#1a202c',
                      fontSize: '1.25rem',
                      fontWeight: '600'
                    }}>
                      View Expenses
                    </h3>
                    <p style={{ 
                      margin: 0, 
                      color: '#6c757d',
                      fontSize: '0.95rem',
                      lineHeight: '1.4'
                    }}>
                      Browse and manage your expense history with pagination and filters
                    </p>
                  </motion.div>

                  <motion.div
                    variants={itemVariants}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push('/dashboard/expenses/new')}
                    style={{
                      backgroundColor: 'white',
                      padding: '2rem',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                      cursor: 'pointer',
                      border: '1px solid rgba(0,0,0,0.05)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>➕</div>
                    <h3 style={{ 
                      margin: '0 0 0.5rem 0', 
                      color: '#1a202c',
                      fontSize: '1.25rem',
                      fontWeight: '600'
                    }}>
                      Add Expense
                    </h3>
                    <p style={{ 
                      margin: 0, 
                      color: '#6c757d',
                      fontSize: '0.95rem',
                      lineHeight: '1.4'
                    }}>
                      Quickly add new expenses with our streamlined form interface
                    </p>
                  </motion.div>

                  <motion.div
                    variants={itemVariants}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push('/dashboard/upload')}
                    style={{
                      backgroundColor: 'white',
                      padding: '2rem',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                      cursor: 'pointer',
                      border: '1px solid rgba(0,0,0,0.05)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📄</div>
                    <h3 style={{ 
                      margin: '0 0 0.5rem 0', 
                      color: '#1a202c',
                      fontSize: '1.25rem',
                      fontWeight: '600'
                    }}>
                      Upload Receipt
                    </h3>
                    <p style={{ 
                      margin: 0, 
                      color: '#6c757d',
                      fontSize: '0.95rem',
                      lineHeight: '1.4'
                    }}>
                      Scan receipts with OCR to automatically extract expense details
                    </p>
                  </motion.div>

                  <motion.div
                    variants={itemVariants}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push('/dashboard/receipts')}
                    style={{
                      backgroundColor: 'white',
                      padding: '2rem',
                      borderRadius: '12px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                      cursor: 'pointer',
                      border: '1px solid rgba(0,0,0,0.05)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🗂️</div>
                    <h3 style={{ 
                      margin: '0 0 0.5rem 0', 
                      color: '#1a202c',
                      fontSize: '1.25rem',
                      fontWeight: '600'
                    }}>
                      Manage Receipts
                    </h3>
                    <p style={{ 
                      margin: 0, 
                      color: '#6c757d',
                      fontSize: '0.95rem',
                      lineHeight: '1.4'
                    }}>
                      View, manage and delete your uploaded receipt images
                    </p>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </PageTransition>
  )
}

