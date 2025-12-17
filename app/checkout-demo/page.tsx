'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function CheckoutDemo() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [slowPayment, setSlowPayment] = useState(false)

  const handleCheckout = async () => {
    setLoading(true)
    setResult(null)
    
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: `ORD-${Date.now()}`,
          userId: Math.floor(Math.random() * 10000),
          total: 99.99,
          items: [
            { id: 1, name: 'Product A', price: 49.99 },
            { id: 2, name: 'Product B', price: 50.00 }
          ],
          paymentMethod: 'credit_card',
          email: 'customer@example.com',
          slowPayment: slowPayment
        }),
      })
      
      const data = await response.json()
      setResult(data)
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <h1>Checkout Demo</h1>
      
      <div className="card">
        <h2>Try It Out</h2>
        <p>Click the button below to simulate a checkout.</p>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={slowPayment}
              onChange={(e) => setSlowPayment(e.target.checked)}
            />
            Simulate slow payment (shows bottleneck detection)
          </label>
        </div>
        
        <button
          onClick={handleCheckout}
          disabled={loading}
          className="button"
          style={{
            background: loading ? '#ccc' : '#10b981',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '1.1rem',
            padding: '15px 30px'
          }}
        >
          {loading ? 'Processing Checkout...' : 'Process Checkout'}
        </button>
      </div>

      {result && (
        <div className="card" style={{ background: result.success ? '#d1fae5' : '#fee2e2' }}>
          <h2>{result.success ? 'Checkout Successful!' : 'Checkout Failed'}</h2>
          
          {result.success ? (
            <div>
              <p><strong>Order ID:</strong> {result.orderId}</p>
              <p><strong>Transaction ID:</strong> {result.transactionId}</p>
              <p><strong>Total:</strong> ${result.total}</p>
              <p><strong>Total Duration:</strong> {result.duration}</p>
              
              {result.breakdown && (
                <div style={{ marginTop: '1rem' }}>
                  <h3>Performance Breakdown:</h3>
                  <ul>
                    <li>Validation: {result.breakdown.validation}</li>
                    <li>Calculation: {result.breakdown.calculation}</li>
                    <li>Payment: {result.breakdown.payment} {slowPayment && '(Slow!)'}</li>
                    <li>Inventory: {result.breakdown.inventory}</li>
                    <li>Confirmation: {result.breakdown.confirmation}</li>
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div>
              <p><strong>Error:</strong> {result.error}</p>
              <p><strong>Duration:</strong> {result.duration}</p>
              <p style={{ marginTop: '1rem' }}>
                Check your terminal to see exactly where the error occurred in the trace!
              </p>
            </div>
          )}
        </div>
      )}

      <Link href="/" className="button">
        ← Back to Home
      </Link>
    </div>
  )
}
