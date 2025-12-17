import Link from 'next/link'

export default function Home() {
  return (
    <div className="container">
      <h1>OpenTelemetry Observability POC</h1>
      
      <div className="card">
        <h2>Checkout Flow Demo</h2>
        <p>Test the checkout process and see real-time traces in your terminal.</p>
        <Link href="/checkout-demo" className="button" style={{ background: '#10b981', fontWeight: 'bold', fontSize: '1.1rem', padding: '15px 30px' }}>
          Process Checkout
        </Link>
      </div>

      <div className="card">
        <h2>Real-Time Metrics Dashboard</h2>
        <p>View live performance metrics: request rates, response times, error rates, and more.</p>
        <Link href="/metrics-dashboard" className="button" style={{ background: '#0ea5e9', fontWeight: 'bold', fontSize: '1.1rem', padding: '15px 30px' }}>
          View Metrics Dashboard
        </Link>
      </div>
    </div>
  )
}
