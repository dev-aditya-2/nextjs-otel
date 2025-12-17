/**
 * Health Monitor Service
 * 
 * Monitors system health and service status:
 * - Service availability (up/down)
 * - Health checks
 * - Uptime tracking
 * - Service status indicators
 */

interface ServiceHealth {
  status: 'healthy' | 'degraded' | 'down'
  uptime: number // percentage
  lastCheck: number
  responseTime: number // average response time
  errorRate: number // percentage
}

interface SystemHealth {
  overall: 'healthy' | 'degraded' | 'down'
  services: Record<string, ServiceHealth>
  timestamp: number
}

class HealthMonitor {
  private serviceStatuses: Map<string, ServiceHealth> = new Map()
  private readonly healthCheckInterval = 30000 // 30 seconds
  private startTime: number = Date.now()

  /**
   * Update service health status
   */
  updateServiceHealth(
    serviceName: string,
    responseTime: number,
    errorRate: number,
    status: 'healthy' | 'degraded' | 'down' = 'healthy'
  ): void {
    const now = Date.now()
    
    // Determine status based on metrics if not provided
    let finalStatus: 'healthy' | 'degraded' | 'down' = status
    if (status === 'healthy') {
      if (errorRate > 10) {
        finalStatus = 'down'
      } else if (errorRate > 5 || responseTime > 2000) {
        finalStatus = 'degraded'
      }
    }

    // Calculate uptime (simplified - based on error rate)
    const uptime = Math.max(0, 100 - errorRate)

    const health: ServiceHealth = {
      status: finalStatus,
      uptime,
      lastCheck: now,
      responseTime,
      errorRate
    }

    this.serviceStatuses.set(serviceName, health)
  }

  /**
   * Get overall system health
   */
  getSystemHealth(): SystemHealth {
    const services: Record<string, ServiceHealth> = {}
    let healthyCount = 0
    let degradedCount = 0
    let downCount = 0

    this.serviceStatuses.forEach((health, serviceName) => {
      services[serviceName] = health
      
      if (health.status === 'healthy') healthyCount++
      else if (health.status === 'degraded') degradedCount++
      else if (health.status === 'down') downCount++
    })

    // Determine overall status
    let overall: 'healthy' | 'degraded' | 'down' = 'healthy'
    if (downCount > 0) {
      overall = 'down'
    } else if (degradedCount > 0) {
      overall = 'degraded'
    }

    return {
      overall,
      services,
      timestamp: Date.now()
    }
  }

  /**
   * Get service health
   */
  getServiceHealth(serviceName: string): ServiceHealth | null {
    return this.serviceStatuses.get(serviceName) || null
  }

  /**
   * Get system uptime (since start)
   */
  getSystemUptime(): number {
    const now = Date.now()
    const uptimeMs = now - this.startTime
    return Math.floor(uptimeMs / 1000) // Return seconds
  }

  /**
   * Format uptime as human-readable string
   */
  formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`
    } else if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`
    } else {
      return `${secs}s`
    }
  }
}

// Singleton instance
export const healthMonitor = new HealthMonitor()

