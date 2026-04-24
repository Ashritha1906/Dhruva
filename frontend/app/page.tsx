'use client'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Shield, MessageCircle, FileText, BarChart2, Search, ArrowRight, 
  AlertTriangle, Map, Zap, Users, TrendingUp, Lock, Globe, Network, 
  Activity, CheckCircle2 
} from 'lucide-react'
import styles from './page.module.css'

const stats = [
  { value: '2.4K+', label: 'Complaints Processed', color: 'violet' },
  { value: '98%', label: 'Queries Resolved', color: 'emerald' },
  { value: '847', label: 'Risk Alerts', color: 'rose' },
  { value: '15+', label: 'Languages', color: 'sky' },
]

const features = [
  {
    icon: MessageCircle,
    title: 'AI Legal Copilot',
    desc: 'Instant, citation-backed answers to legal questions under Indian law with our RAG chatbot.',
    color: 'violet',
    href: '/chat',
    badge: 'Live'
  },
  {
    icon: FileText,
    title: 'Report Incident',
    desc: 'Submit complaints about corruption or abuse. AI auto-routes reports to the right authority.',
    color: 'amber',
    href: '/report',
    badge: 'Secure'
  },
  {
    icon: BarChart2,
    title: 'Governance Analytics',
    desc: 'Live heatmaps and risk scores revealing systemic governance failures across regions.',
    color: 'emerald',
    href: '/dashboard',
    badge: 'Real-time'
  },
  {
    icon: Search,
    title: 'Track Your Case',
    desc: 'Real-time investigation timeline and evidence analysis for your submitted complaints.',
    color: 'sky',
    href: '/track',
    badge: 'Instant'
  },
]

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
}

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function Home() {
  return (
    <div className={styles.page}>
      <div className={styles.meshBg} />
      
      {/* Background orbs */}
      <div className={styles.orb1} />
      <div className={styles.orb2} />
      <div className={styles.orb3} />

      <div className="grain-overlay" />

      {/* Hero */}
      <section className={styles.hero}>
        <div className="container">
          <motion.div 
            className={styles.heroContent}
            initial="initial"
            animate="animate"
            variants={stagger}
          >
            <motion.div variants={fadeIn} className="section-tag">
              <Shield size={12} />
              Civic Intelligence Infrastructure
            </motion.div>

            <motion.h1 
              variants={fadeIn}
              className={styles.heroTitle}
            >
              Monitor Injustice.
              <br />
              <span className="gradient-text">Enable Justice.</span>
            </motion.h1>

            <motion.p 
              variants={fadeIn}
              className={styles.heroDesc}
            >
              Dhruva is a macroscopic intelligence layer designed to detect systemic corruption, 
              automate civic response, and bridge the trust gap between citizens and institutions.
            </motion.p>

            <motion.div variants={fadeIn} className={styles.heroActions}>
              <Link href="/report" className="btn-primary">
                <FileText size={18} />
                Submit Incident Report
                <ArrowRight size={16} />
              </Link>
              <Link href="/dashboard" className="btn-secondary">
                <Activity size={18} />
                Governance Dashboard
              </Link>
            </motion.div>
          </motion.div>

          {/* Justice Pulse - Live Indicators */}
          <motion.div 
            className={styles.justicePulse}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            <div className={styles.pulseHeader}>
              <div className={styles.pulseTitle}>
                <TrendingUp size={14} /> Justice Pulse — <span>Real-time Civic Health</span>
              </div>
              <div className={styles.pulseLive}><span /> Live Network</div>
            </div>
            <div className={styles.statsBar}>
              {stats.map((s) => (
                <div key={s.label} className={styles.statItem}>
                  <span className={`${styles.statValue} ${styles[`color_${s.color}`]}`}>{s.value}</span>
                  <span className={styles.statLabel}>{s.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Primary Features */}
      <section className={styles.section}>
        <div className="container">
          <motion.div 
            className={styles.sectionHeader}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.div variants={fadeIn} className="section-tag"><Zap size={12} />System Core</motion.div>
            <motion.h2 variants={fadeIn} className="section-title">Tools for <span className="gradient-text">Accountability</span></motion.h2>
          </motion.div>

          <motion.div 
            className={styles.featureGrid}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={stagger}
          >
            {features.map((f) => (
              <motion.div key={f.title} variants={fadeIn}>
                <Link href={f.href} className={`glass-card ${styles.featureCard}`}>
                  <div className={`${styles.featureIcon} ${styles[`iconBg_${f.color}`]}`}>
                    <f.icon size={26} />
                  </div>
                  <h3 className={styles.featureTitle}>{f.title}</h3>
                  <p className={styles.featureDesc}>{f.desc}</p>
                  <div className={styles.featureArrow}>
                    Explore Interface <ArrowRight size={16} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Infrastructure Layers */}
      <section className={`${styles.section} ${styles.altBg}`}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <div className="section-tag"><Network size={12} />Architecture</div>
            <h2 className="section-title">The <span className="gradient-text">Intelligence Pipeline</span></h2>
            <p className="section-subtitle">A multi-layered infrastructure designed for high-integrity governance monitoring.</p>
          </div>

          <div className={styles.layerGrid}>
            {[
              { id: '01', title: 'Citizen Interface', desc: 'Secure, low-friction reporting via Web, Mobile, and SMS.', icon: Users },
              { id: '02', title: 'Legal Engine', desc: 'AI Copilot providing plain-language legal guidance.', icon: Shield },
              { id: '03', title: 'Integrity Shield', desc: 'Evidence validation and tamper-proof logging.', icon: Lock },
              { id: '04', title: 'Risk Analytics', desc: 'Pattern detection and systemic failure mapping.', icon: BarChart2 },
              { id: '05', title: 'Action Layer', desc: 'Automated alerts and institutional escalation.', icon: Zap },
            ].map((l, idx) => (
              <motion.div 
                key={l.title} 
                className={`glass-card ${styles.layerCard}`}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className={styles.layerStep}>{l.id}</div>
                <h3 className={styles.layerTitle}>{l.title}</h3>
                <p className={styles.layerDesc}>{l.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Risk Intelligence */}
      <section className={styles.section}>
        <div className="container">
          <motion.div 
            className={`glass-card ${styles.riskSpotlight}`}
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className={styles.riskContent}>
              <div className="section-tag"><AlertTriangle size={12} />Risk Intelligence</div>
              <h2 className={styles.riskTitle}>Institutional <br /><span className="gradient-text">Risk Radar</span></h2>
              <p className={styles.riskDesc}>
                Our "Risk Radar" identifies institutional failures before they escalate. 
                By correlating patterns across the civic knowledge graph, we detect 
                systemic corruption in real-time.
              </p>
              <Link href="/dashboard" className="btn-secondary">View Risk Heatmap</Link>
            </div>
            <div className={styles.riskVisual}>
              <div className={styles.radarCircle}>
                <div className={styles.radarLine} />
                <motion.div 
                  className={styles.radarBlip} 
                  style={{ top: '35%', left: '65%' }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div 
                  className={styles.radarBlip} 
                  style={{ top: '75%', left: '25%' }}
                  animate={{ opacity: [0, 1, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className={styles.section}>
        <div className="container">
          <motion.div 
            className={styles.ctaBanner}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className={styles.ctaTitle}>Ready to enable <span className="gradient-text">Civic Trust?</span></h2>
            <p className={styles.ctaDesc}>
              Dhruva turns individual complaints into collective intelligence. 
              Join the network building a more transparent and just society.
            </p>
            <div className={styles.ctaActions}>
              <Link href="/report" className="btn-primary">Report an Incident</Link>
              <Link href="/chat" className="btn-secondary" style={{ background: 'rgba(255,255,255,0.1)' }}>Talk to AI Copilot</Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <div className={styles.footerIcon}><Shield size={24} /></div>
              <span>Dhruva</span>
            </div>
            <p className={styles.footerNote}>
              Dhruva is an AI-powered infrastructure for governance transparency and civic intelligence. 
              All reports are secured with high-integrity encryption protocols.
            </p>
            <div className={styles.footerLinks}>
              © 2026 Dhruva Intelligence Infrastructure
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
