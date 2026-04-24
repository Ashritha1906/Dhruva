'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BarChart2, MapPin, AlertTriangle, TrendingUp, Shield, Loader2, 
  RefreshCw, Download, Network, Search, 
  Zap, ArrowUpRight, Activity, Clock, X
} from 'lucide-react'
import styles from './page.module.css'
import dynamic from 'next/dynamic'

// Dynamic import for Leaflet (SSR not supported)
const Map = dynamic(() => import('@/components/DhruvaMap'), { ssr: false, loading: () => <div className={styles.mapLoader}><Loader2 size={24} className={styles.spin} /></div> })
const Charts = dynamic(() => import('@/components/DashboardCharts'), { ssr: false })

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

type Tab = 'overview' | 'risk-radar' | 'knowledge-graph' | 'watchtower'

const fadeIn = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
}

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.08
    }
  }
}

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<any>(null)
  const [institutions, setInstitutions] = useState<any>(null)
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null)
  const [reportData, setReportData] = useState<any>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [analyticsRes, instRes, alertRes] = await Promise.all([
        fetch(`${API}/api/analytics/complaints`),
        fetch(`${API}/api/analytics/institutions`),
        fetch(`${API}/api/irn/alerts`)
      ])
      const a = await analyticsRes.json()
      const b = await instRes.json()
      const c = await alertRes.json()
      setAnalytics(a)
      setInstitutions(b)
      setAlerts(c.alerts && c.alerts.length > 0 ? c.alerts : getMockAlerts())
    } catch {
      setAnalytics(getMockAnalytics())
      setInstitutions(getMockInstitutions())
      setAlerts(getMockAlerts())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const viewReport = async (id: string) => {
    setSelectedReportId(id)
    try {
      const res = await fetch(`${API}/api/irn/reports/${id}`)
      const data = await res.json()
      if (data.success) {
        setReportData(data.report)
      } else {
        setReportData(getMockReport(id))
      }
    } catch {
      setReportData(getMockReport(id))
    }
  }

  const getRiskColor = (score: number) => {
    if (score >= 0.8) return 'var(--rose)'
    if (score >= 0.6) return 'var(--amber)'
    return 'var(--sky)'
  }

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Header with Justice Pulse Live */}
        <motion.header 
          className={styles.header}
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className={styles.headerTitle}>
            <div className="section-tag"><Activity size={12} /> Infrastructure Monitor</div>
            <h1>Governance Intelligence</h1>
            <p className={styles.headerDesc}>Macroscopic monitoring of systemic injustice and institutional accountability corridors.</p>
          </div>
          <div className={styles.headerActions}>
            <div className={styles.liveIndicator}>
              <span className={styles.pulseDot} /> LIVE SESSION
            </div>
            <button className="btn-secondary" onClick={fetchData} disabled={loading}>
              <RefreshCw size={14} className={loading ? styles.spin : ''} /> Sync
            </button>
            <button className="btn-primary">
              <Download size={14} /> Export Intelligence
            </button>
          </div>
        </motion.header>

        {/* Dashboard Tabs */}
        <motion.nav 
          className={styles.tabs}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <button className={`${styles.tab} ${activeTab === 'overview' ? styles.tabActive : ''}`} onClick={() => setActiveTab('overview')}>
            <BarChart2 size={16} /> Macroscopic Overview
          </button>
          <button className={`${styles.tab} ${activeTab === 'risk-radar' ? styles.tabActive : ''}`} onClick={() => setActiveTab('risk-radar')}>
            <AlertTriangle size={16} /> Risk Radar
          </button>
          <button className={`${styles.tab} ${activeTab === 'knowledge-graph' ? styles.tabActive : ''}`} onClick={() => setActiveTab('knowledge-graph')}>
            <Network size={16} /> Knowledge Graph
          </button>
          <button className={`${styles.tab} ${activeTab === 'watchtower' ? styles.tabActive : ''}`} onClick={() => setActiveTab('watchtower')}>
            <Shield size={16} /> Governance Watchtower
          </button>
        </motion.nav>

        {loading ? (
          <div className={styles.loadingState}>
            <Loader2 size={40} className={styles.spin} />
            <p style={{ marginTop: 16 }}>Gathering civic intelligence...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3 }}
              className={styles.content}
            >
              {activeTab === 'overview' && (
                <div className={styles.overviewGrid}>
                  {/* Stats row */}
                  <motion.div 
                    className={styles.statsRow}
                    variants={stagger}
                    initial="initial"
                    animate="animate"
                  >
                    {[
                      { label: 'Total Incidents', value: analytics?.total || 0, change: '+12%', trend: 'up', icon: AlertTriangle, color: 'rose' },
                      { label: 'Evidence Integrity', value: '98.4%', change: 'stable', trend: 'neutral', icon: Shield, color: 'emerald' },
                      { label: 'Resolution Rate', value: '74.2%', change: '-2.1%', trend: 'down', icon: Zap, color: 'amber' },
                      { label: 'Avg Credibility', value: '0.84', change: '+0.05', trend: 'up', icon: TrendingUp, color: 'violet' },
                    ].map(s => (
                      <motion.div key={s.label} variants={fadeIn} className={`glass-card ${styles.statCard}`}>
                        <div className={styles.statHeader}>
                          <div className={`${styles.statIcon} ${styles[`iconBg_${s.color}`]}`}><s.icon size={20} /></div>
                          <div className={`${styles.trend} ${styles[s.trend]}`}>{s.change}</div>
                        </div>
                        <div className={styles.statValue}>{s.value}</div>
                        <div className={styles.statLabel}>{s.label}</div>
                      </motion.div>
                    ))}
                  </motion.div>

                  {/* Map + Real-time Stream */}
                  <div className={styles.mainGrid}>
                    <motion.div 
                      className={`glass-card ${styles.mapContainer}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}><MapPin size={16} /> Institutional Hotspots</h2>
                        <div className={styles.mapLegend}>
                          <span className={styles.legendItem}><span style={{background:'var(--rose)'}}/> Critical</span>
                          <span className={styles.legendItem}><span style={{background:'var(--amber)'}}/> Warning</span>
                        </div>
                      </div>
                      <div className={styles.mapWrapper}>
                        <Map points={analytics?.geo_points || []} clusters={analytics?.clusters || []} />
                      </div>
                    </motion.div>

                    <motion.div 
                      className={`glass-card ${styles.streamCard}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}><Activity size={16} /> Incident Stream</h2>
                      </div>
                      <div className={styles.streamList}>
                        {[1, 2, 3, 4, 5].map(i => (
                          <div key={i} className={styles.streamItem}>
                            <div className={styles.streamMeta}>
                              <Clock size={10} /> {i * 2}m ago • <span className={styles.streamTag}>Corruption</span>
                            </div>
                            <div className={styles.streamDesc}>Alleged bribe solicitation reported at District Zonal Office.</div>
                            <div className={styles.streamFooter}>
                              <span className={styles.integrityBadge}><Shield size={10} /> Credibility: 0.92</span>
                              <ArrowUpRight size={14} className={styles.streamDetail} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </div>

                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ delay: 0.6 }}
                    className={styles.chartsRow}
                  >
                    <Charts analytics={analytics} />
                  </motion.div>
                </div>
              )}

              {activeTab === 'risk-radar' && (
                <div className={styles.riskRadarView}>
                  <div className={styles.riskGrid}>
                    <motion.div 
                      className={`glass-card ${styles.radarCard}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}>Institutional Risk Rankings</h2>
                      </div>
                      <div className={styles.riskList}>
                        {institutions?.institutions?.map((inst: any) => (
                          <div key={inst.id} className={styles.riskRow}>
                            <div className={styles.riskInfo}>
                              <div className={styles.riskName}>{inst.name}</div>
                              <div className={styles.riskSector}>{inst.type.toUpperCase()} • {inst.complaint_count} incidents</div>
                            </div>
                            <div className={styles.riskMetric}>
                              <div className={styles.riskBarContainer}>
                                <div className={styles.riskBarLabel}>Risk Index: {(inst.risk_score * 100).toFixed(0)}%</div>
                                <div className={styles.riskBar}>
                                  <motion.div 
                                    className={styles.riskFill} 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${inst.risk_score * 100}%` }}
                                    transition={{ duration: 1, delay: 0.2 }}
                                    style={{ background: getRiskColor(inst.risk_score) }} 
                                  />
                                </div>
                              </div>
                              <div className={styles.riskStatus} style={{ color: getRiskColor(inst.risk_score) }}>
                                {inst.risk_score > 0.8 ? 'CRITICAL' : 'WARNING'}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    <motion.div 
                      className={styles.radarVisualSection}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                       <div className={`glass-card ${styles.visualCard}`}>
                          <div className={styles.radarGraphic}>
                             <div className={styles.radarCircle}>
                                <div className={styles.radarSweep} />
                                <motion.div 
                                  className={styles.radarBlip} 
                                  style={{top:'30%', left:'65%'}} 
                                  animate={{ opacity: [0, 1, 0] }}
                                  transition={{ duration: 2, repeat: Infinity }}
                                />
                                <motion.div 
                                  className={styles.radarBlip} 
                                  style={{top:'75%', left:'25%'}} 
                                  animate={{ opacity: [0, 1, 0] }}
                                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                                />
                             </div>
                          </div>
                          <h3 className={styles.radarVisualTitle}>Systemic Correlation</h3>
                          <p className={styles.radarVisualDesc}>Dhruva detection algorithms have identified a corridor of rising corruption risk across 3 linked institutions within the last 48 hours.</p>
                       </div>
                    </motion.div>
                  </div>
                </div>
              )}

              {activeTab === 'knowledge-graph' && (
                <motion.div 
                  className={styles.graphView}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                   <div className={`glass-card ${styles.graphContainer}`}>
                      <div className={styles.cardHeader}>
                        <div className={styles.cardTitleWrapper}>
                          <h2 className={styles.cardTitle}><Network size={16} /> Civic Knowledge Graph</h2>
                          <p className={styles.cardSubtitle}>Direct neural correlation between individual testimonies and institutional infrastructure.</p>
                        </div>
                        <div className="badge badge-sky">ACTIVE CORRELATION ENGINE</div>
                      </div>
                      <div className={styles.graphWrapper}>
                        <svg className={styles.graphSvg} viewBox="0 0 800 400">
                          {/* Simulated Graph Links */}
                          {[...Array(30)].map((_, i) => {
                            const x1 = Math.random() * 800;
                            const y1 = Math.random() * 400;
                            const x2 = 400 + (Math.random() - 0.5) * 150;
                            const y2 = 200 + (Math.random() - 0.5) * 150;
                            return (
                              <motion.line 
                                key={`link-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} className={styles.link}
                                initial={{ opacity: 0 }} animate={{ opacity: 0.15 }} transition={{ delay: i * 0.05 }}
                              />
                            )
                          })}
                          {/* Simulated Nodes */}
                          {[...Array(30)].map((_, i) => (
                            <motion.circle 
                              key={`node-${i}`} cx={Math.random() * 800} cy={Math.random() * 400} r={3} className={styles.node}
                              animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 2 + Math.random() * 2, repeat: Infinity }}
                            />
                          ))}
                          {/* Major Institutional Nodes */}
                          {[
                            { x: 400, y: 200, label: 'POLICE' },
                            { x: 280, y: 150, label: 'HEALTH' },
                            { x: 520, y: 150, label: 'CUSTOMS' },
                            { x: 400, y: 300, label: 'FINANCE' },
                          ].map((node, i) => (
                            <g key={`main-${i}`}>
                              <motion.circle 
                                cx={node.x} cy={node.y} r={8} className={styles.nodeMain}
                                animate={{ r: [8, 12, 8] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
                              />
                              <text x={node.x} y={node.y + 25} textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="800" style={{ letterSpacing: '0.1em' }}>
                                {node.label}
                              </text>
                            </g>
                          ))}
                        </svg>
                        <div className={styles.graphPlaceholder} style={{ background: 'transparent' }}>
                          <p className={styles.graphSubnote}>MACROSCOPIC NEURAL MAPPING: 1,245 ACTIVE SPATIAL RELATIONSHIPS DETECTED</p>
                        </div>
                      </div>
                   </div>
                </motion.div>
              )}

              {activeTab === 'watchtower' && (
                <div className={styles.watchtowerView}>
                  <div className={styles.watchtowerGrid}>
                    <motion.div 
                      className={`glass-card ${styles.alertsPanel}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                    >
                      <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}><AlertTriangle size={16} /> Governance Alerts</h2>
                        <span className="badge badge-rose">{alerts.length} Active Triggers</span>
                      </div>
                      <div className={styles.alertsList}>
                        {alerts.map(alert => (
                          <motion.div 
                            key={alert.id} 
                            className={styles.alertCard}
                            whileHover={{ scale: 1.01 }}
                          >
                             <div className={styles.alertHeader}>
                                <div className={styles.alertMeta}>
                                  <span className={styles.alertId}>{alert.id}</span>
                                  <span className={styles.alertTime}>{new Date(alert.timestamp).toLocaleDateString()}</span>
                                </div>
                                <div className={styles.alertBadge} data-status={alert.risk_level}>{alert.risk_level}</div>
                             </div>
                             <h3 className={styles.alertTitle}>{alert.institution}</h3>
                             <p className={styles.alertDesc}>{alert.report_summary}</p>
                             <div className={styles.alertFooter}>
                                <div className={styles.notifiedList}>
                                  {alert.notified_bodies.map((b: string) => (
                                    <span key={b} className={styles.notifiedTag}>{b}</span>
                                  ))}
                                </div>
                                <button className={styles.viewReportBtn} onClick={() => viewReport(alert.id)}>
                                  Intelligence Report <ArrowUpRight size={14}/>
                                </button>
                             </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    <div className={styles.watchtowerSidebar}>
                      <motion.div 
                        className={`glass-card ${styles.timelineCard}`}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <div className={styles.cardHeader}>
                          <h2 className={styles.cardTitle}><Activity size={16} /> Escalation Pipeline</h2>
                        </div>
                        <div className={styles.pipelineSteps}>
                          {[
                            { label: 'Intake & Validation', status: 'complete' },
                            { label: 'Pattern Detection', status: 'complete' },
                            { label: 'Institutional Review', status: 'active' },
                            { label: 'Oversight Activation', status: 'pending' },
                            { label: 'Actionable Memo', status: 'pending' }
                          ].map((step, idx) => (
                            <div key={idx} className={`${styles.pipelineStep} ${styles[step.status]}`}>
                              <div className={styles.stepDot} />
                              <div className={styles.stepContent}>
                                <div className={styles.stepLabel}>{step.label}</div>
                                <div className={styles.stepStatusText}>{step.status.toUpperCase()}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className={styles.timelineFooter}>
                          <p>Dhruva IRN Protocol v2.4 Active</p>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {/* Report Modal */}
        <AnimatePresence>
          {selectedReportId && reportData && (
            <div className={styles.modalOverlay} onClick={() => setSelectedReportId(null)}>
              <motion.div 
                className={`glass-card ${styles.reportModal}`} 
                onClick={e => e.stopPropagation()}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
              >
                <div className={styles.modalHeader}>
                  <h2>Intelligence Report: {reportData.report_id}</h2>
                  <button className={styles.closeModal} onClick={() => setSelectedReportId(null)}><X size={24} /></button>
                </div>
                <div className={styles.modalBody}>
                  <div className={styles.reportRow}><strong>Subject</strong> {reportData.subject}</div>
                  <div className={styles.reportRow}><strong>Timestamp</strong> {new Date(reportData.generated_at).toLocaleString()}</div>
                  <div className={styles.reportRow}><strong>Protocol</strong> <span className={`badge badge-rose`}>{reportData.status}</span></div>
                  
                  <h3 className={styles.reportSectionTitle}>Metrics</h3>
                  <div className={styles.reportList}>
                    <div style={{ marginBottom: 4 }}>Risk Quotient: <strong>{(reportData.metadata.risk_index * 100).toFixed(0)}%</strong></div>
                    <div>Validation Integrity: <strong>{(reportData.metadata.evidence_integrity * 100).toFixed(0)}%</strong></div>
                  </div>
  
                  <h3 className={styles.reportSectionTitle}>Intelligence Findings</h3>
                  <ul className={styles.reportList}>
                    {reportData.findings.map((f: string, i: number) => <li key={i}>{f}</li>)}
                  </ul>
  
                  <h3 className={styles.reportSectionTitle}>Recommended Escalation</h3>
                  <ul className={styles.reportList}>
                    {reportData.recommendations.map((r: string, i: number) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
                <div className={styles.modalFooter}>
                  <button className="btn-secondary" onClick={() => setSelectedReportId(null)}>Close</button>
                  <button className="btn-primary"><Download size={14} /> Download Secure Intelligence PDF</button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  )
}

function getMockAnalytics() {
  return {
    total: 25,
    categories: { corruption: 10, negligence: 5, abuse: 4, fraud: 6 },
    sectors: { police: 7, healthcare: 5, transport: 3, municipality: 4, labour: 3, judiciary: 2, finance: 1 },
    severities: { critical: 3, high: 12, medium: 7, low: 3 },
    monthly_trend: { '2026-01': 12, '2026-02': 13 },
    geo_points: [
      { id: 'DH-1001', lat: 17.385, lng: 78.4867, category: 'corruption', severity: 'high', sector: 'police', address: 'Banjara Hills' },
      { id: 'DH-1002', lat: 17.4399, lng: 78.4983, category: 'negligence', severity: 'high', sector: 'healthcare', address: 'Secunderabad' },
    ],
    clusters: [],
    stats: { resolved: 6, pending: 9, escalated: 6, avg_risk_score: 0.68 }
  }
}

function getMockInstitutions() {
  return {
    institutions: [
      { id: 'INST-001', name: 'Hyderabad Central Police Station', type: 'police', risk_score: 0.89, complaint_count: 12 },
      { id: 'INST-010', name: 'Airport Customs Intelligence', type: 'customs', risk_score: 0.82, complaint_count: 5 },
      { id: 'INST-004', name: 'Osmania Government Hospital', type: 'healthcare', risk_score: 0.75, complaint_count: 9 },
      { id: 'INST-006', name: 'Zonal Labour Department', type: 'labour', risk_score: 0.71, complaint_count: 7 },
      { id: 'INST-002', name: 'GHMC Zone Office', type: 'municipality', risk_score: 0.62, complaint_count: 8 },
    ],
    high_risk_count: 3
  }
}

function getMockAlerts() {
  return [
    {
      id: "ALRT-20260313-1",
      timestamp: new Date().toISOString(),
      institution: "Hyderabad Central Police Station",
      risk_level: "CRITICAL",
      complaint_count: 14,
      status: "Escalated",
      notified_bodies: ["State Vigilance", "NGO Transparency"],
      report_summary: "Substantiated pattern of extortion involving land permit clearances and documentation delays."
    },
    {
      id: "ALRT-20260312-2",
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      institution: "Airport Customs Intelligence",
      risk_level: "HIGH",
      complaint_count: 8,
      status: "Escalated",
      notified_bodies: ["Central Oversight", "Anti-Corruption Bureau"],
      report_summary: "Statistical spike in baggage clearance bribery reports identified via macroscopic trend analysis."
    }
  ]
}

function getMockReport(id: string) {
  return {
    report_id: `REP-${id}`,
    generated_at: new Date().toISOString(),
    subject: `Civic Intelligence Intelligence Update: Targeted Institution Annex A`,
    metadata: {
        institution: "Targeted Institution Annex A",
        risk_index: 0.91,
        evidence_integrity: 0.96
    },
    findings: [
        "Dhruva Core identified multiple distinct corroborated testimonies of bribe solicitation.",
        "Algorithm detected high correlation (80%) in temporal reporting spikes during office hours.",
        "Substantiated digital evidence markers attached to 74% of analyzed data points."
    ],
    recommendations: [
        "Immediate macroscopic administrative audit of the specified institutional node.",
        "External vigilance protocol activation and oversight dispatch.",
        "Enforce whistleblower protection per Dhruva high-integrity protocols."
    ],
    status: "Escalated"
  }
}
