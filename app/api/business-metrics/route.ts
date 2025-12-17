import { NextResponse } from 'next/server'
import { businessMetricsCollector } from '@/lib/business-metrics'

/**
 * Business Metrics API Endpoint
 * 
 * Returns business-specific metrics:
 * - Orders per minute/hour
 * - Revenue tracking
 * - User activity
 * - Conversion rates
 */

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const period = searchParams.get('period') || 'minute' // 'minute' or 'hour'

  if (period === 'hour') {
    const metrics = businessMetricsCollector.getMetricsPerHour()
    return NextResponse.json({
      period: 'hour',
      ...metrics
    })
  }

  // Default: per minute
  const metrics = businessMetricsCollector.getMetricsPerMinute()
  const conversionRate = businessMetricsCollector.getConversionRate()

  return NextResponse.json({
    period: 'minute',
    ...metrics,
    conversionRate
  })
}

