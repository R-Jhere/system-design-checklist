const unit32 = {
  id: "unit-3-2",
  unitId: "unit-3",
  title: "Latency vs Throughput",
  difficulty: "Beginner",
  estimatedMinutes: 30,
  keywords: ["latency", "throughput", "p99", "tail latency", "rps", "littles law"],
  syllabusAlignment: [
    "System performance fundamentals",
    "Latency vs Throughput & percentile metrics"
  ],

  sections: {
    introduction: {
      summary:
        "Imagine two servers: Server A responds to every single request in **20 ms** but crashes if more than 10 people visit per second. Server B handles **50,000 requests/second** via giant batching, yet each user waits **1.5 seconds** for a reply!\n\nEvery performance requirement in System Design comes down to optimizing **Latency** (how fast *one* request feels) and **Throughput** (how *much* work finishes per second)—and understanding why **averages lie** compared to **p95 / p99 tail latency**!",
      learningObjectives: [
        "Define **Latency** (ms) vs **Throughput** (RPS/QPS/MBps) accurately and explain why improving one does not automatically improve the other.",
        "Understand why **p95 and p99 Tail Latency** matter far more than Mean/Average latency in production.",
        "Apply **Little's Law** intuition (`Concurrency = Throughput × Latency`) to spot queuing collapse before servers hit 100% CPU.",
        "Identify real levers targeting Latency (CDN, Caching, Indexes, Keep-Alive) vs Throughput (Batching, Horizontal Scaling, Async Queues)."
      ]
    },

    prerequisites: [
      {
        topic: "Vertical vs Horizontal Scaling (unit-3-1)",
        reason: "Horizontal scaling boosts throughput across machines without automatically reducing single-request database/network latency."
      }
    ],

    whyNeeded: {
      problem:
        "Teams regularly say 'make the system faster!' without clarifying whether users are waiting too long on checkout (**high latency**) or the black-friday flash sale queue is backing up (**insufficient throughput**)—and celebrate '25 ms average latency' while their slowest 1% of high-cart users (`p99 = 4.2 seconds`!) silently abandon purchases!",
      solution:
        "Measuring **Latency (p50, p95, p99)** separately from **Throughput (RPS/QPS)** lets engineers pick targeted fixes: CDNs, caching, and DB indexes slash latency; batching, worker pools, and horizontal replicas multiply throughput."
    },

    analogy: {
      title: "Highway Speed Limit vs Number of Lanes",
      story:
        "- **Latency = Time For One Sports Car to Drive City A -> City B:** Driving a Ferrari at 200 km/h on an empty 1-lane expressway takes 30 minutes (**Ultra-Low Latency**), even though only 1 car fits cleanly (**Low Throughput**).\n- **Throughput = Total Passengers Crossing Per Hour:** A slow heavy freight train crawling at 50 km/h takes 2 hours (**High Latency**), yet carries 5,000 commuters at once (**Massive Throughput**).\n- **Queuing Collapse:** If a 2-lane toll plaza accepts 100 cars/minute (`capacity`), arrival rate hits 98 cars/min (**98% utilization**), a brief cluster slows down cars ahead—and wait times skyrocket exponentially (**p99 latency explodes!**).",
      mapping:
        "**Time for 1 car's trip** = Latency. **Total cars crossing per second** = Throughput."
    },

    simpleExplanation:
      "Lock down these four foundational concepts:\n\n1. **Latency (`ms` or `s`):** Time elapsed between client sending a request and receiving the full response (network round-trip + queuing + DB/CPU execution).\n\n2. **Throughput (`RPS`, `QPS`, `ops/sec`):** Volume of operations successfully completed per unit of time.\n\n3. **Why Averages Lie — Meet `p50`, `p95`, `p99` Tail Latency:**\nSuppose 99 API calls take `10 ms` and 1 call hits a cold cache / garbage collection pause taking `2,000 ms`. Mean latency looks like a healthy `(99*10 + 2000)/100 = 29.9 ms`—yet **1 in 100 requests stalls for 2 seconds** (`p99 = 2,000 ms`)! Worse: if one user dashboard calls **20 microservices** in parallel, the chance at least ONE slow `p99` hit touches that single page is `1 - 0.99^20 ≈ 18%`—**1 in 5 page loads gets slow!**\n\n4. **How Queuing Links Both (Little's Law & Saturation):**\nAs server utilization crosses ~70–80%, queues grow non-linearly, causing **Throughput to plateau while Latency spikes vertically**.",

    formalDefinition:
      "**Latency** is the end-to-end duration required to handle a single request (including propagation, queuing, and processing). **Throughput** is the rate of completed requests or transferred bytes per second (`RPS` / `QPS`). Under **Little's Law**, average in-flight concurrency equals Throughput multiplied by Average Latency (`L = lambda × W`).",

    howItWorks: [
      {
        step: "Step 1 — Diagnose Latency Breakdown (Where Did 300ms Go?)",
        detail: "Trace segments separately: DNS + TCP/TLS handshake -> API queuing -> Service CPU -> DB Query / External Call."
      },
      {
        step: "Step 2 — Track Histogram Percentiles (`p50`, `p95`, `p99`)",
        detail: "Record sorted timing buckets (HDRHistogram / Prometheus histograms) so tail latency spikes surface immediately instead of hiding inside averages."
      },
      {
        step: "Step 3 — Optimize Latency vs Optimize Throughput Consciously",
        detail: "Lower **Latency** via CDN edge proximity, Redis caching, DB indexing, HTTP keep-alive/connection pooling. Raise **Throughput** via Horizontal Scaling, Kafka batching, and async workers (noting batching often increases per-item latency slightly!)."
      }
    ],

    diagrams: [
      {
        title: "Utilization vs Latency Knee Curve & Optimization Levers",
        caption: "Running servers near 90%+ utilization destroys tail latency due to queueing; Latency and Throughput require distinct fixes.",
        walkthrough: "Past ~75% utilization, request queues explode even though CPU throughput flattens. Use caching/CDN for latency vs batching/replicas for throughput.",
        chart: `flowchart TD
    G{"Performance Bottleneck?"} -->|Slow Single Response\nHigh p99 ms| LAT["Optimize LATENCY\n• Redis Cache & DB Indexes\n• CDN Edge Routing\n• Connection Pooling / Hedged Calls"]
    G -->|Requests Dropping\nMaxed RPS| THR["Optimize THROUGHPUT\n• Horizontal Replicas + LB\n• Kafka Async Workers & Batching\n• Read Replicas & Partitioning"]

    classDef g fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef lat fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    classDef thr fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    class G g;
    class LAT lat;
    class THR thr;`
      }
    ],

    practicalExample: {
      scenario:
        "Computing accurate **Mean vs p50 / p95 / p99 Tail Latency** and **Throughput (RPS)** from real observed timing samples cleanly in C++ and Python.",
      walkthrough:
        "Notice how sorting request durations immediately exposes hidden `p99` spikes that `average()` completely masks.",
      multiLangExamples: [
        {
          title: "Percentile & Throughput Telemetry Calculator (C++ / Python)",
          description: "Shows exact `p50` vs `p99` calculation exposing tail latency outliers.",
          languageNote:
            "In production observability (Prometheus, Grafana), histograms estimate p95/p99 without storing millions of raw floats in RAM.",
          languages: {
            cpp: {
              title: "latency_percentiles.cpp — Mean vs p95 vs p99",
              code: `#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

struct MetricsReport {
  double meanMs;
  double p50Ms;
  double p95Ms;
  double p99Ms;
};

double percentile(const std::vector<double>& sorted, double p) {
  size_t idx = static_cast<size_t>(std::ceil(p * sorted.size())) - 1;
  return sorted[std::min(idx, sorted.size() - 1)];
}

MetricsReport analyzeLatencies(std::vector<double> samplesMs) {
  std::sort(samplesMs.begin(), samplesMs.end());
  double sum = std::accumulate(samplesMs.begin(), samplesMs.end(), 0.0);
  return {
    sum / samplesMs.size(),
    percentile(samplesMs, 0.50),
    percentile(samplesMs, 0.95),
    percentile(samplesMs, 0.99)
  };
}`,
              explanation: "If 98 requests finish in `12 ms` and 2 requests stall at `950 ms`, `meanMs` stays misleadingly low (~30 ms) while `p99Ms` immediately flags `950 ms`.",
              keyLines: [
                "Always inspect `p95` and `p99` SLAs instead of average response time alone."
              ]
            },
            python: {
              title: "latency_percentiles.py — Computing Tail Percentiles & RPS",
              code: `import math


def percentile(sorted_ms: list[float], p: float) -> float:
    idx = max(0, math.ceil(p * len(sorted_ms)) - 1)
    return sorted_ms[min(idx, len(sorted_ms) - 1)]


def summarize(samples_ms: list[float], total_window_sec: float) -> dict:
    s = sorted(samples_ms)
    return {
        "throughput_rps": round(len(s) / total_window_sec, 1),
        "mean_ms": round(sum(s) / len(s), 2),
        "p50_ms": percentile(s, 0.50),
        "p95_ms": percentile(s, 0.95),
        "p99_ms": percentile(s, 0.99),
    }


print(summarize([10.0] * 98 + [1200.0, 1500.0], total_window_sec=2.0))`,
              explanation: "Printing `mean_ms` alongside `p99_ms` reveals how 2 outlier pauses barely move mean (36 ms) while ruining p99 (1500 ms).",
              keyLines: [
                "`throughput_rps = completed_count / elapsed_sec` stays independent of tail outlier duration when workers run concurrently."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Micro-Batching Too Aggressively vs SLA-Bounded Flushing",
        problem: "Waiting up to 10 seconds to flush a 1,000-message Kafka/analytics batch maximizes throughput, yet violates real-time user notification latency!",
        languageNote: "Always set dual thresholds (`batch_size OR max_linger_ms`) so low traffic never stalls waiting for full batches.",
        languages: {
          cpp: {
            badTitle: "Unbounded Batch Wait (Terrible Tail Latency)",
            badCode: `// Waits until 500 alerts arrive—quiet night users wait HOURS!
if (buffer.size() >= 500) flushToKafka(buffer);`,
            whyBad: "Latency becomes unbounded whenever arrival rate dips.",
            goodTitle: "Size + Linger Timeout Flush",
            goodCode: `if (buffer.size() >= 500 || elapsedMsSinceFirst >= 50) {
  flushToKafka(buffer); // Max 50ms latency penalty even at low load!
}`,
            whyGood: "Preserves high throughput under load while capping worst-case batching delay at `50 ms`.",
            keyLines: [
              "`linger.ms` / time cap bounds tail latency cleanly."
            ]
          },
          python: {
            badTitle: "Count-Only Batch Flush",
            badCode: `if len(batch) == 1000:
    send_bulk(batch)  # User #1 stalls if traffic is slow!`,
            whyBad: "Quiet hours trap early items indefinitely in memory.",
            goodTitle: "Dual Count + Timeout Flush",
            goodCode: `if len(batch) >= 1000 or time_since_first_ms >= 50:
    send_bulk(batch)`,
            whyGood: "Predictable sub-50ms flush latency + high bulk throughput.",
            keyLines: [
              "Classic production technique used in Kafka (`batch.size` + `linger.ms`) and logging agents."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "AWS / Google SLAs & Stock Exchanges vs Video Encoding",
        description: "High-frequency **Stock Exchanges** prioritize microsecond **latency** above raw batch throughput. **Netflix Video Encoding** optimizes nightly **throughput** (hours of video encoded per hour across spot clusters), caring less if one 4K file finishes in 12 vs 18 minutes."
      }
    ],

    advantages: [
      "Separating latency (`p50/p95/p99`) from throughput (`RPS`) ensures engineers fix the actual bottleneck rather than tuning the wrong layer."
    ],

    limitations: [
      "Speeding up Throughput via large batching or deep async queues often *worsens* individual request Latency."
    ],

    tradeOffs: [
      "**Latency vs Throughput (Batching Trade-Off):** Sending 1 row per DB commit minimizes single-write latency (~2 ms) at ~500 writes/sec; grouping 100 rows per batch multiplies throughput to ~25,000 writes/sec while adding `20–50 ms` batch wait latency!"
    ],

    comparisons: [
      {
        title: "Latency vs Throughput — Direct Contrast",
        headers: ["Dimension", "Latency", "Throughput"],
        rows: [
          ["Definition", "Time taken for **1 request** end-to-end", "Volume of **work/requests completed per second**"],
          ["Units", "Milliseconds (`ms`), Microseconds (`µs`), Seconds (`s`)", "`RPS` (Req/sec), `QPS` (Queries/sec), `MB/sec`"],
          ["Best Metric", "**Percentiles (`p50`, `p95`, `p99`)** — never average alone", "**Sustained RPS** before error rate or `p99` spikes"],
          ["Primary Bottlenecks", "Network RTT, TLS handshake, unindexed DB scan, single-threaded sync hops", "CPU saturation, lock contention, exhausted connection pools, disk bandwidth"],
          ["Top Fixes", "CDN, In-Memory Cache (Redis), DB Indexing, Connection Keep-Alive, Compression", "Horizontal Scaling + LB, Bulk Batching, Read Replicas, Async Message Queues"],
          ["Target System", "Real-time Voice/Gaming/Checkout API (<100 ms `p99`)", "ETL Pipelines, Video Transcoding, Log Ingestion (1M events/sec)"]
        ]
      }
    ],

    commonMistakes: [
      "Reporting **Mean / Average Latency** as an SLA instead of **`p95` / `p99` tail latency**—hiding multi-second stalls experienced by real users!",
      "Assuming doubling servers (Throughput) automatically halves API response time (Latency)—a 200 ms unindexed SQL join still takes 200 ms even across 50 servers unless DB indexing/caching fixes it.",
      "Operating servers near 95% CPU saturation and wondering why `p99` latency spikes 10x due to queuing."
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Why is `p99` tail latency preferred over average latency in production SLAs?",
        hint: "Most requests cluster tightly around p50, so a few multi-second stalls barely move the mean while visibly failing 1% of user requests (and multiplying across microservice fan-out)."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Analysis",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Differentiate Latency and Throughput with examples, and explain how batching trades off one for the other.",
        hint: "Contrast single-request duration (`ms`) vs rate (`RPS`), sports car vs freight train analogy, and Kafka/DB batching (`batch.size + linger.ms`)."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Define Latency and Throughput with units.",
          answer:
            "**Latency** is the duration to process a single request end-to-end (measured in `ms` or `s`). **Throughput** is the number of operations completed per unit time (measured in `RPS`, `QPS`, or `MB/sec`)."
        }
      ],
      fiveMark: `**Latency vs Throughput & Tail Percentiles:**
1. **Latency:** Elapsed time for one operation (\`ms\`). Key metrics: \`p50\` (median), \`p95\`, and \`p99\` tail latency—critical because averages mask multi-second stalls on busy requests.
2. **Throughput:** Total operations completed per second (\`RPS/QPS\`).
3. **Why Increasing One Doesn't Automatically Fix the Other:** Adding 20 API replicas raises *throughput* (handles more concurrent users), yet a slow 300ms SQL query still keeps *latency* at 300ms without DB indexes/caching.
4. **Targeted Fixes:** Cache/CDN/Indexes cut Latency; Horizontal Replicas/Batching/Async Queues raise Throughput.`,
      tenMark: `**1. Core Concepts:**
Performance requires measuring both single-request responsiveness (**Latency**, in \`ms\`) and capacity (**Throughput**, in \`RPS\`/\`MBps\`).

**2. Tail Latency (\`p95\`, \`p99\`) & Queuing:**
Mean latency hides outlier stalls caused by GC pauses, cache misses, or lock contention. Furthermore, when utilization exceeds ~75-80%, queuing theory shows latency climbs exponentially while throughput flattens.

**3. Engineering Levers & Trade-Offs:**
- **Improve Latency:** Edge CDNs, Redis caching, DB indexing, HTTP/2 connection pooling, removing sequential fan-out hops.
- **Improve Throughput:** Horizontal stateless replicas behind Load Balancers, DB read replicas/sharding, Kafka async worker queues, and micro-batching (bounded with \`linger.ms\` to protect latency).

**4. Conclusion:**
Define concrete SLO targets like *'Support 20,000 RPS with p99 latency under 120 ms'* rather than vague 'fast system' goals.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Latency = ms per 1 request (measure p95/p99, NOT just average). Throughput = RPS/QPS capacity. Batching & horizontal scale raise throughput; Caching, CDNs, indexes & keep-alive slash latency.",
      keyDefinitions: [
        { term: "Latency", definition: "Duration from request dispatch to full response receipt (`ms`)." },
        { term: "Throughput", definition: "Completed operations or data per unit time (`RPS` / `QPS`)." },
        { term: "p99 Tail Latency", definition: "Duration below which 99% of requests finish (exposes real worst-case waits)." }
      ],
      keyPoints: [
        "Adding more servers helps Throughput; adding indexes/cache/CDN cuts Latency.",
        "Always pair batching with a tight timeout (`linger.ms`) to cap tail latency."
      ],
      keyDifferences: [
        "1 Trip Time (`ms`, Latency) vs Traffic Rate (`RPS`, Throughput)."
      ]
    },

    references: [
      {
        title: "The Tail at Scale (Communications of the ACM)",
        publisher: "Jeffrey Dean & Luiz André Barroso (Google)",
        note: "Seminal paper explaining why p99 tail latency dominates distributed user-facing systems."
      }
    ]
  },

  relatedTopics: ["unit-3-1", "unit-3-4", "unit-3-6", "unit-5-4"]
};

export default unit32;
