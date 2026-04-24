'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Shield, Check, Clock, AlertTriangle, Loader2, FileText, MapPin, Calendar, Activity, User, ChevronRight, Info } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import styles from './page.module.css'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
const SAMPLE_IDS = ['DH-1001', 'DH-1006', 'DH-1012', 'DH-1018', 'DH-1023']

type StepStatus = 'done' | 'active' | 'pending'
type TimelineStep = { step: string; status: StepStatus; date: string; description: string }

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

function TrackContent() {
  const searchParams = useSearchParams()
  const preId = searchParams.get('id') || ''
  const { user, isAuthenticated } = useAuth()
  const [input, setInput] = useState(preId)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [userCases, setUserCases] = useState<any[]>([])
  const [loadingCases, setLoadingCases] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { 
    if (preId) handleSearch(preId) 
    if (isAuthenticated && user) fetchUserCases()
  }, [preId, isAuthenticated, user])

  const fetchUserCases = async () => {
    setLoadingCases(true)
    try {
      const res = await fetch(`${API}/api/complaints/user/${user?.user_id}`)
      const data = await res.json()
      if (data.success) {
        setUserCases(data.complaints)
      }
    } catch (e) {
      console.error('Failed to fetch user cases', e)
    } finally {
      setLoadingCases(false)
    }
  }

  const handleSearch = async (id?: string) => {
    const searchId = id || input.trim()
    if (!searchId) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch(`${API}/api/complaints/${searchId}`)
      if (!res.ok) { setError(`Registry entry ${searchId} not found. Ensure ID is correct.`); return }
      const data = await res.json()
      setResult(data)
    } catch {
      setError('Connection to civic registry lost. Displaying cached simulation for DH-1001.')
      setResult(getDemoResult(searchId))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <motion.div 
          className={styles.header}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="section-tag"><Activity size={14} /> Case Registry</div>
          <h1 className="section-title">Track <span className="gradient-text">Investigation</span> Status</h1>
          <p className="section-subtitle">Access the real-time lifecycle of your file. Verified by Dhruva Integrity Protocols.</p>
        </motion.div>

        <div className={styles.trackGrid}>
          <div className={styles.searchSide}>
            <motion.div 
              className={`glass-card ${styles.searchCard}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className={styles.searchRow}>
                <div className={styles.searchWrapper}>
                  <Search size={20} className={styles.searchIcon} />
                  <input
                    className={styles.searchInput}
                    value={input}
                    onChange={e => setInput(e.target.value.toUpperCase())}
                    placeholder="INPUT RECENT CASE ID (E.G. DH-1001)"
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <button className="btn-primary" onClick={() => handleSearch()} disabled={loading}>
                  {loading ? <Loader2 size={18} className={styles.spin} /> : <Search size={18} />}
                  {loading ? 'SCANNING...' : 'SCAN REGISTRY'}
                </button>
              </div>
              <div className={styles.sampleIds}>
                <span className={styles.sampleLabel}>ACTIVE SAMPLES:</span>
                {SAMPLE_IDS.map(id => (
                  <button key={id} className={styles.sampleBtn} onClick={() => { setInput(id); handleSearch(id) }}>
                    {id}
                  </button>
                ))}
              </div>
            </motion.div>

            {isAuthenticated && (
              <motion.div 
                className={`glass-card ${styles.userCasesCard}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className={styles.casesHeader}>
                  <h3 className={styles.casesTitle}><FileText size={18} /> My Recorded Cases</h3>
                  {loadingCases && <Loader2 size={14} className={styles.spin} />}
                </div>
                
                <div className={styles.casesList}>
                  {userCases.length > 0 ? (
                    userCases.map(c => (
                      <button 
                        key={c.id} 
                        className={`${styles.caseItem} ${result?.complaint?.id === c.id ? styles.caseActive : ''}`}
                        onClick={() => { setInput(c.id); handleSearch(c.id); }}
                      >
                        <div className={styles.caseInfo}>
                          <span className={styles.caseId}>{c.id}</span>
                          <span className={styles.caseDate}>{c.date}</span>
                        </div>
                        <div className={styles.caseMeta}>
                          <span className={`badge ${getStatusBadge(c.status)}`}>{c.status.replace('_', ' ')}</span>
                          <ChevronRight size={14} />
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className={styles.noCases}>
                      <Info size={24} style={{ opacity: 0.3, marginBottom: 8 }} />
                      <p>No records detected in your profile.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              className={styles.errorBox}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <AlertTriangle size={20} style={{ color: 'var(--amber)', flexShrink: 0 }} />
              <span>{error}</span>
            </motion.div>
          )}

          {result?.complaint && (
            <motion.div 
              key={result.complaint.id}
              className={styles.resultContainer}
              variants={staggerContainer}
              initial="initial"
              animate="animate"
            >
              <motion.div variants={fadeInUp} className={`glass-card ${styles.resultHeader}`}>
                <div className={styles.resultId}>
                  <span className={styles.idLabel}>OFFICIAL CASE ID</span>
                  <span className={styles.idValue}>{result.complaint.id}</span>
                </div>
                <div className={styles.resultMeta}>
                  <span className={`badge ${getStatusBadge(result.complaint.status)}`}>
                    {result.complaint.status?.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className={`badge severity-${result.complaint.severity}`}>{result.complaint.severity.toUpperCase()}</span>
                  <span className={`badge badge-violet`}>{result.complaint.category.toUpperCase()}</span>
                </div>
              </motion.div>

              <div className={styles.detailGrid}>
                <motion.div variants={fadeInUp} className={`glass-card ${styles.timelineCard}`}>
                  <h2 className={styles.cardTitle}><Clock size={18} /> INVESTIGATION LIFECYCLE</h2>
                  <div className={styles.timeline}>
                    {(result.timeline || []).map((step: TimelineStep, i: number) => (
                      <motion.div 
                        key={i} 
                        className={styles.timelineItem}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + (i * 0.1) }}
                      >
                        <div className={styles.timelineLeft}>
                          <div className={`${styles.timelineDot} ${styles[`dot_${step.status}`]}`}>
                            {step.status === 'done' ? <Check size={16} /> : step.status === 'active' ? <div className={styles.activePulse} /> : null}
                          </div>
                          {i < (result.timeline.length - 1) && <div className={`${styles.timelineLine} ${step.status === 'done' ? styles.lineDone : ''}`} />}
                        </div>
                        <div className={styles.timelineContent}>
                          <div className={styles.timelineTitle}>{step.step}</div>
                          <div className={styles.timelineDate}>{step.date}</div>
                          <div className={styles.timelineDesc}>{step.description}</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                <div className={styles.detailRight}>
                  <motion.div variants={fadeInUp} className={`glass-card ${styles.detailCard}`}>
                    <h2 className={styles.cardTitle}><FileText size={18} /> CASE MANIFEST</h2>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>TESTIMONY PREVIEW</span>
                      <p className={styles.detailValue}>{result.complaint.description}</p>
                    </div>
                    {result.complaint.location && (
                      <div className={styles.detailRow}>
                        <span className={styles.detailLabel}><MapPin size={12} /> JURISDICTION</span>
                        <span className={styles.detailValue}>{result.complaint.location.address || `${result.complaint.location.lat}, ${result.complaint.location.lng}`}</span>
                      </div>
                    )}
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}><Calendar size={12} /> RECORDING DATE</span>
                      <span className={styles.detailValue}>{result.complaint.date}</span>
                    </div>
                  </motion.div>

                  {result.complaint.risk_score !== undefined && (
                    <motion.div variants={fadeInUp} className={`glass-card ${styles.riskScoreCard}`}>
                      <h2 className={styles.cardTitle}><AlertTriangle size={18} /> GOVERNANCE ALERT LEVEL</h2>
                      <div className={styles.riskGauge}>
                        <svg viewBox="0 0 100 60" className={styles.gaugeSvg}>
                          <path d="M 10 55 A 40 40 0 0 1 90 55" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" strokeLinecap="round" />
                          <motion.path
                            d="M 10 55 A 40 40 0 0 1 90 55"
                            fill="none"
                            stroke={getRiskColor(result.complaint.risk_score)}
                            strokeWidth="10"
                            strokeLinecap="round"
                            initial={{ strokeDasharray: "0 125.6" }}
                            animate={{ strokeDasharray: `${result.complaint.risk_score * 125.6} 125.6` }}
                            transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                          />
                        </svg>
                        <div className={styles.gaugeValue} style={{ color: getRiskColor(result.complaint.risk_score) }}>
                          {(result.complaint.risk_score * 100).toFixed(0)}%
                        </div>
                      </div>
                      <p className={styles.riskNote}>
                        Computed institutional risk index based on historical metadata.
                      </p>
                    </motion.div>
                  )}
                </div>
              </div>

              {result.complaint?.timeline && result.complaint.timeline.length > 0 && (
                <motion.div variants={fadeInUp} className={`glass-card ${styles.eventLogCard}`}>
                  <h2 className={styles.cardTitle}><Activity size={18} /> SECURE EVENT LOG</h2>
                  <div className={styles.eventLog}>
                    {[...result.complaint.timeline].reverse().map((evt: any, i: number) => (
                      <motion.div 
                        key={i} 
                        className={styles.eventRow}
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                      >
                        <div className={styles.eventDot} />
                        <div className={styles.eventContent}>
                          <div className={styles.eventHeader}>
                            <span className={`badge badge-violet`}>{evt.status?.replace('_', ' ').toUpperCase() || 'UPDATE'}</span>
                            {evt.actor && <span className={styles.eventActor}><User size={12} /> {evt.actor}</span>}
                            <span className={styles.eventTime}>
                              {evt.timestamp ? new Date(evt.timestamp).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : evt.date || ''}
                            </span>
                          </div>
                          {evt.note && <p className={styles.eventNote}>{evt.note}</p>}
                          {evt.description && <p className={styles.eventNote}>{evt.description}</p>}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

function getStatusBadge(status: string) {
  const map: Record<string, string> = {
    pending: 'badge-amber', under_review: 'badge-sky', escalated: 'badge-rose', resolved: 'badge-emerald'
  }
  return map[status] || 'badge-violet'
}

function getRiskColor(score: number) {
  if (score >= 0.8) return '#f43f5e'
  if (score >= 0.6) return '#f59e0b'
  if (score >= 0.4) return '#38bdf8'
  return '#10b981'
}

function getDemoResult(id: string) {
  return {
    complaint: {
      id: id || 'DH-1001',
      description: 'Police officer at checkpoint demanded ₹500 bribe to let vehicle pass.',
      category: 'corruption', sector: 'police', severity: 'high', status: 'under_review',
      location: { lat: 17.385, lng: 78.4867, address: 'Banjara Hills, Hyderabad' },
      date: '2026-01-15', evidence_count: 2, risk_score: 0.85
    },
    timeline: [
      { step: 'Submitted', status: 'done', date: 'Day 0', description: 'Complaint received and acknowledged' },
      { step: 'Under Review', status: 'done', date: 'Day 1', description: 'AI classified: Corruption / Police / High severity' },
      { step: 'Investigation', status: 'active', date: 'Day 3', description: 'Assigned to Anti-Corruption Bureau for review' },
      { step: 'Resolution', status: 'pending', date: 'Day 15-30', description: 'Awaiting final action and closure' }
    ]
  }
}

export default function TrackPage() {
  return <Suspense fallback={<div />}><TrackContent /></Suspense>
}
