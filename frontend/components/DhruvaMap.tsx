'use client'
import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

type GeoPoint = {
  id: string
  lat: number
  lng: number
  category: string
  severity: string
  sector: string
  address: string
}

type Cluster = {
  cluster_id: number
  center: { lat: number; lng: number }
  size: number
  dominant_category: string
  risk_level: string
}

const SEV_COLORS: Record<string, string> = {
  critical: '#f43f5e', // rose-500
  high: '#fbbf24',     // amber-400
  medium: '#0ea5e9',   // sky-500
  low: '#10b981',      // emerald-500
}

const RISK_COLORS: Record<string, string> = {
  high: 'rgba(244,63,94,0.3)',
  medium: 'rgba(251,191,36,0.2)',
  low: 'rgba(14, 165, 233, 0.15)',
}

function RecenterMap() {
  const map = useMap()
  useEffect(() => { setTimeout(() => map.invalidateSize(), 200) }, [map])
  return null
}

export default function DhruvaMap({ points, clusters }: { points: GeoPoint[]; clusters: Cluster[] }) {
  return (
    <MapContainer
      center={[17.385, 78.4867]}
      zoom={11}
      style={{ height: '100%', width: '100%', background: '#030214' }}
      zoomControl
    >
      <RecenterMap />
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://carto.com">CARTO</a>'
      />

      {/* Cluster circles */}
      {clusters.map(c => (
        <CircleMarker
          key={`cluster-${c.cluster_id}`}
          center={[c.center.lat, c.center.lng]}
          radius={c.size * 10 + 24}
          pathOptions={{
            color: 'transparent',
            fillColor: RISK_COLORS[c.risk_level] || RISK_COLORS.medium,
            fillOpacity: 0.4,
          }}
        >
          <Popup>
            <div style={{ color: '#000', fontFamily: 'Outfit, sans-serif', fontSize: 14 }}>
              <strong style={{ display: 'block', marginBottom: '4px' }}>CITIZEN CLUSTER #{c.cluster_id}</strong>
              <div style={{ fontSize: '12px', color: '#444' }}>
                Complaints: <strong>{c.size}</strong><br />
                Primary Sector: <strong>{c.dominant_category.toUpperCase()}</strong><br />
                Alert Level: <strong style={{ color: SEV_COLORS[c.risk_level] || '#7c3aed' }}>{c.risk_level.toUpperCase()}</strong>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}

      {/* Individual complaint points */}
      {points.map(p => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={8}
          pathOptions={{
            color: SEV_COLORS[p.severity] || '#7c3aed',
            fillColor: SEV_COLORS[p.severity] || '#7c3aed',
            fillOpacity: 0.9,
            weight: 2,
          }}
        >
          <Popup>
            <div style={{ color: '#000', fontFamily: 'Outfit, sans-serif', fontSize: 13, minWidth: 180 }}>
              <strong style={{ color: '#7c3aed', fontSize: '15px', display: 'block', marginBottom: '6px' }}>{p.id}</strong>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span><strong>CATEGORY:</strong> {p.category.toUpperCase()}</span>
                <span><strong>AUTHORITY:</strong> {p.sector.toUpperCase()}</span>
                <span><strong>SEVERITY:</strong> <span style={{ color: SEV_COLORS[p.severity], fontWeight: 800 }}>{p.severity.toUpperCase()}</span></span>
                <span style={{ marginTop: '4px', borderTop: '1px solid #eee', paddingTop: '4px', fontSize: '11px', color: '#666' }}>
                  <strong>LOC:</strong> {p.address}
                </span>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}
