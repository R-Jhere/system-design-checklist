const unit43 = {
  id: "unit-4-3",
  unitId: "unit-4",
  title: "Backpressure and Dead Letter Queue (DLQ)",
  difficulty: "Intermediate",
  estimatedMinutes: 35,
  keywords: ["backpressure", "dlq", "dead letter queue", "poison pill", "retry", "jitter", "rate limiting"],
  syllabusAlignment: [
    "Resilient asynchronous pipelines",
    "Backpressure mechanisms & Dead Letter Queue (DLQ) handling"
  ],

  sections: {
    introduction: {
      summary:
        "Asynchronous queues keep fast producers separated from slower workers—until two real production disasters hit at 3 AM:\n\n1. **Producer Outpaces Consumers (`Backpressure Needed`):** Producers push 50,000 events/sec while the database worker only handles 5,000/sec; an unbounded memory queue grows until servers crash with `OutOfMemoryError`!\n2. **The 'Poison Pill' Crash Loop (`DLQ Needed`):** One malformed JSON message crashes Worker #1 every time -> queue retries infinitely -> crashes Workers #2, #3, #4 -> blocks 100,000 valid healthy messages behind it!",
      learningObjectives: [
        "Define **Backpressure** and explain exact defenses: **Bounded Queues**, **Push-back (`HTTP 429 + Retry-After`)**, **Consumer Pull-Pacing**, and **Load Shedding**.",
        "Explain **Poison Pill** messages, **Exponential Backoff with Full Jitter**, and moving exhausted failures cleanly into a **Dead Letter Queue (DLQ)**.",
        "Design safe **DLQ Inspection, Alerting, and Replay** workflows without corrupting order or flooding primary queues."
      ]
    },

    prerequisites: [
      {
        topic: "Synchronous vs Asynchronous Processing & RabbitMQ vs Kafka (unit-4-1, unit-4-2)",
        reason: "Queues introduce buffering boundaries that require explicit overflow signaling (Backpressure) and malformed-message isolation (DLQ)."
      }
    ],

    whyNeeded: {
      problem:
        "Never use infinite queues or infinite immediate retries! Infinite queues turn a slow database into a full system OOM crash; immediate blind retries turn a brief 5-second DB hiccup into a **Retry Storm** (`10x traffic multiplier`) while one corrupt Poison Pill blocks valid customer orders forever!",
      solution:
        "**Backpressure** signals upstream callers early when buffers near capacity (*bounded queue + 429 shedding + pull pacing*), while **Exponential Backoff + Jitter** spreads transient recovery cleanly, and **Dead Letter Queues (DLQ)** quarantine Poison Pills after `maxRetries` so healthy messages keep flowing!"
    },

    analogy: {
      title: "Factory Conveyor Speed Signals & Defective-Box Quarantine Bin",
      story:
        "- **Backpressure = Flashing Red Light Back Up the Assembly Line:** When the packaging table reaches 80% capacity (**Bounded Buffer**), a sensor slows down the upstream cutter or tells new trucks to wait outside with a gate ticket (`429 Retry-After`) instead of burying the factory floor under collapsing cardboard!\n- **Dead Letter Queue (DLQ) = 'Damaged Barcode' Quarantine Tray:** If a torn barcode parcel fails the scanner **3 times** (**Max Retries**), an automated arm sweeps that single broken parcel sideways into a Quarantine Inspection Tray (**DLQ**), letting all 10,000 clean parcels move down the belt uninterrupted for human debugging later!",
      mapping:
        "**Bounded belt + Upstream slowdown signal** = Backpressure. **Sideways quarantine bin after 3 scan failures** = Dead Letter Queue (DLQ)."
    },

    simpleExplanation:
      "Understand both resilience pillars clearly:\n\n### 1. Backpressure (Controlling Inflow When Downstream Slows)\n- **Problem:** Fast Producer > Slow Consumer -> memory explodes or latencies hit minutes.\n- **Four Backpressure Tools:**\n  1. **Bounded Buffers:** Give every worker/thread queue a strict max capacity (e.g., 1,000 items), never unbounded RAM.\n  2. **Reject & Signal Upstream (`HTTP 429 Too Many Requests` / `503` + `Retry-After`):** Drop/defer excess requests cleanly at the edge (**Load Shedding** for low-priority analytics before checkout fails!).\n  3. **Pull-Based Consumer Pacing (Reactive Streams / Kafka `max.poll.records`):** Consumer asks broker *'Give me 50 messages only'* whenever ready, instead of broker flooding consumer RAM.\n  4. **Token Bucket / Leaky Bucket Rate Limiting** at API gateways.\n\n### 2. Retry + Exponential Backoff With Jitter + Dead Letter Queue (DLQ)\n- **Step A (Transient Errors):** DB lock or network blip fails once -> retry with **Exponential Backoff + Random Jitter** (`sleep = random(0, base * 2^attempt)`) so 10,000 failed jobs don't wake up at the exact same millisecond (**Retry Storm**!).\n- **Step B (Poison Pills):** Message fails `maxRetries` (say 3–5 times) due to bad schema bug or deleted foreign key -> **NACK / Route straight to `orders.dlq`**, storing original payload, error stack trace, retry count, and timestamp!\n- **Step C (Ops Workflow):** Alert engineers on `DLQ > 0`, fix the parser/bug safely, and **replay DLQ messages** cleanly at a throttled rate back to the main queue!",

    formalDefinition:
      "**Backpressure** is a flow-control feedback mechanism allowing overwhelmed consumers or bounded queues to resist excess input rate via pull-pacing, upstream throttling, or graceful load shedding (`429 Retry-After`). A **Dead Letter Queue (DLQ)** is an isolated secondary queue capturing messages that repeatedly fail processing, expire via TTL, or overflow queue capacity.",

    howItWorks: [
      {
        step: "Step 1 — Guard Admission With Bounded Queue + Shedding (`Backpressure`)",
        detail: "Check `if queue.len() >= MAX_CAP`: immediately return `429 Too Many Requests` with `Retry-After` header rather than crashing RAM."
      },
      {
        step: "Step 2 — Distinguish Transient vs Permanent Failures",
        detail: "Retry transient 5xx/timeouts with **Exponential Backoff + Full Jitter**; move schema validation errors immediately (0 retries!) or exhausted errors (`attempts >= 3`) to DLQ."
      },
      {
        step: "Step 3 — Quarantine With Rich Metadata Into DLQ & Alert",
        detail: "Preserve `originalPayload`, `errorReason`, `stackTrace`, `firstFailedAt`, and `retryCount` inside DLQ so engineers diagnose & replay safely after deploying a fix."
      }
    ],

    diagrams: [
      {
        title: "Backpressure Gate + Retry/Backoff -> Dead Letter Queue (DLQ) Pipeline",
        caption: "Bounded queue sheds overflow with 429 Backpressure; transient errors retry with jitter while exhausted Poison Pills move safely to DLQ.",
        walkthrough: "Watch the two exits preventing collapse: upstream excess rejects cleanly via `429 Retry-After`, and stubborn 3-strike Poison Pills step aside to `DLQ` instead of freezing healthy jobs!",
        chart: `flowchart TD
    IN["Producer Events"] --> CHK{"Queue Size < Max?\n(Backpressure Gate)"}
    CHK -->|Full! Reject Overflow| R429["HTTP 429 + Retry-After\n(Shed Load Safely)"]
    CHK -->|Accepted| Q["Bounded Main Queue"] --> WK["Worker Consumes"]
    WK -->|Success| ACK["ACK & Done!"]
    WK -->|"Fail: Retries < 3?"| BO["Exponential Backoff\n+ Full Jitter Retry"]
    BO --> Q
    WK -->|"Fail: Max Retries Hit (Poison Pill)"| DLQ["Dead Letter Queue (DLQ)\n+ Alert + Ops Replay"]

    classDef gate fill:#171717,color:#ffe45c,stroke:#171717,stroke-width:2px;
    classDef err fill:#ffd6e0,color:#171717,stroke:#171717,stroke-width:2px;
    classDef ok fill:#d9f8c4,color:#171717,stroke:#171717,stroke-width:2px;
    classDef mid fill:#cfeaff,color:#171717,stroke:#171717,stroke-width:2px;
    class CHK gate;
    class R429,DLQ err;
    class ACK ok;
    class IN,Q,WK,BO mid;`
      }
    ],

    practicalExample: {
      scenario:
        "Building a complete **Bounded Backpressure Worker Queue + Jittered Exponential Retry + DLQ Quarantine** cleanly in C++ and Python.",
      walkthrough:
        "Trace all three paths: normal enqueue/process, bounded full queue returning `429 Backpressure`, transient failure backing off with jitter, and Poison Pill landing inside `dlq`!",
      multiLangExamples: [
        {
          title: "Bounded Backpressure Queue With Jittered Retry & DLQ (Python / C++)",
          description: "Demonstrates capacity bounding, full-jitter delay formula, and DLQ routing on exhausted retries.",
          languageNote:
            "Notice AWS/Cloud standard **Full Jitter**: `random(0, min(cap, base * 2^attempt))` eliminates synchronized thundering-herd retry waves.",
          languages: {
            python: {
              title: "backpressure_dlq.py — Bounded Admission + Full Jitter + DLQ",
              code: `from collections import deque
import random


class ResilientPipeline:
    def __init__(self, max_queue_cap: int = 100, max_retries: int = 3):
        self.cap = max_queue_cap
        self.max_retries = max_retries
        self.main_q = deque()
        self.dlq = []

    # 1. Backpressure admission gate
    def enqueue(self, job_id: str, payload: dict) -> tuple[int, str]:
        if len(self.main_q) >= self.cap:
            return (429, "Backpressure active: Retry-After 5s")
        self.main_q.append({"id": job_id, "payload": payload, "attempts": 0})
        return (202, "Queued")

    @staticmethod
    def full_jitter_delay_ms(attempt: int, base_ms: int = 100, cap_ms: int = 5000) -> int:
        ceiling = min(cap_ms, base_ms * (2 ** attempt))
        return random.randint(0, ceiling)

    # 2. Worker step routing exhausted Poison Pills cleanly to DLQ
    def process_next(self, handler) -> None:
        if not self.main_q:
            return
        msg = self.main_q.popleft()
        try:
            handler(msg["payload"])
        except Exception as err:
            msg["attempts"] += 1
            if msg["attempts"] < self.max_retries:
                wait_ms = self.full_jitter_delay_ms(msg["attempts"])
                msg["next_retry_ms"] = wait_ms
                self.main_q.append(msg)  # Production uses delayed retry topic
            else:
                msg["error"] = str(err)
                self.dlq.append(msg)  # Quarantine Poison Pill cleanly!`,
              explanation: "Bounded queue stops memory OOM cleanly via `(429, 'Backpressure active...')`, jittered backoff prevents synchronized retries, and `self.dlq` quarantines failed messages after `max_retries`.",
              keyLines: [
                "`len(self.main_q) >= self.cap` enforces Backpressure before memory spikes.",
                "`self.dlq.append(msg)` unblocks all healthy subsequent messages cleanly."
              ]
            },
            cpp: {
              title: "backpressure_dlq.cpp — Capacity Check + DLQ Routing",
              code: `#include <algorithm>
#include <deque>
#include <string>
#include <vector>

struct JobMsg { std::string id; std::string payload; int attempts = 0; };

class BoundedDlqPipeline {
  size_t maxCap;
  int maxRetries;
  std::deque<JobMsg> mainQueue;
  std::vector<JobMsg> dlq;
public:
  BoundedDlqPipeline(size_t cap, int retries) : maxCap(cap), maxRetries(retries) {}

  bool enqueue(JobMsg msg) {
    if (mainQueue.size() >= maxCap) return false; // Signal 429 Backpressure!
    mainQueue.push_back(std::move(msg));
    return true;
  }

  void handleFailure(JobMsg msg) {
    msg.attempts++;
    if (msg.attempts < maxRetries && mainQueue.size() < maxCap) {
      mainQueue.push_back(std::move(msg)); // Re-queue with exponential backoff
    } else {
      dlq.push_back(std::move(msg)); // Move Poison Pill into DLQ!
    }
  }
};`,
              explanation: "Simple bounded `deque` guards memory while `handleFailure` cleanly moves exhausted jobs out into `dlq`.",
              keyLines: [
                "`enqueue()` returning `false` triggers upstream rate limiting / HTTP 429 immediately."
              ]
            }
          }
        }
      ]
    },

    badVsGoodExamples: [
      {
        principle: "Infinite Immediate Re-Queue vs Exponential Jitter + DLQ",
        problem: "Pushing every failing Poison Pill straight back to the front (`attempts` uncapped) burns 100% CPU forever in a tight crash loop and clogs the entire queue!",
        languageNote: "Always cap retries, jitter backoff delays, and use a dedicated retry/DLQ topic.",
        languages: {
          python: {
            badTitle: "Uncapped Immediate Retry Loop (Poison Pill Freeze!)",
            badCode: `try:
    process(msg)
except Exception:
    queue.appendleft(msg)  # Crashes 5,000 times/sec forever! Blocks everything!`,
            whyBad: "Infinite loop starves healthy jobs and creates catastrophic downstream retry storms.",
            goodTitle: "Bounded Attempts + Backoff + DLQ Isolation",
            goodCode: `if msg["attempts"] >= 3:
    dlq.send(msg, error=str(err))  # Quarantine & keep healthy pipeline moving!`,
            whyGood: "Isolates corrupt items cleanly while giving transient hiccups safe backoff time.",
            keyLines: [
              "Never retry infinitely without a DLQ exit."
            ]
          }
        }
      }
    ],

    realWorldApplications: [
      {
        context: "AWS SQS DLQ, Kafka Error Topics & Stripe Webhook Retries",
        description: "AWS SQS has built-in `maxReceiveCount -> RedrivePolicy -> DeadLetterTargetArn`; Stripe retries failed merchant webhooks using **exponential backoff**; reactive TCP/gRPC streams propagate **window-size Backpressure** all the way from socket buffers up to callers!"
      }
    ],

    advantages: [
      "**Backpressure:** Prevents OOM crashes and runaway queuing latency (`fail fast` > crash globally).",
      "**DLQ:** Stops Poison Pills from stalling millions of valid messages and preserves failed debug forensics without dropping data silently."
    ],

    limitations: [
      "**DLQ Side Effect on Ordering:** Moving Item #2 into DLQ allows Item #3 to process ahead of it—per-user strict ordering breaks unless that entity's partition stalls or blocks safely."
    ],

    tradeOffs: [
      "**Separate Non-Blocking Retry Queues vs Same-Queue Delay:** In Kafka, blocking Partition 0 waiting 30s to retry 1 bad message stalls *all* messages behind it—route retries to tiered **Retry Topics (`retry-5s`, `retry-1m`, `dlq`)** so Partition 0 advances smoothly!"
    ],

    comparisons: [
      {
        title: "Resilience Failures & Exact Fixes",
        headers: ["Failure Mode", "Root Cause", "Architectural Defense"],
        rows: [
          ["**Queue OOM Crash**", "Producer pushes faster than workers drain an unbounded queue", "**Backpressure:** Bounded queue + HTTP `429 Retry-After` + pull pacing"],
          ["**Retry Storm**", "10,000 failing tasks wake up after exact fixed 5s timer together", "**Exponential Backoff + Full Jitter**"],
          ["**Poison Pill Blockage**", "1 malformed message crashes consumer infinitely", "**Dead Letter Queue (DLQ)** after `maxRetries` + alert + safe replay"],
          ["**Unmonitored Silent Loss**", "DLQ fills up invisibly for weeks without alerts", "**DLQ Depth Alarm + Replay Runbook**"]
        ]
      }
    ],

    commonMistakes: [
      "Thinking retries *without Jitter* are safe—fixed-interval retries synchronize thousands of failing requests into massive spikes!",
      "Treating DLQ as a *'dump and forget trash bin'*—a DLQ without monitoring alarms, metadata headers, and an idempotent replay script hides real production bugs!",
      "Re-queuing Poison Pills to the **same Kafka partition** synchronously while sleeping—stalling every unrelated user sharing that partition!"
    ],

    practiceQuestions: [
      {
        marks: 2,
        difficulty: "Easy",
        category: "Conceptual",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "What is a 'Poison Pill' message, and why is a Dead Letter Queue (DLQ) essential for handling it?",
        hint: "A corrupt or bug-triggering message that fails processing every time; without a DLQ after `maxRetries`, it crashes consumers endlessly and starves valid messages."
      },
      {
        marks: 5,
        difficulty: "Medium",
        category: "Resilience",
        sourceLabel: "Practice Question — Generated From Official Syllabus",
        question: "Explain how Backpressure prevents system collapse under load spikes, and why Exponential Backoff needs Random Jitter.",
        hint: "Cover bounded queues, `429 Retry-After` shedding, pull pacing vs OOM collapse; explain how jitter breaks synchronized retry storms."
      }
    ],

    pyqs: [],

    examAnswers: {
      twoMark: [
        {
          question: "Define Backpressure and Dead Letter Queue (DLQ).",
          answer:
            "**Backpressure** is a flow-control signal allowing overloaded consumers/bounded queues to slow or shed incoming traffic (`429 Retry-After`). A **DLQ** isolates repeatedly failing Poison Pill messages after `maxRetries` so healthy messages proceed unblocked."
        }
      ],
      fiveMark: `**Backpressure & DLQ Mechanisms:**
1. **Backpressure:** When downstream workers lag, bounded queues fill cleanly -> edge gateways shed excess with \`429 Too Many Requests + Retry-After\` or consumers use pull pacing instead of absorbing unlimited RAM buffers until OOM crash.
2. **Exponential Backoff + Jitter:** Transient errors wait \`random(0, base * 2^attempt)\` before retrying so recovering databases aren't slammed simultaneously (**Retry Storm**).
3. **Dead Letter Queue (DLQ):** Exhausted Poison Pills move safely into a DLQ with error logs & timestamps for alerting, bug-fixing, and throttled idempotent replay.`,
      tenMark: `**1. Problems Addressed:**
Unregulated async queues suffer from buffer bloat/OOM crashes during spikes and infinite Poison Pill crash loops on bad payloads.

**2. Backpressure Engineering:**
- Replace unbounded buffers with strict capacity limits.
- Apply **Pull-based Pacing** (consumers request \`N\` batches only when free), **Token Bucket Rate Limiting**, and **Graceful Load Shedding** (\`429 Retry-After\`, dropping non-critical jobs before core transactions).

**3. Retries, Jitter & Dead Letter Queue (DLQ):**
- Retry transient failures using **Exponential Backoff + Full Jitter** across tiered retry queues.
- After \`maxRetries\`, quarantine Poison Pills into a **DLQ** preserving original payload, stack trace, and timestamp.
- Maintain alerting on \`DLQ > 0\` plus an idempotent replay workflow once the root cause is patched.`
    },

    quickRevision: {
      oneMinuteSummary:
        "Backpressure stops producers overloading slow workers (bounded queue + pull-pacing + `429 Retry-After` shedding). Retries need Exponential Backoff + Jitter. Dead Letter Queue (DLQ) quarantines Poison Pills after `maxRetries` for alerting & safe replay.",
      keyDefinitions: [
        { term: "Backpressure", definition: "Consumer/buffer feedback resisting incoming traffic above safe drain capacity." },
        { term: "Poison Pill", definition: "Malformed/crashing message that fails every attempt and clogs naive infinite retries." },
        { term: "Dead Letter Queue (DLQ)", definition: "Isolated quarantine queue holding exhausted failed messages for diagnostics & replay." }
      ],
      keyPoints: [
        "Always pair Exponential Backoff with Jitter (`random(0, cap)`) to stop Retry Storms.",
        "Always monitor DLQ depth with alerts and build an idempotent replay script."
      ],
      keyDifferences: [
        "Queue Overflow Control (**Backpressure**) vs Failed Message Isolation (**DLQ**)."
      ]
    },

    references: [
      {
        title: "AWS Architecture Blog: Timeouts, Retries, and Backoff With Jitter",
        publisher: "Marc Brooker (AWS Builders' Library)",
        note: "Industry standard guide on full jitter, backoff, backpressure shedding, and DLQs."
      }
    ]
  },

  relatedTopics: ["unit-4-1", "unit-4-2", "unit-5-2", "unit-3-2"]
};

export default unit43;
