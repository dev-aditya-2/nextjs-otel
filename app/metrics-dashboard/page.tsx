'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Metrics {
  overall: {
    requestRate: number
    errorRate: number
    responseTime: {
      average: number
      p50: number
      p95: number
      p99: number
    }
    throughput: number
    totalRequests: number
    totalErrors: number
    lastUpdated: number
  }
  health: {
    overall: 'healthy' | 'degraded' | 'down'
    services: Record<string, {
      status: 'healthy' | 'degraded' | 'down'
      uptime: number
      lastCheck: number
      responseTime: number
      errorRate: number
    }>
    uptime: string
    uptimeSeconds: number
    timestamp: number
  }
  routes: Array<{
    route: string
    metrics: {
      requestRate: number
      errorRate: number
      responseTime: {
        average: number
        p50: number
        p95: number
        p99: number
      }
    }
  }>
}

export default function MetricsDashboard() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/metrics')
      const data = await response.json()
      setMetrics(data)
    } catch (error) {
      console.error('Failed to fetch metrics:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMetrics()
    const interval = setInterval(fetchMetrics, 2000) // Update every 2 seconds
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="container">
        <h1>Metrics Dashboard</h1>
        <p>Loading metrics...</p>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="container">
        <h1>Metrics Dashboard</h1>
        <p>No metrics available. Make some requests to see metrics.</p>
        <Link href="/checkout-demo" className="button">Go to Checkout Demo</Link>
      </div>
    )
  }

  const { overall } = metrics

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return '#10b981'
      case 'degraded': return '#f59e0b'
      case 'down': return '#ef4444'
      default: return '#6b7280'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return '●'
      case 'degraded': return '⚠'
      case 'down': return '✕'
      default: return '○'
    }
  }

  return (
    <div className="container">
      <h1>Real-Time Metrics Dashboard</h1>
      
      <div style={{ marginBottom: '1rem', color: '#666', fontSize: '0.9rem' }}>
        Last updated: {new Date(overall.lastUpdated).toLocaleTimeString()} | Auto-refresh: 2s
      </div>

      {/* System Health Status */}
      {metrics.health && (
        <div className="card" style={{ 
          background: metrics.health.overall === 'healthy' ? '#d1fae5' : 
                      metrics.health.overall === 'degraded' ? '#fef3c7' : '#fee2e2',
          border: `2px solid ${getStatusColor(metrics.health.overall)}`
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem', color: getStatusColor(metrics.health.overall) }}>
                  {getStatusIcon(metrics.health.overall)}
                </span>
                System Status: <span style={{ textTransform: 'uppercase', color: getStatusColor(metrics.health.overall) }}>
                  {metrics.health.overall}
                </span>
              </h2>
              <p style={{ margin: '0.5rem 0 0 0', color: '#666' }}>
                Uptime: {metrics.health.uptime}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>Services</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                {Object.keys(metrics.health.services).length}
              </div>
            </div>
          </div>

          {/* Service Status Details */}
          {Object.entries(metrics.health.services).map(([serviceName, service]) => (
            <div key={serviceName} style={{ 
              marginTop: '1rem', 
              padding: '0.75rem', 
              background: 'white', 
              borderRadius: '6px',
              border: `1px solid ${getStatusColor(service.status)}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{serviceName}</strong>
                  <span style={{ 
                    marginLeft: '0.5rem', 
                    color: getStatusColor(service.status),
                    fontSize: '0.9rem'
                  }}>
                    {getStatusIcon(service.status)} {service.status.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  Uptime: {service.uptime.toFixed(1)}% | 
                  Avg: {service.responseTime}ms | 
                  Errors: {service.errorRate.toFixed(2)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card" style={{ background: '#f0f9ff', border: '2px solid #0ea5e9' }}>
        <h2>Overall Performance Metrics</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>Request Rate</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#0ea5e9' }}>
              {overall.requestRate}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>requests/min</div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>Error Rate</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: overall.errorRate > 5 ? '#ef4444' : '#10b981' }}>
              {overall.errorRate.toFixed(2)}%
            </div>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>of requests</div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>Total Requests</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#6366f1' }}>
              {overall.totalRequests}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>last minute</div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>Total Errors</h3>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: overall.totalErrors > 0 ? '#ef4444' : '#10b981' }}>
              {overall.totalErrors}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>last minute</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Response Time Percentiles</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.25rem' }}>Average</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{overall.responseTime.average}ms</div>
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.25rem' }}>P50 (Median)</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{overall.responseTime.p50}ms</div>
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.25rem' }}>P95</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: overall.responseTime.p95 > 1000 ? '#ef4444' : '#10b981' }}>
              {overall.responseTime.p95}ms
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.25rem' }}>P99</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: overall.responseTime.p99 > 2000 ? '#ef4444' : '#10b981' }}>
              {overall.responseTime.p99}ms
            </div>
          </div>
        </div>
        <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
          P95: 95% of requests are faster than this | P99: 99% of requests are faster than this
        </p>
      </div>

      {metrics.routes.length > 0 && (
        <div className="card">
          <h2>Metrics by Route</h2>
          {metrics.routes.map(({ route, metrics: routeMetrics }) => (
            <div key={route} style={{ marginTop: '1rem', padding: '1rem', background: '#f8f9fa', borderRadius: '8px' }}>
              <h3 style={{ margin: '0 0 0.5rem 0' }}>{route}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>Requests/min</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{routeMetrics.requestRate}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>Error Rate</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: routeMetrics.errorRate > 5 ? '#ef4444' : '#10b981' }}>
                    {routeMetrics.errorRate.toFixed(2)}%
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>Avg Response</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{routeMetrics.responseTime.average}ms</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#666' }}>P95</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{routeMetrics.responseTime.p95}ms</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
        <Link href="/checkout-demo" className="button">
          Test Checkout (Generate Metrics)
        </Link>
        <Link href="/" className="button" style={{ background: '#6b7280' }}>
          Back to Home
        </Link>
      </div>
    </div>
  )
}

