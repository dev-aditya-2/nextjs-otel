import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OpenTelemetry POC - Next.js',
  description: 'Proof of Concept for OpenTelemetry instrumentation in Next.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

