/**
 * Metrics Collection Service
 * 
 * Collects and aggregates performance metrics:
 * - Request rates
 * - Response times (average, P50, P95, P99)
 * - Error rates
 * - Throughput
 */

interface RequestMetric {
  timestamp: number
  duration: number
  status: 'success' | 'error'
  route: string
  method: string
}

interface AggregatedMetrics {
  requestRate: number // requests per minute
  errorRate: number // percentage
  responseTime: {
    average: number
    p50: number
    p95: number
    p99: number
  }
  throughput: number // requests per minute
  totalRequests: number
  totalErrors: number
  lastUpdated: number
}

class MetricsCollector {
  private metrics: RequestMetric[] = []
  private readonly maxMetrics = 10000 // Keep last 10k requests
  private readonly windowSize = 60000 // 1 minute window

  /**
   * Record a request metric
   */
  recordRequest(route: string, method: string, duration: number, status: 'success' | 'error'): void {
    const metric: RequestMetric = {
      timestamp: Date.now(),
      duration,
      status,
      route,
      method
    }

    this.metrics.push(metric)

    // Keep only recent metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift()
    }

    // Remove metrics older than 5 minutes
    const fiveMinutesAgo = Date.now() - 5 * 60000
    this.metrics = this.metrics.filter(m => m.timestamp > fiveMinutesAgo)
  }

  /**
   * Calculate percentiles from an array of numbers
   * 
   * Percentile meaning:
   * - P50: 50% of values are smaller than this (median)
   * - P95: 95% of values are smaller than this (most users experience this or better)
   * - P99: 99% of values are smaller than this (worst-case for most users)
   * 
   * Example: [100, 200, 300, 400, 500]
   * - P50 = 300 (50% are <= 300)
   * - P95 = 500 (95% are <= 500)
   * - P99 = 500 (99% are <= 500)
   * 
   * Calculation steps:
   * 1. Sort values in ascending order
   * 2. Calculate index: (percentile / 100) * array_length - 1
   * 3. Return value at that index
   */
  private calculatePercentile(values: number[], percentile: number): number {
    if (values.length === 0) return 0
    
    // Step 1: Sort values from smallest to largest
    // Example: [300, 100, 500] becomes [100, 300, 500]
    const sorted = [...values].sort((a, b) => a - b)
    
    // Step 2: Calculate the index for this percentile
    // Formula: index = (percentile / 100) * length - 1
    // Example for P95 with 10 values: (95/100) * 10 - 1 = 9.5 - 1 = 8.5, rounded up = 9
    const index = Math.ceil((percentile / 100) * sorted.length) - 1
    
    // Step 3: Return the value at that index (ensure index is not negative)
    // Example: sorted[9] = value at position 9
    return sorted[Math.max(0, index)]
  }

  /**
   * Get aggregated metrics for the last minute
   */
  getMetrics(): AggregatedMetrics {
    const now = Date.now()
    const oneMinuteAgo = now - this.windowSize

    // Filter metrics from last minute
    const recentMetrics = this.metrics.filter(m => m.timestamp > oneMinuteAgo)

    if (recentMetrics.length === 0) {
      return {
        requestRate: 0,
        errorRate: 0,
        responseTime: {
          average: 0,
          p50: 0,
          p95: 0,
          p99: 0
        },
        throughput: 0,
        totalRequests: 0,
        totalErrors: 0,
        lastUpdated: now
      }
    }

    // Calculate request rate (requests per minute)
    const requestRate = recentMetrics.length

    // Calculate error rate
    const errors = recentMetrics.filter(m => m.status === 'error').length
    const errorRate = (errors / recentMetrics.length) * 100

    // Calculate response time metrics
    const durations = recentMetrics.map(m => m.duration)
    const average = durations.reduce((sum, d) => sum + d, 0) / durations.length
    const p50 = this.calculatePercentile(durations, 50)
    const p95 = this.calculatePercentile(durations, 95)
    const p99 = this.calculatePercentile(durations, 99)

    return {
      requestRate,
      errorRate: Math.round(errorRate * 100) / 100, // Round to 2 decimals
      responseTime: {
        average: Math.round(average),
        p50: Math.round(p50),
        p95: Math.round(p95),
        p99: Math.round(p99)
      },
      throughput: requestRate,
      totalRequests: recentMetrics.length,
      totalErrors: errors,
      lastUpdated: now
    }
  }

  /**
   * Get metrics by route
   */
  getMetricsByRoute(route: string): AggregatedMetrics {
    const now = Date.now()
    const oneMinuteAgo = now - this.windowSize

    const recentMetrics = this.metrics.filter(
      m => m.timestamp > oneMinuteAgo && m.route === route
    )

    if (recentMetrics.length === 0) {
      return {
        requestRate: 0,
        errorRate: 0,
        responseTime: {
          average: 0,
          p50: 0,
          p95: 0,
          p99: 0
        },
        throughput: 0,
        totalRequests: 0,
        totalErrors: 0,
        lastUpdated: now
      }
    }

    const errors = recentMetrics.filter(m => m.status === 'error').length
    const errorRate = (errors / recentMetrics.length) * 100
    const durations = recentMetrics.map(m => m.duration)
    const average = durations.reduce((sum, d) => sum + d, 0) / durations.length
    const p50 = this.calculatePercentile(durations, 50)
    const p95 = this.calculatePercentile(durations, 95)
    const p99 = this.calculatePercentile(durations, 99)

    return {
      requestRate: recentMetrics.length,
      errorRate: Math.round(errorRate * 100) / 100,
      responseTime: {
        average: Math.round(average),
        p50: Math.round(p50),
        p95: Math.round(p95),
        p99: Math.round(p99)
      },
      throughput: recentMetrics.length,
      totalRequests: recentMetrics.length,
      totalErrors: errors,
      lastUpdated: now
    }
  }

  /**
   * Get all routes being tracked
   */
  getRoutes(): string[] {
    const now = Date.now()
    const oneMinuteAgo = now - this.windowSize
    const recentMetrics = this.metrics.filter(m => m.timestamp > oneMinuteAgo)
    const routes = new Set(recentMetrics.map(m => m.route))
    return Array.from(routes)
  }

  /**
   * Clear all metrics (useful for testing)
   */
  clear(): void {
    this.metrics = []
  }
}

// Singleton instance
export const metricsCollector = new MetricsCollector()

