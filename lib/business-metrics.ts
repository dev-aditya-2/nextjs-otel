/**
 * Business Metrics Collection Service
 * 
 * Tracks business-specific metrics:
 * - Orders per minute/hour
 * - Revenue tracking
 * - User activity
 * - Conversion rates
 */

interface OrderMetric {
  timestamp: number
  orderId: string
  userId: number
  amount: number
  status: 'success' | 'failed'
}

interface BusinessMetrics {
  ordersPerMinute: number
  ordersPerHour: number
  revenuePerMinute: number
  revenuePerHour: number
  totalOrders: number
  totalRevenue: number
  successRate: number // percentage
  averageOrderValue: number
  activeUsers: number
  lastUpdated: number
}

class BusinessMetricsCollector {
  private orders: OrderMetric[] = []
  private readonly maxOrders = 10000 // Keep last 10k orders
  private readonly windowSize = 60000 // 1 minute window

  /**
   * Record an order
   */
  recordOrder(orderId: string, userId: number, amount: number, status: 'success' | 'failed'): void {
    const order: OrderMetric = {
      timestamp: Date.now(),
      orderId,
      userId,
      amount,
      status
    }

    this.orders.push(order)

    // Keep only recent orders
    if (this.orders.length > this.maxOrders) {
      this.orders.shift()
    }

    // Remove orders older than 1 hour
    const oneHourAgo = Date.now() - 60 * 60000
    this.orders = this.orders.filter(o => o.timestamp > oneHourAgo)
  }

  /**
   * Get business metrics for the last minute
   */
  getMetricsPerMinute(): BusinessMetrics {
    const now = Date.now()
    const oneMinuteAgo = now - this.windowSize

    const recentOrders = this.orders.filter(o => o.timestamp > oneMinuteAgo)
    const successfulOrders = recentOrders.filter(o => o.status === 'success')
    
    const ordersPerMinute = recentOrders.length
    const revenuePerMinute = successfulOrders.reduce((sum, o) => sum + o.amount, 0)
    const successRate = recentOrders.length > 0 
      ? (successfulOrders.length / recentOrders.length) * 100 
      : 0
    const averageOrderValue = successfulOrders.length > 0
      ? revenuePerMinute / successfulOrders.length
      : 0

    // Get unique users in last minute
    const uniqueUsers = new Set(recentOrders.map(o => o.userId))
    const activeUsers = uniqueUsers.size

    return {
      ordersPerMinute,
      ordersPerHour: ordersPerMinute * 60, // Projected
      revenuePerMinute,
      revenuePerHour: revenuePerMinute * 60, // Projected
      totalOrders: recentOrders.length,
      totalRevenue: revenuePerMinute,
      successRate: Math.round(successRate * 100) / 100,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      activeUsers,
      lastUpdated: now
    }
  }

  /**
   * Get business metrics for the last hour
   */
  getMetricsPerHour(): BusinessMetrics {
    const now = Date.now()
    const oneHourAgo = now - 60 * this.windowSize

    const recentOrders = this.orders.filter(o => o.timestamp > oneHourAgo)
    const successfulOrders = recentOrders.filter(o => o.status === 'success')
    
    const ordersPerHour = recentOrders.length
    const revenuePerHour = successfulOrders.reduce((sum, o) => sum + o.amount, 0)
    const ordersPerMinute = ordersPerHour / 60
    const revenuePerMinute = revenuePerHour / 60
    const successRate = recentOrders.length > 0 
      ? (successfulOrders.length / recentOrders.length) * 100 
      : 0
    const averageOrderValue = successfulOrders.length > 0
      ? revenuePerHour / successfulOrders.length
      : 0

    const uniqueUsers = new Set(recentOrders.map(o => o.userId))
    const activeUsers = uniqueUsers.size

    return {
      ordersPerMinute: Math.round(ordersPerMinute * 100) / 100,
      ordersPerHour,
      revenuePerMinute: Math.round(revenuePerMinute * 100) / 100,
      revenuePerHour,
      totalOrders: recentOrders.length,
      totalRevenue: revenuePerHour,
      successRate: Math.round(successRate * 100) / 100,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      activeUsers,
      lastUpdated: now
    }
  }

  /**
   * Get conversion rate (orders / unique users)
   */
  getConversionRate(): number {
    const now = Date.now()
    const oneHourAgo = now - 60 * this.windowSize
    const recentOrders = this.orders.filter(o => o.timestamp > oneHourAgo)
    const uniqueUsers = new Set(recentOrders.map(o => o.userId))
    
    if (uniqueUsers.size === 0) return 0
    
    // Conversion rate = orders per user
    return Math.round((recentOrders.length / uniqueUsers.size) * 100) / 100
  }

  /**
   * Clear all metrics (useful for testing)
   */
  clear(): void {
    this.orders = []
  }
}

// Singleton instance
export const businessMetricsCollector = new BusinessMetricsCollector()

