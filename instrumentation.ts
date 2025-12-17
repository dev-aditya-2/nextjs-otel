import { registerOTel } from '@vercel/otel'

export async function register() {
  // Register OpenTelemetry instrumentation
  // This runs before your Next.js application starts
  registerOTel({ 
    serviceName: 'nextjs-opentelemetry-poc',
    // You can add more configuration here
    // For example, custom exporters, resource attributes, etc.
  })
  
  console.log('OpenTelemetry instrumentation registered!')
}

