# OpenTelemetry POC for Next.js

A comprehensive Proof of Concept demonstrating OpenTelemetry instrumentation in a Next.js application.

## Table of Contents

1. [What is OpenTelemetry?](#what-is-opentelemetry)
2. [Why Use OpenTelemetry?](#why-use-opentelemetry)
3. [Key Concepts](#key-concepts)
4. [Project Structure](#project-structure)
5. [Setup Instructions](#setup-instructions)
6. [How It Works](#how-it-works)
7. [Testing the POC](#testing-the-poc)
8. [Understanding Traces](#understanding-traces)
9. [Next Steps](#next-steps)

---

## What is OpenTelemetry?

**OpenTelemetry** is an open-source observability framework that provides a standardized way to collect, process, and export telemetry data from your applications. Think of it as a universal language for monitoring and debugging your software.

### The Three Pillars of Observability:

1. **Traces** - Show the path of a request through your system
2. **Metrics** - Numerical measurements (CPU usage, request count, etc.)
3. **Logs** - Text-based records of events

This POC focuses on **Traces**, which are the most powerful for understanding application flow.

---

## Why Use OpenTelemetry?

### Key Benefits:

1. **Performance Monitoring**
   - See exactly how long each operation takes
   - Identify slow database queries, API calls, or functions
   - Optimize bottlenecks before users complain

2. **Debugging Made Easy**
   - Trace a request from start to finish
   - See all the services and functions it touched
   - Understand the complete flow of your application

3. **Dependency Tracking**
   - Visualize how different parts of your app interact
   - See which services call which other services
   - Map out your application architecture

4. **Error Detection**
   - Quickly identify where errors occur
   - See the full context of failed requests
   - Understand error propagation through your system

5. **Vendor Agnostic**
   - Write instrumentation once
   - Switch between observability tools (Jaeger, Zipkin, Datadog, etc.) without changing code
   - Avoid vendor lock-in

### Real-World Example:

Imagine a user reports that checkout is slow. Without OpenTelemetry, you'd have to:
- Check server logs (if they exist)
- Guess which part is slow
- Add manual timing code
- Deploy and wait for the issue to happen again

With OpenTelemetry, you can:
- See the exact trace of the slow checkout request
- Identify that the payment API call took 5 seconds
- Fix the issue immediately
- Monitor the fix in real-time

---

## Key Concepts

### **Trace**
A trace represents the entire journey of a request through your application. It's like a story of what happened.

**Example:** User clicks "Buy Now" → API receives request → Validates order → Calls payment service → Updates database → Returns response

### 📏 **Span**
A span is a single operation within a trace. Each span has:
- **Name**: What operation was performed
- **Duration**: How long it took
- **Attributes**: Additional context (user ID, status code, etc.)
- **Status**: Success or failure

**Example:** 
- Span 1: "GET /api/users" (50ms)
- Span 2: "Database Query" (30ms) - nested under Span 1
- Span 3: "Format Response" (5ms) - nested under Span 1

### 🌳 **Span Hierarchy**
Spans are nested to show relationships:

```
GET /api/users (root span)
  ├── Database Query
  ├── Format Data
  └── Send Response
```

---

## Project Structure

```
open-telemetry/
├── instrumentation.ts          # OpenTelemetry setup (runs before app starts)
├── app/
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Home page
│   ├── checkout-demo/
│   │   └── page.tsx           # Interactive checkout demo (manager-friendly)
│   ├── metrics-dashboard/
│   │   └── page.tsx           # Real-time metrics dashboard
│   └── api/
│       ├── checkout/route.ts  # Checkout API with custom spans & metrics
│       └── metrics/route.ts   # Metrics API endpoint
├── lib/
│   ├── metrics.ts             # Performance metrics collector
│   ├── business-metrics.ts    # Business metrics collector
│   ├── health-monitor.ts      # System health monitoring
│   └── trace-logger.ts        # Console trace logger utility
├── documents/                 # Documentation files (excluded from git)
├── package.json
├── next.config.js
└── README.md
```

---

## Setup Instructions

### Step 1: Install Dependencies

```bash
npm install
```

This installs:
- `next` - The Next.js framework
- `@vercel/otel` - Simplified OpenTelemetry setup for Next.js
- `@opentelemetry/api` - OpenTelemetry API for creating custom spans

**Note**: Documentation files are in the `documents/` folder and are excluded from git.

### Step 2: Run the Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

### Step 3: (Optional) Set Up OpenTelemetry Collector

To actually see traces, you need an OpenTelemetry Collector. For local testing, you can use:

**Option A: Docker (Recommended for local testing)**

```bash
# Run a local OpenTelemetry collector with Jaeger UI
docker run -d \
  --name otel-collector \
  -p 4317:4317 \
  -p 4318:4318 \
  -p 16686:16686 \
  otel/opentelemetry-collector:latest
```

Then configure your `instrumentation.ts` to export to the collector.

**Option B: Use Vercel's Built-in Support**

If deploying to Vercel, OpenTelemetry works out of the box! Just connect your project to an observability provider in Vercel's dashboard.

**Option C: Use the Dev Environment**

Follow the [OpenTelemetry dev environment setup](https://github.com/vercel/opentelemetry-collector-dev-setup) for a complete local setup.

---

## How It Works

### 1. Instrumentation File (`instrumentation.ts`)

This file runs **before** your Next.js application starts. It sets up OpenTelemetry:

```typescript
import { registerOTel } from '@vercel/otel'

export async function register() {
  registerOTel({ 
    serviceName: 'nextjs-opentelemetry-poc',
  })
  console.log('OpenTelemetry instrumentation registered!')
}
```

### 2. Automatic Instrumentation

Next.js automatically creates spans for:
- **HTTP Requests**: Every incoming request gets a root span
- **API Routes**: Each API route handler gets a span
- **Page Rendering**: Route rendering operations are traced
- **Fetch Calls**: External API calls are automatically traced

### 3. Custom Spans

You can create custom spans for specific operations:

```typescript
import { trace } from '@opentelemetry/api'

const tracer = trace.getTracer('my-app')
await tracer.startActiveSpan('myOperation', async (span) => {
  // Your code here
  span.setAttribute('custom.attribute', 'value')
  span.end()
})
```

### 4. Metrics Collection

The POC includes automatic metrics collection:

- **Performance Metrics**: Response times, request rates, error rates
- **Business Metrics**: Orders, revenue, conversion rates
- **Health Monitoring**: Service status and uptime tracking

Metrics are collected automatically and exposed via `/api/metrics` endpoint.

### 5. Real-Time Dashboard

The metrics dashboard (`/metrics-dashboard`) displays:
- Live performance metrics (P50, P95, P99)
- System health status
- Business metrics
- Auto-refreshes every 2 seconds

---

## Testing the POC

### Main Features:

1. **Checkout Demo** (`http://localhost:3000/checkout-demo`) ⭐ **Recommended!**
   - Interactive e-commerce checkout simulation
   - Shows custom spans, attributes, and error handling
   - Perfect for manager presentations
   - Simulate slow payments to see bottleneck detection

2. **Real-Time Metrics Dashboard** (`http://localhost:3000/metrics-dashboard`)
   - Live performance metrics (P50, P95, P99 response times)
   - Request rates and error rates
   - System health monitoring
   - Business metrics (orders, revenue, conversion rates)
   - Updates every 2 seconds

3. **Home Page** (`http://localhost:3000`)
   - Quick access to checkout demo

### API Endpoints:

- **POST** `/api/checkout` - Process checkout (with custom spans & metrics)
- **GET** `/api/metrics` - Get real-time performance and health metrics
- **GET** `/api/business-metrics` - Get business metrics

### What to Look For:

**In Console Logs:**
- Trace start/end events
- Span creation and completion
- Performance breakdowns
- Error traces

**In Metrics Dashboard:**
- Response time percentiles (P50, P95, P99)
- Request throughput
- Error rates
- System health status (healthy/degraded/down)
- Business metrics (orders per minute, revenue, conversion rate)

---

## Understanding Traces

### Example Trace Structure:

```
GET /api/users (root span - 150ms)
  ├── fetchUsers (custom span - 120ms)
  │   ├── Database Query (50ms)
  │   └── Format Response (30ms)
  └── Send HTTP Response (10ms)
```

### Span Attributes:

Each span can have attributes that provide context:

- `http.method`: GET, POST, etc.
- `http.status_code`: 200, 404, 500, etc.
- `http.route`: The route pattern
- `next.span_type`: Type of Next.js operation
- Custom attributes: Any data you want to track

### Span Status:

- **OK (1)**: Operation succeeded
- **ERROR (2)**: Operation failed

---

## Next Steps

### 1. **View Traces Locally**

Set up a local OpenTelemetry collector with Jaeger UI to visualize traces:
- Install Docker
- Run the collector container
- Configure your app to export traces
- View traces in Jaeger UI at `http://localhost:16686`

### 2. **Add More Custom Spans**

Try adding custom spans to:
- Database operations
- Business logic functions
- External service calls
- Critical user flows

### 3. **Deploy to Production**

- Deploy to Vercel (OpenTelemetry works out of the box)
- Or set up your own OpenTelemetry collector
- Connect to an observability provider (Datadog, New Relic, etc.)

### 4. **Metrics & Health Monitoring** ✅ **Implemented!**

This POC includes:
- **Performance Metrics**: Request rates, error rates, response time percentiles (P50, P95, P99)
- **Business Metrics**: Orders per minute, revenue tracking, conversion rates
- **Health Monitoring**: Automatic service health detection (healthy/degraded/down)
- **Real-Time Dashboard**: Live metrics visualization

### 5. **Explore Advanced Features**

- **Baggage**: Pass context between services
- **Sampling**: Control which traces are collected
- **Resource Attributes**: Add service metadata
- **Custom Exporters**: Send traces to your preferred backend

---

## Common Use Cases

### 1. **Performance Optimization**
- Identify slow API endpoints
- Find database query bottlenecks
- Optimize critical user paths

### 2. **Debugging Production Issues**
- Trace failed requests end-to-end
- See exactly where errors occur
- Understand error context

### 3. **Understanding System Architecture**
- Map service dependencies
- Visualize request flows
- Document system behavior

### 4. **SLA Monitoring**
- Track response times
- Monitor error rates
- Ensure service level agreements

---

## Features Implemented

### ✅ Real-Time Monitoring
- Live metrics dashboard with auto-refresh
- System health status indicators
- Service-level health monitoring

### ✅ Performance Metrics
- Response time percentiles (P50, P95, P99)
- Request throughput (requests per second)
- Error rates
- Average response times

### ✅ Business Metrics
- Orders per minute/hour
- Revenue tracking
- Conversion rates
- User activity metrics

### ✅ Problem Detection
- Automatic health status detection
- Degraded service detection
- Error rate monitoring
- Performance bottleneck identification

### ✅ Health Monitoring
- Service status (healthy/degraded/down)
- Uptime tracking
- Automatic status updates
- System-wide health aggregation

## Additional Documentation

Comprehensive guides are available in the `documents/` folder (excluded from git):

- Manager walkthroughs and demo scripts
- Developer guides and API references
- System architecture explanations
- Metrics and health monitoring documentation

## Resources

- [Next.js OpenTelemetry Docs](https://nextjs.org/docs/app/guides/open-telemetry)
- [OpenTelemetry Official Docs](https://opentelemetry.io/docs/)
- [OpenTelemetry Concepts](https://opentelemetry.io/docs/concepts/observability-primer/)
- [@vercel/otel Package](https://www.npmjs.com/package/@vercel/otel)
- [OpenTelemetry Dev Setup](https://github.com/vercel/opentelemetry-collector-dev-setup)

---

## Troubleshooting

### Traces Not Appearing?

1. **Check instrumentation.ts exists** in the root directory
2. **Verify next.config.js** has `instrumentationHook: true`
3. **Check console** for OpenTelemetry registration messages
4. **Ensure collector is running** if testing locally
5. **Set `NEXT_OTEL_VERBOSE=1`** to see more detailed spans

### Common Issues:

- **Instrumentation not running**: Make sure `instrumentation.ts` is in the root (not in `app/` or `pages/`)
- **No spans visible**: Check console logs - traces are logged to console by default
- **Metrics not updating**: Ensure the metrics dashboard is making requests to `/api/metrics`
- **Edge runtime issues**: `@vercel/otel` supports edge runtime, but manual setup doesn't

### Viewing Traces:

Traces are automatically logged to the console. Look for:
- `TRACE START` messages
- `SPAN` messages with operation names
- `TRACE END` messages with duration

No external collector needed for basic trace viewing!

---

## Summary

OpenTelemetry gives you **superpowers** for understanding your application:

**See everything** - Every request, every operation, every interaction  
**Debug faster** - Trace issues from start to finish  
**Optimize better** - Find bottlenecks before users do  
**Stay flexible** - Switch tools without rewriting code  

This POC demonstrates the basics. Start here, then expand to your specific needs!

---

**Happy Observing!**

