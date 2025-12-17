'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { login, LoginData } from '@/services/auth'
import PageTransition from '@/components/PageTransition'
import { 
  containerVariants, 
  itemVariants, 
  buttonVariants, 
  fieldVariants 
} from '@/utils/animations'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<LoginData>({
    email: '',
    password: '',
  })
  const [error, setError] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(formData)
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageTransition>
      <div style={{ 
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem'
      }}>
        <motion.div 
          style={{ 
            width: '100%',
            maxWidth: '420px'
          }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Logo/Header */}
          <motion.div
            style={{ textAlign: 'center', marginBottom: '2rem' }}
            variants={itemVariants}
          >
            <h1 style={{ 
              fontSize: '2.5rem',
              fontWeight: '700',
              color: 'white',
              margin: '0 0 0.5rem 0',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              LedgerAI
            </h1>
            <p style={{ 
              color: 'rgba(255,255,255,0.9)',
              margin: 0,
              fontSize: '1.1rem'
            }}>
              Welcome back! Sign in to your account
            </p>
          </motion.div>

          {/* Login Form */}
          <motion.div
            variants={itemVariants}
            style={{
              backgroundColor: 'white',
              padding: '2.5rem',
              borderRadius: '16px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <motion.form 
              onSubmit={handleSubmit} 
              style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
              variants={containerVariants}
            >
              <motion.div variants={itemVariants}>
                <label 
                  htmlFor="email" 
                  style={{ 
                    display: 'block', 
                    marginBottom: '0.75rem',
                    fontWeight: '600',
                    color: '#1a202c',
                    fontSize: '0.95rem'
                  }}
                >
                  Email Address
                </label>
                <motion.input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, email: e.target.value })}
                  variants={fieldVariants}
                  initial="rest"
                  whileFocus="focus"
                  required
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    transition: 'all 0.2s ease',
                    outline: 'none'
                  }}
                  placeholder="Enter your email"
                />
              </motion.div>

              <motion.div variants={itemVariants}>
                <label 
                  htmlFor="password" 
                  style={{ 
                    display: 'block', 
                    marginBottom: '0.75rem',
                    fontWeight: '600',
                    color: '#1a202c',
                    fontSize: '0.95rem'
                  }}
                >
                  Password
                </label>
                <motion.input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, password: e.target.value })}
                  variants={fieldVariants}
                  initial="rest"
                  whileFocus="focus"
                  required
                  style={{ 
                    width: '100%', 
                    padding: '0.75rem',
                    border: '2px solid #e9ecef',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    transition: 'all 0.2s ease',
                    outline: 'none'
                  }}
                  placeholder="Enter your password"
                />
              </motion.div>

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

              <motion.button
                type="submit"
                disabled={loading}
                variants={buttonVariants}
                initial="rest"
                whileHover={!loading ? "hover" : "rest"}
                whileTap={!loading ? "tap" : "rest"}
                style={{ 
                  width: '100%',
                  padding: '1rem',
                  backgroundColor: loading ? '#e9ecef' : '#0070f3',
                  color: loading ? '#6c757d' : 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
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
                {loading ? 'Signing In...' : 'Sign In'}
              </motion.button>
            </motion.form>
          </motion.div>

          {/* Register Link */}
          <motion.div
            style={{ 
              textAlign: 'center',
              marginTop: '1.5rem'
            }}
            variants={itemVariants}
          >
            <p style={{ 
              color: 'rgba(255,255,255,0.9)',
              margin: 0,
              fontSize: '0.95rem'
            }}>
              Don't have an account?{' '}
              <motion.a 
                href="/register" 
                style={{ 
                  color: 'white',
                  textDecoration: 'none',
                  fontWeight: '600'
                }}
                whileHover={{ textDecoration: 'underline' }}
              >
                Create one here
              </motion.a>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </PageTransition>
  )
}
