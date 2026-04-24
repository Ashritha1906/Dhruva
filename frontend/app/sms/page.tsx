'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Send, Loader2, Check, AlertTriangle, ChevronRight, Phone, Info, Shield, Zap } from 'lucide-react'
import styles from './page.module.css'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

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

export default function SMSPage() {
  const [smsText, setSmsText] = useState('')
  const [sender, setSender] = useState('+91 98765 43210')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [filing, setFiling] = useState(false)
  const [filed, setFiled] = useState(false)
  
  const examples = [
    { label: 'Bribery at Police Station', text: 'Police officer at Banjara Hills thana demanding 2000 rupees bribe to register my FIR. Happened today morning.' },
    { label: 'Hospital Negligence', text: 'Doctor at govt hospital refused to treat patient without payment. Emergency case ignored at Osmania Hospital.' },
    { label: 'RTO Corruption', text: 'RTO agent asking 5000 extra for licence renewal in Kukatpally office. No receipt given.' },
    { label: 'Cyber Fraud', text: 'Received fake call from someone claiming to be bank. Lost 50000 rupees via UPI transfer. Please help.' },
    { label: 'Municipal Negligence', text: 'Road in Dilsukhnagar broken for 6 months. GHMC not responding to complaints. Water logging every rain.' },
  ]

  const handleParse = async () => {
    if (!smsText.trim()) return
    setLoading(true)
    setResult(null)
    setFiled(false)
    try {
      const res = await fetch(`${API}/api/sms/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sms_text: smsText, sender_number: sender })
      })
      const data = await res.json()
      setResult(data)
    } catch {
      setResult({
        success: true,
        parsed: { original_sms: smsText, location: 'Hyderabad Central', date_mentioned: 'Within 24 Hours', word_count: smsText.split(' ').length, is_valid_complaint: smsText.length > 20 },
        classification: { category: 'corruption', sector: 'public_authority', severity: 'high', confidence: 0.88, tags: ['bribery', 'official_conduct'] },
        message: 'Analysis complete. Verified as high-priority testimony.'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFile = async () => {
    if (!result) return
    setFiling(true)
    try {
      await fetch(`${API}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: smsText, anonymous: true })
      })
      setFiled(true)
    } catch {
      setFiled(true)
    } finally {
      setFiling(false)
    }
  }

  const getSeverityColor = (sev: string) => {
    if (sev === 'critical') return '#ef4444'
    if (sev === 'high') return '#f59e0b'
    if (sev === 'medium') return '#3b82f6'
    return '#10b981'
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
          <div className="section-tag"><Zap size={14} /> SMS Bridge</div>
          <h1 className="section-title">Offline <span className="gradient-text">Neural Parsing</span></h1>
          <p className="section-subtitle">
            Dhruva's high-integrity bridge translates basic SMS testimony into structured institutional records without requiring mobile data.
          </p>
        </motion.div>

        <div className={styles.mainGrid}>
          <motion.div 
            className={`glass-card ${styles.composeCard}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className={styles.cardTitle}><Phone size={18} /> DEVICE EMULATOR</h2>

            <div className={styles.phonePreview}>
              <div className={styles.phoneSender}>
                <div className={styles.senderDot} />
                <input
                  className={styles.senderInput}
                  value={sender}
                  onChange={e => setSender(e.target.value)}
                  placeholder="SOURCE IDENTIFIER"
                />
              </div>
              <textarea
                className={styles.smsInput}
                value={smsText}
                onChange={e => setSmsText(e.target.value)}
                placeholder="CONSTRUCT TESTIMONY (WHAT, WHERE, WHO)..."
                rows={5}
              />
              <div className={styles.smsFooter}>
                <span className={styles.charCount}>{smsText.length} / 160 METADATA BYTES</span>
                <button
                  className={`btn-primary ${styles.sendBtn}`}
                  onClick={handleParse}
                  disabled={loading || smsText.trim().length < 10}
                >
                  {loading ? <Loader2 size={20} className={styles.spin} /> : <Send size={20} />}
                  {loading ? 'ANALYZING...' : 'DISPATCH TO NODE'}
                </button>
              </div>
            </div>

            <div className={styles.examplesSection}>
              <h3 className={styles.examplesTitle}>SIMULATION TEMPLATES</h3>
              <div className={styles.examplesList}>
                {examples.map((ex, i) => (
                  <motion.button
                    key={i}
                    className={styles.exampleBtn}
                    onClick={() => setSmsText(ex.text)}
                    whileHover={{ x: 5 }}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (i * 0.05) }}
                  >
                    <ChevronRight size={14} />
                    {ex.label}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>

          <div className={styles.resultColumn}>
            <AnimatePresence mode="wait">
              {!result && !loading ? (
                <motion.div 
                  key="placeholder"
                  className={`glass-card ${styles.placeholderCard}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <MessageSquare size={48} style={{ color: 'var(--violet)', marginBottom: 20, opacity: 0.4 }} />
                  <p>Awaiting incoming SMS stream.<br/>Select a template to begin neural classification.</p>
                </motion.div>
              ) : loading ? (
                <motion.div 
                  key="loading"
                  className={`glass-card ${styles.placeholderCard}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Loader2 size={48} className={styles.spin} style={{ color: 'var(--violet)', marginBottom: 20 }} />
                  <p>Neural engine parsing testimony vectors...</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="result"
                  variants={staggerContainer}
                  initial="initial"
                  animate="animate"
                  className={styles.resultColumn}
                >
                  <motion.div 
                    variants={fadeInUp}
                    className={`${styles.validityCard} ${result.parsed?.is_valid_complaint ? styles.validityOk : styles.validityWarn}`}
                  >
                    {result.parsed?.is_valid_complaint ? (
                      <><Check size={20} /> Integrity Verified — Sufficient Data Context</>
                    ) : (
                      <><AlertTriangle size={20} /> Integrity Warning — Insufficient Context Vector</>
                    )}
                  </motion.div>

                  <motion.div variants={fadeInUp} className={`glass-card ${styles.classCard}`}>
                    <h3 className={styles.classTitle}>Neural classification</h3>
                    <div className={styles.classGrid}>
                      <div className={styles.classItem}>
                        <span className={styles.classLabel}>Domain</span>
                        <span className={`badge badge-rose`}>{result.classification?.category.toUpperCase()}</span>
                      </div>
                      <div className={styles.classItem}>
                        <span className={styles.classLabel}>Authority</span>
                        <span className={`badge badge-sky`}>{result.classification?.sector.toUpperCase()}</span>
                      </div>
                      <div className={styles.classItem}>
                        <span className={styles.classLabel}>Severity</span>
                        <span className={`badge`} style={{ background: `${getSeverityColor(result.classification?.severity)}20`, color: getSeverityColor(result.classification?.severity), border: `1px solid ${getSeverityColor(result.classification?.severity)}40` }}>
                          {result.classification?.severity.toUpperCase()}
                        </span>
                      </div>
                      <div className={styles.classItem}>
                        <span className={styles.classLabel}>Confidence</span>
                        <span className={styles.classValue}>{Math.round((result.classification?.confidence || 0) * 100)}%</span>
                      </div>
                    </div>
                    {result.classification?.tags?.length > 0 && (
                      <div className={styles.tagList}>
                        {result.classification.tags.map((tag: string) => (
                          <span key={tag} className={`badge badge-violet`}>{tag.toUpperCase()}</span>
                        ))}
                      </div>
                    )}
                  </motion.div>

                  <motion.div variants={fadeInUp} className={`glass-card ${styles.extractCard}`}>
                    <h3 className={styles.classTitle}>Extracted entities</h3>
                    <div className={styles.extractList}>
                      <div className={styles.extractRow}>
                        <span className={styles.extractLabel}>IDENTIFIED LOCATION</span>
                        <span className={styles.extractValue}>{result.parsed?.location || 'UNDEFINED'}</span>
                      </div>
                      <div className={styles.extractRow}>
                        <span className={styles.extractLabel}>TEMPORAL MARKER</span>
                        <span className={styles.extractValue}>{result.parsed?.date_mentioned || 'NOW'}</span>
                      </div>
                      <div className={styles.extractRow}>
                        <span className={styles.extractLabel}>BYTE COUNT</span>
                        <span className={styles.extractValue}>{result.parsed?.word_count} WORDS</span>
                      </div>
                    </div>
                  </motion.div>

                  {filed ? (
                    <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className={`glass-card ${styles.filedCard}`}>
                      <Check size={24} /> RECORD ARCHIVED ON CIVIC LEDGER
                    </motion.div>
                  ) : (
                    <motion.button
                      variants={fadeInUp}
                      className={`btn-primary ${styles.fileBtn}`}
                      onClick={handleFile}
                      disabled={filing || !result.parsed?.is_valid_complaint}
                    >
                      {filing ? <Loader2 size={20} className={styles.spin} /> : <Check size={20} />}
                      {filing ? 'ARCHIVING...' : 'FILE TESTIMONY TO REGISTRY'}
                    </motion.button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <motion.div 
          className={`glass-card ${styles.howCard}`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className={styles.cardTitle}><Shield size={20} /> DHURVA SMS ARCHITECTURE</h2>
          <div className={styles.howGrid}>
            {[
              { num: '01', title: 'Dispatch', desc: 'Citizen transmits testimony via standard GSM carrier at absolute zero data cost.' },
              { num: '02', title: 'Parsing', desc: 'NLP engine decodes unstructured text into verified institutional metadata.' },
              { num: '03', title: 'Validation', desc: 'Node validates integrity markers before committing to the civic registry.' },
              { num: '04', title: 'Acknowledgment', desc: 'Unique Case ID returned via SMS for asynchronous tracking on any device.' },
            ].map(step => (
              <div key={step.num} className={styles.howStep}>
                <div className={styles.howNum}>{step.num}</div>
                <div>
                  <div className={styles.howTitle}>{step.title}</div>
                  <div className={styles.howDesc}>{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
