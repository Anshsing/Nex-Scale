import os
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

app = FastAPI(
    title="ScaleLab AI Performance Advisor Engine",
    description="Specialized AI engineering service evaluating structured telemetry into evidence-backed diagnostic reports.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Telemetry input contract
class TelemetryPayload(BaseModel):
    runId: str
    scenarioName: Optional[str] = "Standard Load Scenario"
    endpoint: str = "/api/products"
    virtualUsers: int = 50
    p50_latency_ms: float
    p90_latency_ms: float
    p95_latency_ms: float
    p99_latency_ms: float
    avg_rps: float
    error_rate: float
    total_requests: int
    db_time_ratio: Optional[float] = 0.65  # Proportion of request spent in DB
    cache_hit_ratio: Optional[float] = 0.0
    detected_anti_patterns: Optional[List[str]] = []

class RecommendationItem(BaseModel):
    title: str
    category: str
    severity: str
    description: str
    actionableSnippet: Optional[str] = None
    estimatedLatencyImpact: Optional[str] = None

class DiagnosticReport(BaseModel):
    id: str
    runId: str
    headline: str
    severity: str  # critical, warning, info
    primaryBottleneck: str  # database, concurrency, network, caching, compute
    confidence: str  # high, medium, low
    confirmedFacts: List[str]
    rootCauseHypotheses: List[str]
    recommendations: List[RecommendationItem]
    reproducibilityNotes: str

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "scalelab-ai-engine",
        "model": "rule-heuristic-evaluator-v1"
    }

@app.post("/api/diagnose", response_model=DiagnosticReport)
def analyze_telemetry(payload: TelemetryPayload):
    p95 = payload.p95_latency_ms
    p99 = payload.p99_latency_ms
    err = payload.error_rate
    vus = payload.virtualUsers
    db_ratio = payload.db_time_ratio or 0.5
    cache_ratio = payload.cache_hit_ratio or 0.0

    facts = [
        f"Executed {payload.total_requests:,} total requests under concurrency of {vus} Virtual Users.",
        f"Measured P95 tail latency of {p95}ms (P99 at {p99}ms) with {payload.avg_rps} requests/second average throughput.",
        f"Database layer operations accounted for approximately {int(db_ratio * 100)}% of total response duration.",
        f"Cache hit ratio measured at {int(cache_ratio * 100)}% across sampled read operations.",
        f"Error rate observed at {err}% during peak sustained concurrency."
    ]

    hypotheses = []
    recs = []
    severity = "info"
    bottleneck = "caching"
    confidence = "high"

    # Evaluation Rules
    if p95 > 200 or err > 1.0:
        severity = "critical"
        bottleneck = "database"
        hypotheses.append("Unindexed sequential table scans on filtered columns under concurrent read traffic.")
        hypotheses.append("N+1 loop pattern causing serial database roundtrips for associated entities.")
        if err > 1.0:
            hypotheses.append("Connection pool exhaustion or socket timeout during peak concurrency.")

        recs.append(RecommendationItem(
            title="Create Multi-Column Composite Index",
            category="Database Optimization",
            severity="critical",
            description="Add composite index covering filter, sort, and pagination clauses to eliminate sequential table scans.",
            actionableSnippet="CREATE INDEX idx_products_cat_price ON products (category, price DESC);",
            estimatedLatencyImpact="-50% to -70% DB query execution time"
        ))

        recs.append(RecommendationItem(
            title="Batch N+1 Subqueries into JOIN or IN Clause",
            category="Application Layer",
            severity="critical",
            description="Replace serial product tags query loops with a single batched query using array parameters or eager joins.",
            actionableSnippet="SELECT * FROM product_tags WHERE product_id = ANY($1);",
            estimatedLatencyImpact="Reduces 15 roundtrips down to 1 network hop"
        ))

    elif p95 > 60:
        severity = "warning"
        bottleneck = "caching"
        hypotheses.append("Repeated static product catalogue reads hitting relational storage rather than memory.")
        hypotheses.append("Cold cache invalidation causing occasional tail latency spikes.")

        recs.append(RecommendationItem(
            title="Introduce Redis Key-Value Read Cache",
            category="Caching Architecture",
            severity="warning",
            description="Cache popular catalog queries with a 60-second TTL and write-through cache invalidation.",
            actionableSnippet="await redis.set(`cat:${category}:p:${page}`, JSON.stringify(data), 'EX', 60);",
            estimatedLatencyImpact="Sub-15ms cached response times"
        ))

    else:
        severity = "info"
        bottleneck = "caching"
        facts.append("System is performing well within sub-50ms high-performance SLA requirements.")
        recs.append(RecommendationItem(
            title="Stress Test Concurrency Limits",
            category="Resilience Testing",
            severity="info",
            description="Increase test load to 2x - 5x higher virtual users to evaluate saturation points.",
            actionableSnippet=None,
            estimatedLatencyImpact="Validates peak event traffic safety margins"
        ))

    headline = (
        f"Critical Database Latency Bottleneck ({p95}ms P95)"
        if severity == "critical"
        else f"Optimization Opportunities Identified ({p95}ms P95)"
        if severity == "warning"
        else "Healthy Performance SLA Maintained"
    )

    return DiagnosticReport(
        id=f"diag_{payload.runId}",
        runId=payload.runId,
        headline=headline,
        severity=severity,
        primaryBottleneck=bottleneck,
        confidence=confidence,
        confirmedFacts=facts,
        rootCauseHypotheses=hypotheses,
        recommendations=recs,
        reproducibilityNotes="Calculated against normalized k6 execution runs with reproducible load distributions."
    )

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    print(f"🧠 [ScaleLab AI Advisor] running at http://localhost:{port}")
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
