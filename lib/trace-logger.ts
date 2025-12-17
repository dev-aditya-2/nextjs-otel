/**
 * Common Trace Logger Utility
 * 
 * This utility provides a consistent way to log OpenTelemetry traces
 * to the console. Use this instead of manual console.log statements.
 */

interface TraceLogOptions {
  spanName: string
  attributes?: Record<string, string | number | boolean>
  duration?: number
  status?: 'OK' | 'ERROR'
  error?: Error | string
  parentSpan?: string
  isNested?: boolean
}

interface TraceStartOptions {
  operation: string
  route?: string
  method?: string
}

interface TraceEndOptions {
  operation: string
  duration: number
  status: 'OK' | 'ERROR'
  error?: Error | string
}

/**
 * Log the start of a trace
 */
export function logTraceStart(options: TraceStartOptions): void {
  const { operation, route, method } = options
  
  console.log('\n========================================')
  if (route && method) {
    console.log(`TRACE START: ${method} ${route}`)
  } else {
    console.log(`TRACE START: ${operation}`)
  }
  console.log('========================================\n')
}

/**
 * Log the end of a trace
 */
export function logTraceEnd(options: TraceEndOptions): void {
  const { operation, duration, status, error } = options
  
  console.log('\n========================================')
  console.log(`TRACE END: ${operation}`)
  if (status === 'ERROR' && error) {
    console.log(`   Status: ERROR`)
    console.log(`   Error: ${error instanceof Error ? error.message : error}`)
  } else {
    console.log(`   Status: ${status}`)
  }
  console.log(`   Total Duration: ${duration}ms`)
  console.log('========================================\n')
}

/**
 * Log a span (operation within a trace)
 */
export function logSpan(options: TraceLogOptions): void {
  const {
    spanName,
    attributes,
    duration,
    status = 'OK',
    error,
    parentSpan,
    isNested = false
  } = options

  const indent = isNested ? '   │  ' : '   '
  const connector = isNested ? '│' : ''
  
  console.log(`${indent}Span: ${spanName}`)
  
  if (attributes && Object.keys(attributes).length > 0) {
    console.log(`${indent}Attributes:`)
    Object.entries(attributes).forEach(([key, value]) => {
      console.log(`${indent}   - ${key}: ${value}`)
    })
  }
  
  if (duration !== undefined) {
    console.log(`${indent}Duration: ${duration}ms`)
  }
  
  if (status === 'OK') {
    console.log(`${indent}Status: OK`)
  } else {
    console.log(`${indent}Status: ERROR`)
    if (error) {
      const errorMsg = error instanceof Error ? error.message : error
      console.log(`${indent}Error: ${errorMsg}`)
    }
  }
  
  if (isNested && parentSpan) {
    console.log(`${indent}└─ (nested under: ${parentSpan})`)
  }
}

/**
 * Log nested span start
 */
export function logNestedSpanStart(spanName: string, parentSpan: string): void {
  console.log('   ├─')
  logSpan({
    spanName,
    parentSpan,
    isNested: true
  })
}

/**
 * Log nested span end
 */
export function logNestedSpanEnd(spanName: string, duration: number, status: 'OK' | 'ERROR' = 'OK'): void {
  logSpan({
    spanName,
    duration,
    status,
    isNested: true
  })
}

/**
 * Log a complete trace with automatic timing
 * Use this as a wrapper around your operations
 */
export async function logTrace<T>(
  operation: string,
  fn: () => Promise<T>,
  options?: {
    attributes?: Record<string, string | number | boolean>
    route?: string
    method?: string
  }
): Promise<T> {
  const startTime = Date.now()
  
  logTraceStart({
    operation,
    route: options?.route,
    method: options?.method
  })
  
  if (options?.attributes) {
    logSpan({
      spanName: operation,
      attributes: options.attributes
    })
  }
  
  try {
    const result = await fn()
    const duration = Date.now() - startTime
    
    logTraceEnd({
      operation,
      duration,
      status: 'OK'
    })
    
    return result
  } catch (error) {
    const duration = Date.now() - startTime
    
    logTraceEnd({
      operation,
      duration,
      status: 'ERROR',
      error: error instanceof Error ? error : String(error)
    })
    
    throw error
  }
}

/**
 * Log a span with automatic timing
 */
export async function logSpanTiming<T>(
  spanName: string,
  fn: () => Promise<T>,
  options?: {
    attributes?: Record<string, string | number | boolean>
    parentSpan?: string
    isNested?: boolean
  }
): Promise<T> {
  const startTime = Date.now()
  
  logSpan({
    spanName,
    attributes: options?.attributes,
    parentSpan: options?.parentSpan,
    isNested: options?.isNested
  })
  
  try {
    const result = await fn()
    const duration = Date.now() - startTime
    
    logSpan({
      spanName,
      duration,
      status: 'OK',
      parentSpan: options?.parentSpan,
      isNested: options?.isNested
    })
    
    return result
  } catch (error) {
    const duration = Date.now() - startTime
    
    logSpan({
      spanName,
      duration,
      status: 'ERROR',
      error: error instanceof Error ? error : String(error),
      parentSpan: options?.parentSpan,
      isNested: options?.isNested
    })
    
    throw error
  }
}

/**
 * Simple span logger (synchronous)
 */
export function logSpanSync(
  spanName: string,
  options?: {
    attributes?: Record<string, string | number | boolean>
    duration?: number
    status?: 'OK' | 'ERROR'
    isNested?: boolean
  }
): void {
  logSpan({
    spanName,
    ...options
  })
}

