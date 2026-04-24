'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Book, Shield, FileText, Loader2, ChevronRight, AlertCircle, Info, RefreshCw } from 'lucide-react'
import styles from './page.module.css'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type LegalDoc = {
  text: string
  law: string
  section: string
  topic: string
  jurisdiction: string
  relevance?: number
}

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
}

const containerVars = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function KnowledgeBase() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<LegalDoc[]>([])
  const [loading, setLoading] = useState(false)
  const [ingesting, setIngesting] = useState(false)
  const [status, setStatus] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchStatus()
  }, [])

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API}/api/rag/status`)
      if (!res.ok) return // Ignore non-ok status in background poll
      const data = await res.json()
      if (data.success) {
        setStatus(data)
      }
    } catch {
      // Silently fail for polling; next fetch will try again
    }
  }

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${API}/api/rag/search?q=${encodeURIComponent(query)}&k=6`)
      const data = await res.json()
      if (data.success) {
        setResults(data.results)
      } else {
        setError(data.error || 'Intelligence query failed')
      }
    } catch (e) {
      setError('Connection to civic intelligence repository lost.')
    } finally {
      setLoading(false)
    }
  }

  const handleIngest = async () => {
    setIngesting(true)
    setError('')
    try {
      const res = await fetch(`${API}/api/rag/ingest`, { method: 'POST' })
      const data = await res.json()
      if (data.success) {
        fetchStatus()
      } else {
        setError(data.error || 'Repository sync failed')
      }
    } catch (e) {
      setError('Communication with indexing node failed.')
    } finally {
      setIngesting(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <motion.div 
          className={styles.header}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="section-tag"><Book size={14} /> Knowledge Repository</div>
          <h1 className="section-title">Civic <span className="gradient-text">Intelligence</span> Node</h1>
          <p className="section-subtitle">Navigate through verified Indian legal protocols, constitutional frameworks, and institutional guidelines archived in the Dhruva dataset.</p>
        </motion.div>

        <motion.div 
          className={styles.searchSection}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <div className={styles.searchWrapper}>
              <Search className={styles.searchIcon} size={24} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Query legal infrastructure (e.g. 'Procedural rights', 'Corruption protocols', 'FIR ethics')"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader2 size={20} className={styles.spin} /> : 'Scan Repository'}
            </button>
          </form>

          <div className={styles.statusRow}>
            {status && (
              <div className={styles.statusBadge}>
                <div className={styles.statusDot} />
                <span>{status.total_documents.toLocaleString()} Legal Vectors Indexed</span>
              </div>
            )}
            <button className={styles.ingestBtn} onClick={handleIngest} disabled={ingesting}>
              {ingesting ? <Loader2 size={16} className={styles.spin} /> : <RefreshCw size={16} />}
              {ingesting ? 'Synchronizing Node...' : 'Sync Repository'}
            </button>
          </div>
        </motion.div>

        {error && (
          <motion.div 
            className={styles.errorBox}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <AlertCircle size={20} />
            <span>{error}</span>
          </motion.div>
        )}

        <div className={styles.resultsGrid}>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                className={styles.loadingState}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="radar-ping" />
                <Loader2 size={48} className={styles.spin} style={{ color: 'var(--violet)' }} />
                <p>Decoding legal intelligence...</p>
              </motion.div>
            ) : results.length > 0 ? (
              <motion.div 
                key="results"
                variants={containerVars}
                initial="initial"
                animate="animate"
                className={styles.resultsGrid}
              >
                {results.map((res, i) => (
                  <motion.div 
                    key={i} 
                    variants={fadeInUp}
                    className={`glass-card ${styles.docCard}`}
                  >
                    <div className={styles.docHeader}>
                      <div className={styles.docLaw}>
                        <Shield size={16} />
                        <span>{res.law}</span>
                      </div>
                      {res.relevance && (
                        <div className={styles.relevance}>
                          {Math.round(res.relevance * 100)}% Integrity
                        </div>
                      )}
                    </div>
                    <h3 className={styles.docSection}>{res.section}</h3>
                    <div className={styles.docTopic}>Scope: {res.topic}</div>
                    <p className={styles.docText}>{res.text}</p>
                    <div className={styles.docFooter}>
                      <span className={styles.jurisdiction}>{res.jurisdiction}</span>
                      <button className={styles.viewMore}>
                        Access Full Protocol <ChevronRight size={16} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : !loading && query ? (
              <motion.div 
                key="empty"
                className={styles.emptyState}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Info size={48} style={{ color: 'var(--text-muted)' }} />
                <p>No valid matches detected for query profile.</p>
              </motion.div>
            ) : !query && (
              <motion.div 
                key="intro"
                className={styles.introStats}
                variants={containerVars}
                initial="initial"
                animate="animate"
              >
                <motion.div variants={fadeInUp} className={`glass-card ${styles.introCard}`}>
                  <div className={styles.introIcon}><FileText size={28} /></div>
                  <h3>Procedural Frameworks</h3>
                  <p>Comprehensive archives of CrPC and IPC protocols regarding FIR, Bail, and Civil Rights.</p>
                </motion.div>
                <motion.div variants={fadeInUp} className={`glass-card ${styles.introCard}`}>
                  <div className={styles.introIcon}><Shield size={28} /></div>
                  <h3>Constitutional Integrity</h3>
                  <p>Verified legal data on Fundamental Rights and Directive Principles of State Policy.</p>
                </motion.div>
                <motion.div variants={fadeInUp} className={`glass-card ${styles.introCard}`}>
                  <div className={styles.introIcon}><AlertCircle size={28} /></div>
                  <h3>Institutional Accountability</h3>
                  <p>Legal provisions governing administrative ethics and high-level anti-corruption laws.</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

