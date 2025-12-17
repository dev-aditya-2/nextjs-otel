import { NextResponse } from 'next/server'
import { trace } from '@opentelemetry/api'
import { logTraceStart, logTraceEnd, logSpan, logNestedSpanStart, logNestedSpanEnd } from '@/lib/trace-logger'
import { metricsCollector } from '@/lib/metrics'
import { businessMetricsCollector } from '@/lib/business-metrics'

/**
 * Manager-Friendly Example: E-commerce Checkout Flow
 * 
 * This demonstrates a real-world business scenario that managers can relate to.
 * Shows how OpenTelemetry helps identify bottlenecks and resolve issues quickly.
 */

export async function POST(request: Request) {
  const startTime = Date.now()
  const tracer = trace.getTracer('nextjs-opentelemetry-poc')

  // Parse order data
  const order = await request.json().catch(() => ({}))
  const orderId = order.orderId || `ORD-${Date.now()}`
  const userId = order.userId || Math.floor(Math.random() * 10000)

  logTraceStart({
    operation: 'POST /api/checkout',
    method: 'POST',
    route: '/api/checkout'
  })

  return await tracer.startActiveSpan('checkout', async (rootSpan) => {
    try {
      rootSpan.setAttribute('order.id', orderId)
      rootSpan.setAttribute('user.id', userId)
      rootSpan.setAttribute('order.total', order.total || 99.99)

      logSpan({
        spanName: 'checkout',
        attributes: {
          'order.id': orderId,
          'user.id': userId,
          'order.total': `$${(order.total || 99.99).toFixed(2)}`,
          'items.count': order.items?.length || 3
        }
      })

      // Step 1: Validate Order
      const validateStart = Date.now()
      logNestedSpanStart('validateOrder', 'checkout')
      
      const validationResult = await tracer.startActiveSpan('validateOrder', async (span) => {
        span.setAttribute('validation.type', 'order')
        span.setAttribute('items.count', order.items?.length || 3)
        
        // Simulate validation (checking inventory, address, etc.)
        await new Promise(resolve => setTimeout(resolve, 150))
        
        const isValid = true
        span.setAttribute('validation.passed', isValid)
        
        const duration = Date.now() - validateStart
        logNestedSpanEnd('validateOrder', duration, 'OK')
        logSpan({
          spanName: 'validateOrder',
          attributes: {
            'validation.passed': true,
            'items.validated': order.items?.length || 3
          },
          duration,
          status: 'OK',
          isNested: true
        })
        
        span.setStatus({ code: 1 })
        span.end()
        return { valid: true, message: 'Order is valid' }
      })

      // Step 2: Calculate Total (with discounts, taxes, shipping)
      const calcStart = Date.now()
      logNestedSpanStart('calculateTotal', 'checkout')
      
      const total = await tracer.startActiveSpan('calculateTotal', async (span) => {
        const subtotal = order.total || 99.99
        const tax = subtotal * 0.08 // 8% tax
        const shipping = 5.99
        const discount = order.discount || 0
        const finalTotal = subtotal + tax + shipping - discount
        
        span.setAttribute('order.subtotal', subtotal)
        span.setAttribute('order.tax', tax)
        span.setAttribute('order.shipping', shipping)
        span.setAttribute('order.discount', discount)
        span.setAttribute('order.final.total', finalTotal)
        
        await new Promise(resolve => setTimeout(resolve, 50))
        
        const duration = Date.now() - calcStart
        logNestedSpanEnd('calculateTotal', duration, 'OK')
        logSpan({
          spanName: 'calculateTotal',
          attributes: {
            'subtotal': `$${subtotal.toFixed(2)}`,
            'tax': `$${tax.toFixed(2)}`,
            'shipping': `$${shipping.toFixed(2)}`,
            'final.total': `$${finalTotal.toFixed(2)}`
          },
          duration,
          status: 'OK',
          isNested: true
        })
        
        span.setStatus({ code: 1 })
        span.end()
        return finalTotal
      })

      // Step 3: Process Payment (This is intentionally slower to show bottleneck)
      const paymentStart = Date.now()
      logNestedSpanStart('processPayment', 'checkout')
      
      const paymentResult = await tracer.startActiveSpan('processPayment', async (span) => {
        span.setAttribute('payment.amount', total)
        span.setAttribute('payment.method', order.paymentMethod || 'credit_card')
        span.setAttribute('payment.gateway', 'external_payment_service')
        
        // Simulate payment processing (this is the bottleneck!)
        // In real scenario, this would call external payment API
        const paymentDelay = order.slowPayment ? 2000 : 500 // Simulate slow payment
        await new Promise(resolve => setTimeout(resolve, paymentDelay))
        
        const gatewayResponseTime = paymentDelay - 50
        span.setAttribute('gateway.response.time', gatewayResponseTime)
        
        const success = Math.random() > 0.05 // 95% success rate
        const transactionId = success ? `TXN-${Date.now()}` : null
        
        const duration = Date.now() - paymentStart
        const status = success ? 'OK' : 'ERROR'
        
        logNestedSpanEnd('processPayment', duration, status)
        logSpan({
          spanName: 'processPayment',
          attributes: {
            'payment.amount': `$${total.toFixed(2)}`,
            'payment.method': order.paymentMethod || 'credit_card',
            'gateway.response.time': `${gatewayResponseTime}ms`,
            'transaction.id': transactionId || 'FAILED'
          },
          duration,
          status: status as 'OK' | 'ERROR',
          isNested: true
        })
        
        if (!success) {
          span.setStatus({ code: 2, message: 'Payment gateway timeout' })
          span.end()
          throw new Error('Payment processing failed')
        }
        
        span.setStatus({ code: 1 })
        span.end()
        return { success: true, transactionId, amount: total }
      })

      // Step 4: Update Inventory
      const inventoryStart = Date.now()
      logNestedSpanStart('updateInventory', 'checkout')
      
      await tracer.startActiveSpan('updateInventory', async (span) => {
        span.setAttribute('products.count', order.items?.length || 3)
        
        // Simulate inventory update
        await new Promise(resolve => setTimeout(resolve, 100))
        
        const duration = Date.now() - inventoryStart
        logNestedSpanEnd('updateInventory', duration, 'OK')
        logSpan({
          spanName: 'updateInventory',
          attributes: {
            'products.updated': order.items?.length || 3,
            'inventory.reserved': true
          },
          duration,
          status: 'OK',
          isNested: true
        })
        
        span.setStatus({ code: 1 })
        span.end()
      })

      // Step 5: Send Confirmation
      const confirmStart = Date.now()
      logNestedSpanStart('sendConfirmation', 'checkout')
      
      await tracer.startActiveSpan('sendConfirmation', async (span) => {
        span.setAttribute('email.sent', true)
        span.setAttribute('user.email', order.email || 'user@example.com')
        
        // Simulate sending confirmation email
        await new Promise(resolve => setTimeout(resolve, 50))
        
        const duration = Date.now() - confirmStart
        logNestedSpanEnd('sendConfirmation', duration, 'OK')
        logSpan({
          spanName: 'sendConfirmation',
          attributes: {
            'email.sent': true,
            'confirmation.type': 'order_confirmation'
          },
          duration,
          status: 'OK',
          isNested: true
        })
        
        span.setStatus({ code: 1 })
        span.end()
      })

      const totalDuration = Date.now() - startTime
      rootSpan.setStatus({ code: 1 })
      rootSpan.end()

      // Record performance metrics
      metricsCollector.recordRequest('/api/checkout', 'POST', totalDuration, 'success')

      // Record business metrics
      businessMetricsCollector.recordOrder(orderId, userId, total, 'success')

      logTraceEnd({
        operation: 'POST /api/checkout',
        duration: totalDuration,
        status: 'OK'
      })

      // Business Summary
      console.log('\nBUSINESS SUMMARY:')
      console.log(`   Order ID: ${orderId}`)
      console.log(`   User ID: ${userId}`)
      console.log(`   Total Amount: $${total.toFixed(2)}`)
      console.log(`   Transaction ID: ${paymentResult.transactionId}`)
      console.log(`   Total Time: ${totalDuration}ms`)
      console.log(`   Status: Success\n`)

      return NextResponse.json({
        success: true,
        orderId,
        transactionId: paymentResult.transactionId,
        total: total.toFixed(2),
        duration: `${totalDuration}ms`,
        breakdown: {
          validation: `${Date.now() - validateStart}ms`,
          calculation: `${Date.now() - calcStart}ms`,
          payment: `${Date.now() - paymentStart}ms`,
          inventory: `${Date.now() - inventoryStart}ms`,
          confirmation: `${Date.now() - confirmStart}ms`
        },
        message: 'Checkout completed successfully! See console for detailed trace.'
      })
    } catch (error) {
      const totalDuration = Date.now() - startTime
      
      // Record error metrics
      metricsCollector.recordRequest('/api/checkout', 'POST', totalDuration, 'error')

      // Record failed order in business metrics
      const order = await request.json().catch(() => ({}))
      const orderId = order.orderId || `ORD-${Date.now()}`
      const userId = order.userId || Math.floor(Math.random() * 10000)
      const orderTotal = order.total || 99.99
      businessMetricsCollector.recordOrder(orderId, userId, orderTotal, 'failed')
      
      logTraceEnd({
        operation: 'POST /api/checkout',
        duration: totalDuration,
        status: 'ERROR',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
      
      rootSpan.setStatus({
        code: 2,
        message: error instanceof Error ? error.message : 'Unknown error'
      })
      rootSpan.end()
      
      return NextResponse.json(
        {
          success: false,
          error: error instanceof Error ? error.message : 'Checkout failed',
          orderId,
          duration: `${totalDuration}ms`
        },
        { status: 500 }
      )
    }
  })
}

