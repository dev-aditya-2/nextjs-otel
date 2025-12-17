import { NextResponse } from 'next/server'
import { metricsCollector } from '@/lib/metrics'
import { healthMonitor } from '@/lib/health-monitor'
import { businessMetricsCollector } from '@/lib/business-metrics'

/**
 * Metrics API Endpoint
 * 
 * Returns real-time performance metrics:
 * - Request rates
 * - Response times (average, P50, P95, P99)
 * - Error rates
 * - Throughput
 * - System health
 */

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const route = searchParams.get('route')

  if (route) {
    // Get metrics for specific route
    const metrics = metricsCollector.getMetricsByRoute(route)
    return NextResponse.json({
      route,
      ...metrics
    })
  }

  // Get overall metrics
  const metrics = metricsCollector.getMetrics()
  const routes = metricsCollector.getRoutes()

  // Update health status based on metrics
  healthMonitor.updateServiceHealth(
    'checkout-service',
    metrics.responseTime.average,
    metrics.errorRate,
    metrics.errorRate > 10 ? 'down' : metrics.errorRate > 5 ? 'degraded' : 'healthy'
  )

  // Get system health
  const systemHealth = healthMonitor.getSystemHealth()
  const systemUptime = healthMonitor.getSystemUptime()

  // Get business metrics
  const businessMetrics = businessMetricsCollector.getMetricsPerMinute()
  const conversionRate = businessMetricsCollector.getConversionRate()

  return NextResponse.json({
    overall: metrics,
    health: {
      ...systemHealth,
      uptime: healthMonitor.formatUptime(systemUptime),
      uptimeSeconds: systemUptime
    },
    business: {
      ...businessMetrics,
      conversionRate
    },
    routes: routes.map(r => ({
      route: r,
      metrics: metricsCollector.getMetricsByRoute(r)
    }))
  })
}

