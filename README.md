# ScaleLab — Enterprise Performance Engineering Platform

<div align="center">

```
  ███████╗ ██████╗ █████╗ ██╗     ███████╗██╗      █████╗ ██████╗ 
  ██╔════╝██╔════╝██╔══██╗██║     ██╔════╝██║     ██╔══██╗██╔══██╗
  ███████╗██║     ███████║██║     █████╗  ██║     ███████║██████╔╝
  ╚════██║██║     ██╔══██║██║     ██╔══╝  ██║     ██╔══██║██╔══██╗
  ███████║╚██████╗██║  ██║███████╗███████╗███████╗██║  ██║██████╔╝
  ╚══════╝ ╚═════╝╚═╝  ╚═╝╚══════╝╚══════╝╚══════╝╚═╝  ╚═╝╚═════╝ 
```

**Measure. Diagnose. Optimize. Verify.**  
*A commercial-grade, full-stack performance engineering and observability platform combining distributed load generation (k6 engine), OpenTelemetry distributed tracing, AI-driven root-cause diagnostic advisor, and optimization experiment tracking.*

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-black?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14_App_Router-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Fastify](https://img.shields.io/badge/Fastify-4.x-black?style=for-the-badge&logo=fastify)](https://fastify.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_3D-black?style=for-the-badge&logo=three.js)](https://threejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-black?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![k6](https://img.shields.io/badge/k6-Load_Testing-black?style=for-the-badge&logo=k6)](https://k6.io/)

</div>

---

## 📑 Table of Contents

1. [Architectural Overview](#-architectural-overview)
2. [Monorepo Workspace Structure](#-monorepo-workspace-structure)
3. [Testing Techniques & Paradigms Implemented](#-testing-techniques--paradigms-implemented)
   - [3.1 Load Generation Patterns](#31-load-generation-patterns)
   - [3.2 Statistical Percentile Aggregation (P50 to P99)](#32-statistical-percentile-aggregation-p50-to-p99)
   - [3.3 Distributed Tracing & Waterfall Analysis](#33-distributed-tracing--waterfall-analysis)
   - [3.4 Controlled Optimization Experiments](#34-controlled-optimization-experiments)
   - [3.5 AI Performance Diagnostic Engine](#35-ai-performance-diagnostic-engine)
   - [3.6 Automated CI/CD Regression Quality Gates](#36-automated-cicd-regression-quality-gates)
   - [3.7 Dual-Mode 3D WebGL Visualization](#37-dual-mode-3d-webgl-visualization)
4. [Target Architecture Modes](#-target-architecture-modes)
5. [Prerequisites & System Requirements](#-prerequisites--system-requirements)
6. [Step-by-Step Execution Guide](#-step-by-step-execution-guide)
7. [API Reference & Headless Execution](#-api-reference--headless-execution)
8. [Production Deployment (Docker & Distributed Fleet)](#-production-deployment-docker--distributed-fleet)

---

## 🏛️ Architectural Overview

ScaleLab is engineered around a reactive, multi-tier distributed architecture designed to simulate high-throughput client load while capturing high-resolution telemetry:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Next.js 14 Dashboard                              │
│         Monochrome Technical UI · Dual Three.js 3D WebGL Canvas             │
│        Real-time SSE Timeline · Flame/Waterfall Traces · Diagnostics         │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ REST / SSE
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                    Fastify Core API Gateway (Port 3001)                      │
│        Auth & Project Guards · Scenario Manager · SSE Event Hub              │
│            Distributed Coordinator · CI/CD Performance Gates                │
└──────────────┬───────────────────────┬──────────────────────┬───────────────┘
               │                       │                      │
       Prisma DB / Cache       Coordination RPC       HTTP Telemetry Analysis
               │                       │                      │
┌──────────────▼───────┐ ┌─────────────▼────────────┐ ┌───────▼───────────────┐
│   SQLite / Postgres  │ │   k6 Distributed Runner  │ │  FastAPI AI Advisor   │
│   Metadata & Records │ │ Worker Fleet & Sharding  │ │ (Bottleneck Detection)│
└──────────────────────┘ └─────────────┬────────────┘ └───────────────────────┘
                                       │ Synthetic Concurrent Load
                                       ▼
                       ┌───────────────────────────────┐
                       │  Benchmark Target (Port 4000) │
                       │    v1: Baseline (N+1 Query)   │
                       │    v2: DB Indexed & Tuned     │
                       │    v3: Redis / Read Cache     │
                       └───────────────────────────────┘
```

---

## 📦 Monorepo Workspace Structure

ScaleLab is organized using **Turborepo** with npm workspaces:

```text
scalelab/
├── apps/
│   ├── dashboard/            # Next.js 14 App Router UI (monochrome design, Three.js canvas)
│   ├── api/                  # Fastify Core API Gateway & Distributed Coordinator (Port 3001)
│   ├── benchmark-target/     # Reference target e-commerce API with controllable profiles (Port 4000)
│   └── ai-engine/            # Python FastAPI service for telemetry diagnostics (Port 8000)
├── packages/
│   ├── shared-types/         # TypeScript DTOs, interfaces, and metric schemas
│   ├── database/             # Prisma schema, migrations, SQLite/PostgreSQL client
│   └── k6-engine/            # k6 scenario generator, runner, and statistical aggregator
├── infrastructure/
│   └── docker/               # docker-compose.yml (PostgreSQL, Redis, ClickHouse)
├── package.json
└── turbo.json
```

---

## 🔬 Testing Techniques & Paradigms Implemented

### 3.1 Load Generation Patterns
ScaleLab implements four foundational traffic generation paradigms to evaluate application resilience under distinct operational conditions:

1. **Ramp-Up (Concurrency Profiling)**:
   - Linearly scales virtual users (VUs) from zero to the target threshold (e.g., $1 \to 500$ VUs) over the duration.
   - **Purpose**: Identifies the concurrency saturation knee-point where response times degrade from flat to exponential.
2. **Constant (Sustained Capacity)**:
   - Maintains steady virtual user concurrency without deviation.
   - **Purpose**: Assesses memory leaks, database connection pool exhaustion, and background worker queue backpressure.
3. **Spike (Surge Resilience)**:
   - Injects immediate bursts of high-concurrency traffic within a 2-second window, stays peaked briefly, and releases.
   - **Purpose**: Verifies autoscaling responsiveness, thread pool queue overflow handling, and cold-start impact.
4. **Stress (Breaking Point Discovery)**:
   - Pushes virtual users beyond nominal system capacity until error rates cross predetermined failure thresholds ($> 5\%$).
   - **Purpose**: Validates graceful degradation, rate limiting (HTTP 429), and fail-safe recovery without cascading crashes.

---

### 3.2 Statistical Percentile Aggregation (P50 to P99)
A critical performance engineering tenet implemented in ScaleLab is **tail latency measurement over arithmetic means**. An average response time conceals severe degradations experienced by tail-end users.

ScaleLab computes full parametric percentile distributions in real time:
- **P50 (Median)**: Half of all transactions complete faster than this duration. Reflects nominal customer experience.
- **P90**: 90th percentile response threshold. Highlights early service degradation.
- **P95 (SLA Target)**: Core Service Level Objective threshold. 1 in 20 requests experiences this latency.
- **P99 (Tail Latency)**: Extreme latency spike threshold. Identifies garbage collection pauses, lock contention, or slow database disk I/O.
- **Throughput (RPS)**: Measured requests completed per second.
- **Error Rate ($E_r$)**:
  $$E_r = \left( \frac{\text{Failed Requests}}{\text{Total Requests}} \right) \times 100$$

---

### 3.3 Distributed Tracing & Waterfall Analysis
ScaleLab incorporates OpenTelemetry span models to dissect full lifecycle latencies:

- **Trace Propagation**: Injects `X-ScaleLab-Trace-Id` headers into outgoing requests.
- **Component Breakdown**:
  - **Controller / Network**: HTTP deserialization, auth token validation, routing.
  - **Business Logic**: Application compute time, payload mapping.
  - **Database Queries**: Query execution latency, connection acquisition wait time.
- **Bottleneck Detection**:
  - **N+1 Query Detection**: Flags queries executing in loops rather than batch `IN (...)` queries.
  - **Unindexed Scans**: Detects full table scans causing linear latency increases relative to table row count.

---

### 3.4 Controlled Optimization Experiments
ScaleLab treats performance engineering as an empirical scientific process:

1. **Baseline Capture ($T_{\text{baseline}}$)**: Run test scenario against unoptimized code.
2. **Controlled Modification**: Introduce a single change (e.g., add compound index, enable Redis caching).
3. **Candidate Capture ($T_{\text{candidate}}$)**: Re-run identical scenario against candidate version.
4. **Quantitative Scorecard**:
   $$\Delta\%_{\text{latency}} = \frac{T_{\text{baseline}} - T_{\text{candidate}}}{T_{\text{baseline}}} \times 100$$
   $$\Delta\%_{\text{throughput}} = \frac{\text{RPS}_{\text{candidate}} - \text{RPS}_{\text{baseline}}}{\text{RPS}_{\text{baseline}}} \times 100$$

---

### 3.5 AI Performance Diagnostic Engine
The diagnostic advisor parses telemetry snapshots and categorizes insights into:

- **Confirmed Facts**: Mathematically proven observations from data (e.g., *"P95 latency reached 265ms; 78% of request duration spent in database query `SELECT * FROM products`"*).
- **Root Cause Hypotheses**: Probable system bottlenecks (e.g., *"Sequential N+1 query loop in order items fetch; missing composite index on `(order_id, product_id)`"*).
- **Remediation Snippets**: Ready-to-apply code or database schema migrations (`CREATE INDEX`, Redis caching headers, batching queries).

---

### 3.6 Automated CI/CD Regression Quality Gates
ScaleLab exposes a programmatic quality gate endpoint (`POST /api/ci/gate`) designed for automated build pipelines:

```json
{
  "scenarioId": "checkout_flow_benchmark",
  "thresholds": {
    "maxP95Ms": 250,
    "maxErrorRatePct": 1.0,
    "minAvgRps": 150
  }
}
```

- **Pass/Fail Assertion**: If any SLA threshold is breached, the API returns `status: "failed"` with exit code 1 to halt deployments.
- **Markdown Comment**: Automatically produces a GitHub/GitLab PR summary table comparing results against baseline.

---

### 3.7 Dual-Mode 3D WebGL Visualization
ScaleLab utilizes **Three.js** to deliver a dynamic, monochrome WebGL visualization system that reflects user authentication context:

- **Landing State (Public)**:
  - Renders a multi-tiered nested geometric monolith (outer geodesic icosahedron, dodecahedron, and core edge cube).
  - Reacts to mouse cursor displacement and window scroll velocity.
- **Testing Suite State (Logged-In)**:
  - Automatically transitions to a **Cybernetic Distributed Telemetry Radar Scanner**.
  - Features dual infinite streaming orthogonal perspective grids, a scanning radar sphere, multi-axis gyroscopic telemetry rings, and orbiting 3D worker nodes representing active k6 load generators.

---

## 🎯 Target Architecture Modes

The included `benchmark-target` microservice (port 4000) provides switchable architecture profiles to demonstrate reproducible performance optimization:

| Mode | Database Architecture | Caching Layer | Typical P95 | Error Rate |
|---|---|---|---|---|
| **v1: Baseline** | Unindexed SQLite queries + N+1 loop | None | ~240ms – 350ms | 0.4% |
| **v2: DB Indexed** | Compound indexed queries + batching | None | ~50ms – 75ms | 0% |
| **v3: Redis Cached** | Indexed queries + cache fallback | In-memory / Redis cache | ~12ms – 20ms | 0% |

---

## ⚙️ Prerequisites & System Requirements

- **Node.js**: `v18.0.0` or higher (`v20+` recommended)
- **npm**: `v10.0.0` or higher
- **Python**: `3.10+` (optional, for AI diagnostic service)
- **Docker & Docker Compose** (optional, for production PostgreSQL/Redis/ClickHouse)

---

## 🚀 Step-by-Step Execution Guide

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-org/scalelab.git
cd scalelab
npm install
```

### 2. Build All Monorepo Workspaces
Compile TypeScript across `@scalelab/shared-types`, `@scalelab/database`, `@scalelab/k6-engine`, `@scalelab/api`, `@scalelab/benchmark-target`, and `@scalelab/dashboard`:
```bash
npm run build
```

### 3. Database Initialization
Initialize the local SQLite database schema using Prisma:
```bash
npx prisma db push --schema=packages/database/prisma/schema.prisma
```

### 4. Launch Services

Run each service in separate terminal windows:

#### Terminal 1: Benchmark Target API (Port 4000)
```bash
node apps/benchmark-target/dist/server.js
```

#### Terminal 2: ScaleLab Core API Gateway (Port 3001)
```bash
node apps/api/dist/server.js
```

#### Terminal 3: AI Diagnostic Advisor (Port 8000, Optional)
```bash
python apps/ai-engine/main.py
```

#### Terminal 4: Next.js Frontend Dashboard (Port 3000)
```bash
# Production mode:
npm --workspace=@scalelab/dashboard run start

# Or development mode:
npm --workspace=@scalelab/dashboard run dev
```

### 5. Access the Platform
Navigate to **[http://localhost:3000](http://localhost:3000)** in your browser:
1. **Explore the Landing Page**: Observe the 3D monolithic structure with cursor tracking.
2. **Register a New Account**: Click **"Get Started"** or visit `/register`.
3. **Log In**: Authenticate at `/login`.
4. **Project Onboarding**: Enter your project name and verify the input target URL (`http://localhost:4000`).
5. **Execute Benchmark**:
   - Select virtual users (e.g. 40 VUs), duration (15s), and load pattern (**Ramp-Up**).
   - Click **"Start Benchmark Run"**.
   - Watch real-time SSE live streaming distribution curves and AI diagnostics.
6. **Compare Optimizations**: Switch to **v2** or **v3**, run again, and review the quantitative delta scorecard.

---

## 📡 API Reference & Headless Execution

### Authentication
- `POST /api/auth/register` — Create user account
- `POST /api/auth/login` — Authenticate and receive session token

### Projects & Scenarios
- `GET /api/projects` — List user projects
- `POST /api/projects` — Create project with target URL validation
- `POST /api/scenarios` — Define load testing configuration

### Execution & Telemetry
- `POST /api/scenarios/:id/run` — Trigger load test execution
- `GET /api/runs/:id/stream` — Connect to real-time Server-Sent Events (SSE) metric stream
- `GET /api/runs/:id` — Retrieve completed run statistics & AI diagnostics

### CI/CD Quality Gate
- `POST /api/ci/gate` — Assert SLA thresholds in automated pipelines

```bash
curl -X POST http://localhost:3001/api/ci/gate \
  -H "Content-Type: application/json" \
  -d '{
    "scenarioId": "default",
    "thresholds": {
      "maxP95Ms": 250,
      "maxErrorRatePct": 1.0,
      "minAvgRps": 100
    }
  }'
```

---

## 🐳 Production Deployment (Docker & Distributed Fleet)

To launch the multi-node infrastructure fleet using Docker Compose:

```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d
```

Services initialized:
- **PostgreSQL 16**: High-reliability operational metadata store (port 5432).
- **Redis 7**: Distributed worker queue, pub/sub stream aggregation, and heartbeat registry (port 6379).
- **ClickHouse 24**: Columnar time-series store for high-volume raw metric samples (port 8123/9000).

---

## 📄 License

ScaleLab is licensed under the **Apache-2.0 License**. See [LICENSE](LICENSE) for details.
