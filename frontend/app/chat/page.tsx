'use client'
import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MessageCircle, Send, Shield, BookOpen, AlertTriangle, Users, Globe, 
  Zap, ChevronDown, Copy, ThumbsUp, FileText, Info, Mic, MicOff, X
} from 'lucide-react'
import styles from './page.module.css'

const DOMAINS = [
  { key: 'criminal', label: 'Criminal Law', icon: AlertTriangle, color: 'rose' },
  { key: 'consumer', label: 'Consumer Rights', icon: Users, color: 'sky' },
  { key: 'labour', label: 'Labour Law', icon: BookOpen, color: 'amber' },
  { key: 'cyber', label: 'Cybercrime', icon: Globe, color: 'violet' },
  { key: 'rights', label: 'Fundamental Rights', icon: Shield, color: 'emerald' },
]

const QUICK_PROMPTS = [
  'Can police refuse to register an FIR?',
  'How do I file a consumer complaint?',
  'What are my rights if I am arrested?',
  'How to report a bribery demand?',
  'What is the minimum wage?',
]

type Message = {
  role: 'user' | 'assistant'
  content: string
  citations?: string[]
  domain?: string
  confidence?: number
  complaint_draft?: string | null
  timestamp: string
  language?: string
}

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const fadeInUp = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null)
  const [expandedDraft, setExpandedDraft] = useState<number | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: "Hello! I am **Dhruva Legal Copilot** — your AI-powered legal assistant grounded in Indian law.\n\nI can help you:\n• Understand your legal rights\n• Guide you through complaint procedures\n• Explain applicable laws with citations\n• Draft formal complaint letters\n\nWhat legal issue can I help you with today?",
        citations: [],
        domain: 'General',
        confidence: 1.0,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ])
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim()
    if (!msg || loading) return

    const userMsg: Message = { 
      role: 'user', 
      content: msg, 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${API}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, domain: selectedDomain })
      })
      const data = await res.json()
      const aiMsg: Message = {
        role: 'assistant',
        content: data.response,
        citations: data.citations || [],
        domain: data.domain,
        confidence: data.confidence,
        complaint_draft: data.complaint_draft,
        language: data.detected_language,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setMessages(prev => [...prev, aiMsg])
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ Unable to connect to the AI service. The Dhruva intelligence engine is temporarily unreachable.',
        citations: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  const handleVoiceToggle = () => {
    if (isListening) {
      setIsListening(false)
    } else {
      setIsListening(true)
      // High-fidelity simulation for demo
      setTimeout(() => {
        setInput("How do I report a bribery case against a public official?")
        setIsListening(false)
      }, 2000)
    }
  }

  const formatContent = (text: string) => {
    return text
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/^• /gm, '&bull; ')
      .replace(/^\d+\. /gm, (m) => `<span style="color:var(--violet);font-weight:700">${m}</span>`)
      .split('\n').join('<br/>')
  }

  return (
    <div className={styles.page}>
      <motion.div 
        className={styles.sidebar}
        initial={{ x: -250, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={styles.sidebarSection}>
          <h3 className={styles.sidebarTitle}><Zap size={14} /> Knowledge Domain</h3>
          <div className={styles.domainList}>
            <button
              className={`${styles.domainBtn} ${selectedDomain === null ? styles.domainActive : ''}`}
              onClick={() => setSelectedDomain(null)}
            >
              <Shield size={16} /> All Infrastructure
            </button>
            {DOMAINS.map(d => (
              <button
                key={d.key}
                className={`${styles.domainBtn} ${selectedDomain === d.key ? styles.domainActive : ''} ${styles[`domain_${d.color}`]}`}
                onClick={() => setSelectedDomain(d.key)}
              >
                <d.icon size={16} /> {d.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <h3 className={styles.sidebarTitle}><MessageCircle size={14} /> Intelligence Queries</h3>
          <div className={styles.promptList}>
            {QUICK_PROMPTS.map((p, idx) => (
              <motion.button 
                key={p} 
                className={styles.promptBtn} 
                onClick={() => sendMessage(p)}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 * idx }}
              >
                {p}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>

      <div className={styles.chatContainer}>
        {/* Chat header */}
        <div className={styles.chatHeader}>
          <div className={styles.chatHeaderLeft}>
            <motion.div 
              className={styles.aiAvatar}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Shield size={20} />
            </motion.div>
            <div>
              <div className={styles.aiName}>Dhruva Legal Copilot</div>
              <div className={styles.aiStatus}><span className={styles.onlineDot} />Protocol v2.1 • RAG Knowledge Node</div>
            </div>
          </div>
          {selectedDomain && (
            <div className={`badge badge-violet`}>
              {DOMAINS.find(d => d.key === selectedDomain)?.label.toUpperCase()}
            </div>
          )}
        </div>

        {/* Messages */}
        <div className={styles.messages}>
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div 
                key={i} 
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                className={`${styles.messageRow} ${msg.role === 'user' ? styles.userRow : styles.aiRow}`}
              >
                {msg.role === 'assistant' && (
                  <div className={styles.msgAvatar}><Shield size={16} /></div>
                )}
                <div className={`${styles.bubble} ${msg.role === 'user' ? styles.userBubble : styles.aiBubble}`}>
                  <div
                    className={styles.msgContent}
                    dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
                  />

                  {/* Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className={styles.citations}>
                      <span className={styles.citLabel}><BookOpen size={12} /> Citations:</span>
                      {msg.citations.map((c, j) => (
                        <span key={j} className={`badge badge-violet`}>{c}</span>
                      ))}
                    </div>
                  )}

                  {/* Confidence */}
                  {msg.role === 'assistant' && (msg.confidence || msg.language || msg.domain) && (
                    <div className={styles.msgMeta}>
                      {msg.confidence && <span className={styles.confLabel}>Confidence: {Math.round(msg.confidence * 100)}%</span>}
                      {msg.language && <span className={`badge badge-emerald`}><Globe size={10} style={{ marginRight: 4 }} /> {msg.language.toUpperCase()}</span>}
                      {msg.domain && <span className={`badge badge-sky`}>{msg.domain.toUpperCase()}</span>}
                    </div>
                  )}

                  {/* Complaint draft */}
                  {msg.complaint_draft && (
                    <div className={styles.draftBox}>
                      <button
                        className={styles.draftToggle}
                        onClick={() => setExpandedDraft(expandedDraft === i ? null : i)}
                      >
                        <FileText size={14} />
                        Automated Draft Generated
                        <ChevronDown size={14} style={{ marginLeft:'auto', transform: expandedDraft === i ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                      </button>
                      <AnimatePresence>
                        {expandedDraft === i && (
                          <motion.pre 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className={styles.draftContent}
                          >
                            {msg.complaint_draft}
                          </motion.pre>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Actions */}
                  {msg.role === 'assistant' && (
                    <div className={styles.msgActions}>
                      <button className={styles.msgAction} onClick={() => navigator.clipboard.writeText(msg.content)}>
                        <Copy size={13} /> Copy Content
                      </button>
                      <button className={styles.msgAction}><ThumbsUp size={13} /> Highly Informative</button>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`${styles.messageRow} ${styles.aiRow}`}
            >
              <div className={styles.msgAvatar}><Shield size={16} /></div>
              <div className={`${styles.bubble} ${styles.aiBubble}`}>
                <div className="typing-dots"><span/><span/><span/></div>
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className={styles.inputArea}>
          <div className={styles.disclaimer}>
            <Info size={14} />
            <span>AI responses are grounded in Indian law but do not constitute formal legal representation.</span>
          </div>
          <div className={styles.inputWrapper}>
            <button 
              className={`${styles.voiceBtn} ${isListening ? styles.voiceActive : ''}`}
              onClick={handleVoiceToggle}
            >
              {isListening ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
            <textarea
              ref={inputRef}
              className={styles.chatInput}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? "Listening to query..." : "Ask Dhruva for legal guidance..."}
            />
            <button
              className={`${styles.sendBtn} ${loading || !input.trim() ? styles.sendDisabled : ''}`}
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
