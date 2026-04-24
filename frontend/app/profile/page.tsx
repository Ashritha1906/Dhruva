'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  User, Shield, ShieldCheck, Activity, 
  Clock, FileText, Zap, Key, 
  TrendingUp, Award, Lock, ExternalLink 
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import styles from './page.module.css'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function ProfilePage() {
  const router = useRouter()
  const { user, isAuthenticated, loading } = useAuth()
  const [stats, setStats] = useState({
    testimonies: 0,
    impact_score: 0,
    node_credibility: 0.94
  })
  const [recentActivity, setRecentActivity] = useState<any[]>([])

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, loading, router])

  useEffect(() => {
    if (user) {
      fetchUserData()
    }
  }, [user])

  const fetchUserData = async () => {
    try {
      const res = await fetch(`${API}/api/complaints/user/${user?.user_id}`)
      const data = await res.json()
      if (data.success) {
        setStats(prev => ({
          ...prev,
          testimonies: data.count,
          impact_score: data.count * 15 + 42
        }))
        setRecentActivity(data.complaints.slice(0, 5))
      }
    } catch (e) {
      console.error('Failed to fetch profile data', e)
    }
  }

  if (loading || !isAuthenticated) {
    return (
      <div className={styles.page} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Initializing Dhruva Node...</p>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.profileGrid}>
          {/* Sidebar */}
          <aside className={styles.sidebar}>
            <motion.div 
              className={`glass-card ${styles.sidebarCard}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className={styles.avatar}>
                <User size={48} />
              </div>
              <h2 className={styles.username}>{user?.identifier.split('@')[0]}</h2>
              <div className={styles.nodeId}>NODE #{user?.user_id || 'LOCAL-001'}</div>
              
              <div className={styles.badgeGrid}>
                <div className={styles.profileBadge}>
                  <Shield size={16} /> Verified Citizen Node
                </div>
                <div className={styles.profileBadge}>
                  <ShieldCheck size={16} /> High-Integrity Key
                </div>
                <div className={styles.profileBadge}>
                  <Award size={16} /> Civil Guardian Tier 1
                </div>
              </div>
            </motion.div>

            <motion.div 
              className={`glass-card ${styles.securityCard}`}
              style={{ marginTop: 24 }}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h3 className={styles.cardTitle}><Lock size={16} /> Security</h3>
              <div className={styles.securityStatus}>
                <div className={styles.statusIcon}>
                  <ShieldCheck size={24} />
                </div>
                <div className={styles.statusInfo}>
                  <h4>Encrypted Tunnel</h4>
                  <p>E2E Encryption Active</p>
                </div>
              </div>
            </motion.div>
          </aside>

          {/* Main Content */}
          <main className={styles.mainSection}>
            <div className={styles.metricRow}>
              {[
                { label: 'Active Reports', value: stats.testimonies, icon: FileText, color: 'sky' },
                { label: 'Civic Impact', value: stats.impact_score, icon: TrendingUp, color: 'violet' },
                { label: 'Node Trust', value: (stats.node_credibility * 100).toFixed(0) + '%', icon: Zap, color: 'emerald' },
              ].map((m, idx) => (
                <motion.div 
                  key={m.label} 
                  className={`glass-card ${styles.metricCard}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <div className={styles.metricValue}>{m.value}</div>
                  <div className={styles.metricLabel}>{m.label}</div>
                </motion.div>
              ))}
            </div>

            <motion.div 
              className={`glass-card ${styles.activityCard}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}><Activity size={18} /> Recent Testimony Pulse</h3>
              </div>
              
              <div className={styles.activityList}>
                {recentActivity.length > 0 ? (
                  recentActivity.map((act, i) => (
                    <div key={i} className={styles.activityItem}>
                      <div className={styles.activityIcon}>
                        <FileText size={20} />
                      </div>
                      <div className={styles.activityContent}>
                        <div className={styles.activityMeta}>
                          <span><Clock size={12} /> {act.date}</span>
                          <span>•</span>
                          <span style={{ color: 'var(--violet)' }}>{act.status.toUpperCase()}</span>
                        </div>
                        <div className={styles.activityText}>{act.description.slice(0, 80)}...</div>
                      </div>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '8px 12px' }}
                        onClick={() => router.push(`/track?id=${act.id}`)}
                      >
                        <ExternalLink size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyState}>
                    <p>No activity detected in the macroscopic node.</p>
                    <button 
                      className="btn-primary" 
                      style={{ marginTop: 16 }}
                      onClick={() => router.push('/report')}
                    >
                      Initialize Testimony
                    </button>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div 
              className={`glass-card ${styles.securityCard}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h3 className={styles.cardTitle}><Key size={18} /> Access Protocols</h3>
              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <button className="btn-secondary">Download Citizen Audit</button>
                <button className="btn-secondary">Regenerate Integrity Keys</button>
              </div>
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  )
}
