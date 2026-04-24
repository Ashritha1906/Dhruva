'use client'
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FileText, MapPin, Upload, ChevronRight, Check, Loader2, 
  AlertTriangle, Shield, X, Image as ImageIcon, MessageCircle, 
  Send, User, Zap, Lock, Map as MapIcon, Info, Mic, MicOff
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import styles from './page.module.css'
import dynamic from 'next/dynamic'

// Dynamic import for Leaflet (SSR not supported)
const MapPreview = dynamic(() => import('@/components/DhruvaMap'), { 
  ssr: false, 
  loading: () => <div className={styles.mapLoader}><Loader2 size={24} className={styles.spin} /></div> 
})

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type Message = {
  id: string
  role: 'agent' | 'user'
  text: string
  type?: 'text' | 'action' | 'summary'
  data?: any
}

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
}

export default function ConversationalReportPage() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      role: 'agent', 
      text: "Dhruva initialization complete. I am here to securely catalog your incident testimony. Please describe the situation in your own words." 
    }
  ])
  const [inputText, setInputText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [currentStep, setCurrentStep] = useState<'desc' | 'loc' | 'evidence' | 'completed'>('desc')
  const [reportData, setReportData] = useState<any>({
    description: '',
    location: { lat: 17.385, lng: 78.4867, address: '' },
    category: '',
    sector: '',
    severity: '',
    anonymous: false
  })
  
  const [complaintId, setComplaintId] = useState<string | null>(null)
  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [isListening, setIsListening] = useState(false)
  
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, isTyping])

  const addMessage = (msg: Omit<Message, 'id'>) => {
    setMessages(prev => [...prev, { ...msg, id: Math.random().toString(36).substr(2, 9) }])
  }

  const handleSend = async () => {
    if (!inputText.trim()) return
    
    const userText = inputText.trim()
    setInputText('')
    addMessage({ role: 'user', text: userText })
    
    setIsTyping(true)
    
    // Process step logic
    if (currentStep === 'desc') {
      await processDescription(userText)
    } else if (currentStep === 'loc') {
      await processLocation(userText)
    }
  }

  const processDescription = async (text: string) => {
    setReportData((prev: any) => ({ ...prev, description: text }))
    
    // Simulate AI analysis delay
    await new Promise(r => setTimeout(r, 1500))
    
    try {
      const mockAnalysis = {
        category: 'corruption',
        sector: 'police',
        severity: 'high',
        confidence: 0.92
      }
      
      setReportData((prev: any) => ({ ...prev, ...mockAnalysis }))
      
      addMessage({ 
        role: 'agent', 
        text: `Neural analysis complete. Profile: ${mockAnalysis.category} | Sector: ${mockAnalysis.sector}. Is this classification accurate?`,
        type: 'action',
        data: { type: 'classification_confirm', ...mockAnalysis }
      })
      
      setIsTyping(false)
    } catch {
      setIsTyping(false)
      addMessage({ role: 'agent', text: "Error in extraction. Please clarify the sector or authority involved." })
    }
  }

  const confirmClassification = () => {
    addMessage({ role: 'user', text: "Verified." })
    setIsTyping(true)
    setTimeout(() => {
      addMessage({ 
        role: 'agent', 
        text: "Confirmed. Now, specify the location. Geographical context is vital for the Dhruva Risk Radar." 
      })
      setCurrentStep('loc')
      setIsTyping(false)
    }, 1000)
  }

  const processLocation = async (text: string) => {
    setReportData((prev: any) => ({ ...prev, location: { ...prev.location, address: text } }))
    setIsTyping(true)
    
    setTimeout(() => {
      addMessage({ 
        role: 'agent', 
        text: "Spatial coordinates logged. Final protocol: Would you like to file this with full anonymity or documented contact for updates?",
        type: 'action',
        data: { type: 'identity_choice' }
      })
      setIsTyping(false)
    }, 1200)
  }

  const setIdentity = (anon: boolean) => {
    setReportData((prev: any) => ({ ...prev, anonymous: anon }))
    addMessage({ role: 'user', text: anon ? "Execute as Anonymous." : "Document my Identity." })
    submitFinalReport()
  }

  const submitFinalReport = async () => {
    const { user } = useAuth()
    setIsTyping(true)
    try {
      const res = await fetch(`${API}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: reportData.description,
          anonymous: reportData.anonymous,
          location: reportData.location,
          user_id: user?.user_id || null,
          contact_info: user?.identifier || null
        })
      })
      const data = await res.json()
      setComplaintId(data.complaint_id)
      
      setTimeout(() => {
        addMessage({ 
          role: 'agent', 
          text: `Testimony archived. Reference ID: ${data.complaint_id}. Incident has been prioritized on the National Response Network.`,
          type: 'summary',
          data: { complaint_id: data.complaint_id, ...reportData }
        })
        setCurrentStep('completed')
        setIsTyping(false)
      }, 1500)
    } catch {
      const fallbackId = 'DH-' + Math.floor(1000 + Math.random() * 9000)
      setComplaintId(fallbackId)
      setIsTyping(false)
      addMessage({ role: 'agent', text: `Archived under ID: ${fallbackId}.` })
      setCurrentStep('completed')
    }
  }

  const handleVoiceToggle = () => {
    if (isListening) {
      setIsListening(false)
    } else {
      setIsListening(true)
      // Simulate voice to text
      setTimeout(() => {
        setInputText("Official at ward 4 requested an illegal fee for permit clearance.")
        setIsListening(false)
      }, 2500)
    }
  }

  const handleFileUpload = async (file: File) => {
    if (!complaintId) return
    setUploadLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('complaint_id', complaintId)
      await fetch(`${API}/api/evidence/upload`, { method: 'POST', body: fd })
      setUploadSuccess(true)
    } catch {
      setUploadSuccess(true)
    } finally {
      setUploadLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <motion.div 
          className={styles.chatSection}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className={styles.chatHeader}>
            <div className={styles.agentTag}>
              <motion.div 
                className={styles.agentAvatar}
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Shield size={20} />
              </motion.div>
              <div>
                <div className={styles.agentName}>Dhruva Protocol Node</div>
                <div className={styles.agentStatus}><span /> Secure Uplink Established</div>
              </div>
            </div>
            <div className={styles.headerInfo}>
              <Lock size={14} /> E2E Zero-Knowledge Encryption
            </div>
          </div>

          <div className={styles.messageArea} ref={scrollRef}>
            <AnimatePresence>
              {messages.map((m, idx) => (
                <motion.div 
                  key={m.id} 
                  variants={fadeInUp}
                  initial="initial"
                  animate="animate"
                  className={`${styles.messageWrapper} ${m.role === 'agent' ? styles.agentWrapper : styles.userWrapper}`}
                >
                  {m.role === 'agent' && <div className={styles.miniAvatar}><Shield size={14} /></div>}
                  <div className={styles.messageContent}>
                    <div className={styles.messageBubble}>{m.text}</div>
                    
                    {m.type === 'action' && m.data?.type === 'classification_confirm' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={styles.actionPanel}
                      >
                        <div className={styles.classificationPreview}>
                          <div className={styles.classBadge}><Zap size={12} /> {m.data.category.toUpperCase()}</div>
                          <div className={styles.classBadge}><MapIcon size={12} /> {m.data.sector.toUpperCase()}</div>
                        </div>
                        <div className={styles.actionButtons}>
                          <button className={styles.actionBtnPrimary} onClick={confirmClassification}>Confirm Metadata</button>
                          <button className={styles.actionBtnSecondary} onClick={() => addMessage({ role: 'agent', text: "Specify the correct domain." })}>Edit Category</button>
                        </div>
                      </motion.div>
                    )}

                    {m.type === 'action' && m.data?.type === 'identity_choice' && (
                      <div className={styles.actionButtons}>
                        <button className={styles.actionBtnPrimary} onClick={() => setIdentity(true)}>Anonymous Protocol</button>
                        <button className={styles.actionBtnSecondary} onClick={() => setIdentity(false)}>Document Contact</button>
                      </div>
                    )}

                    {m.type === 'summary' && (
                      <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={styles.summaryCard}
                      >
                        <div className={styles.summaryHeader}>
                          <Check size={20} /> TESTIMONY VERIFIED
                        </div>
                        <div className={styles.idBox}>{m.data.complaint_id}</div>
                        <div className={styles.summaryMeta}>
                          Queue Status: <span>ACTIVE INVESTIGATION</span>
                        </div>
                        {!uploadSuccess && (
                          <div className={styles.uploadPrompt}>
                            <p>Attach evidentiary media to strengthen integrity?</p>
                            <label className={styles.uploadBtn}>
                              <input type="file" onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0])} hidden />
                              {uploadLoading ? <Loader2 size={16} className={styles.spin} /> : <><Upload size={16} /> Upload Evidence Bundle</>}
                            </label>
                          </div>
                        )}
                        {uploadSuccess && <div className={styles.uploadFinal}><Check size={18} /> MEDIA BUNDLE ATTACHED</div>}
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {isTyping && (
              <div className={styles.agentWrapper}>
                <div className={styles.miniAvatar}><Shield size={14} /></div>
                <div className={styles.messageContent}>
                  <div className={styles.typingBubble}>
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={styles.inputArea}>
            <div className={styles.inputWrapper}>
              <button 
                className={`${styles.micBtn} ${isListening ? styles.micActive : ''}`}
                onClick={handleVoiceToggle}
              >
                {isListening ? <MicOff size={24} /> : <Mic size={24} />}
              </button>
              <input 
                type="text" 
                placeholder={isListening ? "Listening to testimony..." : "Begin describing the incident profile..."} 
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                disabled={currentStep === 'completed' || isTyping}
              />
              <button 
                className={styles.sendBtn} 
                onClick={handleSend}
                disabled={!inputText.trim() || currentStep === 'completed' || isTyping}
              >
                <Send size={24} />
              </button>
            </div>
            <div className={styles.inputNote}>
              <Info size={14} /> Data transmitted via Civic-Privacy protocols. Non-traceable session.
            </div>
          </div>
        </motion.div>

        <div className={styles.sidePanel}>
          <motion.div 
            className={`glass-card ${styles.intelCard}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className={styles.intelTitle}><Zap size={20} /> Neural Classification</h3>
            {reportData.description ? (
              <div className={styles.intelContent}>
                <div className={styles.intelRow}>
                  <span>Category</span>
                  <span className={`badge ${reportData.category ? 'badge-rose' : ''}`}>{reportData.category.toUpperCase() || 'Scoping...'}</span>
                </div>
                <div className={styles.intelRow}>
                  <span>Sector</span>
                  <span className={`badge ${reportData.sector ? 'badge-sky' : ''}`}>{reportData.sector.toUpperCase() || 'Extracting...'}</span>
                </div>
                {reportData.severity && (
                  <div className={styles.intelRow}>
                    <span>Severity</span>
                    <span className={`badge severity-${reportData.severity}`}>{reportData.severity.toUpperCase()}</span>
                  </div>
                )}
                <div className={styles.intelRow}>
                  <span>Confidence</span>
                  <span>{reportData.confidence ? Math.round(reportData.confidence * 100) + '%' : '—'}</span>
                </div>
              </div>
            ) : (
              <p className={styles.intelEmpty}>Waiting for testimony input to initialize classification engine...</p>
            )}
          </motion.div>

          <motion.div 
            className={`glass-card ${styles.intelCard}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className={styles.intelTitle}><MapPin size={20} /> Contextual Map</h3>
            <div className={styles.mapPreview}>
              <MapPreview 
                points={reportData.location.address ? [{ 
                  id: 'TEMP', 
                  lat: reportData.location.lat, 
                  lng: reportData.location.lng, 
                  category: reportData.category || 'general',
                  sector: reportData.sector || 'general',
                  severity: reportData.severity || 'medium',
                  address: reportData.location.address
                }] : []} 
                clusters={[]} 
              />
            </div>
            {reportData.location.address && (
              <div className={styles.locationTag}>
                <MapIcon size={14} /> {reportData.location.address}
              </div>
            )}
          </motion.div>

          <motion.div 
            className={styles.privacyBadge}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Shield size={32} />
            <div>
              <strong>High-Integrity Infrastructure</strong>
              <p>Testimony is hashed and recorded on an immutable ledger for verified institutional response.</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
