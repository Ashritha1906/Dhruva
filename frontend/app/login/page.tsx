'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Mail, Phone, Lock, User, Loader2, 
  ArrowRight, Shield, AlertCircle, Check 
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import styles from './page.module.css'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type AuthMode = 'login' | 'register'
type Method = 'email' | 'phone'

export default function LoginPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [mode, setMode] = useState<AuthMode>('login')
  const [method, setMethod] = useState<Method>('email')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form states
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register'
    
    try {
      const res = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          password,
          auth_type: method
        })
      })

      const data = await res.json()

      if (data.success) {
        if (mode === 'login') {
          login(data.user, data.token)
          setSuccess('Access granted. Initializing session...')
          setTimeout(() => router.push('/dashboard'), 1500)
        } else {
          setSuccess('Dhruva profile created. Proceeding to login...')
          setTimeout(() => {
            setMode('login')
            setSuccess('')
            setLoading(false)
          }, 2000)
        }
      } else {
        setError(data.detail || data.message || 'Identity verification failed')
        setLoading(false)
      }
    } catch (err) {
      setError('Communication with Dhruva node failed. Ensure backend is operational.')
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <motion.div 
        className={`glass-card ${styles.loginCard}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className={styles.iconContainer}>
          <Shield size={40} color="var(--violet)" style={{ marginBottom: 16 }} />
        </div>
        <h1 className={styles.title}>
          {mode === 'login' ? 'Dhruva Identity' : 'Secure Enrollment'}
        </h1>
        <p className={styles.subtitle}>
          {mode === 'login' 
            ? 'Access your macroscopic governance oversight records.' 
            : 'Join the next generation of institutional accountability.'}
        </p>

        <div className={styles.authTabs}>
          <button 
            className={`${styles.tab} ${method === 'email' ? styles.tabActive : ''}`}
            onClick={() => setMethod('email')}
          >
            Email Protocol
          </button>
          <button 
            className={`${styles.tab} ${method === 'phone' ? styles.tabActive : ''}`}
            onClick={() => setMethod('phone')}
          >
            Mobile Bridge
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.form 
            key={mode + method}
            className={styles.form}
            onSubmit={handleSubmit}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
          >
            {error && (
              <div className={styles.errorBox}>
                <AlertCircle size={16} /> {error}
              </div>
            )}
            
            {success && (
              <div className={`${styles.errorBox} ${styles.successBox}`} style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#6ee7b7' }}>
                <Check size={16} /> {success}
              </div>
            )}

            <div className={styles.inputGroup}>
              <label className={styles.label}>{method === 'email' ? 'EMAIL ADDRESS' : 'PHONE NUMBER'}</label>
              <div className={styles.inputWrapper}>
                {method === 'email' ? <Mail className={styles.inputIcon} size={18} /> : <Phone className={styles.inputIcon} size={18} />}
                <input 
                  type={method === 'email' ? 'email' : 'tel'}
                  className={styles.input}
                  placeholder={method === 'email' ? 'citizen@dhruva.gov.in' : '+91 99999 00000'}
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>PASSWORD</label>
              <div className={styles.inputWrapper}>
                <Lock className={styles.inputIcon} size={18} />
                <input 
                  type="password"
                  className={styles.input}
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={loading}>
              {loading ? <Loader2 size={18} className={styles.spin} /> : mode === 'login' ? 'VERIFY IDENTITY' : 'INITIATE ENROLLMENT'}
              {!loading && <ArrowRight size={18} style={{ marginLeft: 8 }} />}
            </button>
          </motion.form>
        </AnimatePresence>

        <div className={styles.switchAuth}>
          {mode === 'login' ? 'New resident?' : 'Already enrolled?'}
          <button 
            className={styles.switchBtn}
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setError('')
              setSuccess('')
            }}
          >
            {mode === 'login' ? 'Create Secure Profile' : 'Access Records'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
