/**
 * Example: How Percentiles Are Calculated
 * 
 * This file demonstrates the percentile calculation with examples
 */

/**
 * Example calculation walkthrough
 */
export function examplePercentileCalculation() {
  // Example: 10 response times (in milliseconds)
  const responseTimes = [50, 100, 120, 150, 200, 250, 300, 400, 500, 1000]
  
  console.log('Original response times:', responseTimes)
  
  // Step 1: Sort ascending
  const sorted = [...responseTimes].sort((a, b) => a - b)
  console.log('Sorted:', sorted)
  
  // Step 2: Calculate P50
  const p50Index = Math.ceil((50 / 100) * sorted.length) - 1
  const p50 = sorted[p50Index]
  console.log(`P50: Index ${p50Index}, Value: ${p50}ms`)
  console.log('Meaning: 50% of requests are faster than', p50, 'ms')
  
  // Step 3: Calculate P95
  const p95Index = Math.ceil((95 / 100) * sorted.length) - 1
  const p95 = sorted[p95Index]
  console.log(`P95: Index ${p95Index}, Value: ${p95}ms`)
  console.log('Meaning: 95% of requests are faster than', p95, 'ms')
  
  // Step 4: Calculate P99
  const p99Index = Math.ceil((99 / 100) * sorted.length) - 1
  const p99 = sorted[p99Index]
  console.log(`P99: Index ${p99Index}, Value: ${p99}ms`)
  console.log('Meaning: 99% of requests are faster than', p99, 'ms')
  
  // Step 5: Calculate Average (for comparison)
  const average = responseTimes.reduce((sum, val) => sum + val, 0) / responseTimes.length
  console.log(`Average: ${average}ms`)
  console.log('\nNotice: Average can be misleading if there are outliers!')
  
  return {
    sorted,
    p50,
    p95,
    p99,
    average
  }
}

/**
 * Visual representation of percentiles
 */
export function visualizePercentiles(responseTimes: number[]) {
  const sorted = [...responseTimes].sort((a, b) => a - b)
  const length = sorted.length
  
  const p50 = sorted[Math.ceil((50 / 100) * length) - 1]
  const p95 = sorted[Math.ceil((95 / 100) * length) - 1]
  const p99 = sorted[Math.ceil((99 / 100) * length) - 1]
  
  console.log('\nResponse Time Distribution:')
  console.log('─'.repeat(60))
  
  sorted.forEach((value, index) => {
    const percentile = ((index + 1) / length) * 100
    const marker = 
      value === p50 ? ' ← P50' :
      value === p95 ? ' ← P95' :
      value === p99 ? ' ← P99' : ''
    
    console.log(`${percentile.toFixed(1)}%: ${value}ms${marker}`)
  })
  
  console.log('─'.repeat(60))
  console.log(`P50: ${p50}ms - Half of requests are faster`)
  console.log(`P95: ${p95}ms - 95% of requests are faster`)
  console.log(`P99: ${p99}ms - 99% of requests are faster`)
}

// Example usage:
// visualizePercentiles([120, 150, 180, 200, 220, 250, 300, 350, 400, 450, 500, 600, 800, 1000, 2000])

