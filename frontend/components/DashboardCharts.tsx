'use client'
import { useEffect, useRef } from 'react'
import { Chart, registerables } from 'chart.js'
import styles from './DashboardCharts.module.css'

Chart.register(...registerables)

export default function DashboardCharts({ analytics }: { analytics: any }) {
  const catRef = useRef<HTMLCanvasElement>(null)
  const trendRef = useRef<HTMLCanvasElement>(null)
  const sevRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!analytics) return

    const charts: Chart<any, any, any>[] = []

    // Category doughnut
    if (catRef.current) {
      const c = new Chart(catRef.current, {
        type: 'doughnut',
        data: {
          labels: Object.keys(analytics.categories || {}),
          datasets: [{
            data: Object.values(analytics.categories || {}) as number[],
            backgroundColor: ['#8b5cf6', '#fbbf24', '#0ea5e9', '#f43f5e', '#10b981'],
            borderColor: '#0a091f',
            borderWidth: 4,
            hoverOffset: 12,
          }]
        },
        options: {
          cutout: '72%',
          plugins: {
            legend: {
              position: 'right',
              labels: { color: '#94a3b8', font: { family: 'Outfit', size: 12, weight: 600 }, padding: 16 }
            }
          },
          animation: { duration: 1000, easing: 'easeOutQuart' }
        }
      })
      charts.push(c)
    }

    // Monthly trend line
    if (trendRef.current && analytics.monthly_trend) {
      const months = Object.keys(analytics.monthly_trend).sort()
      const c = new Chart(trendRef.current, {
        type: 'line',
        data: {
          labels: months,
          datasets: [{
            label: 'Total Incidents',
            data: months.map(m => (analytics.monthly_trend as any)[m]) as number[],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#8b5cf6',
            pointBorderColor: '#0a091f',
            pointRadius: 4,
            pointHoverRadius: 6,
            borderWidth: 3,
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { labels: { color: '#94a3b8', font: { family: 'Outfit', weight: 600 } } } },
          scales: {
            x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#64748b', font: { family: 'Outfit' } } },
            y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#64748b', font: { family: 'Outfit' } }, beginAtZero: true }
          },
          animation: { duration: 1000, easing: 'easeOutQuart' }
        }
      })
      charts.push(c)
    }

    // Severity bar
    if (sevRef.current && analytics.severities) {
      const sevColors: Record<string, string> = { critical: '#f43f5e', high: '#fbbf24', medium: '#0ea5e9', low: '#10b981' }
      const sevs = analytics.severities as Record<string, number>
      const c = new Chart(sevRef.current, {
        type: 'bar',
        data: {
          labels: Object.keys(sevs).map(k => k.toUpperCase()),
          datasets: [{
            label: 'Complaints by Severity',
            data: Object.values(sevs) as number[],
            backgroundColor: Object.keys(sevs).map(k => sevColors[k] + '22'),
            borderColor: Object.keys(sevs).map(k => sevColors[k]),
            borderWidth: 2,
            borderRadius: 8,
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#64748b', font: { family: 'Outfit', size: 11, weight: 700 } } },
            y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#64748b', font: { family: 'Outfit' } }, beginAtZero: true }
          },
          animation: { duration: 1000, easing: 'easeOutQuart' }
        }
      })
      charts.push(c)
    }

    return () => charts.forEach(c => c.destroy())
  }, [analytics])

  if (!analytics) return null

  return (
    <div className={styles.chartsGrid}>
      <div className={`glass-card ${styles.chartCard}`}>
        <h3 className={styles.chartTitle}>Complaints by Category</h3>
        <div className={styles.chartWrap}><canvas ref={catRef} /></div>
      </div>
      <div className={`glass-card ${styles.chartCard}`}>
        <h3 className={styles.chartTitle}>Monthly Trend</h3>
        <div className={styles.chartWrap}><canvas ref={trendRef} /></div>
      </div>
      <div className={`glass-card ${styles.chartCard}`}>
        <h3 className={styles.chartTitle}>Severity Distribution</h3>
        <div className={styles.chartWrap}><canvas ref={sevRef} /></div>
      </div>
    </div>
  )
}
